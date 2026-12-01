/**
 * Kanal xabarlarini postlarga guruhlash va "keys posti"ni ajratish.
 * Sof funksiyalar — Telegram'ga bog'liq emas, shuning uchun test qilinadi.
 */
/** Albom xabarlarini groupedId bo'yicha bitta postga birlashtiradi, eskidan yangiga. */
export function groupPosts(messages) {
    const sorted = [...messages].sort((a, b) => a.id - b.id);
    const groups = new Map();
    for (const m of sorted) {
        const key = m.groupedId ? `g:${m.groupedId}` : `m:${m.id}`;
        const list = groups.get(key) ?? [];
        list.push(m);
        groups.set(key, list);
    }
    return [...groups.values()]
        .map((list) => ({
        id: list[0].id,
        messageIds: list.map((m) => m.id),
        text: list.map((m) => m.text).find((t) => t && t.trim()) ?? '',
        mediaCount: list.filter((m) => m.hasMedia).length,
        date: list[0].date,
    }))
        .sort((a, b) => a.id - b.id);
}
// Xizmat reklamasi postlari ("NOM deb yozing", narx, aksiya) — keys emas.
const PROMO_PATTERNS = [
    /nom topolmayapsiz/i,
    /chegirma|aksiya|skidka/i,
    /narx(i|lar)?\s*:/i,
    /taklif qiladi:/i,
];
// Keys postida odatda bajarilgan ish tasvirlanadi.
const CASE_SIGNALS = [
    /ishlab chiq|qildik|tayyorla(dik|ndi)|dunyoga keldi/i,
    /loyiha/i,
    /keys|case/i,
    /qadoq dizayn|logo|logotip|naming|neyming|brendbuk|brandbook|firma uslubi|aydentika|identika/i,
    /×|\bx\b.*jon branding/i,
    /patent|tovar belgisi/i,
];
/**
 * Post keys (portfolio) postimi? Qat'iy emas — yakuniy qarorni pipeline'dagi
 * Gemini `isPortfolioCase` qiladi. Bu filtr arzon birinchi elak.
 */
export function isCaseCandidate(post) {
    const text = post.text.trim();
    if (text.length < 80)
        return false;
    if (PROMO_PATTERNS.some((re) => re.test(text)))
        return false;
    const hits = CASE_SIGNALS.filter((re) => re.test(text)).length;
    return hits >= 2;
}
/** Barqaror kalit: kanal + birinchi xabar ID. */
export function postKey(channel, postId) {
    return `${channel.replace(/^@/, '').toLowerCase()}:${postId}`;
}
const squash = (s) => s.toLowerCase().replace(/[^a-z0-9Ѐ-ӿ]+/g, '');
/**
 * Saytda shu brend keysi allaqachon bormi? `portfolioDocId` faqat aynan bir xil
 * matnni ushlaydi; keys qo'lda yoki boshqa matn bilan kiritilgan bo'lsa ham
 * dublikat chiqmasligi uchun mijoz nomi (va qavs ichidagi sobiq nom) post
 * matnida uchrashi tekshiriladi. "RASH MILK" ~ "Rashmilk" (bo'shliqsiz solishtirish).
 */
export function matchExistingCase(text, cases) {
    // So'zlarga ajratamiz va 1-3 ta qo'shni so'z birikmasini solishtiramiz:
    // "RASH MILK" -> "rashmilk" topiladi, lekin "Revo" "revolyutsiya" ichida topilmaydi.
    const words = text.toLowerCase().split(/[^a-z0-9Ѐ-ӿ]+/).filter(Boolean);
    const spans = new Set();
    for (let i = 0; i < words.length; i++) {
        let acc = '';
        for (let j = i; j < Math.min(i + 3, words.length); j++) {
            acc += words[j];
            spans.add(acc);
        }
    }
    for (const c of cases) {
        // client bo'sh bo'lsa, sarlavhaning brend qismi ("Brend — ..." / "Brend: ...") ishlatiladi.
        const source = c.client?.trim() || (c.title || '').split(/\s[—–-]\s|:/)[0];
        const names = source
            .split(/[()]/)
            .map((n) => n.replace(/\b(sobiq|ilgari|hozir)\b/gi, ''))
            .map(squash)
            .filter((n) => n.length >= 4);
        if (names.some((n) => spans.has(n)))
            return c;
    }
    return null;
}
