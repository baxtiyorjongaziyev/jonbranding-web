# AGENT_EXPERIENCE — jonbranding-web

Tekshirilgan tajribalar. Har bir yozuv aniq buyruq yoki xato bilan tasdiqlangan.

**O'qish:** ish boshida `Belgi` qatorlarini ko'zdan kechiring, vazifangizga mosini oching.
Hosting va Cloudflare tuzoqlari bu yerda emas, `docs/KOCHISH.md` da.

**Yozish:** xato ildizi topilib, tuzatish tekshirilgandan keyin. Uch qator shart:

- **Belgi:** qaysi ish yoki alomatda esga olish kerak
- **Saboq:** nima qilish kerak
- **Dalil:** commit, PR, test yoki xato matni

Dalilsiz yoki faqat bir martalik holatga tegishli saboq yozilmaydi. Takror bo'lsa mavjud yozuvni
yangilang, eskirganini o'chiring. Test bilan ushlab bo'ladigan xatoga avval test yozing.

## Saboqlar

### Portfolio sahifasi JavaScriptsiz ochilganda yuklanish belgisi qoladi

- **Belgi:** HTML ichida havolalar va rasm manzillari bor, rasm ham yuklangan. Brauzerda esa faqat yuklanish belgisi ko‘rinadi.
- **Saboq:** Oqim bilan kelgan HTML `hidden` ichida qolishi mumkin. Oldindan yaratiladigan ro‘yxatda ortiqcha `loading.tsx` chegarasini olib tashlang. Testda rasmning haqiqiy balandligi, ustidagi bosish nuqtasi va ichki sahifaga o‘tishni tekshiring.
- **Dalil:** `tests/portfolio-gallery.spec.ts`, `javaScriptEnabled: false`. 320 px ekranda birinchi muqova avval 0 px balandlikda edi. Portfolio chegarasi olingach 280 × 187 px bo‘ldi. Chromium va WebKit’da to‘rt tilda birinchi loyiha sarlavhasi ochildi (2026-12-30).

### WebKit’da mahalliy production sinovi — 2026-12-30
- **Belgi** — WebKit’da bosh sahifa mahalliy HTTP serverdan uslubsiz ochiladi yoki chatni bosganda sahifa qayta yuklanadi. Chromium’da shu kod ishlaydi.
- **Saboq** — production javobidagi `upgrade-insecure-requests` sababli WebKit ichki fayllarni HTTPS orqali so‘radi. Faqat sahifa so‘rovlarini Playwright’da qayta yo‘naltirish yetmaydi. Service worker keyingi JS fayllarini o‘zi oladi. Mahalliy serverga sinov uchun HTTPS orqali kiring. Sertifikatga berilgan istisnoni faqat shu sinov bilan cheklang. Jonli saytda ham qayta tekshiring.
- **Dalil** — 320 × 568 da avval `SSL connect error`, so‘rovlar yo‘naltirilgach `ChunkLoadError: Loading chunk 3148 failed` va statik fayllar uchun 503 olindi. Mahalliy HTTPS orqali WebKit’da to‘rt tilda chat, yopish va maslahat tugmalari ishladi. #607 jonli versiyasida ham shu amallar o‘tdi.

### Bosh sahifani oxirigacha surish sinovi — 2026-12-30
- **Belgi** — `homepage-responsive.spec.ts` da matn uzunligi ba’zan 1 000 belgidan kam chiqadi. Qo‘lda surilganda bo‘limlar ko‘rinadi.
- **Saboq** — sahifada silliq surish yoqilgan. Har 60 ms da yangi manzil berish oldingi harakatni to‘xtatadi. Sinovda `behavior: 'instant'` bilan qadamlang, brauzer chizishini kuting, ko‘ringan matn va enni har qadamda tekshiring. `content-visibility: auto` ishlatilganida `innerText` bir o‘qishda barcha bo‘limlarni qamramaydi.
- **Dalil** — #602 dan keyin 375 × 812 da oxirgi 11 571 px manziliga buyruq berilganda `scrollY` 479 px edi. Matn 647 belgi chiqdi. Jonli sahifani qadamlar bilan tekshirganda 12 ta bo‘lim ko‘rindi va 3 966 belgi o‘qildi. Test 1 000 belgilik talabni saqlaydi va pastki panelga yetishni ham tekshiradi.

### JavaScript o‘chirilgan brauzerda portfolio rasmlari — 2026-12-30
- **Belgi** — Playwright’da `javaScriptEnabled: false` bilan `page.waitForFunction` kutish vaqti tugaydi, holbuki `noscript` ichidagi rasmlar ochilgan.
- **Saboq** — rasm holatini test jarayonidan `expect.poll` va `locator.evaluateAll` bilan qayta o‘qing. Har bir rasm uchun `complete` va `naturalWidth > 0` ni tekshiring. Sahifa ichida ishlaydigan kutish sikliga tayanmang.
- **Dalil** — #602 chiqqach, birinchi tekshiruv 13 soniyada tugamadi. Takroriy tekshiruvda ayni sahifada tashqaridan 162 ms ichida 374, 1 600, 1 280 va 374 px o‘qildi, lekin `page.waitForFunction: Timeout 8500ms exceeded` qaytdi. Tashqi tekshiruv to‘rtta tilda ham o‘tdi.

### Videoni oldinga o‘tkazish — 2026-12-30
- **Belgi** — MP4 mahalliy serverda ishlaydi, jonli saytda boshidan o‘ynaydi, lekin o‘rtasiga o‘tkazilganda qaytadan boshlanadi yoki kutib qoladi.
- **Saboq** — Cloudflare Workers statik fayllarida `Range` so‘rovi butun faylni 200 bilan qaytarishi mumkin. Audio va video uchun Worker’ni birinchi chaqiring. 206, Content-Range hamda so‘ralgan baytlarni bevosita tekshiring.
- **Dalil** — #588 chiqqanida Sherbek roligiga `bytes=0-63` so‘rovi butun 16 335 089 baytni qaytardi. Tuzatishdan keyin `wrangler dev` da birinchi ikki bayt, o‘rta bo‘lak, oxirgi 40 bayt va chegaradan tashqari so‘rov sinaldi. `src/lib/media-range.test.ts` bu holatlarni qamraydi.

