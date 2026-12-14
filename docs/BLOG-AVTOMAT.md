# Blog avtomati — har kuni bitta o'zbekcha maqola

Egasining qarori (2026-11-30): maqolalar **har kuni avtomatik e'lon qilinadi**, qoralama
rejimisiz. Google'ning "scaled content abuse" siyosati haqida ogohlantirilgan; xavfni
sifat qo'riqchisi kamaytiradi, lekin to'liq yo'qotmaydi. Search Console'dagi "Manual actions"
va blog sahifalari indeksatsiyasini har hafta ko'rib turing.

## Qanday ishlaydi

```
Cloudflare cron 0 4,6,8 * * * (09:00 Toshkent; Gemini band bo'lsa 11:00 va 13:00 da qayta urinadi)
  → security-worker.mjs `scheduled()` → GET /api/blog-agent (Bearer CRON_SECRET)
  → bugun maqola bormi? bo'lsa — to'xtaydi (qayta urinishdan himoya)
  → mavzu: src/lib/blog-autopilot/topics.ts (9 klaster, kunma-kun aylanadi,
     Sanity'dagi postlar bilan autopilotTopicId + sarlavha o'xshashligi bo'yicha dedup)
  → Gemini (BLOG_GEMINI_MODEL, standart gemini-3.8-flash, 404/429/5xx da zaxira modellar) → JSON maqola
  → sifat qo'riqchisi (quality.ts); o'tmasa xatolar bilan 1 marta qayta yozdiradi
  → o'tdi: Sanity'ga e'lon qilingan post → revalidate (sitemap, blog, llms-blog.txt)
           → IndexNow (Bing + Yandex) → Search Console sitemap qayta yuborish → Telegram
  → o'tmadi: Sanity'da QORALAMA + egasiga Telegram (sabablar ro'yxati bilan)
```

Vaqt: `wrangler.jsonc` → `"triggers": { "crons": ["0 4,6,8 * * *"] }` (UTC). Cron handler
`scripts/website-security-runtime.cjs` ichida (`build:cloudflare` paytida worker'ga qo'shiladi).

**Nega GitHub Actions emas:** Actions schedule kechikadi va yuklama paytida o'tkazib yuboriladi,
sirni GitHub'da ham saqlash kerak bo'lardi. Workers cron aniq vaqtda ishlaydi, kalitlar faqat
Workers secret'larida, chaqiruv tashqi tarmoqsiz o'z worker'i ichida bo'ladi.

## Maqola tarkibi (SEO / AEO / GEO)

- **SEO:** title, meta description, slug (sarlavhadan, takrorsiz), canonical va hreflang
  (`blog/[slug]/page.tsx`), OG rasm — maqola muqovasining o'zi (pastda "Muqova");
  sitemap Sanity'dan o'zi yig'iladi.
- **AEO:** birinchi paragraf — 25–90 so'zli to'g'ridan-to'g'ri javob; kamida 3 ta FAQ,
  sahifada ko'rinadi va `FAQPage` JSON-LD chiqadi.
