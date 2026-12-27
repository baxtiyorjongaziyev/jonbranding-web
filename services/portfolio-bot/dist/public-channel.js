import fs from 'fs';
import path from 'path';
const MAX_PUBLIC_PAGES = 6;
const MAX_IMAGE_BYTES = 20 * 1024 * 1024;
const FETCH_TIMEOUT_MS = 15_000;
const BOT_MESSAGE_CHUNK_LIMIT = 4000;
/** Kanal nomidan toza slug oladi (`@JonBranding` yoki `https://t.me/JonBranding` -> `JonBranding`). */
export function normalizeChannelSlug(channel) {
    const cleaned = channel
        .trim()
        .replace(/^https?:\/\/t\.me\/(?:s\/)?/i, '')
        .replace(/^@+/, '')
        .split('/')[0];
    if (!/^[A-Za-z0-9_]{3,64}$/.test(cleaned)) {
        throw new Error(`Yaroqsiz Telegram kanal nomi: ${channel}`);
    }
    return cleaned;
}
/** Faqat rasmiy Telegram CDN rasm URL'lariga ruxsat beradi (SSRF himoyasi). */
export function isAllowedTelegramCdnUrl(rawUrl) {
    try {
        const parsed = new URL(rawUrl);
        if (parsed.protocol !== 'https:')
            return false;
        const host = parsed.hostname.toLowerCase();
        return (/^cdn\d{0,3}\.telesco\.pe$/.test(host) ||
            /^cdn\d{0,3}\.telegram-cdn\.org$/.test(host));
    }
    catch {
        return false;
    }
}
export function decodeHtmlEntities(input) {
    return input
        .replace(/&nbsp;/gi, ' ')
        .replace(/&quot;/gi, '"')
        .replace(/&#39;|&apos;/gi, "'")
        .replace(/&lt;/gi, '<')
        .replace(/&gt;/gi, '>')
        .replace(/&amp;/gi, '&')
        .replace(/&#x([0-9a-f]+);/gi, (_, hex) => {
        const code = Number.parseInt(hex, 16);
        return Number.isFinite(code) ? String.fromCodePoint(code) : '';
    })
        .replace(/&#(\d+);/g, (_, dec) => {
        const code = Number.parseInt(dec, 10);
        return Number.isFinite(code) ? String.fromCodePoint(code) : '';
    });
}
/**
 * `tgme_widget_message_text` ichki matnini ajratib oladi.
 * Telegram sahifasida `tgme_widget_message_text` ba'zan o'z ichida yana bir
 * `div` sifatida keladi — shu sababli chiziqli teg-chuqurlik (depth) skaneri ishlatiladi.
 */