### Slaydlar va kamaytirilgan harakat — 2026-12-29
- **Belgi** — tizimda harakatni kamaytirish yoqilganda bosh sahifadagi slayd boshqaruvi birinchi ochilishda React hydration xatosi bilan qayta chiziladi.
- **Saboq** — server va brauzer bir xil tugmalarni chizsin. Pauza tugmasini `prefers-reduced-motion` orqali yashiring. Slaydni avtomatik almashtirishni ham o‘chiring.
- **Dalil** — `tests/p0-p1-regression.spec.ts` ichidagi `reduced motion keeps manual slide controls` sinovi. Tuzatishdan oldin to‘rtta tilda `Hydration failed` xatosi kuzatildi. Keyin to‘rtta tilning sakkiztadan ekran kengligida xato takrorlanmadi.

- **Belgi** — rozilik berilmasdan GA4 so‘rovi chiqadi yoki ichki o‘tishda qayta `config` chaqiriladi (2026-12-26).
- **Saboq** — Google tegini bir marta yuklang. History kuzatuvi yoqilgan bo‘lsa, React ichida GA4’ni qayta sozlamang. DataLayer, mijoz identifikatori va serverdagi Measurement Protocol uchun ham rozilikni tekshiring.
- **Dalil** — `client-enhancements.test.tsx`, `ga-consent-regression.test.ts`, `analytics-delivery.test.ts` va `website-response-security.test.ts`.

- **Belgi:** Sanity'ga rasm yuklash `Request body must be a string, buffer or stream, got object` bilan yiqiladi (2026-12-24).
- **Saboq:** `assets.upload` ga `Blob` emas, `Buffer` bering: Node'dagi `@sanity/client` Blob'ni rad etadi. Yuklashni soxta `upload` bilan emas, haqiqiy mijoz va lokal server bilan sinang.
- **Dalil:** GitHub Actions run 51541864859, `src/lib/blog-autopilot/asset-upload.test.ts`.

- **Belgi:** public ichidagi PDF ochilganda til prefiksi qo‘shilib, manzil topilmaydi (2026-12-20).
- **Sabab:** /downloads/ yo‘li src/middleware.ts dagi lokalizatsiya qoidasiga tushadi. /assets/ Next va Cloudflare tomonidan statik fayl sifatida beriladi.
- **Dalil:** PR #517, src/proxy.test.ts dagi to‘rt til va cookie holatlari, wrangler.jsonc dagi run_worker_first ro‘yxati.

- **Belgi:** blog yoki LinkedIn avtomati `SyntaxError: Bad control character in string literal in JSON` bilan to‘xtaydi (2026-12-20).
- **Sabab:** Gemini `responseMimeType: application/json` bilan ham satr ichida xom yangi qator yoki tab qoldirishi mumkin; `JSON.parse` buni rad etadi.
- **Yechim:** LLM javobini to‘g‘ridan-to‘g‘ri `JSON.parse` qilmang — `parseLlmJson` (`src/lib/llm-json.ts`) ishlating, u satr ichidagi boshqaruv belgilarini qochirib qayta o‘qiydi.
- **Dalil:** `src/lib/llm-json.test.ts`.

- **Belgi:** blog avtomati avval qo‘llanma yozilgan savolni yana tanlaydi (2026-12-20).
- **Saboq:** blog ikki manbadan yig‘iladi. Avtomat faqat Sanity’ni tekshirgan. Endi `src/app/api/blog-agent/route.ts` Markdown indeksini ham tekshiradi. Avvalgi qo‘llanmalar `GUIDE_BY_TOPIC` orqali mavzuga bog‘langan.
- **Dalil:** `src/lib/blog-autopilot/blog-autopilot.test.ts` va `src/app/api/blog-agent/route.test.ts` mavjud mavzu, takroriy sarlavha va manzil to‘qnashuvini tekshiradi.

