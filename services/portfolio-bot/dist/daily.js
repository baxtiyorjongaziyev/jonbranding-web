import 'dotenv/config';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { groupPosts, isCaseCandidate, matchExistingCase, postKey } from './case-filter.js';
import { loadState, saveState, isDone } from './state.js';
import { blogSnippet, linkedInDraft, suggestBlogPost } from './drafts.js';
import { downloadPublicAlbum, readPublicChannel, sendBotApiMessage } from './public-channel.js';
/**
 * Kunlik job (systemd timer, kuniga 1 marta):
 *   1. @jonbranding kanalining oxirgi N postini o'qiydi.
 *   2. Yangi keys postlarini ajratadi (holat fayli + Sanity `_id` dedup — ikki marta chiqmaydi).
 *   3. Har biri uchun: Sanity portfolio (rasmlar — albomdan yoki Drive papkasidan),
 *      LinkedIn (EN) qoralama va blog (UZ) misol qoralamasi.
 *   4. Qoralamalarni egasiga Telegram orqali tasdiq uchun yuboradi.
 *      LinkedIn'ga avtomatik joylamaydi (Community Management API ruxsati yo'q).
 *
 * DRY_RUN=1 — hech narsa yozilmaydi (Sanity, Telegram, holat fayli), faqat hisobot.
 * FIXTURE=path.json — Telegram o'rniga saqlangan xabarlar (sessiyasiz sinov uchun).
 */
