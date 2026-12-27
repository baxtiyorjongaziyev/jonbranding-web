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
     Sanity postlari, qoralamalar va blog-markdown-index.json ichidagi o‘zbekcha
     maqolalar bilan mavzu ID, mavjud qo‘llanma, sarlavha va slug bo‘yicha tekshiriladi)
  → Gemini (BLOG_GEMINI_MODEL, standart gemini-3.8-flash, 404/429/5xx da zaxira modellar) → JSON maqola
  → sifat va takroriy sarlavha tekshiruvi, o‘tmasa 1 marta qayta yozdiradi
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
| UNVERIFIED_NUMBER / INVENTED_STAT | mijoz/loyiha/yil raqami company-facts.ts dan farq qilsa; har qanday foiz (so'z bilan yozilsa ham), "3 soniyada" kabi raqam |
| WRONG_DURATION | ish muddati narxlar sahifasidagidan farq qilsa yoki "bir necha hafta" deyilsa (`official-durations.ts`) |
| GUARANTEE | natija, sotuv yoki patent chiqishini kafolatlash |
| GARBLED | model buzib yozgan so'z: "bo mezon", "ko mevalib" |
| RAW_HTML | matnda HTML teg |
| TOO_SHORT | 900 so'zdan kam |
| FAQ_MISSING / ANSWER_FIRST | FAQ < 3, javob-paragraf yo'q |
| NO_SERVICE_LINK | xizmat sahifasiga havola yo'q |
| CALQUE / NOT_LATIN | 3+ tarjima kalkasi iborasi; kirill aralashgan |
| TITLE_LENGTH / DESCRIPTION_LENGTH | 20–90 / 70–200 belgi |

Muddatlar qo'lda yozilmaydi: prompt ham, tekshiruv ham ularni `src/lib/sales-content/uz.ts` dan oladi.
Narxlar sahifasida muddat o'zgarsa, avtomat ham o'zi yangilanadi.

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

### Asosiy model: Cloudflare FLUX.2 klein 4B (2026-12-26)

Egasi 4B sinovini ma'qulladi. Mavjud **Blog covers with logo** Actions jarayoni har soat
10:23–20:23 (Toshkent) muqovasi yo'q maqolalarni 4B bilan chizadi, original logoni
ko'k yuzaning aynan markaziga bosadi va Sanity'ga joylaydi. Bitta ishga tushishda 10 tagacha.
Markazdagi joy yetmasa logo kichrayadi; markaz to'silgan yoki notekis bo'lsa rasm
rad etiladi. Logosiz muqova bu yo'l orqali e'lon qilinmaydi.

- Faqat bepul Workers hisobi: har generatsiyadan oldin Cloudflare subscriptions API
  to'liq tekshiriladi. Token uchun **Billing Read** va **Workers AI** ruxsatlari kerak.
  Pullik/noma'lum obuna, bo'lingan ro'yxat yoki tekshiruv xatosida generatsiya boshlanmaydi.
  Hech qanday tarif/obuna/kalit avtomatik o'zgartirilmaydi.
- Bepul 10 000 neyron/kun chegarasini Cloudflare hisob bo'yicha qo'llaydi; boshqa
  AI ishlari ham shu limitni sarflaydi. Tugaganda so'rov rad etiladi va navbat saqlanadi.
  Limit 00:00 UTC / 05:00 Toshkentda yangilanadi. 4B 1344×768 rasm ≈104.2 neyron
  (1 MP minimum, rasmiy narx sahifasi 2026-12-23). Bu hisob-kitob, haqiqiy metrikasi emas.
- 9B, OpenAI va Gemini rasm API'siga avtomatik o'tish yo'q. Worker'dagi eski
  BLOG_COVERS=api sozlamasi ham endi pullik rasm API'sini faollashtirmaydi.
- Tayyor Drive va qo'lda qo'yilgan rasmlar saqlanadi. 4B muqovasi coverSource=cloudflare-4b
  bilan belgilanadi; Drive belgisi to'qib yozilmaydi. Bitta asset barcha tarjimalarga
  qo'yiladi, qisman xatodan keyingi urinish uni qayta chizmaydi. Sanity revision sharti
  generatsiya paytida kelgan Drive yoki tahrirni bosib ketishdan himoya qiladi.
- Cache-only /api/revalidate orqali kesh yangilanadi; bu jarayon tashqi xabar yubormaydi.
- Kalitsiz logo sinovi: node --import tsx scripts/blog-cover-sync.ts --preview input.jpg output.jpg.
- Faqat billing/navbat tekshiruvi: node --import tsx scripts/blog-cover-sync.ts --cloudflare --dry-run.
  Bu rejim rasm generatsiyasi va Sanity yozuvlarini bajarmaydi.

Quyidagi obuna/API bo'limlari eski yo'llarning texnik ma'lumotlari; joriy asosiy yo'l yuqorida.

Har maqola fotosuratga o'xshash, bitta uslubdagi muqova oladi: yorug' fon, haqiqiy buyumlar,
bitta ko'k aksent, yozuv va odam yo'q. Rasmni ChatGPT (obuna) chizadi.

- **Asosiy yo'l — obuna, API emas (egasining qarori, 2026-12-23).** ChatGPT obunasi rasmni chizib Drive
  papkasiga saqlaydi, sayt o'sha yerdan oladi. Pullik rasm API'si o'zi ishga tushmaydi.
- **Yangi maqola:** 09:00 da chizma muqovada chiqadi; rasm papkaga tushgach o'sha kuni logo
  bosilib almashadi ("Muqovadagi logo"). Telegram xabaridagi "Muqova:" qatori shuni yoki yetishmayotgan secret nomini aytadi.
- **API rejimi (standart o'chiq):** `BLOG_COVERS=api` bo'lsa `attachCover` (`src/lib/blog-autopilot/cover.ts`)
  rasmni o'zi chizadi, eski maqolalardan 2 tadan oladi. Navbat: `OPENAI_API_KEY` bo'lsa OpenAI, keyin Gemini.
  Ikkalasi ham obunadan alohida to'lanadi; Gemini'ning bepul tarifida rasm limiti 0 (`429 ... limit: 0 on Free Tier`).
- **Drive'dan muqova (rassom agenti):** tashqi agent (masalan ChatGPT) rasm chizib Google Drive
  papkasiga `{slug}.jpg` (yoki png/webp) nomi bilan saqlaydi; GitHub Actions uni logo bilan Sanity'ga yuklaydi va
  `coverImage`ga qo'yadi (`src/lib/blog-autopilot/drive-covers.ts`). Worker'ning 11:00 va 13:00 dagi chaqiruvi
  (yoki `?covers=1`) — zaxira: 48 soat olinmagan rasmni logosiz qo'yadi va Telegram'da aytadi. **Drive rasmi doim ustun** —
  AI yoki chizma muqovani almashtiradi; fayl qayta chizilsa (yangi fayl yoki o'zgargan vaqt) muqova
  ham yangilanadi (`coverDriveFileId` belgisi). Slug'ga to'g'ri kelmagan nomlar javobda `unmatched`.
  - Sozlash: `BLOG_COVER_DRIVE_FOLDER_ID` — `wrangler.jsonc` `vars`da (papka "Jon Branding — Blog
    muqovalari", egasining Drive'ida) + `BLOG_COVER_SERVICE_ACCOUNT_JSON` secret'i
    (servis hisobining JSON kaliti); papka uning `client_email`iga **Viewer** qilib ulashiladi. Papka hozir
    `oisha-os-backup@jonbranding-85662071-ea38e` hisobiga ochiq — shu hisobning kaliti kerak.
    Kalitni qo'yish: GitHub Actions → **Blog cover Drive key -> Cloudflare** → Run workflow (GitHub'dagi
    `GOOGLE_SERVICE_ACCOUNT_JSON` ni avval papkada sinaydi, keyin Worker'ga to'g'ri nom bilan ko'chiradi).
  - **Umumiy `GOOGLE_SERVICE_ACCOUNT_JSON` ni Worker'ga qo'ymang:** `/api/content-agent` ham uni o'qiydi va
    Drive'dagi keyslarni tasdiqsiz e'lon qila boshlaydi.
  - Agent nima chizishini `GET /api/blog-covers/queue` dan oladi (ochiq): Drive'dan muqova olmagan
    maqolalar, har biriga `fileName` va `prompt`.
  - Nom qisqartirilgan bo'lsa ham topiladi (kamida 12 belgi va yagona maqola). Mos kelmagan yangi fayl va papka o'qilmagan holat egasiga Telegram'da aytiladi — jim o'tkazilmaydi.
  - **Tasdiqsiz chiqadi — egasining qarori (2026-12-14).** `AGENTS.md`dagi "Drive'dan olingan narsa
    avval tasdiqlanadi" qoidasidan faqat blog muqovasi uchun istisno: rasm darhol qo'yiladi, egasiga
    Telegram xabari boradi. Bu istisno matn, keys yoki boshqa Drive kontentiga taalluqli emas.
- **Muqovadagi logo (egasining talabi, 2026-12-23: original logo, ultra realistik).** Logoni rasm modeli chizmaydi
  (harflari buziladi). `prompt` har sahnada bitta bo'sh kobalt ko'k yuza so'raydi (`LOGO_SURFACE`),
  `src/lib/blog-autopilot/cover-logo.ts` uni topib, `public/assets/logos/logo-white.svg` ni perspektiva, mato donasi
  va soyasi bilan bosadi. API va kutubxona to'lovi yo'q.
  - Ishga tushishi: GitHub Actions → **Blog covers with logo** (`.github/workflows/blog-cover-logo.yml`), har soat
    10:23-20:23; GitHub cron soatlab kechikishi yoki tashlab ketishi mumkin. Darhol kerak bo'lsa — Run workflow (`dry_run` — sinov).
    Worker'da emas: bepul tarifda 10 ms CPU, bitta rasm esa ~0,1-0,4 soniya.
  - Rasm qo'yilgach jarayon `/api/blog-agent?covers=1&logo=…&plain=…` ni chaqiradi: Worker keshni yangilaydi va egasiga
    Telegram xabari yuboradi (Telegram kaliti Worker'da, GitHub'da yo'q).
  - Joy topilmasa rasm qo'yilmaydi, maqola navbatda qoladi va rassom qayta chizadi; 2-rasmda ham topilmasa logosiz chiqadi.
    Rad etiladi: qisman to'silgan yuza, cho'zinchoq tasma yoki rulon, buklama, logo ustidan o'tgan qattiq soya.
  - Bitta rasmni kalitsiz sinash: `npx tsx scripts/blog-cover-sync.ts --preview rasm.jpg natija.jpg`.
- **Bepul rassom sinovi (Cloudflare Workers AI, kuniga 10 000 neyron bepul).** GitHub Actions → **Blog cover trial
  (Cloudflare AI)**: FLUX.2 klein 9B va 4B bittadan rasm chizadi, natija artifact'da, saytga hech narsa yozilmaydi.
  Kod: `src/lib/blog-autopilot/cloudflare-image.ts`, `scripts/blog-cover-trial.ts`. `CLOUDFLARE_API_TOKEN` da
  "Workers AI" ruxsati kerak. Egasi sifatini ma'qullasa, muqova jarayoniga ulanadi.
- **Bitta 4B rasmi yoqmasa:** Actions → «Blog covers with logo» → Run workflow → `redo` ga maqola slug'ini yozing. Yangi
  rasm chiqmaguncha eskisi turadi; Drive va qo'lda qo'yilgan rasmga tegilmaydi. Logo 2,2 martadan ortiq yassilansa rasm rad etiladi.
- **Zaxira:** generatsiya ishlamasa yoki rasm hali yo'q bo'lsa — chizma muqova
  (`public/images/blog-covers/{belgi}-{1..8}.png`, `src/lib/blog-cover.ts`): xizmat belgini, slug
  variantni tanlaydi.
- **Faqat kodda turgan maqolalar** (`src/posts/`, Sanity'da `post`i yo'q) ham navbatga kiradi; rasmi Sanity'ning
  `blogCover` hujjatida saqlanadi (`src/lib/blog-static-covers.ts`). Istisno: `dokonga-nom-tanlash` — unda
  maqoladagi haqiqiy loyiha surati turadi. Manzili boshqa ruscha/inglizcha tarjima o'zbekchasining rasmini oladi.
- **Ulashish:** OG / Twitter / JSON-LD rasmi — o'sha muqova (Sanity surati 1200x630 qilib kesiladi).
  Telegram, Facebook va LinkedIn havola rasmini keshlaydi: eski havolalarda yangi rasm kesh
  yangilangach ko'rinadi.
- **API rejimi sozlamasi:** `BLOG_COVER_MODEL` — ustun model
  (`gpt-`/`chatgpt-` bilan boshlansa OpenAI navbatiga, aks holda Gemini navbatiga qo'shiladi). Uslub — `buildCoverPrompt` va `SCENES`.
- **Bitta rasm yoqmasa:** Sanity Studio'da postning "Blog cover (auto)" maydonini o'chiring —
  chizma zaxira qaytadi; yoki o'sha maydonga o'z rasmingizni yuklang, yoxud Drive'dagi faylni almashtiring.
- Chizma zaxirani qayta chizish: `node scripts/generate-blog-covers.mjs`.