- **GEO:** `BlogPosting` JSON-LD (author, datePublished, dateModified); faktlar faqat
  `company-facts.ts`dan; `/llms.txt` → `/llms-blog.txt` (so'nggi 100 maqola, avtomatik).
- **Ichki havola:** har maqola o'z klasterining `/xizmatlar/*` sahifasiga havola beradi
  (matn ichida + maqola oxirida "Xizmat haqida batafsil").

## Sifat qo'riqchisi (`src/lib/blog-autopilot/quality.ts`)

Bitta muammo bo'lsa ham e'lon qilinmaydi:

| Kod | Tekshiruv |
|---|---|
| BANNED_VERB | "yaratamiz", "yaratib beramiz", "yaratdik" |
| JAVON | "javon" (o'rniga polka / rasta) |
| FAKE_CLIENT | `src/lib/fabricated-clients.ts` ro'yxati |
| UNVERIFIED_NUMBER / INVENTED_STAT | mijoz/loyiha/yil raqami company-facts.ts dan farq qilsa; har qanday foiz |
| TOO_SHORT | 900 so'zdan kam |
| FAQ_MISSING / ANSWER_FIRST | FAQ < 3, javob-paragraf yo'q |
| NO_SERVICE_LINK | xizmat sahifasiga havola yo'q |
| CALQUE / NOT_LATIN | 3+ tarjima kalkasi iborasi; kirill aralashgan |
| TITLE_LENGTH / DESCRIPTION_LENGTH | 20–90 / 70–200 belgi |

Ohang tekshiruvi qoidalarga asoslangan (kalka iboralar ro'yxati) — u "tabiiy o'zbekcha"ni
to'liq kafolatlamaydi. Ro'yxatni `CALQUE_PHRASES`ga qo'shib boyiting.

## Secret'lar (faqat Workers)

```powershell
npx wrangler secret put CRON_SECRET
npx wrangler secret put GEMINI_API_KEY
npx wrangler secret put SANITY_API_WRITE_TOKEN   # Editor token, production
npx wrangler secret put TELEGRAM_BOT_TOKEN
npx wrangler secret put TELEGRAM_ADMIN_CHAT_ID   # yoki BLOG_TELEGRAM_CHAT_ID
npx wrangler secret put INDEXNOW_KEY             # 8–128 belgi, [a-zA-Z0-9-]
```

Ixtiyoriy: `BLOG_GEMINI_MODEL`, `GSC_SERVICE_ACCOUNT_JSON` (+ `GSC_SITE_URL`, masalan
`sc-domain:jonbranding.uz`).

**IndexNow:** kalit `/indexnow-key.txt` orqali tasdiqlanadi (protokol bo'yicha ochiq — bu
egalik isboti, sir emas). Bir so'rov Bing va Yandex'ga ketadi.

**Google:** sitemap ping 2023-yildan o'chirilgan, Indexing API faqat JobPosting/BroadcastEvent
uchun — blogga ishlatib bo'lmaydi. Ishlaydigan yo'l: Search Console API `sitemaps.submit`.
Sozlash: Google Cloud'da service account → JSON kalit → Search Console'da shu email'ni
mulkka **Owner** qilib qo'shing → JSON'ni `GSC_SERVICE_ACCOUNT_JSON` secret'iga qo'ying.
Sozlanmasa, Google sitemap'ni o'z jadvalida o'qiydi (sitemap.xml Search Console'da qo'shilgan bo'lishi kerak).

## Qo'lda ishga tushirish va sinov

```powershell
# faqat yozish va tekshirish, Sanity'ga hech narsa yozilmaydi:
curl.exe -H "Authorization: Bearer $env:CRON_SECRET" "https://www.jonbranding.uz/api/blog-agent?dryRun=1"
# aniq mavzu bilan, bugungi cheklovni chetlab:
curl.exe -H "Authorization: Bearer $env:CRON_SECRET" "https://www.jonbranding.uz/api/blog-agent?force=1&topic=Brendbuk%20nima"
```

Lokal: `npm run dev`, `.env.local`da yuqoridagi kalitlar, so'ng `http://localhost:9002/api/blog-agent?dryRun=1`.
To'liq zanjir testi (mock): `src/app/api/blog-agent/route.test.ts`.

## To'xtatish

1. **Tez (deploy'siz):** `npx wrangler secret put BLOG_AUTOPILOT` → qiymati `off`. Cron ishlaydi,
   lekin hech narsa yozmaydi. Qayta yoqish: `npx wrangler secret delete BLOG_AUTOPILOT`.
2. **To'liq:** `wrangler.jsonc`dagi `triggers.crons`ni `[]` qiling va deploy.
3. Yomon maqola chiqqan bo'lsa: Sanity Studio → post → Unpublish.

## Mavzu rejasi tugasa

9 klaster × (8 seed + 8 soha burchagi) ≈ 144 mavzu (~5 oy). Tugaganda avtomat to'xtaydi va
Telegram'ga xabar yuboradi — `topics.ts`ga yangi seed qo'shing.

## Muqova

Har bir maqola — eski ham, yangi ham — bitta uslubdagi tayyor muqova oladi: oq fon, siyoh belgi,
ko'k aksent, ichida matn yo'q. Rasm qo'lda tanlanmaydi va Sanity'ga yuklanmaydi.

- **Tanlash** (`src/lib/blog-cover.ts`): xizmat (`relatedService`, bo'lmasa sarlavhadagi kalit so'z)
  belgini beradi, slug — shu belgining 8 variantidan birini. Bir maqola har doim bir xil muqovada.
  Xizmati aniqlanmagan maqola `general` belgisini oladi. Sanity'dagi `image` maydoni e'tiborga olinmaydi.
- **Fayllar:** `public/images/blog-covers/{belgi}-{1..8}.png`, 1200x630 — sahifada ham, havola
  ulashilganda (OG / Twitter / JSON-LD) ham aynan shu fayl chiqadi.
- **Uslubni o'zgartirish yoki yangi xizmat qo'shish:** `scripts/generate-blog-covers.mjs`da belgi
  chiziladi, `node scripts/generate-blog-covers.mjs` barcha rasmlarni qayta chizadi, kalit
  `blog-cover.ts`dagi ro'yxatga qo'shiladi. `blog-cover.test.ts` ikkalasi mos kelishini tekshiradi.
- Telegram, Facebook va LinkedIn havola rasmini keshlaydi: eski maqolalar havolasida yangi muqova
  ular keshi yangilangach ko'rinadi.