### Gemini modeli yopilishi
- **Belgi:** kodda Gemini chaqiruvi bor yoki `Gemini API 404` / `503` chiqdi.
- **Saboq:** bitta modelga tayanmang. 404, 429 va 5xx da keyingi modelga o'ting, xatoda har model statusini ko'rsating. Namuna: `src/lib/blog-autopilot/generate.ts`.
- **Dalil:** `83f2f3dc` (#418, `gemini-2.5-flash` 404), `c9154ff0` (#424, uch model 503).

### Drive muqovalari jim turishi
- **Belgi:** Drive papkasida tayyor blog muqovalari bor, saytda esa hamma maqola chizma muqovada.
- **Saboq:** secret yo'q bo'lsa Drive o'qish jim o'tkazib yuborilardi. Endi Telegram xabari yetishmayotgan nomni aytadi. Kalit alohida: `BLOG_COVER_SERVICE_ACCOUNT_JSON`. Umumiy `GOOGLE_SERVICE_ACCOUNT_JSON` Worker'ga qo'yilmasin — `content-agent` ham uni o'qiydi va keyslarni tasdiqsiz e'lon qiladi.
- **Dalil:** 2026-12-23: papkada 22 ta rasm, Sanity'da `coverImage` 0 ta, Worker secret'lari ro'yxatida Drive kaliti yo'q. Test: `src/app/api/blog-agent/route.test.ts`, `src/lib/blog-autopilot/drive-covers.test.ts`.

### Blog posti Cloudflare'da ko'rinmasligi
- **Belgi:** `src/posts` dagi markdown qo'shildi yoki o'zgardi.
- **Saboq:** Worker `src/posts` ni diskdan o'qiy olmaydi. `src/lib/blog-markdown-index.json` ham yangilanishi shart.
- **Dalil:** `src/lib/blog-feed.test.ts` dagi disk-paritet testi.

### Texnik xabar sotuv guruhiga tushishi
- **Belgi:** Telegram'ga xato yoki texnik bildirishnoma yuboriladi.
- **Saboq:** `TELEGRAM_CHAT_ID` sotuv guruhi, unga zaxira sifatida qaytmang. Alohida xato chati bo'lmasa, faqat logga yozing.
- **Dalil:** `src/app/api/report-error/route.ts`, `docs/DEV_LOG.md` 2026-11-14 yozuvi.

### `<Image fill>` ko'rinmasligi
- **Belgi:** rasm chiqmaydi, `naturalWidth` 0, o'ram balandligi 0px.
- **Saboq:** `fill` rasm o'ramiga aniq balandlik bering. `items-center` flex ichida `h-full` 0 ga tushishi mumkin, lazy rasm esa yuklanmay qoladi.
- **Dalil:** `src/components/credentials/certificate-card.tsx`, `docs/DEV_LOG.md` dagi "Patent rasmlari ko'rinmayapti" yozuvi.

### Sanity galereya URL'lari
- **Belgi:** GROQ so'rovida rasmlar massivi yoki Sanity rasmi sekin ochiladi.
- **Saboq:** GROQ'da massivga matn qo'shmang (`images[].asset->url + "?w=..."`). URL'ni xom oling, parametrni `optimizeSanityUrl` bilan bering.
- **Dalil:** `ae4ee9c7`, `src/lib/portfolio-presentation.ts`.

### CI'dan o'z API'mizga so'rov
- **Belgi:** GitHub Actions `jonbranding.uz/api/*` ni chaqiradi.
- **Saboq:** `www` manzilini ishlating. Cloudflare 403 qaytarsa, `workers.dev` manziliga qayta uring.
- **Dalil:** `e99172e8`, `.github/workflows/amocrm-keepalive.yml`, `scripts/post-deploy-smoke.mjs`.

## 2026-11-09 — GitHub PR va Dependabot

- ✅ **Ishladi:** Dependabot alertlarini to'liq ro'yxat olish —
  `gh api -H "Accept: application/vnd.github+json" "repos/OWNER/REPO/dependabot/alerts?state=open&per_page=100" --paginate`.
  PowerShell'da `&` uziladi; shuning uchun buyruqni Node `execSync` ichida bajarish ishonchli.
- ✅ **Ishladi:** PR'dagi CodeQL `FAILURE` sababini ko'rish —
  `gh api "repos/OWNER/REPO/check-runs/<id>/annotations"`. `services/case-reels/scripts/lib/telegram.test.ts` dagi eski ogohlantirish PR #400 kodi bilan bog'liq emas.
- ✅ **Ishladi:** Draft PR'ni merge qilish — `gh pr ready <n>`, keyin `gh pr merge <n> --squash --delete-branch`.
- ❌ **Ishlamadi:** `npm audit --json > audit.json` — PowerShell UTF-16 yozadi, `JSON.parse` xato beradi.
- ✅ **Yechim:** Node ichida `execSync('npm audit --json')`, xato bo'lsa `e.stdout`, keyin `JSON.parse`.
- ✅ **Ishladi:** Eski fayl versiyasini olish — `git show <rev>~1:path` (`^` PowerShell/cmd orqali uziladi).
- ➡️ **Qoida:** Vercel statusi `failure` va URL `vercel.com/knowledge/why-is-my-account-deployment-blocked` bo'lsa — bu account/billing bloki, kod xatosi emas; repo'da tuzatib bo'lmaydi.
- ➡️ **Qoida:** Dependabot holatini har doim default branch bo'yicha tekshir: `state=open` 0 bo'lsa, masala yopilgan.

## 2026-12-15 — Yangi API yo'li production'da 404

- **Belgi:** yangi `/api/...` lokalda ishlaydi, production'da `404 {"ok":false,"error":"not_found"}` (Next 404 emas — JSON).
- **Sabab:** `src/lib/website-edge-guard.ts` dagi ruxsat ro'yxati (`knownRoutes` / `browserPosts`). Ro'yxatda yo'q yo'l Next'ga yetib bormaydi. `/api/trademark-classes` (PR #466) shunday tushib qolgan, patent kalkulyatorida "Tavsiya hozir ishlamadi" chiqqan.
- ✅ **Yechim:** yo'lni ro'yxatga qo'shish (brauzer POST bo'lsa `browserPosts` + kirish tekshiruvi).
- ➡️ **Qoida:** `website-edge-guard.test.ts` endi `src/app/api/**/route.ts` ni aylanib chiqadi — ro'yxatga qo'shilmagan yo'l CI'ni yiqitadi.

## 2026-12-15 — O'zbekcha sahifada til `xizmatlar` bo'lib ketdi

- **Belgi:** funksiya /ru/... sahifada ishlaydi, o'zbekcha (prefikssiz) sahifada darhol xato beradi.
- **Sabab:** til `usePathname().split('/')[1]` dan olingan; o'zbekcha URL'da prefiks yo'q, shuning uchun til `xizmatlar` bo'lib, API'dagi `z.enum` so'rovni 400 bilan rad etgan. Patent kalkulyatorida "Tavsiya hozir ishlamadi" shu sababdan edi (model ishlab turgan).
- ✅ **Yechim:** birinchi bo'lak `uz/ru/en/zh` dan biri bo'lmasa — `uz`; API til maydonini qat'iy rad etmaydi.
- ➡️ **Qoida:** pathname'dan til olinganda doim ro'yxat bilan tekshiring; xatoni ham o'zbekcha, ham /ru sahifada sinab ko'ring.