const DRY_RUN = process.env.DRY_RUN === '1' || process.argv.includes('--dry-run');
const FIXTURE = process.env.FIXTURE || argValue('--fixture');
const LIMIT = Number.parseInt(process.env.DAILY_LIMIT || '40', 10);
const CHANNEL = (process.env.TG_CHANNEL_IDS || '@JonBranding').split(',')[0].trim();
const STATE_FILE = process.env.DAILY_STATE_FILE || path.resolve('state/daily-state.json');
const SITE = process.env.SITE_URL || 'https://jonbranding.uz';
const REPORT_DIR = process.env.DAILY_REPORT_DIR || path.resolve('state/reports');
function argValue(flag) {
    const i = process.argv.indexOf(flag);
    return i >= 0 ? process.argv[i + 1] : undefined;
}
// sanity.ts modul yuklanganda client yaratadi — projectId bo'lishi shart.
process.env.SANITY_PROJECT_ID ||= 'h6ymmj0v';
process.env.SANITY_DATASET ||= 'production';
async function readChannel() {
    if (FIXTURE) {
        const msgs = JSON.parse(fs.readFileSync(FIXTURE, 'utf8'));
        return { posts: groupPosts(msgs) };
    }
    if (process.env.TG_USE_PUBLIC_WEB === '1') {
        console.log(`[daily] Ochiq kanal rejimi (TG_USE_PUBLIC_WEB=1): ${CHANNEL}`);
        return { posts: await readPublicChannel(CHANNEL, LIMIT) };
    }
    const apiId = Number.parseInt(process.env.TG_API_ID || '', 10);
    const apiHash = process.env.TG_API_HASH || '';
    const session = process.env.TG_SESSION || '';
    if (!apiId || !apiHash || !session) {
        console.warn(`[daily] TG MTProto sirlari to'liq emas — ochiq kanal (t.me/s) rejimiga o'tildi`);
        return { posts: await readPublicChannel(CHANNEL, LIMIT) };
    }
    const { TelegramClient } = await import('telegram');
    const { StringSession } = await import('telegram/sessions/index.js');
    const client = new TelegramClient(new StringSession(session), apiId, apiHash, { connectionRetries: 3 });
    try {
        await client.connect();
        const raw = await client.getMessages(CHANNEL, { limit: LIMIT });
        const msgs = raw.map((m) => ({
            id: m.id,
            text: m.message || '',
            hasMedia: Boolean(m.photo || m.media?.photo),
            groupedId: m.groupedId ? String(m.groupedId) : null,
            date: new Date(m.date * 1000).toISOString(),
        }));
        readChannel.raw = raw;
        return { posts: groupPosts(msgs), client };
    }
    catch (err) {
        const reason = err instanceof Error ? err.message : String(err);
        console.warn(`[daily] MTProto ulanish ishlamadi (${reason}) — ochiq kanal (t.me/s) rejimiga o'tildi`);
        await client.destroy().catch(() => { });
        return { posts: await readPublicChannel(CHANNEL, LIMIT) };
    }
}
async function downloadAlbum(client, post, dir) {
    const raw = readChannel.raw || [];
    const out = [];
    for (const m of raw.filter((x) => post.messageIds.includes(x.id) && x.photo)) {
        const buf = await client.downloadMedia(m, {});
        if (Buffer.isBuffer(buf)) {
            const p = path.join(dir, `tg_${m.id}.jpg`);
            fs.writeFileSync(p, buf);
            out.push({ path: p, mime: 'image/jpeg' });
        }
    }
    return out;
}
async function withRetry(fn, tries = 3) {
    for (let i = 1;; i++) {
        try {
            return await fn();
        }
        catch (err) {
            if (i >= tries)
                throw err;
            await new Promise((r) => setTimeout(r, 2000 * i));
        }
    }
}
async function notify(client, text) {
    const chat = process.env.TG_NOTIFY_CHAT_ID;
    if (DRY_RUN || !chat)
        return;
    if (client) {
        await client.sendMessage(chat, { message: text, linkPreview: false });
        return;
    }
    const botToken = (process.env.TG_BOT_TOKEN || process.env.BOT_TOKEN || '').trim();
    if (!botToken) {
        console.warn("[daily] TG_NOTIFY_CHAT_ID bor, lekin MTProto client va BOT_TOKEN yo'q — bildirishnoma yuborilmadi");
        return;
    }
    await sendBotApiMessage(botToken, chat, text);
}
async function main() {
    const state = loadState(STATE_FILE);
    const { posts, client } = await readChannel();
    const { portfolioDocId, findPortfolioById } = await import('./sanity.js');
    const { createClient } = await import('@sanity/client');
    const reader = createClient({ projectId: process.env.SANITY_PROJECT_ID, dataset: process.env.SANITY_DATASET, apiVersion: '2024-01-01', useCdn: false, token: process.env.SANITY_TOKEN || undefined });
    const known = await withRetry(() => reader.fetch(`*[_type == "portfolio" && !(_id in path("drafts.**"))]{ _id, client, title }`));
    const candidates = posts.filter(isCaseCandidate);
    console.log(`[daily] ${posts.length} post, ${candidates.length} ta keys nomzodi. DRY_RUN=${DRY_RUN}`);
    const report = [`# Daily case sync — ${new Date().toISOString()} ${DRY_RUN ? '(DRY RUN)' : ''}`];
    for (const post of candidates) {
        const key = postKey(CHANNEL, post.id);
        if (isDone(state, key)) {
            console.log(`[daily] ${key} — avval ishlangan, o'tkazildi`);
            continue;
        }
        const docId = portfolioDocId(post.text);
        let existing = null;
        try {
            existing = (docId ? await findPortfolioById(docId) : null) ?? matchExistingCase(post.text, known)?._id ?? null;
        }
        catch (err) {
            // Dedup tekshirilmagan bo'lsa e'lon qilmaymiz — keyingi ishga tushirishda qayta uriniladi.
            console.warn(`[daily] ${key} — Sanity dedup tekshiruvi ishlamadi, keyinroq:`, err.message);
            continue;
        }
        let title = post.text.split('\n').find((l) => l.trim())?.slice(0, 60) ?? `post ${post.id}`;
        let sanityId = existing ?? undefined;
        let category = 'brand-strategy';
        if (existing) {
            // Saytda allaqachon bor — qayta e'lon qilinmaydi, qoralama ham yuborilmaydi.
            console.log(`[daily] ${key} — saytda bor (${existing}), o'tkazildi`);
            report.push(`
- post ${post.id}: saytda bor (${existing}) — o'tkazildi`);
            if (!DRY_RUN) {
                state.processed[key] = { status: 'skipped', sanityId: existing, reason: 'already on site', at: new Date().toISOString() };
                saveState(STATE_FILE, state);
            }
            continue;
        }
        else if (DRY_RUN) {
            console.log(`[daily] ${key} — YANGI. Dry-run: Sanity'ga yozilmaydi (albom: ${post.mediaCount} rasm)`);
        }
        else {
            const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'daily-'));
            try {
                let images;
                try {
                    images = client
                        ? await downloadAlbum(client, post, tmp)
                        : await downloadPublicAlbum(post, tmp);
                }
                catch (err) {
                    console.warn(`[daily] ${key} — albom to'liq yuklanmadi, keyingi safar qayta uriniladi:`, err.message);
                    continue;
                }
                const { processPost } = await import('./pipeline.js');
                const res = await processPost(post.text, CHANNEL, images);
                if (!res.success) {
                    // Gemini "keys emas" desa ham yakuniy emas — qayta uriniladi, egasi xabardor qilinadi.
                    const skip = false;
                    state.processed[key] = { status: skip ? 'skipped' : 'failed', reason: res.error, at: new Date().toISOString() };
                    saveState(STATE_FILE, state);
                    console.log(`[daily] ${key} — ${skip ? 'keys emas' : 'XATO'}: ${res.error}`);
                    if (!skip)
                        await notify(client, `⚠️ Keys sync xatosi (post ${post.id}): ${res.error}`);
                    continue;
                }
                sanityId = res.sanityId;
                title = res.title || title;
                if (sanityId)
                    known.push({ _id: sanityId, client: res.title, title: res.title });
            }
            finally {
                fs.rmSync(tmp, { recursive: true, force: true });
            }
        }
        // Kategoriya va slug Sanity'dan (bo'lsa) — havola va blog tavsiyasi uchun.
        let caseUrl = `${SITE}/uz/portfolio`;
        if (sanityId) {
            try {
                const doc = await reader.fetch(`*[_id == $id][0]{ "slug": slug.current, category, title }`, { id: sanityId });
                if (doc?.slug)
                    caseUrl = `${SITE}/en/portfolio/${doc.slug}`;
                if (doc?.category)
                    category = doc.category;
                if (doc?.title)
                    title = doc.title;
            }
            catch (err) {
                console.warn(`[daily] ${key} — keys ma'lumoti olinmadi, qoralama keyingi safar:`, err.message);
                state.processed[key] = { status: 'failed', sanityId, reason: 'metadata lookup failed', at: new Date().toISOString() };
                if (!DRY_RUN)
                    saveState(STATE_FILE, state);
                continue;
            }
        }
        const li = await linkedInDraft(post.text, caseUrl);
        const blog = blogSnippet(title, post.text, caseUrl.replace('/en/', '/uz/'));
        const blogFile = suggestBlogPost(category);
        report.push(`\n## ${title} (post ${post.id}, ${post.date?.slice(0, 10) ?? ''})`, `- Sanity: ${sanityId ? `yaratildi (${sanityId})` : 'YANGI — dry-run, yozilmadi'}`, `- Rasmlar: albomda ${post.mediaCount} ta${post.mediaCount === 0 ? ' — Drive papkasidan qidiriladi' : ''}`, `- Blog: src/posts/uz/${blogFile}\n\n${blog}`, `\n### LinkedIn draft (EN)\n\n${li}`);
        await notify(client, `🆕 Yangi keys saytda: ${title}\n${caseUrl}\n\n— LinkedIn draft (tasdiqlang, keyin joylang):\n\n${li}`);
        await notify(client, `📝 Blog uchun misol (${blogFile}):\n\n${blog}`);
        if (!DRY_RUN) {
            state.processed[key] = { status: 'published', title, sanityId, at: new Date().toISOString() };
            saveState(STATE_FILE, state);
        }
    }
    fs.mkdirSync(REPORT_DIR, { recursive: true });
    const reportFile = path.join(REPORT_DIR, `${new Date().toISOString().slice(0, 10)}${DRY_RUN ? '-dry' : ''}.md`);
    fs.writeFileSync(reportFile, report.join('\n') + '\n');
    console.log(`[daily] Hisobot: ${reportFile}`);
    if (client)
        await client.disconnect();
}
main().catch((err) => {
    console.error('[daily] fatal:', err);
    process.exit(1);
});