export function extractMessageText(blockHtml) {
    const marker = 'tgme_widget_message_text';
    const markerIdx = blockHtml.indexOf(marker);
    if (markerIdx < 0)
        return '';
    const openStart = blockHtml.lastIndexOf('<div', markerIdx);
    if (openStart < 0)
        return '';
    const contentStart = blockHtml.indexOf('>', openStart);
    if (contentStart < 0)
        return '';
    let depth = 1;
    let pos = contentStart + 1;
    let endIdx = -1;
    while (pos < blockHtml.length && depth > 0) {
        const nextOpen = blockHtml.indexOf('<div', pos);
        const nextClose = blockHtml.indexOf('</div', pos);
        if (nextClose < 0)
            break;
        if (nextOpen >= 0 && nextOpen < nextClose) {
            depth += 1;
            pos = nextOpen + 4;
        }
        else {
            depth -= 1;
            if (depth === 0) {
                endIdx = nextClose;
                break;
            }
            pos = nextClose + 5;
        }
    }
    if (endIdx < 0)
        return '';
    const inner = blockHtml.slice(contentStart + 1, endIdx);
    const withNewlines = inner.replace(/<br\s{0,8}\/?>/gi, '\n');
    const stripped = stripHtmlTags(withNewlines);
    return decodeHtmlEntities(stripped)
        .replace(/\r\n?/g, '\n')
        .replace(/\n{3,}/g, '\n\n')
        .trim();
}
function stripHtmlTags(html) {
    let out = '';
    let inTag = false;
    for (let i = 0; i < html.length; i++) {
        const ch = html[i];
        if (ch === '<') {
            inTag = true;
        }
        else if (ch === '>') {
            inTag = false;
        }
        else if (!inTag) {
            out += ch;
        }
    }
    return out;
}
function extractPhotoLinks(blockHtml, slugLower) {
    const photoUrls = [];
    const seenUrls = new Set();
    const singleIds = [];
    const seenIds = new Set();
    let searchFrom = 0;
    while (searchFrom < blockHtml.length) {
        const classIdx = blockHtml.indexOf('tgme_widget_message_photo_wrap', searchFrom);
        if (classIdx < 0)
            break;
        const tagStart = blockHtml.lastIndexOf('<a', classIdx);
        const tagEnd = blockHtml.indexOf('>', classIdx);
        if (tagStart < 0 || tagEnd < 0)
            break;
        const tag = blockHtml.slice(tagStart, tagEnd + 1);
        const urlMatch = /background-image:url\(['"]?(https:\/\/[^)'"]+)['"]?\)/i.exec(tag);
        if (urlMatch) {
            const candidate = urlMatch[1];
            if (isAllowedTelegramCdnUrl(candidate) && !seenUrls.has(candidate)) {
                seenUrls.add(candidate);
                photoUrls.push(candidate);
            }
        }
        const hrefMatch = /href="https:\/\/t\.me\/([A-Za-z0-9_]+)\/(\d+)(?:\?single)?"/i.exec(tag);
        if (hrefMatch && hrefMatch[1].toLowerCase() === slugLower) {
            const msgId = Number.parseInt(hrefMatch[2], 10);
            if (Number.isFinite(msgId) && !seenIds.has(msgId)) {
                seenIds.add(msgId);
                singleIds.push(msgId);
            }
        }
        searchFrom = tagEnd + 1;
    }
    return { photoUrls, singleIds };
}
function extractBeforeId(html) {
    const moreIdx = html.indexOf('tme_messages_more');
    if (moreIdx < 0)
        return null;
    const tagEnd = html.indexOf('>', moreIdx);
    if (tagEnd < 0)
        return null;
    const snippet = html.slice(moreIdx, tagEnd + 1);
    const beforeMatch = /data-before="(\d{1,12})"/i.exec(snippet);
    if (!beforeMatch)
        return null;
    const value = Number.parseInt(beforeMatch[1], 10);
    return Number.isFinite(value) ? value : null;
}
/** `https://t.me/s/<slug>` HTML sahifasidan postlar va sahifalash (`before`) ID'sini oladi. */
export function parsePublicChannelHtml(html, channelSlug) {
    const slugLower = channelSlug.toLowerCase();
    const beforeId = extractBeforeId(html);
    const chunks = html.split('<div class="tgme_widget_message_wrap');
    const posts = [];
    for (let i = 1; i < chunks.length; i++) {
        const block = chunks[i];
        const postMatch = /data-post="([A-Za-z0-9_]+)\/(\d+)"/i.exec(block);
        if (!postMatch || postMatch[1].toLowerCase() !== slugLower)
            continue;
        const id = Number.parseInt(postMatch[2], 10);
        if (!Number.isFinite(id))
            continue;
        const { photoUrls, singleIds } = extractPhotoLinks(block, slugLower);
        const messageIdSet = new Set([id, ...singleIds]);
        const messageIds = [...messageIdSet].sort((a, b) => a - b);
        const timeMatch = /<time\s{1,8}datetime="([^"]{1,64})"/i.exec(block);
        let date;
        if (timeMatch) {
            const parsedDate = new Date(timeMatch[1]);
            if (!Number.isNaN(parsedDate.getTime())) {
                date = parsedDate.toISOString();
            }
        }
        const text = extractMessageText(block);
        posts.push({
            id: messageIds[0],
            messageIds,
            text,
            mediaCount: photoUrls.length,
            date,
            photoUrls,
        });
    }
    posts.sort((a, b) => a.id - b.id);
    return { posts, beforeId: beforeId !== null && Number.isFinite(beforeId) ? beforeId : null };
}
/** Ochiq Telegram kanalining oxirgi postlarini MTProto sessiyasiz (`t.me/s`) o'qiydi. */
export async function readPublicChannel(channel, limit = 40, fetchFn = fetch) {
    const slug = normalizeChannelSlug(channel);
    const maxMessages = Number.isFinite(limit) ? Math.floor(limit) : 40;
    if (maxMessages <= 0)
        return [];
    const byId = new Map();
    let beforeId = null;
    let totalMessages = 0;
    for (let page = 0; page < MAX_PUBLIC_PAGES; page++) {
        const url = beforeId ? `https://t.me/s/${slug}?before=${beforeId}` : `https://t.me/s/${slug}`;
        const res = await fetchFn(url, {
            headers: { 'User-Agent': 'Mozilla/5.0 (compatible; JonBrandingPortfolioBot/1.0)' },
            signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
        });
        if (!res.ok) {
            throw new Error(`Telegram ochiq kanalini o'qishda HTTP ${res.status}`);
        }
        const html = await res.text();
        const parsed = parsePublicChannelHtml(html, slug);
        let addedOnPage = 0;
        for (const post of parsed.posts) {
            if (!byId.has(post.id)) {
                byId.set(post.id, post);
                totalMessages += Math.max(1, post.messageIds.length);
                addedOnPage += 1;
            }
        }
        if (totalMessages >= maxMessages || !parsed.beforeId || parsed.beforeId === beforeId || addedOnPage === 0) {
            break;
        }
        beforeId = parsed.beforeId;
    }
    // Oxirgi `maxMessages` xabar chegarasini qo'llaymiz; chegaraga tushgan albom to'liq saqlanadi.
    const newestFirst = [...byId.values()].sort((a, b) => b.id - a.id);
    const kept = [];
    let keptMessages = 0;
    for (const post of newestFirst) {
        if (keptMessages >= maxMessages)
            break;
        kept.push(post);
        keptMessages += Math.max(1, post.messageIds.length);
    }
    return kept.sort((a, b) => a.id - b.id);
}
const PNG_MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
function detectImageFormat(buf) {
    if (buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
        return { mime: 'image/jpeg', ext: '.jpg' };
    }
    if (buf.length >= 8 && buf.subarray(0, 8).equals(PNG_MAGIC)) {
        return { mime: 'image/png', ext: '.png' };
    }
    if (buf.length >= 12 && buf.subarray(0, 4).toString('ascii') === 'RIFF' && buf.subarray(8, 12).toString('ascii') === 'WEBP') {
        return { mime: 'image/webp', ext: '.webp' };
    }
    return null;
}
async function fetchVerifiedImage(url, fetchFn, maxAttempts, retryDelayMs) {
    let lastError = 'Noma’lum xato';
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
        try {
            const res = await fetchFn(url, { signal: AbortSignal.timeout(FETCH_TIMEOUT_MS) });
            if (!res.ok)
                throw new Error(`HTTP ${res.status}`);
            const mime = (res.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
            if (mime && !mime.startsWith('image/'))
                throw new Error(`Rasm emas (${mime})`);
            const buf = Buffer.from(await res.arrayBuffer());
            if (buf.length === 0 || buf.length > MAX_IMAGE_BYTES)
                throw new Error(`Yaroqsiz hajm (${buf.length})`);
            const format = detectImageFormat(buf);
            if (!format)
                throw new Error('Yaroqsiz rasm formati');
            return { buf, format };
        }
        catch (err) {
            lastError = err instanceof Error ? err.message : String(err);
        }
        if (attempt < maxAttempts && retryDelayMs > 0) {
            await new Promise((r) => setTimeout(r, retryDelayMs * attempt));
        }
    }
    throw new Error(lastError);
}
/** Ochiq kanal albom rasmlarini vaqtinchalik papkaga to'liq yuklab oladi (qisman albomni qabul qilmaydi). */
export async function downloadPublicAlbum(post, dir, fetchFn = fetch, options = {}) {
    const allowedUrls = (post.photoUrls ?? []).filter(isAllowedTelegramCdnUrl);
    const maxAttempts = Math.max(1, options.maxAttempts ?? 3);
    const retryDelayMs = Math.max(0, options.retryDelayMs ?? 500);
    const safeDir = path.resolve(dir);
    const out = [];
    try {
        for (let i = 0; i < allowedUrls.length; i++) {
            const { buf, format } = await fetchVerifiedImage(allowedUrls[i], fetchFn, maxAttempts, retryDelayMs);
            const filePath = path.resolve(safeDir, `tg_web_${i + 1}${format.ext}`);
            if (!filePath.startsWith(safeDir + path.sep))
                throw new Error('Ruxsatsiz fayl manzili');
            fs.writeFileSync(filePath, Uint8Array.from(buf));
            out.push({ path: filePath, mime: format.mime });
        }
        return out;
    }
    catch (err) {
        for (const file of out)
            fs.rmSync(file.path, { force: true });
        const reason = err instanceof Error ? err.message : String(err);
        throw new Error(`Ochiq albom to'liq yuklanmadi (post ${post.id}, ${out.length}/${allowedUrls.length}): ${reason}`);
    }
}
/** Matnni Telegram Bot API limiti (4096 belgi) ichida qismlarga bo'ladi. */
export function splitTelegramMessage(text, maxLen = BOT_MESSAGE_CHUNK_LIMIT) {
    if (text.length <= maxLen)
        return [text];
    const chunks = [];
    let remaining = text;
    while (remaining.length > maxLen) {
        let cut = remaining.lastIndexOf('\n', maxLen);
        if (cut < Math.floor(maxLen / 2))
            cut = maxLen;
        chunks.push(remaining.slice(0, cut));
        const tail = remaining.slice(cut);
        remaining = tail.startsWith('\n') ? tail.slice(1) : tail;
    }
    if (remaining)
        chunks.push(remaining);
    return chunks;
}
/** Telegram Bot API orqali xabar yuboradi (MTProto sessiyasisiz zaxira). */
export async function sendBotApiMessage(botToken, chatId, text, fetchFn = fetch) {
    const token = botToken.trim();
    if (!token)
        throw new Error('Telegram BOT_TOKEN berilmagan');
    const url = `https://api.telegram.org/bot${encodeURIComponent(token)}/sendMessage`;
    for (const chunk of splitTelegramMessage(text)) {
        const res = await fetchFn(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                chat_id: chatId,
                text: chunk,
                disable_web_page_preview: true,
            }),
            signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
        });
        if (!res.ok) {
            let detail = `HTTP ${res.status}`;
            try {
                const body = (await res.json());
                if (body?.description)
                    detail = `${detail} (${body.description})`;
            }
            catch {
                // JSON bo'lmagan xato javobi — tokenni chiqarmasdan HTTP status bilan cheklanamiz
            }
            throw new Error(`Telegram Bot API sendMessage xatosi: ${detail}`);
        }
    }
}