### React #418 — 2026-12-17
- **Belgi:** /, /narxlar, /xizmatlar va /xizmatlar/veb-sayt yuklanganda davriy HTML hydration xatosi.
- **Dalil:** Playwright React r4 trace: style → head → html, DOM tuguni google_tags_first_party skripti. Fon qoidasini globals.css ga ko‘chiring, head ichida pozitsiyaga bog‘liq style qoldirmang.

- **Belgi:** Invalid redirect value (2026-12-17, production Telegram failure alert). Cloudflare Workers rejected redirect:error before network. Use manual, check response.ok, never follow credentials across origins.

### Workers fetch redirect
- **Belgi:** Node OAuth works but Workers returns Portfolio queue failed before the request. Run 50280252781.
- **Sabab:** workerd rejects redirect error. Reproduced with Miniflare and the portfolio queue module.
- **Yechim:** Use manual and check response.ok before processing OAuth and Firestore responses. Never follow redirects with credentials.

### JSON-LD HTML'da yo'q — 2026-12-23
- **Belgi:** brauzerda JSON-LD bor, `curl` olgan HTML'da `<script type="application/ld+json">` 0 ta.
- **Sabab:** `next/script` (`<Script>`) App Router'da tegni faqat brauzerda qo'shadi; JS ishlatmaydigan botlar uni ko'rmaydi. Next.js hujjati JSON-LD uchun oddiy `<script>` ni tavsiya qiladi.
- **Saboq:** JSON-LD'ni oddiy `<script>` bilan, `<head>` da emas, `<body>` ichida bering (yuqoridagi React #418).
- **Dalil:** production'da `/`, `/narxlar`, `/blog/...` HTML'ida 0 ta edi; `src/lib/crawlable-markup.test.ts` qo'riqlaydi (`/uz/...` ichki havolalarni ham).

### SonarCloud asosiy tarmoqda qizil — 2026-12-23
- **Belgi:** PR tekshiruvlari yashil, lekin `main` da "Quality Gate failed": yangi kodda ishonchlilik C, takror kod 3% dan ko'p.
- **Sabab:** `main` bahosi 2026-11-25 dan beri yig'ilgan butun yangi kod bo'yicha chiqadi. Bitta BUG bahoni C ga tushiradi, bir xil shakldagi uzun matn massivlari takror hisoblanadi (satr qiymatlari farq qilsa ham).
- **Saboq:** yangi kod muammolarini `api/issues/search?sinceLeakPeriod=true` bilan oling, `inNewCodePeriod=true` e'tiborsiz qoldiriladi. Uzun sahifa matnlarini komponentda emas, JSON'da saqlang. `widget-eng-muhim/widget.js` dagi S2703 ni "tuzatmang": `widget = {` format talabi.
- **Dalil:** 868 ta takror qatordan 507 tasi 7 ta faylda edi.

### Maqolada HTML kod bo'lib ko'rindi — 2026-12-24
- **Belgi:** blog maqolasida `<div style=...>`, `<script>` yoki tugma kodi matn bo'lib chiqadi.
- **Sabab:** Portable Text HTML'ni bilmaydi: markdown ichidagi teg oddiy `block` matniga tushib, ekranda ko'rinadi. Den Aroma keysida 5 ta blok shunday edi.
- **Saboq:** video uchun alohida qatorga Vimeo havolasini yozing (`src/components/blog/article-body.tsx` uni pleyerga aylantiradi). `content-integrity.test.ts` `src/posts` dagi HTML'ni ushlaydi.

### Lug'atdagi "o'lik" kalit HTML'ga tushadi — 2026-12-24
- **Belgi:** ekranda yo'q da'vo ("100% pul qaytarish") sahifa manbasida bor.
- **Sabab:** `dictionary.atelier` kabi butun bo'lim klient komponentga prop bo'lib berilsa, Next uning hamma kalitini RSC ma'lumotiga yozadi.
- **Saboq:** ishlatilmaydigan kalitni lug'atdan o'chiring. O'chirishdan oldin destrukturizatsiyani ham qidiring (`const { faq } = dictionary`): `getDictionary` `any` qaytaradi, `tsc` buni ko'rmaydi, faqat test ko'rsatdi.

### 4B muqovasida logotip pastga siljishi (2026-12-26)
- **Belgi:** ko‘k varaq bo‘sh bo‘lsa ham logo markazdan pastga tushadi.
- **Saboq:** katta logotipga joy qidirishni markazdan siljishdan ustun qo‘ymang. Kobaltning yorug‘likdagi donalari 203° hue chegarasidan pastga tushishi mumkin: bu maskada soxta teshiklar hosil qiladi. 195° minimum bilan markazda kichraytirish yoki rasmni rad etish ishlatiladi.
- **Dalil:** 17904171985 artifact’dagi original 4b.jpg bilan lokal preview markazga tushdi; cover-logo.test.ts — daylight hue va centre-shadow regressiyalari.

### Xizmat sahifalari 4 tilli i18n parity (2026-12-28)
- **2026-12-29, logotip:** [#577 dan keyingi sinov](https://github.com/baxtiyorjongaziyev/jonbranding-web/actions/runs/52504476196/job/162434458079) 8 ta savol o‘rniga 6 ta topdi. `src/locales` da tarjimalar bo‘lsa ham, sahifa inglizcha va xitoycha savollarni `src/lib/service-pages/i18n/{en,zh}/logo.json` dan oladi. Yangi savollarni ikkala faylga ham kiriting va `i18n/index.test.ts` ni ishga tushiring.
- **Belgi:** `i18n/index.test.ts` brandbook bo‘yicha `faqs` uzunligi 7 kutdi, tarjimada 4 chiqdi.
- **Sabab:** `en/zh` JSON va `ru/*.ts` ga uz manbadagi keyingi 3 ta FAQ tarjima qilinmagan; sahifa ishlayvergan, test faqat sanoqni ushlaydi.
- **Saboq:** xizmat matni `uz` da o‘zgarsa, `src/lib/service-pages/i18n/index.test.ts` ni darhol yugurtiring va `ru/en/zh` da massiv uzunliklari hamda kalitlar mosligini tekshiring.
- **Saboq:** `verify:fast` parallel yuklamada aloqasiz testlarda 5s timeout berishi mumkin; o‘sha `FAIL` fayllarni yakka `npx vitest run <files>` bilan qayta tekshiring.
- **Dalil:** ru/brandbook.ts + en/zh brandbook.json ga 3 ta FAQ qo‘shilgach, `index.test.ts` 15/15 o‘tdi; verify:fast dagi 6 ta timeout fayl yakka holatda 32/32 o‘tdi.

### Forma "yuborilmadi" deydi, lekin sabab mijozda emas (2026-12-29)
- **Belgi:** to'g'ri to'ldirilgan ariza xato bilan tugaydi: `POST /api/submit-form` 403 `reload_required` yoki brauzer 15 soniyada kutishni to'xtatadi.
- **Sabab:** forma sessiyasi 6 soat yashaydi va IP'ga bog'langan (Wi-Fi'dan mobil internetga o'tish yetarli); server esa sekin CRM va analitikani oxirigacha kutardi.
- **Saboq:** ariza formalari `fetch` emas, `postLead` (`src/lib/lead-request.ts`) orqali yuborsin. Serverda ariza bitta kanalga yetgach javob kutmasin, qolgan ish `keepAlive` bilan tugasin.
- **Dalil:** `lead-request.test.ts` va `slow-crm.test.ts`; `slow-crm.test.ts` dagi 2 ta holat eski kodda yiqiladi.

### 2026-12-30 — Mahalliy audio manzili va til yo‘naltirishi

- **Belgi:** Sanity fayli ishlaydi, `public/audio` dagi nusxasi esa brauzerda `NotSupportedError` beradi.
- **Saboq:** Avval so‘rovning HTTP holatini ko‘ring. Middleware til prefiksini qo‘shib yuborsa, audio papkasini statik video va pleyer kabi matcher'dan chiqaring.
- **Dalil:** `/audio/sevara-holmanova.ogg` mahalliy sinovda 404 qaytardi. `audio/` istisnosidan so‘ng 375 va 1280 px da uchala audio ham ijro etildi. `src/proxy.test.ts` to‘rt tildagi so‘rovlarni qamraydi.

## 2026-12-30 — Statik matn fayllari

- **Belgi:** Lokal muhitda manba va litsenziya havolalari ochiladi, Cloudflare’da esa 404 chiqadi.
- **Saboq:** Mahalliy faylni tekshirish bilan birga uning Git ro‘yxatida borligini ham tekshiring. Muayyan faylga istisno qo‘ying va toza nusxadagi testda faylni ochib ko‘ring.
- **Dalil:** 8abe98f9 da pleyer skripti 200, ikki matn fayli 404 qaytardi. `git check-ignore -v` ikkisi uchun ham `.gitignore:36:*.txt` ni ko‘rsatdi. `src/proxy.test.ts` endi ikkala fayl va havolalarni ham o‘qiydi.

## 2026-12-30 — Video va loyihalarni birinchi bosishda ochish

- **Belgi** — Bosh sahifa endi ochilganida asoschi videosini bossangiz, ba’zan hech nima bo‘lmaydi.
- **Saboq** — Asoschi havolasini bosh sahifa bilan birga yuklang. JavaScript tayyor bo‘lguncha havola to‘g‘ridan-to‘g‘ri MP4 faylini ochadi. Keyin pleyer sahifa ichida ochiladi. To‘g‘ridan-to‘g‘ri havolasi bo‘lmagan sharh va taqqoslash tugmalarini o‘z bo‘limining hodisalari tayyor bo‘lganda ko‘rsating. Dastlabki HTML’da rasm joyini saqlang.
- **Dalil** — 1366 px da birinchi bosish ikki marta javobsiz qoldi. Sahifa yuklangan paytda tugma hodisasi hali ulanmagan edi. Tuzatishdan so‘ng 390 va 1366 px da 45,87 soniyalik rolik birinchi urinishda ochildi. `tests/p0-p1-regression.spec.ts` havolani JavaScriptsiz, ijroni esa birinchi bosish va fokusni qaytarish bilan tekshiradi. #595 da `/#oldin-keyin` sinovi dastlab ketma-ket o‘n marta yiqildi. Jonli sahifada bosish hodisasi tinglovchidan oldin kelganini vaqt yozuvi ko‘rsatdi. Xuddi shu holat `/otzivlar` da skriptni 300 va 650 ms kechiktirganda takrorlandi. `media-controls.test.tsx` ikkala holatni tekshiradi. Tuzatishdan so‘ng mobil tanlash va surish 10/10 o‘tdi.

## 2026-12-30 — Ovozli sharhlar va WebKit

- **Belgi** — OGG/Opus sharh Chromium’da ishlaydi, lekin ayrim WebKit brauzerlarida audio element `MEDIA_ERR_SRC_NOT_SUPPORTED` (4) bilan to‘xtaydi. HTTP 200 yoki 206 chiqishi audioni eshitish mumkinligini tasdiqlamaydi.
- **Saboq** — Asl OGG yozuvga aynan o‘sha ovozning MP3 nusxasini ikkinchi `source` sifatida bering. Brauzer formatni o‘zi tanlaydi. WebKit ayrim hollarda `preload="none"` bo‘lganda ham faylni so‘raydi. Manbalarni tinglash bosilganda ulang va HTTP serverida kelgan so‘rovlarni tekshiring. Studio’dagi yangi faylga avvalgi yozuvning zaxira nusxasini biriktirmang. Yangi sharhlar uchun MP3 tavsiya etiladi.
- **Dalil** — Ikkala WebKit profilida ham uchta OGG xato qaytardi. `tests/p0-p1-regression.spec.ts` uchala yozuvni OGG so‘rovini to‘xtatib sinaydi. `src/lib/data/testimonials-media.test.ts` to‘rt tildagi zaxira yozuvlarni va Sanity’da audio almashtirilishini tekshiradi.

## 2026-12-30 — Aylana video yuklanishidagi muqova

- **Belgi** — Sekin tarmoqda mijozning muqovasini bosgandan keyin MP4 ochilguncha bo‘sh qora doira ko‘rinadi. Birinchi so‘rov xato qaytarsa, qayta bosish ham ishlamasligi mumkin.
- **Saboq** — Kartochkadagi portretni ayni kadr va fokus bilan shaffof freym tagida saqlang. Videoni birinchi kadr yetib kelganda ko‘rsating. Xatodan keyin qayta yuklashni media xato holati bilan ham tekshiring. Harakatni kamaytirish sozlamasini hisobga oling.
- **Dalil** — `tests/p0-p1-regression.spec.ts` da MP4 javobini ushlab turish hamda 503 dan so‘ng bir marta bosib qayta ochish tekshiriladi. 375 px da oltita va 1280 px da ikkita tanlangan muqova yuklanish vaqtida asl rasmlar bilan mos keldi.

## 2026-12-30 — Telegram videosida tez surish va pauza

- **Belgi** — Aylana chizig‘ini tez surib qo‘yib yuborgach, keyingi tegish ba’zan pauza yoki yopish tugmasiga yetmaydi. Oddiy bosish va sekin harakat ishlaydi.
- **Saboq** — Chromium tez surishni sahifani inersiya bilan aylantirish sifatida davom ettirishi mumkin. Faqat aylana chizig‘ida bir barmoq bilan vaqtni surayotgan paytda `touchmove` uchun brauzerning standart amalini to‘xtating. Butun sahifadagi harakatni cheklamang.
- **Dalil** — 375 px da brauzer `touchend` hodisasini uzatdi, `click` kelmadi. `tests/p0-p1-regression.spec.ts` dagi tez surish sinovi avval pauza tekshiruvida to‘xtadi. Tuzatish sinovida 320, 375, 430 va yotiq 812 px da vaqtni yarmiga, choragiga, boshiga va oxiriga o‘tkazish, pauza hamda yopish ishladi.

## 2026-12-30 — Saytdagi maqola Studio’da yo‘q

- **Belgi** — Maqola saytda ochiladi. Sanity’da sarlavhasi bo‘yicha topilmaydi. Eski ko‘chirish buyrug‘ida `ERR_MODULE_NOT_FOUND` chiqadi.
- **Saboq** — Hujjatlar sonidan tashqari har bir til va manzil juftligini solishtiring. `@/` yo‘llari ishlatilgan modulni `node --import tsx` bilan ishga tushiring. Oddiy `node` ham talab qilinadigan umumiy modulga Next.js yo‘llarini kiritmang. Uni alohida jarayonda ham sinang. Matn, jadval, asl havolalar, muqova hamda nashr sanasini tahrirlanadigan nusxaga solishtiring. Qoralama bo‘lsa uning ustidan yozmang.
- **Dalil** — Saytdagi 109 ta Markdown yozuvidan 97 tasi Sanity bilan mos edi. Uchta maqolaning to‘rt tildagi 12 ta nusxasi faqat saytda edi. Dastlabki skript `portable-text.ts` ichidagi `@/lib` yo‘lini topmadi. Yangi sinov 12 yozuvning barchasida matnlar, havolalar va jadval kataklarini tekshiradi.

### 2026-12-30 — Bo‘lim havolasi sahifa boshida qolishi

- **Belgi** — Telefonda `/#oldin-keyin` yoki `/#home-inquiry` ni yangi oynada ochganda manzil to‘g‘ri, lekin sahifa tepasida qoladi. Keyingi bosishda ishlaydi.
- **Saboq** — Brauzer manzilni tekshirganida oqimda kelayotgan bo‘lim hali yashirin bo‘lishi mumkin. Bo‘lim ochilib, galereya balandligi aniqlangach dastlabki manzilga to‘g‘rilang. Foydalanuvchi sahifani boshqara boshlagan zahoti kuzatishni to‘xtating.
- **Dalil** — 375 px sinovda ikkala manzil uchun ham dastlab `scrollY=0` edi. Tuzatishdan so‘ng ikkala bo‘lim ham yuqoridan 192 px joyda ochildi. `tests/p0-p1-regression.spec.ts` ikkala havolani ham yangi sahifada sinaydi.

### 2026-12-30 — Profil nomi va havolasi farq qilishi

- **Belgi** — Havola to‘g‘ri profilni ochadi, ammo mijoz ekrandagi nomni qidirsa boshqa hisob chiqadi. Telefonni paneldan yangilaganda eski qiymat ayrim sahifalarda qoladi.
- **Saboq** — Ekrandagi nomni tasdiqlangan profil havolasidan oling. Menyu, mobil tugmalar, aloqa sahifasi, taqdimot va qidiruv tizimlari uchun bir xil e’lon qilingan kontaktlarni ishlating. Portfolio kanaliga yozish tugmasini bog‘lamang.
- **Dalil** — 2026-12-29 22:22 UTC kuni to‘rt tildagi aloqa sahifalarida yozuv `@jonbranding.uz`, havola esa `@jon.branding` profiliga tegishli edi. `site-contact-context.test.tsx` barcha tillar uchun telefon, profil, mobil tugmalar, SEO va ochiq ma’lumot faylini tekshiradi. #595 da sayt yig‘ildi, lekin `node scripts/migrate-settings-to-sanity.mts` yangi `@/data/home-page.json` yo‘lida `ERR_MODULE_NOT_FOUND` qaytardi. LinkedIn manzilini qolgan kontaktlar yoniga olgach `contacts.test.ts` dagi alohida Node sinovi va yozishsiz ko‘chirish tekshiruvi o‘tdi.

### 2026-12-30 — Mobil taqqoslash va sinovdagi avtomatik surish

- **Belgi** — `/#oldin-keyin` ochilganda tanlash tugmalari ishlaydi, ammo darhol keyingi surish tasvirga tegmay qoladi. 375 × 812 ekran, Chromium va sekinlashtirilgan protsessorda harakat beqaror.
- **Saboq** — `locator.tap()` ko‘rinayotgan elementni ham ekran ichida qayta joylashtirishi mumkin. Birinchi ekranda turishi kerak bo‘lgan tugmani tekshirganda avval faolligini, to‘liq ko‘rinishini, barqaror koordinatasini va markaziga teginish mumkinligini tekshiring. `page.touchscreen.tap` bilan shu nuqtani bosing. Galereya suriladigan yo‘lning boshi, o‘rtasi va oxiri ham tasvirga tegishi kerak.
- **Dalil** — O‘sha mahalliy sahifa va 375 px oynada o‘lchamlar o‘zgarmaganiga qaramay, avtomatik joylashtirish bilan birinchi tasvir tepasi 309 px dan 689 px ga surildi. Bunda cookie tanlovi 676 px da edi. To‘g‘ridan-to‘g‘ri teginishda uch oddiy va besh tezkor takrorda rasm 309–310 px da qoldi. Manba — `tests/p0-p1-regression.spec.ts` va 2026-12-30 dagi Chromium koordinata yozuvlari.

### 2026-12-30 — Portfolio filtrini tez almashtirish

- **Belgi** — WebKit’da filtr tez-tez almashtirilganda manzil yozuvlari cheklanib, oxirgi tanlov va manzil farq qilishi mumkin. Ruscha «Фирменный стиль» uchun 460 va 480 px da label elementining scrollWidth qiymati ham ortiqcha chiqdi.
- **Saboq** — Ro‘yxatni tanlov bilan birga yangilang. Manzilga takroriy yozuvlarni birlashtiring. Foydalanuvchi shu vaqt ichida loyihani ochsa, oxirgi tanlovni saqlang. Brauzerning ichki select menyusi joylashuvini tekshirishda ko‘rinadigan matn qatorlari, belgi va bosish maydonini alohida o‘lchang.
- **Dalil** — WebKit’da har bir til uchun 77 holat sinovdan o‘tdi. Manzil yozuvlarining hech biri rad etilmadi. Ketma-ket uchta filtr tanlangach, Master Mould sahifasidan qaytishda tanlov va utm_source to‘rt tilda ham saqlandi. 460 px ekran uchun label eni 135 px, ichki scrollWidth 149 px edi. Matn satrlari 83 va 40 px, strelka va tanlash tugmasi 135 px ichida qoldi. Yashirin select vaqtincha o‘chirilganda scrollWidth ham 135 px bo‘ldi. Manba — `src/components/portfolio-list-client.test.tsx`, `tests/portfolio-gallery.spec.ts` va mahalliy WebKit tekshiruvi.

### 2026-12-30 — Portfolio ishidan xizmat narxiga o‘tish

- **Belgi** — Diletta sahifasida «Narxini ko‘rish» bosilganda manzil `/narxlar#service-visual-identity` bo‘lsa ham ekranda birinchi paket qoldi. Narx bo‘limi 5 747 px pastda edi. JavaScript o‘chiq bo‘lsa, ushbu va boshqa asosiy sahifalarda `h1` yashirin konteynerda, balandligi 0 px edi.
- **Sabab** — ichki yo‘nalishning `loading.tsx` qobig‘i chiqayotgan paytda nishon elementi hali ko‘rinmaydi. Bo‘lim tayyor bo‘lganda havola manziliga siljish qayta bajarilmadi.
- **Saboq** — oldindan tayyorlanadigan narxlar, xizmatlar, brend strategiyasi, agentlik, mijozlar fikri va aloqa yo‘llarida takroriy kutish qobig‘i olib tashlandi. Har bir narx manzili uchun elementga `tabIndex={-1}` berildi. Yuqori menyuga joy ajratildi.
- **Dalil** — 375 × 667 ekranli Chromium sinovida o‘sha havola xizmatni 59 px ga olib keldi va matn yuqori menyudan pastda qoldi. JavaScriptsiz matnlar ham o‘qildi. `tests/header-navigation.spec.ts` manzil, ko‘rinish va keyingi amalni birga tekshiradi.

### 2026-12-30 — Sinovda arizalarni ajratish

- **Belgi** — WebKit uchun mahalliy TLS sinovida Playwright `page.route` kuzatuvchisi yozish so‘rovini qayd qilmagan bo‘lsa ham, localhost jurnali `/api/submit-form` uchun `Lead not saved anywhere` va Telegram sozlanmagani haqida yozuv chiqardi. Sinov uchun ajratilgan raqamdan foydalanildi. Hech qanday muvaffaqiyat tasdiqlanmadi.
- **Saboq** — brauzerda ariza jo‘natilmasdan avval sinovdagi `fetch` ajratiladi. Tarmoqdagi ariza yo‘li ham to‘siladi. WebKit uchun mahalliy sinov serveri yozishlarni ilovaga uzatmaydi. Sinovlar faqat ajratilgan raqam, so‘rovlar soni, xizmat va takroriy urinish identifikatorini tekshiradi.
- **Dalil** — `tests/header-navigation.spec.ts` ichidagi uzilish va qayta yuborish sinovi. `src/app/api/submit-form/route.ts` hech qayerda saqlanmagan arizaga 503 qaytaradi.

### 2026-12-30 — Boshqa sahifaga kirganda bosh sahifa ham yuklanadi

- **Belgi** — mijoz narxni ko‘rishga kirishida tarmoq ro‘yxatida bosh sahifa skripti va `/?_rsc` so‘rovlari paydo bo‘ladi.
- **Saboq** — dastlabki HTMLdagi skriptlarni brauzer keyinroq so‘ragan fayllardan alohida tekshiring. Umumiy 404 sahifasidagi Link bosh sahifa JavaScript to‘plamiga bog‘langan edi. 404 alohida mijoz komponentiga o‘tkazilgach, bu skript dastlabki HTMLdan chiqdi. Logotip va xizmat namunalari havolalarida `prefetch={false}` brauzerning keraksiz sahifalarni yuklashini to‘xtatdi.
- **Dalil** — mahalliy Lighthouse’da Narxlarda 65 ta so‘rov 56 taga, logotip sahifasida 62 ta so‘rov 43 taga tushdi. `tests/header-navigation.spec.ts` narxlar va xizmatga to‘g‘ridan-to‘g‘ri kirishda bu so‘rovlarni tekshiradi.

### 2026-12-30 — Yopiq va ochiq menyularni alohida sinash

- **Belgi** — JavaScript o‘chirilgan mobil sinovda `[data-site-header] summary` ikkita elementni topadi. Chromium ba’zan yopiq `details` ichidagi havolalar uchun ham musbat o‘lcham qaytaradi.
- **Saboq** — ko‘rinadigan bosh menyu yagona ekanini tekshiring. Skriptsiz havolalarni `noscript details` orqali ochib, yakuniy manzilni ham tasdiqlang. Xizmatlar menyusini ochib, uning havolalarini alohida sinang.
- **Dalil** — `tests/header-navigation.spec.ts` dagi skriptsiz brauzer sinovi narxlar, xizmat savollari va `/aloqa` manzilini qamraydi. Desktop sinovi xizmat menyusida klaviatura, Escape, sichqoncha va logotip sahifasiga o‘tishni tekshiradi.

### 2026-12-30 — Ovozli fikrni brauzerda va sahifa ichida tinglash

- **Belgi** — Playwright sahifa yuklangan zahoti «Tinglash»ni bosgach, `#audio .review-audio audio` topilmaydi. Brauzer manzili MP3 fayliga almashgan bo‘lishi mumkin.
- **Saboq** — sharhlar bo‘limi ishga tushguncha havola yozuvni bevosita ochadi. Skriptsiz sinovda uchala MP3 havolasining ko‘rinishini va fayldan so‘ralgan baytlarni tekshiring. Sahifa ichidagi pleyer uchun shu bo‘limdagi muqova faollashishini kuting. OGG yuklanmasa tanlangan MP3 aynan shu yozuvga tegishli bo‘lib, ijro vaqti o‘sishini tekshiring.
- **Dalil** — GitHub Actions `52794079146`, Playwright yozuvida birinchi bosishdan keyin brauzer `/audio/sevara-holmanova.mp3` faylini ochgan. `tests/p0-p1-regression.spec.ts` da ikkala holat mahalliy Chromium sinovidan o‘tdi.
## 2026-12-31 — KV yozish limiti va qisqa data TTL

- **Belgi** — Sahifada `revalidate = 86400` bo‘lsa ham kunlik 1 000 `put` limiti tugaydi; regional cache hit KV o‘qishini kamaytirmaydi.
- **Saboq** — Sahifaga bog‘langan barcha `fetch` TTL’larini tekshiring: eng kichigi route regeneratsiyasini tezlashtiradi. Next 16 regional cache standartida backing store’ni hit’da ham fon orqali o‘qishi mumkin. Uni o‘chirganda DO teg tekshiruvini saqlang. KV adapteri xatoni yutsa, tashqi backoff 429’ni ko‘rmaydi.
- **Dalil** — 30-dekabr Cloudflare xati `put` 1 000 limitini ko‘rsatdi. Home va umumiy matn TTL’i 3 600 edi; portfolio 21 600 edi. `regional-cache.test.ts` o‘rnatilgan OpenNext adapterlari bilan 100 regional hit’da 0 backing o‘qish va 100 teg tekshiruvini, ikki hududda invalidatsiya hamda KV yozish xatosida yangi render saqlanishini tekshiradi.

## 2027-01-01 — Workers’da o‘zbekcha sana va fs

- **Belgi** — mahalliyda to‘g‘ri sahifa jonli saytda «2026 M12 20» sanasini yoki bo‘sh maqola ro‘yxatini ko‘rsatadi, ko‘pincha deploydan keyin emas, qayta render’dan so‘ng.
- **Saboq** — `workerd`da `uz` locale ma’lumoti yo‘q: `toLocale*('uz-UZ')` ishlatmang, `formatDate`ni oling. So‘rov paytida `src/` fayllarini `fs` bilan o‘qimang. Jonli sayt nusxasi Node’da tayyorlangan bo‘lishi mumkin, shuning uchun to‘g‘ri ko‘rinishi dalil emas.
- **Dalil** — `wrangler`ning `workerd` fayli bilan kichik worker: `uz-UZ` → «2026 M12 20». Testlar: `format-date.test.ts`, `blog-dates.test.tsx`, `sitemap-page.test.tsx`.


## 2027-01-01 — Sitemap regressiyalarida haqiqiy chekka holatlar

- **Belgi** — sitemap testi yashil, lekin Studio maqolasi yo‘qoladi yoki Worker qayta renderida `existsSync`/`localeCompare` xatosi chiqadi.
- **Saboq** — fs mock faqat `false` qaytarmasin: tekshirish, katalog va fayl o‘qish xatolarini ham sinang. Sanity mock til filtrini yashirmasligi uchun GROQ’ni fixture bilan baholang; til belgilanmagan maqola faqat `uz`. Ro‘yxat va maqola sahifasi bir xil til qoidasini ishlatsin. Sitemap havolalarining to‘liq ro‘yxatini solishtiring. Intl’siz oy nomlari ham tarjima lug‘atidan keladi.
- **Dalil** — PR #617 `260b2bbd`: `blog-list.test.ts`, `sitemap-page.test.tsx`, `format-date.test.ts` va `blog-dates.test.tsx` chekka holatlarni tekshiradi; barcha tashqi ma’lumotlar test fixture/mock’lari.
