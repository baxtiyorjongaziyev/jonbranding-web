## 2027-01-02 — Mobil tezlik (framer-motion olib tashlandi, Oisha kechiktirildi, inlineCss) + Sanity Studio qoralamalari

- **Sanity CMS:** `websiteText` bo‘yicha 16 ta xavfsiz qoralama (14 yangi oyna bo‘limi + 2 ta faqat qo‘shuvchi mavjud bo‘lim: `patentCalculatorPage` +1, `salesFlow` +24, 0 ustiga yozish) bitta tranzaksiyada (`zBWIWYIeyvVWw5eU3CpGYQ`) e’lon qilindi. `prepare-website-catalog.mts` endi 0 ta e’lon qilinmagan bo‘lim ogohlantirishini chiqaradi. 5 ta kontent qoralama (`Bekbazar`, `Beyaz`, 3 ta `blog-autopilot`) tegilmadi.
- **Mobil tezlik (`perf/mobile-lighthouse-90`):**
  - SSR-xavfsiz `src/hooks/use-prefers-reduced-motion.ts` qo‘shildi.
  - Global layout va bosh sahifa boshlang‘ich to‘plamidan `framer-motion` chiqarildi (`header.tsx`, `language-switcher.tsx`, `scroll-depth-tracker.tsx` — rAF bilan cheklangan passiv `scroll`; `at-hero.tsx`, `at-quotes.tsx` — `usePrefersReducedMotion`; `lenis-provider.tsx` va `home-component.tsx` dan `MotionConfig` olib tashlandi).
  - `reducedMotion="user"` faqat `framer-motion` ishlatadigan lazy/ichki komponentlarga (`contact-modal.tsx`, `oisha-widget.tsx`, `credentials-client.tsx`, `online-brief-wizard.tsx`, `trademark-calculator.tsx`, `testimonials.tsx`) ko‘chirildi.
  - `oisha-callback-widget.js` `afterInteractive` → `lazyOnload` qilindi (`<head>` preload olib tashlandi).
  - `next.config.js` da `experimental.inlineCss: true` yoqildi (5 ta render-blocking CSS `<link>` → 1 ta inline `<style>`, 249 KB raw / 44 KB gz).
- **Lokal tekshiruv:** `typecheck` 0 xato, `lint` 0 xato, `detect.mjs` 0 topilma, 6 ta maqsadli Vitest fayli (`47/47`), `npm run build` (`579/579` sahifa). Built HTML tekshiruvi: `/uz`, `/uz/narxlar`, `/en` da `framer-motion` chunklari **0 ta**, `stylesheet <link>` **0 ta**, Oisha `<link preload>` **false**, boshlang‘ich JS `/uz` da **232 KB gz**.

## 2027-01-02 — Dizayn skill to‘plami tozalandi va AGENTS.md iyerarxiyasi belgilandi

- Yangi global skilllar o‘rnatildi (`~/.agents/skills/`): `Nutlope/hallmark` (v2.0.0, `sloplint.mjs`) va `agshinrajabov/no-slop-design` (v1.24.0).
- Kontekst shishishini (skill bloat) kamaytirish uchun 5 ta takrorlanuvchi global UI skill olib tashlandi: `high-end-visual-design`, `minimalist-ui`, `redesign-existing-projects`, `gpt-taste`, `stitch-design-taste`.
- `AGENTS.md` (`### 0. Skill Iyerarxiyasi va Ustunlik Qoidasi`), `CLAUDE.md` (7-qoida) va `GEMINI.md` (8-qoida) ga aniq rol taqsimoti va ustunlik qoidasi (`Instrument Serif` kursiv sarlavhasi `hallmark` 3-qoidasidan ustun) qo‘shildi.

## 2027-01-02 — Dependabot xavfsizlik yangilanishlari (ws va glob)

- PR #613 va #614 (`minimatch` 11.0.31) merge qilinganidan keyin ham 12 ta ochiq Dependabot alerti qolgan edi: `services/case-reels` da 4 ta High `ws` (`#382–#385`) va root hamda `services/portfolio-bot` da 8 ta Medium/Low `glob` (`#371–#374`, `#377`, `#381`, `#388`, `#392`).
- Dependabot avtomatik yangilay olmagan (`@remotion/renderer@4.0.551` `ws@8.23.0` ni, `overrides` esa `glob@^14.0.7` ni ushlab turgan).
- `overrides` yangilandi: `services/case-reels` da `ws: ^8.23.4`, `glob: ^15.0.14`, `minimatch: ^11.0.31`; root va `services/portfolio-bot` da `glob: ^15.0.14` (natijada `glob` 15.0.21, `ws` 8.23.4, `minimatch` 11.0.31).
- Tekshiruv: uchala katalogda `npm audit` (va root `--omit=dev`) **0 vulnerabilities**; root `typecheck` o‘tdi; `portfolio-bot` `27/27` test o‘tdi; `case-reels` `typecheck` va `84/84` test o‘tdi.

## 2027-01-02 — Eski 7 ta o‘zbekcha blog maqolasi 7-qadamli Anti-Slop SEO standartiga o‘tkazildi + Dependabot PR #613/#614 merge

- Dependabot xavfsizlik PR’lari `#613` (`services/portfolio-bot` `minimatch`) va `#614` (root `minimatch`) CI tekshiruvlaridan so‘ng `main` ga squash-merge qilindi.
- `src/posts/uz/` dagi 28 ta maqola audit qilinib, kalka/umumiy H2/savolsiz H2 aniqlangan 7 ta maqola (`brend-identifikatsiyasi-nima.md`, `brending-nima-va-u-biznesga-qanday-yordam-beradi.md`, `brendni-ogrilikdan-himoya-qilish.md`, `ijtimoiy-tarmoqlar-uchun-dizayn.md`, `packaging-dizayni-sirlari.md`, `tovar-belgisini-royxatdan-otkazish-qollanma.md`, `restoran-brendi-keysi.md`) yangilandi:
  - AI-slop / kalka iboralari `4 → 0`, umumiy `## Xulosa` H2 lar `2 → 0`;
  - Answer-first kirishlar, People Also Ask savol ko‘rinishidagi H2 lar, `[!TIP]` / `[!EXAMPLE]` / `[!CHECKLIST]` / `[!TAKEAWAY]` callout bloklari (`0 → 7`), taqqoslash jadvallari (`3 → 8`) va gap ichidagi xizmat/blog ichki havolalari qo‘shildi;
  - `node scripts/build-blog-content.mjs` bilan `src/lib/blog-markdown-content.json` (109 maqola) qayta yig‘ildi.
- Tekshiruv: 7 ta blog test fayli (`blog-posts`, `blog-feed`, `blog-posts-workers`, `blog-inline`, `blog-list`, `blog-dates`, `blog-diagnostic`) — 49/49 test yashil.

## 2027-01-01 — PR #617 ochiq review e’tirozlari uchun minimal patch

- Asos: PR head `260b2bbd74a9c8493a03334a9ba4d9699991d54a`; tekshirilgan main `e823e3dbf2632f4a2c58291bf1355daf3b784edd`. Yettita ochiq Sourcery/Codex izohi beshta masalaga tegishli.
- Sanity ro‘yxat so‘rovi slugsiz maqolalarni chiqarib tashlaydi; merge oldidan bo‘sh, noto‘g‘ri tipli va faqat bo‘shliqli sluglar ham filtrlanadi. Studio bir xil slugda ustun, sana bo‘yicha tartib va muqova zaxirasi saqlandi.
- Til belgilanmagan yoki `null` maqola `coalesce(language, "uz")` bilan faqat o‘zbekcha ro‘yxatga tushadi. Maqola sahifasi so‘rovi ham shu qoidaga moslandi, aks holda yangi havola 404 berardi.
- `getSortedPostsData` fayl tizimi tekshiruvi va o‘qishlaridagi xatoda build indeksiga qaytadi, jumladan `existsSync` xato tashlaganda.
- `formatDate` uzun sana shakli va 12 ta oy nomini to‘rtta `src/locales/*.json` faylidagi `dateTime` bo‘limidan oladi; UTC va Intl’siz ishlash saqlandi. Production CMS o‘zgartirilmadi.
- To‘rt til regressiyalari: slugsiz/noto‘g‘ri slug, merge va Studio ustunligi, Sanity uzilishi, haqiqiy GROQ til/draft/slug filtrlari, to‘rtta fs xato holati, barcha sitemap havolalarining aniq tengligi, lug‘atdagi oy nomi va UTC yil chegarasi. `groq-js` allaqachon lockfile’da bor versiyasi bilan faqat test uchun bevosita devDependency qilindi.
- Tekshiruv: yakuniy yo‘naltirilgan 7 fayl / 70 test, TypeScript va o‘zgargan fayllar ESLint’i o‘tdi. Asl PR implementatsiyasiga qarshi shu regressiyalarning 32 tasi yiqildi. To‘liq verify: 1947/1951 o‘tdi, 4 ta o‘zgartirilmagan diagnostika/patent render holati 5000 ms limitga urildi; shu ikki fayl alohida 30000 ms limitda 36/36 o‘tdi. Quality Gate/test sozlamalari o‘zgarmadi. verify:fast: 1949/1951 o‘tdi, CRM va veb-sayt testlarida 2 ta 5000 ms timeout; shu fayllar alohida 30000 ms limitda 18/18 o‘tdi. Production, CMS va masofadagi branchlar o‘zgartirilmadi.

## 2027-01-01 — Blog sanasi va sayt xaritasi Workers’da tuzatildi

- Sabab: `workerd`da o‘zbekcha locale ma’lumoti yo‘q, `toLocaleDateString('uz-UZ')` «2026 M12 20» qaytaradi (mahalliy `workerd` 2026-09-11 da takrorlandi; ru, en, zh joyida). `/sitemap` esa `src/posts`ni `fs` bilan o‘qirdi, Workers’da u yo‘q. Ikkalasi deploy paytida Node’da tayyorlangan nusxada ko‘rinmaydi, Worker qayta render qilganda chiqadi.
- Sana endi `src/lib/format-date.ts` da, `Intl`siz formatlanadi (maqola, blog ro‘yxati, hamkor kabineti). UTC bo‘yicha, production avval ham shunday hisoblagan.
- Blog ro‘yxati va sayt xaritasi bitta manbadan o‘qiydi: `src/lib/blog-list.ts` (Studio va repodagi maqolalar). So‘rov matni bir xil, qo‘shimcha kesh yozuvi paydo bo‘lmaydi. Sayt xaritasiga endi Studio’dagi maqolalar ham kiradi.

## 2027-01-01 — Qolgan sahifa matnlari Sanity Studio’da

- Egasi talabi: sayt matnlarini Sanity’dan o‘zi tahrirlay olsin. Targeting, POSM, to‘rtta yechim sahifasi, neyming, patent va bosmaxona chek-listlari, xizmat arizasidagi maqsadlar shu paytgacha faqat repo’dan o‘qilardi.
- 11 ta sahifa bo‘limi va lug‘atdagi `affiliate`, `portfolio` matn ro‘yxatiga qo‘shildi. Serverda `getPublishedSection`, brauzerda `usePublishedSection` o‘qiydi, bo‘lim nomlari `src/lib/page-sections.ts` da. Repo’dagi matn zaxira bo‘lib qoladi.
- Tahrirlar avvalgidek bitta so‘rov bilan olinadi va keshlanadi. Faqat sahifa matni o‘zgarganda umumiy lug‘at qayta yig‘ilmaydi.
- Narx matn maydoniga tushmaydi: POSM tariflari va hamkorlik bonuslari kodda qoldi, asl matnida narx bo‘lmagan qatorga narx yozilsa Studio e’londan to‘xtatadi.
- `prepare-website-catalog.mts` yangi bo‘limlarni ham tekshiradi va Studio’da e’lon qilinmagan bo‘limlarni ogohlantirishda aytadi. `migrate-website-content.mts --missing` faqat yo‘q bo‘limlarning qoralama faylini tayyorlaydi.
- `solutions/ui.json` dagi `separate` kaliti `separateTotal` bo‘ldi: eski nom narx belgisi uchun band edi va tahrirni to‘sardi. `resources/naming.json` dan hech qayerda chiqmaydigan uchta kalit olib tashlandi.
- Kiritilmadi: `productBook` va `salesBook` (jamoa paroli ostida, dataset ochiq), `channelReviews` (mijoz ismlari va gaplari, sharhlar Sanity’da alohida), hech qaysi sahifa chiqarmaydigan bo‘limlar.
- Mahalliy serverda 4 tilda 20 ta sahifa Studio javobiga belgi qo‘yib tekshirildi: belgi sahifa matni, sarlavha va JSON-LD’da chiqdi. Targeting, neyming va POSM brauzerda ham ochildi, konsolda xato yo‘q. Tahrirsiz holatda 19 ta sahifaning matni jonli sayt bilan solishtirildi: farq faqat eski ikki xatoda. Jonli saytda blog sanasi «2026 M12 20» bo‘lib chiqadi, sayt xaritasida blog maqolalari yo‘q.
- 13 ta bo‘lim (457 qator) Sanity’ga qoralama bo‘lib yozildi, e’lonni egasi tasdiqlaydi. `sanity.cli.ts` qo‘shildi: qoralama buyrug‘i usiz ishlamaydi.

## 2027-01-01 — KV limit tuzatishini main bilan yangilash

- Yangi ko‘rikda aniqlangan uch masala tuzatildi: bir vaqtda KV yozishlarda backoffdan oldin navbat, `blogCover` webhooki faqat blog tegini bekor qiladi, test umumiy tegni argumentlar sonidan qat’i nazar ushlaydi. Navbat kutish va lease muddati chegaralangan; mahalliy 50/50 fokus sinovlari, TypeScript va ESLint o‘tdi. Eski kodda yangi uch sinov yiqildi; bitta argumentli umumiy teg qo‘shilgan mutatsiya blog sinovlarini yiqitdi. CI qayta bajariladi.

- #612 egasi deploy qilishni so‘radi. #615 bilan kelgan ws 8.23.4 va CMS himoyasi konfliktlarsiz birlashtirildi. Eski xavfsizlik auditida to‘rtta ws zaifligi sabab blok bo‘lgan; yangi CI, audit va sifat tekshiruvlari o‘tmaguncha production o‘zgarmaydi. Tarif va Sanity ma’lumotlari o‘zgartirilmadi.

## 2026-12-31 — Dizayn o‘zgarsa ham ma’lumot CMS’dan

- Egasi talabi: sayt dizayni o‘zgarganda ham ma’lumotlar CMS’dan olinsin. Qoida `AGENTS.md` (12) va `CLAUDE.md` ga yozildi.
- Studio matnlari lug‘at kalitiga bog‘langan. Kalit nomi almashsa, tahrir ogohlantirishsiz tushib qolardi. `prepare-website-catalog.mts` endi buni solishtiradi: tahrirlangan matn kodda topilmasa build to‘xtaydi, Studio’da yo‘q yangi matnlar ogohlantirishda chiqadi.
- Sahifa va komponentga repo’dagi zaxira ro‘yxatni bevosita ulash ESLint bilan taqiqlandi. To‘rtta fayl istisno, ularda ro‘yxat faqat zaxira.
- O‘lchov: Studio’dagi 42 bo‘limda yo‘qolgan matn yo‘q. 14 ta yangi matn (`header`, `pricingPolicy`, `salesFlow`, `serviceLanding`) Sanity’ga to‘rtta qoralama qilib qo‘shildi, e’lonni egasi tasdiqlaydi.
- 2026-12-30 da jamoaning 11 a’zosi va 19 guvohnoma Sanity’da e’lon qilindi, kesh webhooki ulandi.
- `ws` 8.23.1 dan 8.23.4 ga ko‘tarildi: 30 va 31-dekabrda e’lon qilingan 4 ta yuqori darajali zaiflik barcha PR’larda `npm audit` ni yiqitayotgan edi.

## 2026-12-30 — Sanity nashridan keyingi kesh

- Webhook barcha bog‘langan sahifalar uchun tegni darhol bekor qiladi. Hududiy teg keshi o‘chirildi, sahifa keshi saqlandi. Yangilashda Sanity API bevosita o‘qiladi.
- Patent, jamoa, sozlamalar va tarjimalar uchun webhook testlari qo‘shildi.

## 2026-12-30 — Mijozning saytdagi yo‘li

- Egasi sayt mijozga qulay bo‘lishini so‘radi. Mahalliy production rejimida bosh sahifa, mobil menyu, narxlar, Portfolio, Diletta, xizmatlar, logotip va aloqa sahifalari 375 × 667 px da tekshirildi. Saytdan chiqadigan yozish so‘rovlari sinovda to‘sildi.
- Mobil menyuda narxlar to‘qqizta xizmatdan keyin chiqadi. Alohida xizmatlar narxi dastlabki oynada ko‘rinmaydi. Narxlar sahifasidagi «Alohida xizmatlar» sarlavhasi 3 542 px da. Logotip maslahat tugmasi 11 605 px da joylashgan shaklga olib boradi, ism kiritishdan oldin telefon maydoni faollashadi. Mahalliy tarmoq 6cc0cdd5 asosida tekshirildi.
- Mobil menyuda 375 × 667 holatida Narxlar 656 px, Portfolio 734 px, Aloqa 838 px va maslahat 1 076 px dan boshlanishi o‘lchandi. Narxlar boshqaruvi sarlavhaga qo‘shildi, asosiy havolalar tepaga va aloqa tugmalari menyuning doim ko‘rinadigan pastki qismiga olindi. Barcha xizmatlar, brend strategiyasi va mijozlar fikri yo‘llari qo‘shildi. Kompyuter menyusida telefon tugmasi qo‘shni elementlarni surmaydi. Yozuvlar avval o‘zbekcha, so‘ng ru/en/zh til fayllariga qo‘shildi.
- Katalogdagi 13 ta xizmat va 4 paketni narxlari bilan ko‘rsatadigan ro‘yxat qo‘shildi. Narxlarning o‘zi, paket tarkibi hamda chegirmalar o‘zgarmadi. Cookie tanlovi narxlar sarlavhasi ustida ochilardi. Bosh sahifadagi ixcham aloqa paneli va rozilik ko‘rinishi umumiy uslubga olindi. Portfolio ichida xizmatga mos narxga bevosita havola qo‘shildi.
- Xizmat sahifasida narx, muddat va maslahat oldinga olindi. Shakl ism va telefon bilan ishlaydi. Qo‘shimcha ma’lumotlar ochiladigan bo‘limda. Birinchi bo‘sh yoki xato maydon faollashadi. Ariza matni o‘zgarmagan bo‘lsa, takroriy urinishda oldingi voqea identifikatori saqlanadi.
- Diletta sahifasidagi havola narxlar sahifasini ochib, «Firma uslubi» bo‘limi 5 747 px pastda qolganini o‘lchadik. Birinchi yuklanishda Next.js kutish qobig‘i narxlar, xizmatlar, brend strategiyasi, mijozlar fikri va aloqada asosiy matnni yashirgan. Bu yo‘llardagi ortiqcha `loading.tsx` chiqarildi. Narx sahifasida yuqori menyu joyi saqlandi. Xizmatga ariza tugmasi summaga yaqinlashtirildi, boshlang‘ich summa yozuvida «so‘mdan» tartibi tiklandi.
- Maslahat belgisi olib tashlansa tizim «Naming»ni avtomatik yozgan. Barcha tillarda xizmatlar nomi, tanlangan alohida xizmatni o‘zgartirish, klaviatura bilan tanlash hamda birinchi xatoga yo‘naltirish tuzatildi. Takroriy yuborishga qarshi himoya kiritildi. Narxlar va CRM maydonlari o‘zgarmadi.
- Ikkinchi yig‘mada 8 ta sahifa JavaScriptsiz o‘qildi. Diletta havolasi hozir «Firma uslubi» blokini ekranning 59-pikseliga olib keladi. 375 × 667 ekranda narx, muddat va maslahat tugmasi birga ko‘rindi. Yuqoriga qaytish havolasi paketlarda ham bor. Xizmat savol-javoblari brauzerning `details` elementi orqali ochiladi. Skript o‘chiq bo‘lganda soddalashtirilgan menyu va to‘g‘ridan-to‘g‘ri aloqa yo‘llari qo‘shildi. `docs/NARXLAR.md` tuzilishi yangilandi.
- Birinchi 264 ta holat Chromiumda tekshirildi. 4 til, mobil, yotiq ekran, planshet va kompyuterda navigatsiya, ro‘yxat va tugmalarda ustma-ust tushish qolmadi. Forma sinovlari tashqi yozish so‘rovlarini ushlab qoldi. Xizmatni almashtirish, noto‘g‘ri raqam, uzilish va qayta yuborish mahalliy sinovga kiritildi. Narx oynasi yopilganda fokus yo‘qolishi uchun boshlang‘ich tugma eslab qolinadi. Ko‘p tanlovli shaklda yopish va yuborish doim ko‘rinishi uchun faqat o‘rta qism siljiydi. Dizayn tekshiruvida topilgan 4 ta qora fon asosiy siyoh rangiga almashtirildi. Narx havolasi sabog‘i `docs/AGENT_EXPERIENCE.md` ga yozildi.
- 4 tilda narxlar bo‘yicha 68 ta ichki havola va 20 ta en tekshiruvida maqsad, fokus, ro‘yxatga qaytish va sig‘ish to‘g‘ri ishladi. Kechikkan javob boshqa xizmat oynasini tasdiqlamasligi alohida test bilan tekshirildi. Mahalliy ko‘rib chiqish uchun 6 qismli `Mijoz.html` va `Mijoz.pdf` tayyorlandi. 60 ekran holatida va 6 ta bosma sahifada kontent chegaradan chiqmadi.
- Umumiy menyudagi «Haqimizda» yo‘li ham tekshirildi. Oldingi yig‘mada `.next/server/app/uz/haqimizda.html` ichida asosiy sarlavha yashirin blokdan keyin kelgan. Shu yo‘nalishdagi bir qatorli `loading.tsx` ham olib tashlandi. `origin/main` holati `50dc6408` bo‘lib qoldi.
- `npm run build`, 97 ta komponent sinovi va 4 ta brauzer ssenariysi o‘tdi. Yotiq ekran o‘lchami almashganda dialog ichki siljishni saqlagan, buni `overflow-clip` va alohida sinov bilan tuzatish boshlandi. WebKit TLS tekshiruvida Playwright to‘sig‘i ayrim yozishlarni o‘tkazib yubordi. Mahalliy serverda ajratilgan sinov raqami bo‘yicha saqlash bajarilmadi, Telegram sozlanmagan. `fetch` darajasida va sinov serveridagi alohida to‘siq qo‘shildi. 262 manzilning asosiy sarlavhasi, canonical manzili va til havolalari bor. 22 ta sahifaga yetishmagan `x-default` qo‘shildi.
- Yangi yig‘mada 262 sahifaning canonical, til, standart til, tavsif, indekslanish va yagona ko‘rinadigan sarlavhasi tekshirildi. 70 ta yo‘l JavaScriptsiz ochildi. WebKit’dagi 16 ta sinov so‘rovi himoyalangan mahalliy serverda ushlanib, 8 juft uzilish va qayta urinish tasdiqlandi. 320 × 568 ruscha shaklda ikki xato birga chiqsa, yuborish tugmasi 527 px gacha tushib, cookie oynasi 478 px dan boshlanishi aniqlandi. Ixcham telefonda xatodan keyin shakl maydonlari yuqoriga suriladigan qilindi va brauzer sinovi qo‘shildi.
- Ariza xabarida saytning aloqa sozlamasiga ulangan `tel:` havolasi qo‘shildi. Tugmalar va yopish joyi 40 ta Chromium hamda 40 ta WebKit sinovidan o‘tdi. 320 px WebKit ruscha matnda tugma ikki satrga tushmasligi uchun 360 px gacha bo‘lgan ekranlarda bo‘shliq va matn moslashtirildi. 3 ta yangi CSS moduli `css-keyframes` nazoratiga qo‘shildi, 6 ta ishlatilmayotgan rang istisnosi olib tashlandi. 4 ta uslub testi o‘tdi.
- Oltinchi mahalliy yig‘ma va `verify:fast` tekshiruvdan o‘tdi. 262 HTML manzilda asosiy va til havolalari, tavsif va ko‘rinadigan yagona sarlavha tekshirildi. Chromiumda 5 ta yo‘l, jumladan ruscha 320 × 568 holati, va arizadagi 80 ta maydon sinovi o‘tdi. WebKit’da 16 ta urinish ajratilgan mahalliy sinov serverida ushlangan. Impeccable tekshiruvida 24 ta o‘zgargan interfeys faylida muammo qayd qilinmadi. `ProactiveTrigger` xizmat sahifasida 45 soniyadan keyin faol maydonni tekshirmay chatni ochishi mumkinligi sababli yozish davomida alohida sinov boshlandi.
- Chromium va WebKit arizadagi xato holatlarini 80 tadan muvaffaqiyatli tekshirdi. Chromiumda to‘rt tilning har birida menyu, logotip xizmati, tarkib, Portfolio, narxlar va aloqa sahifalarini ketma-ket ochish ishladi. 375 × 667 px da Diletta sahifasidan narxga o‘tilganda «Firma uslubi» bloki yuqoridan 59 px da ko‘rindi.
- 45 soniyali Oisha taklifi tekshirildi. 9-soniyada telefon maydoni ko‘rinib turgan. 56-soniyada fokus joyida qolgan bo‘lsa ham, `elementFromPoint` va ekran tasvirida chat faol maydonni yopgani tasdiqlandi. `ProactiveTrigger` ko‘rinayotgan ariza, ochiq panel, faol maydon, yashirin sahifa hamda brauzer xotirasi cheklovini tekshiradi. Chatni qo‘lda ochish o‘zgarmadi. 13 ta Oisha va taklif sinovi o‘tdi.
- Yettinchi yig‘mada vaqtli sinov qaytarildi. 55-soniyada telefon maydoni ko‘rindi va fokus joyida qoldi. Oisha qo‘lda ochildi. `Mijoz.html` va `Mijoz.pdf` ichida 14 ekran rasmi va 7 ta taqqoslash bor. 70 ta ekran holati, varaqlar orasida o‘tish va 7 betli PDF chegaralari tekshirildi. Klaviaturada 4 tilda narxga borish, xizmatni belgilash, Escape orqali qaytish va ro‘yxatga qaytish sinovi o‘tdi.
- Yettinchi yig‘maning mahalliy mobil Lighthouse sinovida beshta sahifada SEO 100 bo‘ldi. Bosh sahifa, narxlar va logotip uchun tezlik mos ravishda 72, 71, 83. Logotipda 16 ta past kontrastli yozuv topildi. Rasm o‘lchami ustun eniga moslandi, birinchi narx rasmiga ustuvorlik berildi. Xizmatdagi yorliq ranglari va video, sharh, galereya havolalarining o‘qiladigan nomlari tuzatildi. Shu bo‘limlarga tegishli 40 ta sinov o‘tdi.
- Narxlar, Portfolio va aloqa HTML fayllari bosh sahifaga tegishli `page-34e845dd21efcd5a.js`ni ham yuklagan. Umumiy 404 sahifasidagi ikkita Next Link importi shu to‘plamga bog‘langani RSC manifestida ko‘rindi. Lint qoidalariga muvofiq Link saqlandi va 404 komponenti alohida yuklanadigan qilindi. Yangi yig‘ma bo‘yicha qayta o‘lchash boshlandi.
- Sakkizinchi yig‘ma 262 sahifa SEO tekshiruvidan o‘tdi. Mahalliy Lighthouse’da bosh sahifa, narxlar, logotip, Portfolio, Diletta va mijozlar fikrida SEO hamda accessibility 100 dan. Narxlar sahifasidagi birinchi ikki rasm 640 px o‘rniga 384 px da so‘raldi. Jami hajmi taxminan 41 kB dan 19 kB ga tushdi.
- 404 ajratilgach bosh sahifa skripti faqat 4 tilning bosh sahifa HTMLida qoldi. Brauzerda keyingi o‘lchov sahifa ishga tushgach tepadagi logotip havolasi orqali `/` yana so‘ralganini ko‘rsatdi. Shu havola hamda xizmatning birinchi uchta portfoliosini oldindan yuklash o‘chirildi. Ovozli sharhda ko‘rinib turgan davomiylik havolaning o‘qiladigan nomiga qo‘shildi. 40 ta soha sinovi o‘tdi.
- To‘qqizinchi yig‘mada narxlar va logotip sahifalari bosh sahifaning kodini qayta so‘ramadi. Oldingi mahalliy Lighthouse o‘lchovi bilan solishtirganda Narxlar sahifasi 965 → 795 kB, logotip sahifasi 734 → 580 kB. Oltita sahifada SEO va accessibility 100 ball. «Mijozlar fikri»da ovozli yozuv tugmasi bilan o‘qiladigan matn orasidagi bo‘shliq farqi alohida qayd etildi. Ovoz havolasi o‘zidagi ko‘rinadigan matn va mijoz nomidan foydalanadigan qilindi. Audio va sharhlar bo‘yicha 9 ta sinov o‘tdi. Sinovda bosh sahifadagi bo‘limlar nomlari `aylana-sharhlar` va `video-sharhlar` ekanligi aniqlanib, mahalliy tekshiruvdagi tanlagichlar moslashtirildi.
- O‘ninchi yig‘mada 262 manzilda SEO teglar tekshirildi. 6 sahifada Lighthouse SEO va accessibility 100 dan, oldingi `label-content-name-mismatch` qaytalanmadi. To‘rt tilning har birida ekrandagi video nomi hamda loyiha, aylana va oddiy video sharhlarning o‘qiladigan nomlari tekshirildi. 390 px ekran, 1,75 piksel zichligida narxlarning birinchi rasmi `w=384` va yuqori ustuvorlikda so‘raldi. Impeccable detektori 29 ta o‘zgargan interfeys faylida 0 ta muammo qaytardi. Tarmoq xarajatini nazorat qilish uchun `tests/header-navigation.spec.ts` ga qo‘shimcha brauzer sinovi kiritildi.
- Yakuniy tekshiruvning `verify:fast` bosqichi o‘tdi. WebKit menyu ketma-ketligida to‘rtta til ham ishladi. JavaScriptsiz 70 sahifada 0 ta xato. Narx ro‘yxatidagi 68 ta havola va 20 ta ekran kengligi tekshirildi. Chromiumdagi 49 ta sinovdan 48 tasi o‘tdi. Inglizcha ariza sinovi avvalgi `Need advice` va `Patent` matnlarini izlagan. Ko‘rinadigan yozuvlar amaldagi `en.json` dan olinmoqda, sinov barcha beshta banddan faqat maslahat belgilanganini hamda so‘rovdagi maslahat qiymatini tekshiradigan qilindi. Qo‘shimcha ekran tekshiruvida hali manzil ochilmasdan bo‘sh sahifa o‘lchami kutilgani tuzatildi.
- Yakuniy `npm run build`, `npm run verify:fast`, `npm run verify` va `npm run lint` toza o‘tdi. Har ikki harness sinovida 199 ta fayl va 1 826 ta test o‘tdi. Chromiumda 49/49 ssenariy, jumladan inglizcha maslahatda 5 tanlovdan faqat bittasi belgilangani va keraksiz sahifalar oldindan so‘ralmagani tasdiqlandi. 5 xizmat sahifasi, to‘rtta til va to‘qqiz o‘lchamda 180/180 tekshiruv o‘tdi. 404 manzili 404 holati, sarlavha hamda bosh sahifa va aloqa havolalarini qaytardi. `Mijoz.html` va `Mijoz.pdf` joriy ko‘rinishlar bilan yangilanib, 70 holat hamda 7 bet takror tekshirildi.
- Galereyadagi 49 loyihaning 4 tildagi 196 sahifasida xizmat narxiga bittadan mahalliylashtirilgan havola borligi va mos narx bo‘limi bittadan ekanligi HTML orqali tekshirildi. Chromium 264 holatdan o‘tdi. WebKit 264 holatdan 2 tasida, ruscha narxlar va logotip sahifalarida, 1024 px kenglikda logotip 72,6 px gacha siqilgan. 1024–1120 px oralig‘ida til belgisi qisqartirildi, to‘liq til tanlovi menyuda qoldi. 1024, 1120 va 1121 px sinovlari kiritildi.
- O‘n birinchi yig‘mada WebKit 328 holatdan va 3 696 boshqaruv elementi tekshiruvidan o‘tdi. Ruscha menyuda 1024 px kenglikda logotip WebKit orqali 128 px, Chromium orqali 169 px bo‘ldi. 1121 px dan boshlab til nomi to‘liq ko‘rsatiladi. `verify:fast`, `verify` (199 faylda 1 826 test), `lint` o‘tdi. Til tugmasi foni brendning siyoh rangiga moslandi. WebKit tasvirida Oisha tugmasi rozilik panelining chetiga tushgani ko‘rindi. Keng panel ochiq paytda Oisha pastdan 72 px ko‘tarildi. Narx buyurtmasi yaqinida tugma darhol yashiriladi. Tanlovdan keyin avvalgi joyga qaytishi uchun brauzer sinovi yozildi.
- Chromiumda ham 328 holat va 3 696 ta boshqaruv elementi tekshirildi. O‘n birinchi yig‘mada 50 ssenariy o‘tdi. Yangi, 51-sinov eski CSS da planshet tugmasi rozilik panelini to‘sishini qayd etdi. Qo‘shimcha sinov avval tanlangan xizmatning yashirin maydoni ko‘rinishini kutgan. Ko‘rinib turgan belgi va yuboriladigan qiymatni alohida solishtirishga o‘tkazildi. Chromium va WebKit’da 4 tilda, menyudan Diletta loyihasi orqali xizmat arizasiga besh bosish bilan yetib borildi. Orqaga qaytish va fokus tasdiqlandi. Ariza yuborilmadi. Impeccable tekshiruvida 30 o‘zgargan interfeys faylida 0 muammo.
- O‘n ikkinchi yig‘mada 566 ta sahifa yaratildi. 262 manzilda sarlavha, til belgilari, indekslanish va tavsif, portfoliodagi 196 holatda esa tegishli narx havolasi yana tekshirildi. `verify:fast`, `verify` (1 826/1 826), TypeScript va `lint` o‘tdi. Oisha va cookie paneli orasidagi masofa WebKit’da ko‘rinadigan 64 holatda 7 px bo‘ldi. Chromium sinovi brauzer tiliga ko‘ra inglizcha ochilgan manzilda «Rad etish»ni izlagan. Sinov manzili `/uz` ga aniqlashtirilib, panel yopilganda tugma 24 px ga qaytishi va testning ESLint tekshiruvi tasdiqlandi. 375 × 667 px mahalliy nusxaning 6 haqiqiy tasviri va o‘lchangan tugma joylaridan `Mijoz-yoli.html` tayyorlandi. Faylda so‘rov yoki shakl yuborilmaydi. 13 ekran o‘lchamida 78 holat tekshirildi.
- Yakuniy Playwright ssenariylari 51/51. Tugma, rozilik paneli, tanlangan xizmat va navigatsiya bo‘yicha WebKit va Chromiumning har birida yana 124 holat tekshirildi. WebKit’da 64 va Chromiumda 56 marta tugma va keng panel birga ko‘rindi, barchasida 7 px masofa saqlandi. Diletta loyihasiga kirish, narx va arizani ochish, oynani yopish, orqaga qaytish 4 tilda ikkala brauzerda ham xatosiz o‘tdi. Birorta ma’lumot yuborilmadi. Alohida `Mijoz-yoli.html` namunasi ham ikki brauzerda 78 tadan ko‘rinishda tekshirildi. `Mijoz.html`dan namunaga havola qo‘shildi. Mobil Lighthouse uchun 6 sahifada 3 tadan o‘lchov belgilandi.
- Oxirgi yig‘madagi 7 bo‘limli `Mijoz.html` va `Mijoz.pdf` uchun 14 tasvir joylandi. 70 ko‘rinish va 7 betdagi kontent chegaralari qayta tekshirildi. `Sinov.html` 11 o‘lchamda ikki holatda sinovdan o‘tdi. `Mijoz-yoli.html` ning yakuniy havolalari bilan Chromium hamda WebKit’da 78 tadan holat o‘tdi. `JonBranding-mijoz-yoli-2026-12-30.zip` ichidagi 22 fayl manbadagi fayllar bilan birma-bir solishtirildi.
- Mahalliy Next.js yig‘masiga mobil Lighthouse 18 marta qo‘llandi. Har uch natijaning medianasi bo‘yicha bosh sahifa 75, narxlar 75, logotip 82, Portfolio 81, Diletta 80 va mijozlar fikri 77 ball. Barcha 18 hisobotda SEO 100 va accessibility 100. LCP medianasi 4,4–6,1 soniya. Avvalgi mahalliy o‘lchovga nisbatan narxlar 965 → 795 kB (−18%), logotip sahifasi 734 → 580 kB (−21%). Jonli saytdagi tezlik, reyting va haqiqiy arizalarni qabul qilish bu natija bilan tasdiqlanmaydi. O‘zgarishlar mahalliy tarmoqda saqlandi. Production va Sanity ma’lumotlari o‘zgartirilmadi.
- Lighthouse’ning 18 ta HTML hisobotini tashqi tarmoq so‘rovlari bloklangan Chromium oynasida alohida ochib tekshirdim. Hammasi ishladi. 55 ta loyiha fayli tanlandi, egasining `AGENTS.md` tahriri ushbu o‘zgarishlarga kiritilmadi.

## 2026-12-30 — Mobil tezlik va yangi dizaynni jonli saytga chiqarish

- Egasi yangi dizaynni mobil tezlik yaxshilangach jonli saytga chiqarishni so‘radi. `origin/main` hozir `50dc6408`, mahalliy 4 commit bilan `40587917`. GitHub Actions’da shu main uchun Cloudflare Workers deploy’i muvaffaqiyatli. Boshqa ochiq PR yo‘q. Egasi tahrirlagan `AGENTS.md` o‘zgarishlarga qo‘shilmaydi.
- Eski jonli versiya va yangi mahalliy versiya uchun alohida o‘lchov. 6 ta o‘zbekcha sahifa, har biri 3 martadan, yangi profilda mobil Lighthouse. Sinov yo‘li — bosh sahifa, portfolio, loyiha, xizmat narxi va tanlangan ariza oynasini ochish, yozish so‘rovisiz. Browser plugin not available. Playwright orqali fon rejimida sinov.
- Birinchi jonli bosh sahifa o‘lchovida narxlar sahifasi bilan bir xil 72 ball olindi. Mahalliy 6 sahifada 108 kB umumiy animatsiya moduli bor. Dastlabki yuklanish, mijozga kerak bo‘ladigan boshqaruvlar va sahifalar o‘rtasidagi harakat alohida tekshirilmoqda.
- Dastlabki o‘zgarishlar. Sahifalar almashuvi va Oldin/Keyin uchun Framer Motion’ning ixcham DOM moduli ishlatildi. Doimiy mobil aloqa paneli serverdan tayyor chiqadi, suriluvchi panel faqat kerakli sahifalarda yuklanadi. Narxlar sahifasida forma mijoz tanlaganda yuklanadi, fokus va sichqoncha kelganda modul oldindan tayyorlanadi.
- Mobil telefonda chat oynasi yopiq turganda yashirin suhbat moduli yuklanmaydi. Oisha tugmasi, salomlashuv, desktop va aylantirish holatlari inobatga olindi. 9 fayl bo‘yicha dastlabki 63 ta sinov o‘tdi. Eski jonli versiyada Lighthouse NO_NAVSTART sababli yozilmagan urinishlar takrorlandi, 18 ta to‘liq hisobot olindi.
- Egasi aniqlik kiritdi. Tulqin Xolmirzayev (0:21) va Qadoq va patent (0:26) bir mijoz. Sanity’dagi ikki chop etilgan yozuv, saytdagi asl lavhalar va ovozlar tekshirildi. Videolar shu tartibda qayta kodlanmasdan 47,268 soniyaga birlashtirildi. FFmpeg orqali 1 418 kadr va to‘liq AAC oqimi asl ikkita faylga mosligi hamda MP4 boshida moov borligi tekshirildi. Asl fayllar saqlandi.
- Ikkala yozuv chop etilganidagina Tulqin Xolmirzayevning foto va ismi saqlanib, xizmat ikkinchi kartadan olinadi. Besh aylana muqova desktopda bir qator, planshet va mobil qurilmalarda tugallanmagan oxirgi qator markazda. Rozilik berilgan fayllardan 9 ta kichik WebP nusxa yaratildi. Saytda yirik ko‘rinishda asl fayl, yangilangan CMS rasmlarida Sanity ishlaydi.
- Birinchi yig‘ishda boshlang‘ich siqilgan JS bosh sahifada 309 dan 276 kB, narxlarda 319 dan 270 kB ga tushdi. Yuklanish izida ilova o‘rnatish oynasi kerak bo‘lmaganda ham to‘liq animatsiya kutubxonasini chaqirgani ko‘rindi. Oyna alohida talab bo‘yicha yuklanadi, o‘rnatish hodisalari va xizmat ishchisi saqlandi. TypeScript va 12 fayldagi 81 sinov o‘tdi. Desktop xizmatlar menyusi telefonlarga ortiqcha kod yubormasligi uchun HTML details va summary orqali ochiladi. Klaviatura, sichqoncha va xizmatga o‘tish sinovi qo‘shildi.
- Keyingi yig‘ishda 8 sahifada dastlabki siqilgan skriptlar hajmi 14–19% ga kamaydi. 262 sahifaning SEO belgilari, 196 loyiha va xizmat havolasi hamda 9 ta tegishli menyu, narx va ariza ssenariysi o‘tdi. Media sinovida 320–1280 px oralig‘ida beshta aylana, bitta Tulqin kartasi va bosilguncha nol MP4 so‘rovi kuzatildi.
- Chromium’da 47,27 s lik lavha boshida, ikkinchi qismida va oxirida ijro bo‘ldi. WebKit vaqtincha mahalliy sertifikat bilan uchala MP4’ni ham rad etdi. Alohida 127.0.0.1 manzilida saytning o‘z pleyeri shu WebKit’da 0,15 s, 22,12 s va 46,43 s nuqtalarida ijro etildi, Range 206. Ishlab chiqarish sozlamalari o‘zgarmadi. PWA oynasining eski qora foni brendning siyoh rangiga almashtirildi.
- 6 sahifa jonli saytda 390×844 o‘lchamda suratga olindi. To‘liq tezkor tekshiruvda palitra ro‘yxati xatosi chiqdi. Ilovani o‘rnatish oynasi va mobil paneldagi 4 eski rang olib tashlandi, panel skrollni kuzatmaydi. Ilovani o‘rnatish moduli yuklanishi uchun sinov real vaqtli kutishni ishlatadi. Takroriy 5 faylda 32 sinov o‘tdi. Ikki dizayn tekshiruvi, jumladan 49 ta o‘zgargan ishlab chiqarish fayli bo‘yicha natija toza. GitHub’dagi PR va mahalliy to‘liq qayta tekshiruvga tayyor.
- `bbbd83b1` GitHub’da #609 ga yuborildi. PR bo‘yicha CI 52791418093, kod tahlili, xavfsizlik va Product book Chromium muvaffaqiyatli yakunlandi. To‘liq Chromium to‘plami main push uchun tuzilgan. ESLint xatosiz. Dastlabki ikki mahalliy to‘plamda faqat palitra tekshiruvi eski kod bilan ishga tushgan edi. Tuzatishdan keyin `verify:fast` 199 faylda 1 829 ta sinovdan o‘tdi.
- To‘liq `verify` 1 829 ta sinov va TypeScript bilan o‘tdi. PR #609 asosiy tarmoqqa `662ed036` sifatida birlashdi. GitHub Actions’dagi Lighthouse 12.6.1 bir marta `/` uchun 55 ball va `/en` uchun 81 ball qayd etdi. SEO, qulaylik va best practices ikki manzilda 100. Bu localhost sinovi, jonli natija alohida o‘lchanadi.
- O‘zbek, rus, ingliz va xitoy tillarida ikki brauzerda har birida 5 ta bosish bilan Diletta → narx → tegishli xizmat tanlangan ariza, yopish va qaytish tekshirildi. 304 ekran holatida 3 312 boshqaruv tekshiruvi o‘tdi. Yopiq details ichidagi havolalar alohida ochib tekshirildi. Eski umumiy `[data-site-header] summary` tanlagichi ikkita HTML elementga mos keldi. 52 sinovdan 51 tasi o‘tdi. JavaScript o‘chiq holat uchun yagona ko‘rinadigan menyu va `/aloqa` yo‘lini aniq tekshiradigan sinovga o‘tildi.
- JS o‘chiq holatning alohida sinovi, keyin barcha 52 Chromium sinovi o‘tdi. 4 til, kichik, landshaft, planshet va desktop ekranlari qamrab olindi. Test fayli ESLint va TypeScript tekshiruvlaridan o‘tdi. Xizmat menyusi sababli ikki summary bir vaqtda HTML’da bo‘lishi haqidagi saboq `docs/AGENT_EXPERIENCE.md` ga qo‘shildi. Bu bosqich saytning ishlab chiqarish kodini o‘zgartirmaydi.
- Cloudflare #52795704244 orqali `662ed036` jonli saytga chiqdi, sakkizta nazorat so‘rovi birinchi urinishda 200. Asosiy va www manzillarida har biri 24 sahifa, 4 tilda 16 ta sharh va beshta aylana tekshirildi. Birlashgan fayl 6 611 950 bayt, 47,27 s, uchta Range 206. 15 ta video va audio manbaning boshi hamda oxiri ochildi. GitHub #52794079146 yozuvida uchta xato aniqlandi. Ikkita eski menyu tanlagichi va audio sinovining sahifa tayyor bo‘lishidan oldin MP3 fayliga o‘tishi. `tests/example.spec.ts` menyuni klaviaturada ochib, havolalarni tekshiradi. `tests/p0-p1-regression.spec.ts` dagi sinovlar oddiy MP3 va tayyor pleyer holatlarini alohida tekshiradi.
- Jonli sayt Lighthouse 13.4.0 sinovida oldin va keyin uch martadan o‘lchandi. Bosh sahifa 72 → 76, portfolio 70 → 84, Diletta 74 → 83, narxlar 70 → 73, logotip 80 → 79, fikrlar 73 → 77. Oltala sahifada kamroq trafik, SEO va qulaylik 100. Portfolio 1 076 → 607 kB, LCP 6,57 → 3,82 soniya. Alohida GitHub sinovining 55 balli ogohlantirishi hisobotga qo‘shildi. Beshta maqsadli Chromium sinovi takrorlamasdan o‘tdi, shu jumladan JavaScriptsiz MP3 va OGG ishlamaganda zaxira ijro.
- Saytning yig‘ilgan nusxasida 55 ta ochiq sahifa sinovi birinchi urinishda o‘tdi (Chromium). Tahrirlangan 3 ta sinov fayli ESLint va TypeScript’dan o‘tdi. Eski va yangi 6 ta mobil ko‘rinish, 36 ta Lighthouse hisoboti va bitta sahifali PDF tekshirildi. 51 ta fayl arxivdan qayta o‘qilib asl nusxalar bilan solishtirildi. Ushbu o‘zgarishlar sinovlar va hujjatlargagina tegishli.

## 2026-12-30 — Portfolio va Jon Branding vizual tizimi

- Ichki Portfolio sahifalari uchun birinchi ekranda loyiha nomi va xizmat turiga joy ajratildi. Sana, narx va loyihalarning tasdiqlangan matniga tegilmadi. Diletta’da dastlabki holat 390 px ekranda 595 px, Boyarin’da 697 px edi. Oq fon va umumiy sarlavha uslubi ishlatildi.
- 49 sahifaning 47 tasida 488 galereya rasmi bor. Tasvirlar asl nisbatda ko‘rsatiladi. Kattalashtirish oynasini klaviatura, tugmalar va surish bilan boshqarish mumkin. JavaScript o‘chirilganda to‘g‘ridan-to‘g‘ri rasmga havola ishlaydi.
- Sanity’dagi 8 ta e’lon qilingan Oldin/Keyin namunasi 7 ta slug bo‘yicha bog‘lanadi. Boyarin’da logotip va qadoq alohida ko‘rsatiladi. Bosh sahifadagi mavjud qirqish, yashirish va kattalashtirish qoidalari saqlandi. Bir juftlikda ortiqcha tanlov menyusi va o‘z sahifasiga havola olib tashlandi.
- SAVOD ichki sahifasida mahalliy rasmni qayta formatlash xatosi takrorlandi. Jonli manzilda tekshirilgan uchta o‘lcham 200 qaytardi. Mahalliy WebP to‘g‘ridan-to‘g‘ri beriladi. Yangi tarjimalar o‘zbekcha, ruscha, inglizcha va xitoycha lug‘atga qo‘shildi.
- Loyihadagi qaytish havolasi filtr va dastlabki so‘rov parametrlarini Portfolio ichida saqlaydi. Loyiha manziliga kuzatuv parametrlari qo‘shilmaydi. Texnik kalit so‘zlar faqat metadata ichida qoldi.
- 568 × 320 oynada cookie tanlovi Diletta muqovasining pastki qismini yopdi. Orqaga qaytish havolasi va nom chapda, to‘liq muqova o‘ngda turadi. Tasvir uchun yuqoridagi va pastdagi joy oldindan ajratiladi. Sinov muqovaning kamida 99 foizi ochiq qolishini tekshiradi.
- To‘rtta tildagi 196 ta HTML nusxada sarlavha, tavsif, galereya, e’lon qilingan juftliklar va metadata tekshirildi. Galereya va muqovalardagi 524 xil CDN tasvirining kichik nusxasi yuklab ochildi. 390 px da Diletta, Rash Milk va Boyarin rasmlari 228 px dan boshlanadi.
- Dizayner uchun tahrirlanadigan Asoslar va Interfeys SVG varaqlari qo‘shildi. Mahalliy boshlang‘ich sahifa orqali tizim, shablonlar va Portfolio ochiladi. Alohida tarqatma 61 ta fayldan iborat. Repozitoriyga sinov rasmlari va arxivlar qo‘shilmaydi.
- Tekshiruvda 42 ta brauzer sinovidan 40 tasi birinchi urinishda o‘tdi. Portfolioga tegishli 9 tasi o‘tdi. Bosh sahifa portret videosi uch takrorda ishladi. Oldin/Keyin surish sinovining beqarorligi alohida tekshirildi.
- Bevosita teginishda 8/8, yangilangan sinovda ketma-ket 5/5 urinish o‘tdi. Dastlabki avtomatik aylantirishdagi tafovut docs/AGENT_EXPERIENCE.md da yozildi. Mobil tugmaning to‘liq ko‘rinishi va surish yo‘lidagi uchta nuqta alohida tekshiriladi. Mahalliy production rejimida yakuniy Playwright sinovlari 42/42.
- Chromium va WebKit’da ichki sahifalarning 154 holati, jumladan 42 ta qisqa yotiq oyna tekshirildi. 568 × 320 oynada cookie tanlovi ochiq bo‘lganda ham Diletta muqovasi to‘liq sig‘di. Maslahat manbalari portfolio_diletta va portfolio_savod. Ma’lumot yuborilmadi.
- Yig‘ilgan 566 sahifa ichidagi 200 ta Portfolio manzilida sarlavha, tavsif, H1, canonical, til havolalari va x-default tekshirildi. To‘rt tilning har birida sahifa nomlari takrorlanmadi. Impeccable tekshiruvi Portfolio va taqqoslash komponentlarida 0 topilma. `verify:fast` 198 faylda 1 793 ta testdan o‘tdi.
- Tarqatma ochilgach ikki brauzerda 320–1440 px oralig‘idagi 8 ta o‘lcham sinovdan o‘tdi. Mahalliy SVG havolasi yuklash o‘rniga faylni ochgan holat uchun ikkala vektor nusxasi boshlang‘ich sahifaga ham joylandi. Yuklangan SVG fayllar asl nusxaga baytma-bayt teng. Internet so‘rovlari 0.
- To‘liq `npm run verify` TypeScript tekshiruvi va 1 793 ta test bilan o‘tdi. `npm run lint` va `git diff --check` xatosiz yakunlandi.
- Mahalliy production nusxasida Lighthouse 13.4.0 mobil rejimida `/portfolio` va `/portfolio/savod` sahifalarini sinadi. Ikkalasida ham SEO va foydalanish qulayligi 100/100. Mazkur ikki hisobot tezlikni o‘lchamaydi. Portfolio va yangi brend qoidalari mahalliy taklif bo‘lib turibdi. Sanity yozuvi va jonli nashr amalga oshirilmadi.
- Ro‘yxat ikkita brauzerda 120 holatda qayta tekshirildi. Barcha 4 tilda 49 ta loyiha, 6 ta filtr va JavaScriptsiz ishlaydigan havolalar saqlandi. Loyiha ichidagi qaytish tugmasi til, tanlangan yo‘nalish va UTM parametrini saqladi. Past yotiq ekrandagi birinchi muqovaning 47 foizigina darhol ko‘rindi. Shu holat uchun alohida joylashuv sinovga olindi.
- 568 × 320 da sarlavha va filtrni chapga, ikkita loyihani o‘ngga joylash sinovi o‘tkazildi. Eski tartibda ikki muqovadan hech biri to‘liq sig‘madi. Dastlabki maketda 4 til, 9 o‘lcham va 7 tanlovdan iborat 252 holatda birinchi muqova to‘liq sig‘di. O‘zgarish balandligi 459 px gacha bo‘lgan 460–879 px ekranlarga tatbiq qilindi. Yangi filtr natijalari sahifa boshidan ko‘rinadi.
- WebKit sinovida ruscha «Фирменный стиль» tanlovining ichki maydoni ikkita ensiz o‘lchamda chegaradan oshdi. Tanlov eni tugma bilan cheklandi. Tezkor ketma-ket o‘tishlarda ro‘yxat shu zahotiyoq yangilanadi. Birinchi ikki tanlov manzilga darhol, keyingilari 500 ms tanaffusdan so‘ng oxirgi tanlov bo‘yicha yoziladi. Sahifadan chiqish va brauzer cheklovi ham sinovga qo‘shildi. 15 ta ro‘yxat testi va Next.js ishlab chiqarish rejimidagi yig‘ish muvaffaqiyatli yakunlandi.
- Chromium 308 va WebKit 308 holat, har birida 11 ta yotiq o‘lcham, 4 til, 7 toifa. Birinchi muqova 100% ochiq, bosish maydoni faol, gorizontal siljish yo‘q. WebKit’da yashirin menyuning ichki eni bo‘yicha ikki ogohlantirish alohida tekshirildi. 460 va 480 px da haqiqiy matn va tugma ikki qatorda to‘liq sig‘di. Uch marta tez tanlab, loyiha ichidan qaytilganda so‘rov manbasi va tanlov 4 tilda saqlandi. Usul `docs/AGENT_EXPERIENCE.md` ga qo‘shildi.
- So‘nggi yig‘ishda 566 sahifa yaratildi. Portfolio uchun 4 ta ro‘yxat va 196 ta loyiha sahifasida SEO tekshiruvlari o‘tdi. To‘rt tilning hammasida 49 loyiha, 488 ta galereya rasmi hamda yetti loyihada sakkizta taqqoslash bor. 524 ta takrorlanmas rasm manzili avvalgi muvaffaqiyatli tekshiruvga aynan mos. Impeccable kod tekshiruvi va `git diff --check` xato topmadi.
- Yangilangan yig‘ishda mobil Lighthouse orqali Portfolio va SAVOD sahifalari alohida qayta tekshirildi. SEO hamda foydalanish qulayligi 100/100. Bu ikkita mahalliy hisobotda tezlik baholanmadi. Chromium’da 43/43 Playwright sinovi o‘tdi. Yangi yotiq ekran sinovi to‘rtta o‘lchamda birinchi ikkita muqovaning bosilishini tekshirdi. Maslahat oynasi ochildi, sinov arizasi yuborilmadi. Mahalliy tarqatmadagi `UI/jon.css` va `src/styles/jon.css` bir xil.
- Yakuniy `npm run verify:fast` va `npm run verify` tekshiruvlarining har birida 198 ta fayldagi 1 796 ta test o‘tdi. TypeScript va `npm run lint` xatosiz tugadi. `JON-1.0.zip` ichidagi 61 ta fayl yaxlit va nusxalarga baytma-bayt mos. Portfolio `codex/portfolio-gallery-1230` tarmog‘ida mahalliy saqlandi. Bu ish doirasida Sanity ma’lumotlari va jonli Portfolio o‘zgartirilmadi.

- Jonli sahifaning 320, 390, 768 va 1440 px nusxalari tekshirildi. 320 px ekranda birinchi muqova 606 px dan boshlangan. Katta ekranda filtr satrining ikki cheti kesilgan. Manba — 50dc6408, /portfolio, Playwright.
- Mavjud 49 loyiha, 6 yo‘nalish, Sanity tartibi va animatsiyalar saqlanadi. Logotip manbasi — public/assets/logos ichidagi uch SVG. Yangi vizual qoidalar loyiha sifatida tayyorlanadi.
- Portfolio birinchi ekranida ixcham sarlavha, telefon uchun tanlov menyusi va katta ekran uchun sig‘adigan filtrlar. Har bir loyiha bitta havola. Toifa URLda, maslahat oluvchilar uchun avvalgi portfolio_list manbasi saqlandi. Bosh sahifadagi ixcham navigatsiya va cookie tanlovi moslashtirildi.
- Kartochkalarga faqat ko‘rsatiladigan ma’lumot uzatiladi. 9 ta muqova o‘z loyihasining e’lon qilingan galereyasidan tanlandi. Ikkala Sanity fayli mosligi tekshiriladi. Studio’da muqovani almashtirish yoki rasmni olib tashlash tanlovni bekor qiladi.
- 49 ta muqova va 35 ta animatsiya tekshirildi. Harakatni kamaytirish yoqilganda animatsiya ishlamadi. Chromium va WebKit’da to‘rt tilda 120 ta ko‘rinish, 6 ta filtr va maslahat oynasi tekshirildi. Ma’lumot yuborilmadi.
- JavaScript o‘chirilganida `loading.tsx` sabab ro‘yxat yashirin qolgandi. Ortiqcha chegara olindi. Birinchi ikki rasm server javobida, qolganlari ekranga yaqinlashganda yuklanadi. JavaScriptsiz ro‘yxat va loyihaga o‘tish uchun alohida sinov qo‘shildi.
- Sanity’da `listCover` qo‘shildi. Ro‘yxat rasmiga alohida kesim, muhim nuqta va to‘liq sig‘dirish sozlamalari beriladi. Maydon ixtiyoriy. Mavjud ma’lumotlar o‘zgartirilmadi. O‘qish so‘rovi va 12 ta komponent testi tekshirildi.
- src/styles/jon.css da asosiy qiymatlar, vazifalar, yorug‘ va to‘q fondagi komponentlar. O shakli JON logotipidagi o‘lchovdan olindi. Birinchi sinovda palitra va CSS ro‘yxati nomuvofiqligi aniqlandi. Qo‘shimcha tuslar asosiy palitradan olinadi. Eski istisno olib tashlandi va ikkala CSS fayl global animatsiya tekshiruviga qo‘shildi.
- Birinchi bosqichda 566 sahifa yig‘ildi. `verify:fast` 197 fayldagi 1 788 test, Playwright 39 ta sinov, yangi galereyada Impeccable 0 ta topilma. 320 / 390 / 768 / 1440 px bo‘yicha rasm boshi mos ravishda 606 → 144, 568 → 144, 619 → 190, 656 → 248 px ga o‘zgardi.
- Asl uchta SVG, to‘rt formatdagi shablon va muharrir, HTML/PDF qo‘llanma, interaktiv dizayn tizimi, 95 ta qiymat, 12 ta Lucide ikonka hamda TTF/WOFF2 shriftlardan iborat mahalliy to‘plam tekshirildi. Oq va to‘q rejimdagi UI har ikki brauzerda 14 tadan holatda sinovdan o‘tdi. Arxivdagi 56 fayl mazmuni asl fayllar bilan solishtirildi.

## 2026-12-30 — CMS 2-bosqich: mijoz logolari, jamoa, patent guvohnomalari

- Mijoz logolari avvaldan Sanity `brand` turidan o‘qiladi (34 ta). Qo‘shildi: bo‘sh javobda repo zaxirasi va “logo yoki Logo URL” tekshiruvi. “Ishlarimiz” logo animatsiyasi `portfolio.logoAnimation` orqali Studio’da tahrirlanadi; kesish koordinatalari kodda qoldi.
- Yangi turlar `teamMember` va `certificate`, o‘qish `src/lib/data/{team,certificates}.ts` orqali, repo ro‘yxatlari zaxira. Teglar `sanity:team`, `sanity:certificates`; webhook filtri hujjati yangilandi (Sanity’dagi webhook’ni qo‘lda yangilash kerak).
- Patent sahifalaridagi guvohnoma soni va eng tez muddat endi ro‘yxatdan hisoblanadi.
- `getServicePage` sonlarni Studio tahriridan oldin qo‘yadi. Keyin qo‘yilganda tahrirlangan satr jim tashlab yuborilardi; test qo‘shildi. `docs/SANITY-SAYT.md` ga jamoa va guvohnomalar bo‘limi yozildi.
- Sanity production’da 11 `teamMember` va 19 `certificate` draft bor, e’lon qilinmagan. Hammasi birga e’lon qilinsin: bitta a’zo yoki guvohnoma e’lon qilinsa, sahifada faqat o‘sha ko‘rinadi.

## 2026-12-30 — Telefonda birinchi ochilish va pastki panel

- #604 chiqqach, Chromium va WebKit’da asosiy 416 ekran holati, chegaradagi 328 holat va xitoycha 60 keng ekran tekshirildi. Boshqaruvlar ko‘rindi. 288 bosish, to‘rt til va JavaScript o‘chirilgan portfolio sinovlari o‘tdi. #601 dagi 3 Lighthouse o‘lchovida mobil mediana 68, #604 dagi 6 o‘lchovda 72,5, sahifa hajmi 876 → 581 KiB, SEO 100. Keyingi #585 chiqqach 3 ta natija 68, 66 va 64 bo‘ldi. Alohida nashr sabab ekaniga dalil yo‘q.
- Tezligi 4 marta pasaytirilgan Chromium’da bir xil resurslar bilan 16 marta sinov qilindi. Har bir variant to‘rt martadan navbat bilan ochildi. Ikkala o‘zgarish birga sinab ko‘rilganda, boshlang‘ich uzoq vazifalarning 50 ms dan oshgan qismlari yig‘indisi medianasi 567 → 503 ms bo‘ldi. Bu alohida tajriba, Lighthouse balli emas.
- Telefonda yashirilgan suzuvchi tugma 767 px gacha sahifaning siljishini o‘lchamaydi. Keng ekranda 260 px chegarasidan o‘tilganda belgi yangilanadi. Vidjetning oynasi va telefon raqamlarini kuzatish ishlayveradi. 22 px kichik Oisha belgisida uchta CSS to‘lqini qoldi. Chatdagi katta belgilar va faol holatlar avvalgidek canvas ishlatadi.
- Eski kodda ikki yangi tekshiruv yiqildi. Tuzatishdan keyin uch fayldagi 13 ta maqsadli test o‘tdi. #607 dagi ulashish havolasi o‘zgarishi asosiy tarmoqdan olindi.
- `verify:fast` va `verify` da 1 771/1 771 test, TypeScript, ESLint va 566/566 sahifa yig‘ilishi o‘tdi. Repo ichidagi detektor yo‘q. O‘rnatilgan Impeccable CLI ikki o‘zgargan komponentda muammo topmadi. Playwright’da 33/33 sinov o‘tdi.
- Chromium va WebKit’da 320, 375, 390, 767 px dan 768 px ga va ortga almashish, chatni ochib-yopish va maslahat oynasi 8/8 holatda ishladi. WebKit HTTP sinovi va undan keyingi so‘rovlarni yo‘naltirish sinovi xatolari mahalliy HTTPS bilan bartaraf etildi. `docs/AGENT_EXPERIENCE.md` ga sabab va dalil kiritildi. Jonli saytdagi #607 versiyada ham WebKit’da to‘rt tilda chat va maslahat oynasi tekshirildi. Hech qanday ariza yuborilmadi.
- #607 jonli sahifasida Lighthouse mobil ballari 67, 73 va 72, SEO 100. #608 ochilgach, #606 dan kelgan CMS yangilanishi bilan faqat shu jurnaldagi birinchi satrlar to‘qnashdi. Har ikkala yozuv saqlandi.
- #606 bilan birgalikda `verify:fast` va `verify` 1 779/1 779 testdan o‘tdi. Brauzerning manzil satri egallagan joyni hisobga olib, yanada qisqa ekranlar sinaldi. 160 ta holatning 29 tasida boshqaruv yoki birinchi ikkita tugmaning bir qismi yopildi. Ruscha 320 × 460 oynada Playwright tugma pastini 322,02 px, rozilik paneli tepasini 307 px deb o‘lchadi.
- Juda qisqa oynada sarlavhani bitta qatorga sig‘dirish va gorizontal holatda unga ikkala ustunni berish sinab ko‘rildi. WebKit’da 320 × 420 va 320 × 425 uchun ruscha sarlavha yana ikkiga bo‘lindi. Eng kichik o‘lcham 20 px ga moslandi. Panel, tugmalar va rasmlar to‘rt tilda, rozilik oynasi ochiq va yopiq paytda tekshirildi. Yakuniy uslubning sinovida Chromium 416/416, WebKit 416/416 natija berdi. Impeccable CSS tekshiruvida muammo chiqmadi.

## 2026-12-30 — Ariza yo‘qolmasligi uchun forma tuzatishlari (#585)

- Sayt formalari arizani `postLead` orqali yuboradi. Internet almashsa yoki sahifa 6 soatdan ortiq ochiq tursa, sessiya fonda yangilanadi va o‘sha ariza bir marta qayta yuboriladi. #588 da qo‘shilgan bosh sahifa shakli ham shu yo‘lga o‘tkazildi.
- `998` bilan boshlangan chala raqam va eski `8 90 …` yozuvi telefon maydonida rad etiladi.
- `submit-form` ariza kamida bitta kanalga (Telegram, CRM yoki CRM navbati) yetgach taxminan 8 soniyada javob beradi, qolgan ish `waitUntil` bilan tugaydi. Hech bir kanal qabul qilmasa, avvalgidek 503 va PDF ochilmaydi. `website-crm.ts` o‘zgarmadi.
- GitHub’dagi birinchi to‘liq sinovda typecheck va ESLint o‘tdi, 1 632 testdan 1 tasi yiqildi: `slow-crm.test.ts` dagi soxta soat haqiqiy tayyorgarlikdan o‘zib ketgan. Soat endi CRM chaqirilgach yuradi. Qayta sinovning hammasi o‘tdi. Jonli saytga ariza yuborilmadi, haqiqiy telefonda sinalmadi.

## 2026-12-30 — Mobil nashr tekshiruvi va xitoycha slayd

- #602 @ c9cd198b asosiy tarmoqqa birlashdi. #603 eski ulashish rasmini tikladi. Cloudflare nashri 52701718316 @ fef6ffa2 va jonli tekshiruv o‘tdi. Ikkala domenda yangi CSS va HTML ko‘rindi. To‘rt tildagi bosh sahifa va sharhlar sahifasida SEO sarlavhalari, canonical, til havolalari, JSON-LD turlari va 6 ta aylana hamda 4 ta odatiy video saqlandi.
- O‘zbekcha bosh sahifada bir xil sharoitdagi uch Lighthouse o‘lchovi medianasi, #601 dan #603 gacha. Mobil tezlik 68 → 74, LCP 5,34 → 4,52 s, trafik 876 → 583 KiB, kompyuter 95 → 96, SEO 100. GitHub’dagi alohida sinovlarda 79 va 48 ball olindi. Bu natijalar jonli sayt medianasiga qo‘shilmadi. Chrome 4G taqlidida 843 → 540 KiB, rasm 3,77 → 3,73 s, video va rozilik oynasi 5,65 → 5,40 s.
- Chromium 344/344, WebKit 72/72, sensorli boshqaruvda 288/288 bosish o‘tdi. Ikkala brauzerda 24 soniyali mos rolik va maslahat oynasi ochildi. CRM’ga sinov arizasi yuborilmadi. JavaScript o‘chirilganda sahifa ichidagi kutish tugamadi, tashqaridan DOM’ni o‘qish to‘rt tilda rasmlarning hammasi yuklanganini tasdiqladi. 7 bo‘limga bevosita havolalar, 34 mijoz logotipi hamda SAVOD tekshirildi.
- Qo‘shimcha 328 holatdan bittasida, xitoycha 1920 × 820 oynada tugmaning pastki cheti 757,19 px, cookie paneli 755 px chiqdi. Avval Playwright testi xatoni jonli sahifada takrorladi. Xitoycha satr balandligi uchun yuqori bo‘shliq 128 px bilan cheklandi. Boshqa tillarga va rasm o‘lchamiga tegilmadi.
- Sinovdagi yangi uslub keng ekranda 60/60 holatdan o‘tdi. 1920 × 820 da tugma bilan panel o‘rtasida 11 px qoldi. verify:fast, verify, lint, 566/566 sahifa yig‘ilishi va 22 ta Chromium sinovi o‘tdi. Repozitoriydagi eski detect.mjs yo‘li yo‘q, o‘rnatilgan Impeccable CLI o‘zgargan CSS uchun 0 ta muammo qaytardi.
- Qo‘shimcha sahifa testlarida JavaScript o‘chirilgan holat o‘tdi. Pastga surish testi esa telefon va kompyuterda silliq harakat tugashidan oldin 647 va 665 belgi sanadi. Jonli sahifada takrorlandi. Endi test har qadamda enni va chizilgan matnni o‘lchaydi, takroriy satrlarni hisoblamaydi, 1 000 belgi chegarasini saqlaydi hamda oxirgi panelga yetishni tekshiradi. Dalillar docs/AGENT_EXPERIENCE.md ga yozildi.
- Tuzatishdan so‘ng tayyor nusxada 33/33 Chromium sinovi, TypeScript va o‘zgargan testlar uchun ESLint o‘tdi. To‘rtta tilda ko‘rinadigan havolalar va shakllar saqlandi.

## 2026-12-30 — Mobil tezlik va bosh slayd boshqaruvi

- Egasi mobil yuklanishni tezlashtirish, kichik ekranlarda bosh slayd tugmalarini tuzatish va saytga chiqarishni so‘radi. #598 asosida to‘rt til va 21 ta ekran o‘lchami rozilik oynasi bilan va usiz tekshirildi. 320 × 640 ekranda o‘zbek tilida uchala tugma ustida pastki aloqa paneli turdi. 375 × 667 ekranda birinchi kirishda rozilik oynasi ham boshqaruvni yopdi.
- Dastlabki o‘lchovda bosh rasm 26 KiB atrofida edi. Birinchi ekrandan pastdagi ishlar muqovalari va portfolio sahifasining oldindan yuklanishi ham shu paytda tarmoqqa tushdi. O‘lchovlar va ekran tasvirlari alohida sinov papkasida saqlandi.
- Kichik va past ekranlarda loyiha nomi va 44 × 44 boshqaruvlar tasvir ustidagi qatorga o‘tkazildi. Yonboshlatilgan telefonlarda matn va slayd yonma-yon. Dastlabki flex sinovida tugmalar ishlasa ham, mobil havoladagi rasmlarning eni nolga tushdi. Grid bilan tuzatildi. Takroriy 168 holatda tasvir o‘lchami va tugmalar tekshirildi.
- Tanlangan loyihalar rasmlari va logo harakati yaqinlashganda yuklanadi. HTML ichida havola, nom va JS o‘chirilgan brauzer uchun rasm saqlanadi. Portfolio sahifasining oldindan yuklanishi o‘chirildi. Bosh slaydda keyingi rasmga ikki soniya kutish qo‘shildi. Mijoz logotiplarining animatsiyadagi ikkinchi nusxasi faqat qator ko‘ringach chiqadi. Uchta fayldagi 18 ta test o‘tdi.
- 4 tilda 144 ta sensorli bosish orqali pauza, oldinga, orqaga va davom ettirish sinovdan o‘tdi. 320 × 480 dan boshlab qo‘shimcha 192 holatda boshqaruv tekshirildi. Eng qisqa ekranlarga ixcham oraliq va ruscha tugmalarga mos kenglik berildi. Regressiya sinovi avtomatik skrollsiz koordinata bo‘yicha bosadi.
- Dastlabki mahalliy sinovlarda yuk 1 044 KiB dan 734 KiB ga tushdi. Alohida o‘lchovlarda brauzer ekrandan tashqaridagi xizmatlar, takliflar va footerni kechroq joylashtirganda kamroq vaqt sarfladi. To‘rt til va 14 kenglikda kontent balandligi o‘lchanib, CSS orqali shu joy oldindan ajratildi. Keyingi mahalliy Lighthouse sinovida 730 KiB, tezlik 68 va SEO 100 chiqdi. Bu jonli sayt natijasi emas.
- Ishchi tarmoq #600 va #599 bilan 7376a434 gacha oldinga surildi. Yangi ulashish rasmi va grpc-js 1.14.7 saqlandi. Logotip manzillari JSX’da ochiq ko‘rsatildi, o‘zgargan to‘rtta ishlab chiqarish faylida impeccable tekshiruvi toza.
- 43 ekran × 4 til × 2 rozilik holatida 344/344 tekshiruv o‘tdi. 7 bo‘limga to‘g‘ridan-to‘g‘ri kirish, mobil va desktop portfolio, 34 mijoz logotipi, JavaScript o‘chirilganda 4 ta muqova ham tekshirildi. 375, 768 va 1 440 piksellarda SAVOD, logo animatsiyasi va aloqa shaklining xatodan so‘ng qayta yuborilishi ishladi. Forma sinovida server javobi almashtirildi, CRM’ga ariza yuborilmadi.
- 7376a434 asosida verify:fast, verify (1 747 test), lint va build (567/567) o‘tdi. Playwright’da yopiq dialog ichidagi tugma hisobga tushgani uchun bir tekshiruv xato chiqdi. Faqat boshqaruv qatorining bevosita tugmalarini tanlash bilan takroriy sinov o‘tdi. Alohida #601 dagi ulashish rasmi uchun 404 tuzatmasi 6dc9d5f5 orqali olindi. To‘liq nashr tekshiruvlari shu versiya ustida takrorlanadi.
- #602 ochildi. WebKit’da 480 × 320 ruscha sahifada uzun maslahat tugmasi video tugmasini pastga surdi. Tugmalar bir qatorda qoldirildi, uzun matn o‘z tugmasida o‘raladi. 72/72 WebKit tekshiruvi o‘tdi, ruscha holat Playwright sinoviga qo‘shildi. Mobil 4G taqlidida o‘zgarishdan avval jonli sahifada uch sinov medianasi 3,77 s LCP va ilk ochilishdagi 4 ta portfolio muqovasi bo‘ldi.

## 2026-12-30 — Aylana videolarni alohida ko‘rsatish

- Jonli #597 nashrida /otzivlar sahifasida 6 ta aylana xabar va 4 ta oddiy video bitta sarlavha ostida, bosh sahifada bitta qatorda ko‘rindi. Egasi aylana sharhlarni ajratishni so‘radi. Ikkala joyda Sanity’dagi video shakli va har bir tur ichidagi joriy tartib saqlanadi.
- Dastlabki tekshiruvda SAVOD va rozilik bilan arizani qayta yuborish ishladi. Ariza javoblari sinovda almashtirildi. To‘rt tilda aylana pleyerda surish tekshirildi. 320 × 640 ekranda bosh slayd boshqaruvi pastki aloqa paneli ostida qoladi va yuqoriga surilgach ko‘rinadi.
- Bosh sahifaga mustaqil suriladigan ikki qator, /otzivlar sahifasiga to‘rtta tur va alohida havolalar qo‘shildi. Xabarlar o‘z shakli bo‘yicha guruhlanadi, tarkibsiz bo‘lim va ekranga sig‘adigan qator strelkalari yashiriladi. Mobil ko‘rinishda ikkitadan, katta ekranda 6 ta aylana va 4 ta odatiy video ko‘rinadi.
- Sarlavhalar to‘rtta tilda umumiy lug‘atdan olinadi. Sanity’dagi mavjud 2 222 satrni o‘zgartirmasdan faqat `reviewsPage.round` satrini kiritish uchun avvalgi bir martalik ko‘chirish skripti kengaytirildi. Sinov rejimi bitta yangi satrni aniqladi. Ochiq qoralama bo‘lsa, skript yozmaydi.
- Birinchi mahalliy yig‘ish 566 sahifa, 11 ta komponent tekshiruvi va 14 ta ekran sinovidan o‘tdi. Hajm taxmini ikki qatorning o‘lchangan balandliklariga moslandi. 375 px da yangi oynada #video sahifa boshida qoldi, bo‘lim tugmasi esa ishladi. Bosh sahifadagi dastlabki havolani tekislash kodi ikkala sahifaga umumlashtirildi. Havolani bevosita ochish hamda mustaqil boshqaruv uchun regressiya sinovi qo‘shildi.

## 2026-12-30 — Tarjimalar bitta audio manzilidan foydalanadi

- #597 ning birinchi nusxasi (`415491da`) mahalliy tekshiruvlarda 1 741 ta test va 18 ta Chromium sinovidan o‘tdi. SonarCloud 4,1% takrorni ko‘rsatdi. To‘qqiz qatorning hammasi `static-data.ts` ichida bir xil media yo‘llarini tillar bo‘yicha qayta yozishdan chiqqan.
- Zaxira ro‘yxatdagi har bir sharhning tasviri va yozuvi bitta joyda, to‘rtta tarjimasi esa shu yozuv ichida saqlanadi. `src/data/testimonial-fallbacks.json` faqat zaxira ro‘yxat. Asosiy manba Sanity va uning nashr holati o‘zgarishsiz qoldi. Mijoz iqtiboslari o‘zgarmadi.
- Tuzilmani o‘zgartirishdan oldingi va keyingi eksportlar qiymat va tartib bo‘yicha solishtirildi. 14 ta sharhning barcha to‘rtta tilidagi 56 nusxasi, 34 ta brend va 5 ta loyiha mos tushdi. Sharhlar, til, narx sahifalaridagi iqtiboslar va media bo‘yicha 81 ta sinov o‘tdi. Sifat chegarasi o‘zgartirilmadi.

## 2026-12-30 — Ovozli sharhlarni talab bo‘yicha yuklash

- #596 CI 52635750201 va Cloudflare 52636965613 muvaffaqiyatli. Nashrda 18 tarif, pleyerning 5 ta ochiq fayli, 10 ta bayt oralig‘i, 4 tilda surish, WebKit telefon va kompyuter profillarida pauza va ovoz tekshirildi.
- Dastlab MP3 uchala sharhni ham ochdi, lekin WebKit `preload="none"` bo‘lsa ham uchalasini so‘radi. Playwright hodisasida ko‘rinmagan so‘rovlar mahalliy HTTP serverida aniqlandi. Alohida tajribada bir va ikki manbali elementlar hamda to‘g‘ridan to‘g‘ri manzil ham so‘rov yubordi.
- Mijozning bitta sharhi bosilgandagina manbalar audio elementiga qo‘shiladi. Davomiylik, markaziy tugma, brauzerning boshqaruvi, klaviatura fokusi va uzilishda qayta urinish qo‘shildi. Tili chiquvchi sahifaning lug‘atidan olinadi. Qolgan sharhlar ochilmaydi. Sanity’dagi boshqa yozuv bilan eski audio aralashmaydi.
- Yangi sinov avval yiqildi, so‘ng 62/62 maqsadli va 18/18 Chromium sinovi o‘tdi. O‘zbekcha, ruscha, inglizcha va xitoychada WebKit MP3 ni, Chromium OGG ni tanladi. HTTP serverida birinchi bosishgacha 0 ta audio so‘rovi va har bir sinovda aynan uchta tanlangan fayl qayd etildi. 320, 375, 768 va 1366 px da ikkala formatga ataylab berilgan 503 javobidan so‘ng ijro bitta bosishda tiklandi. 15 ta muqova ikkala o‘lchamda yuklandi.

## 2026-12-30 — WebKit uchun ovozli sharhlar

- #596 (`2a5e7f33`) birlashtirildi. Lighthouse CI 52635750284 da tezlik UZ 76, EN 78, SEO, qulaylik va eng yaxshi amaliyotlar 100, CLS 0. #595 jonli saytida 454/454 manzil HTTP 200 qaytardi. H1, til, canonical, tavsif, JSON-LD va 2 124 ta muqobil havolada xato topilmadi. 12 ta maqola, 28 ta savdo sahifasi, 28 ta kontakt ko‘rinishi, ikki bo‘limda 6/6 dan tez bosish sinovi o‘tdi.
- Jonli saytda WebKit iPhone 14 va Desktop Safari profillarida 10/10 video ishladi. Har ikki profilda uchta OGG/Opus audio xato kodi 4 bilan ochilmadi. Sinovda WebKit media formatini qo‘llamasligi tasdiqlandi. Jismoniy qurilmalar ishlatilmadi.
- Tekshirilgan uchta asl yozuvdan bir kanalli 48 kHz MP3 nusxalar tayyorlandi. Asl fayllar o‘zgarmadi. Har bir juftlikni boshidan oxirigacha dekodlab solishtirganda davomiylik teng, tovush signali korrelyatsiyasi 0,9997 dan yuqori. Ijro oynasi OGG va MP3 orasidan mosini tanlaydi. Sanity’da yangi audio yuklansa, eski MP3 taklif qilinmaydi. RU, EN, ZH zaxira matnlaridagi ikkita yetishmagan audio manzil tiklandi. Studio va qo‘llanmaga MP3 tavsiyasi qo‘shildi. CMS bazasida o‘zgarish yo‘q.
- Avval beshta ma’lumot sinovi va OGG uzilganda ijro sinovi yiqildi. Tuzatishdan so‘ng 61/61 maqsadli test, 18/18 Chromium, lint, TypeScript, dizayn detektori va 566/566 sahifa yig‘ish o‘tdi. Ikki brauzer tizimi, to‘liq tekshiruv va jonli nashr yakuni alohida tekshiriladi.

## 2026-12-30 — Aylana video ochilguncha muqovani saqlash

- #595 (`50bf6ce7`) yakuniy 1 738 ta test va CI 52632768045 dan o‘tdi. Cloudflare 52633821756 saytdagi tekshiruv bilan muvaffaqiyatli yakunlandi. 18 ta tarif tekshirildi. Lighthouse CI 52632767993 da UZ 63, EN 79, ikkala sahifada SEO, qulaylik va eng yaxshi amaliyotlar 100, CLS 0.
- Jonli sahifada MP4 ni kechiktirib, bo‘sh qora doirani takrorladim. Yangi sinov avvalgi versiyada yiqildi. Endi kartochkadagi muqova o‘sha tanlangan fokus bilan shaffof pleyer ostida qoladi. Kadr kelgach video ko‘rinadi. Tarmoq uzilganda qayta bosib ochish mumkin. Harakatni cheklaganlar uchun yuklanish belgisi qimirlamaydi.
- Telegram Web A asosidagi alohida pleyer manbasi, izohi va versiya belgilari yangilandi. Muqova manzili freymga uzatilmaydi. Mijozlar rasmlari, tartib, Sanity yozuvlari va videofayllar o‘zgarmadi.
- Mahalliy tekshiruvda 59 ta maqsadli test, TypeScript, ESLint, dizayn detektori va 566 sahifalik yig‘ish o‘tdi. Chromium 17/17, jumladan ataylab berilgan 503 dan keyin bitta bosish bilan ovozli qayta ijro ishladi. Yuklanish paytida sakkizta namuna, WebKit telefon va kompyuter o‘lchamlari tekshirildi. To‘liq tekshiruv va jonli HTTPS sinovi keyingi bosqich.

## 2026-12-30 — Mobil ekranda birinchi bosish va yuklanish

- #595 kontakt va Sanity tuzatishlari ikkala mahalliy tekshiruvda 1 736 ta test, GitHub’da 52629962062 va 566 sahifalik yig‘ishdan o‘tdi. Keyin Chromium’da 14/15. Mobil taqqoslashni alohida qayta sinaganda 0/10 o‘tdi.
- Jonli sahifada vaqt yozuvi bilan muammo tasdiqlandi. Oldin/Keyin va sekin yuklangan aylana video muqovasini bosish ba’zan bo‘lim ishga tushishidan oldin keladi. Dastlab ikkita yangi sinov ham yiqildi. Endi muqova va loyiha havolasi birinchi HTML’da saqlanadi. Har bir bo‘lim o‘z tugmalarini ishga tayyor bo‘lganida ko‘rsatadi. Video bosilmaguncha yuklanmaydi. Muqovalar va tartib o‘zgarmadi.
- Maqsadli sinovlar 21/21, TypeScript, ESLint, dizayn detektori va 566 sahifalik yig‘ish o‘tdi. Mahalliy Chromium’da 10/10 tezkor tanlash, qaytish va barmoq bilan surish sinovi, shuningdek 15/15 umumiy brauzer sinovi o‘tdi. Alohida ko‘rishda 6/6 taqqoslash va 6/6 video, jumladan JavaScript 300 va 650 ms kechikkan holatlar o‘tdi. To‘liq testlar va CI ushbu tahrirda qaytariladi.

## 2026-12-30 — Kontaktlarning alohida ko‘chirish sinovi

- #595 birinchi holati bo‘yicha ikkala mahalliy tekshiruvda 1 730 ta test o‘tdi. GitHub’dagi sayt yig‘ildi. Ko‘rib chiqishda Node 24 da bevosita bajariladigan `settings` buyrug‘ida modul topilmayotgani aniqlandi. Avval yangi sinov bilan `ERR_MODULE_NOT_FOUND` takrorlandi.
- LinkedIn manzili yagona kontaktlar manbasiga ko‘chirildi. Bosh sahifa va alohida ko‘chirish buyrug‘i uni bir joydan oladi. Skript faqat yozuvlar identifikatorini tekshiradi va kontaktlarni logga chiqarmaydi. Mavjud nashr hamda qoralama bo‘lsa yangi sozlama yaratmaydi. Barcha beshta maydon bo‘sh bazadagi ilk sozlamalarda ham bor.
- `node scripts/migrate-settings-to-sanity.mts` yozishsiz tekshiruvdan o‘tdi. Mahalliy ochiq so‘rovda qoralama tekshirilmadi. Alohida sinovlar ma’lumot yozmaydigan sinov mijozida qoralama, amaldagi hujjat, bo‘sh baza va tokensiz holatlarni tekshirdi. 47 ta test, TypeScript va lint yashil. Yangi tahrir uchun ikkala to‘liq tekshiruv, CI va brauzer sinovlari takrorlanadi.

## 2026-12-30 — Jonli sahifalar va Sanity kontaktlari

- #594 (`3b3dee1c`) ikkala to‘liq mahalliy tekshiruvda 1 711 ta test, 15 Chromium sinovi va 52626183581 asosiy CI’dan o‘tdi. 52625360545 ko‘chirish rejasini tekshirdi. 52626198189 tasdiqlangan sayt matnlarining 12 nusxasini muqova va sanalari bilan qo‘shdi. Oldingi 121 maqola va 133 boshqa yozuvning identifikatori va tahrir raqami bir xil qoldi. 109 ta Markdown yozuvidan ko‘chirilmagani qolmadi.
- Cloudflare nashri 52627462249 da yuklash tugadi. Dastlab `/llms.txt` 404 sababli yakuniy tekshiruv xato qaytardi. Uchala domenni qayta tekshirdik, yangi 5 144 baytli fayl 200 qaytdi. Birinchi sinovdan keyin saytning 8 manzili ketma-ket 2 marta muvaffaqiyatli o‘tdi. Jonli 12 sahifaning bo‘limlari, havolalari, jadval kataklari, sanalari va muqovalari avvalgi ochiq nusxalar bilan mos. 454 manzil va 2 124 til havolasi saqlangan. Mobil bo‘limlarga bevosita o‘tish joyida. CI Lighthouse 52626183570 da SEO, texnik sifat va qulaylik 100, CLS 0, tezlik 63/84.
- To‘rt tildagi aloqa sahifalarida Instagram matni profil havolasiga mos kelmagani tasdiqlandi. Ism va telefon havolasi endi tasdiqlangan manzildan olinadi. Saytdagi yagona ochiq kontaktlar boshqaruvi yuqori va pastki menyu, mobil panel, xizmatlar, maslahat shakllari, sotuv taqdimoti, sahifa kontaktlari va SEO uchun bir xil. Qoidalarning matni, narxlar, Oisha kuzatuvi va CRM yo‘nalishi o‘zgarmadi.
- Faqat e’lon qilingan `siteSettings` yozuvidagi beshta ommaviy maydon o‘qiladi. Telegram kanalini yozish havolasidan ajratdik. Domeni xato, shaxsiy taklif yoki ichki sahifa havolasi qabul qilinmaydi. Sanity’da kontaktlarning nashr qilingan hujjati yo‘q. Qoralama o‘qilmadi va o‘zgarmadi. Hozir sayt tasdiqlangan zaxira kontaktlarini ishlatadi.
- `/llms.txt` ham nashr paytida ayni ma’lumotdan yig‘iladi. Mavjud chiqarish tekshiruvi endi nashr matnini to‘liq solishtiradi. Eski nusxa yoki 404 holatida qisqa qayta tekshiradi, doimiy xato nashr tekshiruvini yiqitadi. 4 ta sinovdan oldin 3 tasi yiqildi, tuzatgach barchasi o‘tdi. Qo‘shimcha davriy vazifa yo‘q.
- 103 ta maqsadli sinov, ESLint, typecheck, Studio sxemasi va dizayn detektori o‘tdi. Yig‘ilgan 566 sahifalik versiyada 454 ta sitemap manzilining har biri HTTP 200, bitta H1, sarlavha, tavsif, til va to‘g‘ri canonical bilan ochildi. 28 ta ochiq sahifa, 4 tilda mobil aloqa va taqdimotning oxirgi slaydi, 15 brauzer sinovi o‘tdi. To‘liq tekshiruvlar va CI’dan keyin jonli saytda takrorlanadi.

## 2026-12-30 — Sharhlar, Sanity maqolalari, bo‘limlar va ochiq narxlar

- #593 (`7fb5e6c7`) GitHub Actions 52621462150 orqali 18 narxni va qo‘shimcha 7 matn bo‘limini Sanity’ga ko‘chirdi. Nashr 52622684756 tugagach jonli saytda 4 til bo‘yicha 24 xizmat sahifasi va 4 ta narxlar sahifasini tekshirdik. Avvalgi summalar, qidiruv tizimlariga berilgan narxlar va tilga mos manzillar saqlandi. Studio’da jami 49 guruh, 2 222 matn va 18 ta narx qayta o‘qildi.
- Telegram Web A pleyeri 4 tilda tez surish, birinchi bosishda pauza va yopish sinovidan o‘tdi. iPhone 14 va kompyuter Safari o‘lchamli WebKit sinovida Sherbekning ikki qismli 119,638 soniyalik roligi ovoz bilan ochildi. 6 aylana va 4 tik muqova, 3 audio, 2 yozma sharh ko‘rindi. JS, CSS, litsenziya va izoh fayllari chiqarilgan nusxaga mos. HTML’ga Cloudflare o‘z skriptini qo‘shadi. Qurilmalar brauzer orqali sinovdan o‘tkazildi.
- #593 uchun CI Lighthouse o‘zbekcha 63, inglizcha 78, qolgan uch toifa 100 bo‘ldi. Jonli saytda Lighthouse telefon 73, kompyuter 94, SEO va qulaylik 100, CLS 0. Cloudflare’ning `/cdn-cgi/challenge-platform/scripts/jsd/main.js` faylidagi ogohlantirishlar tufayli texnik sifat 81 bo‘ldi. Himoya sozlamalari o‘zgarmadi.
- 4 marta sekinlashtirilgan protsessorda 6 ta mahalliy solishtirishda ekrandan tashqari bo‘limlarni keyinroq hisoblash uzoq vazifalarning 50 ms dan ortiq qismlari yig‘indisi medianasini 538 dan 217 ms gacha tushirdi. Bu dastlabki variant, Lighthouse bali emas. 11 ta kenglik va til kombinatsiyasida ichki balandliklar qayta o‘lchandi. Takliflar bo‘limi matni tilga qarab o‘zgaradi. Uni doim o‘lchab, mijoz logotiplari uchun ajratilgan joyni to‘g‘riladik. Tugmalarni bosgandan keyin taqqoslash juftligini yoniga surish 320 va 375 px da ishladi.
- `#oldin-keyin` va `#home-inquiry` to‘g‘ridan-to‘g‘ri ochilganda oqimda kelgan blok yashirin bo‘lgani uchun sahifa tepasida qolardi. Dastlabki bo‘limga joylashish komponent ochilgach tuzatildi. Inson skroll, klaviatura yoki teginish bilan boshqarishi bilanoq kuzatish to‘xtaydi. Mahalliy Chromium va WebKit sinovida bo‘lim ko‘rindi. 375 px va 1440 px da arizaning xato va qayta yuborish holatlari sinov javobida ishladi. CRM’ga ariza yozilmadi.
- `/llms.txt` Next serverida 200, Cloudflare’ning ikkala domeni va workers.dev’da 404 edi. Workers uchun faqat oldindan tayyorlangan matn statik fayllarga qo‘shildi. 7 ta sinov va `4f5e2a51` bilan solishtirish 5 144 baytlik nusxani tasdiqladi. `docs/KOCHISH.md` va `docs/AGENT_EXPERIENCE.md` yangilandi.
- Saytdagi maqolalarning ochiq matni, jadvali, manzili, sanasi va muqovasini saqlaymiz. Sanity’da 109 ta eski yozuvning 97 tasi bor, 3 maqolaning 4 tildagi 12 nusxasi yetishmaydi. Ochiq sahifalar solishtirish uchun saqlandi. Mahalliy yozishsiz tekshiruv 12 ta yozuv va 12 ta muqova topdi. Mavjud qoralama va hujjatlar himoyalangan. `node --import tsx` eski yo‘l xatosini tuzatdi. 36 ta maqsadli test, ESLint, tiplar, 566 sahifalik Next yig‘ishi hamda dizayn detektori o‘tdi. Ikki to‘liq sinov, CI va ruxsatli Sanity tekshiruvi chiqarish oldidan bajariladi.

## 2026-12-30 — Halqani tez surganingizdan keyingi birinchi tegish

- 375 px mobil Chromium’da tez surilgach, keyingi tegish pauza va yopish tugmalarida ishlamay qoldi. 220 ms ushlab sekin qo‘yib yuborganda nuqson takrorlanmadi. Tez surishda `touchend` bor, `click` yo‘q edi. Faqat ijro halqasida bitta barmoq bilan harakat qilganda inersiya to‘xtatildi. Sahifadagi boshqa tegishlar o‘zgarmadi.
- 320, 375, 430 va yotiq 812 px da to‘rt tilda tez surish, pauza, qayta surish va yopish sinovlari o‘tdi. Ushbu holat uchun yangi brauzer testi avval xato berdi. Tuzatishdan so‘ng ketma-ket uch marta ishladi. 12/12 mahalliy brauzer sinovi va 32/32 yo‘naltirish sinovi o‘tdi.
- Saytda pleyer fayllari 30 kun keshlanadi. Avvalroq kirgan mehmonlar ham yangi boshqaruvni olishi uchun HTML, JS va CSS manzillariga faylga mos versiya qo‘shildi. `src/proxy.test.ts` manzillar faylga mosligini tekshiradi. GitHub Code Scanning 137 holati `fixed` bo‘ldi.

## 2026-12-30 — Slaydlar uchun faqat o‘qiydigan tekshiruv

- #593 da GitHub Code Scanning 137 bir martalik tayyorlash skriptining tarmoqdan olingan rasmni diskka yozishini belgiladi. Tasdiqlangan rasmlar allaqachon loyihada. Endi tekshiruvchi ularni Sanity’dagi ochiq manba bilan faqat solishtiradi. Mahalliy rasm yoki ro‘yxatni qayta yozmaydi. Yangi Sanity rasmi eski nusxani ishlatmaydi.
- Tekshiruvda 25 ta WebP fayli, jami 733 838 bayt to‘liq mos keldi. Mahalliy test fayl nomidagi nazorat qiymatini ham tekshiradi. 8 ta test, ESLint va dizayn detektori o‘tdi. Yangi `tar` bilan ikkala sinov to‘plami ham 1 695 tadan testni o‘tkazdi. Sanity tekshiruvi 52618089313 muvaffaqiyatli yakunlandi.

## 2026-12-30 — Narxlar importi va nashr tekshiruvi

- #593 uchun yozishsiz Sanity tekshiruvi 52617322881 da 18 narx, 7 guruh va 763 matnni tasdiqladi. Ikkala mahalliy tekshiruv 187 fayldagi 1 695 ta sinovdan o‘tdi. Dizayn detektori va ESLint xato topmadi.
- 52617318115 da xavfsizlik tekshiruvi GHSA-q6pp-gp3x-fc7h sabab nashrni to‘xtatdi. Dependabot #591 dagi ayni tuzatish tekshirildi. npm reyestrida 8.2.3 faylining nazorat qiymati mos keldi. Faqat `tar` paketi yangilandi. Mahalliy `npm audit --omit=dev` hamda tekshiruvchi skriptning 5 sinovi xatosiz yakunlandi. Istisno qo‘shilmadi.

## 2026-12-30 — Xizmatlar katalogi va aylana video sharhlar

- #592 saytga chiqdi. Cloudflare ishga tushishi 52613785549, Sanity importi 52612626361. 42 guruhdagi 1 459 matn, bosh sahifa bo‘limlari, slaydlar va 35 ta logotip tekshirildi. Telegram Web A asosida moslangan pleyer, manba va litsenziya sahifalari ochildi. WebKit sinovida iPhone va kompyuter o‘lchamida ovoz, vaqtni almashtirish va yopish ishladi.
- To‘liq sharhlar sahifasida Telegramdagi 6 ta aylana video birga, so‘ng 4 ta tik video chiqadi. Har bir format ichida Sanity tartibi saqlanadi. Bosh sahifa tartibi va 3 ta tasdiqlangan muqova o‘zgarmadi. Dastlabki 2 ta slayd uchun tasdiqlangan WebP fayllarining 25 o‘lchami saytdan beriladi. Sanity’da rasm yangilansa, yangi manzil avtomatik ishlaydi.
- Narxlar va 6 ta xizmat sahifasi uchun Sanity boshqaruvi qo‘shildi. 13 ta xizmat, qo‘shimcha sinf va 4 ta paket narxidan iborat katalog yig‘ish paytida tekshiriladi. 7 guruhda 763 ta tahrirlanadigan matn ajratildi. Hozirgi tariflar, paketlar va chegirma qoidalari saqlandi. Mavjud hujjatlar va qoralamalar ustidan yozilmaydi.
- To‘rt tilda narxlar, 24 ta xizmat sahifasi, o‘zbekcha va ruscha strategiya savollari hamda `llms.txt` natijasi 4f5e2a51 bilan solishtirildi. Mahalliy yig‘ishda 566 sahifa tayyorlandi. Narxlar bilan birga jami 28 ta sahifa tekshirildi. 24/24 xizmat sahifasidagi takliflar JSON-LD orqali ham berildi.
- Asoschi videosini sahifa ochilishi bilan bosishdagi uzilish ikki marta takrorlandi. Havola asosiy sahifaga ko‘chirildi. 390 va 1366 px da birinchi bosishda ochildi. Sanity schema, TypeScript va brauzerdagi 11 ta sinov muvaffaqiyatli o‘tdi. Tekshiruvlar va chiqarish tartibi `docs/SANITY-SAYT.md` va `docs/NARXLAR.md` da.

## 2026-12-30 — Sanity va mobil sharhlar

- #592, 4f5e2a51. Bosh sahifa, matnlar va logolar uchun 1 663 test, 8 ta Chromium sinovi, 565 ta statik sahifa, Studio kirish oynasi va barcha 15 muqova tekshirildi. Vaqt chegarasidan chiqqan bitta fayl testi alohida va to‘liq qayta sinovda o‘tdi.
- Sanity yozuvsiz tekshiruvi 42 bo‘lim, 1 459 qator, 35 animatsiya va 3 rolikni topdi. Tasdiqlangan ochiq materiallar uchun 52612626361 ishga tushirildi.
- Mobil va kompyuterda sharhlar hali aralash balandlikda. Turlar ichidagi CMS tartibini saqlab, 6 ta aylana va 4 ta tik videoni alohida qatorlarda sinovdan o‘tkazdim.
- Keyingi qadamda katalogning amaldagi summalari va xizmat sahifalarini Sanity orqali boshqarish. Narx, davlat boji, chegirma va shartlar o‘zgarmaydi.

## 2026-12-30 — Studio, muqovalar va matnlarning sinovi

- Cloudflare 52607261436 tugadi. jonbranding.uz da mobil hamda kompyuterda 10 video, 3 audio, 2 yozma sharh va 15 muqova tekshirildi. 8 juftlikning ikkala varianti ochildi. Ochiq pleyerning ikki matn faylini Git chetlab o‘tgan edi. Endi ularning aniq manzillari va matnlari testga kiritildi.
- Fadak Market 65 betlik brendbuki va agentlikning 383-xabaridagi ma’lumotga asosan 15-bet logotipi qo‘shildi. Loyiha ID lari kanonik nusxalar bilan tekshirildi. Tulqin va Umidjon kadrlarida yuz joylashuvi yaxshilandi. Sanity muqovasida tahrirchi belgilagan kesim va nuqta mahalliy nusxadan ustun.
- 42 matn bo‘limida 1 459 ta qator, 35 logo, 3 ta slayd, 8 ta asosiy loyiha va 3 video yozishsiz tekshirildi. Tahrirlar chog‘ida to‘liq tekshiruv va 565 sahifali ishlab chiqarish yig‘masi muvaffaqiyatli tugadi. Studio schema validate xatolari 0. Narxlar va aksiya qoidalari o‘zgarmadi.

## 2026-12-30 — Bosh sahifa va logotiplarni Studio orqali boshqarish

- 8abe98f9 bilan aylana video va juftliklar asosiy tarmoqqa qo‘shildi. website-media ko‘chirish uchun alohida holat yozuvi ishlatiladi. Tahrirdagi kontaktlar o‘z holicha qoladi.
- Bosh sahifa slaydlari va galereya tartibi, bo‘limlar ko‘rinishi, uchta video va muqova, mijozlar logotiplari va loyiha animatsiyasi uchun Sanity maydonlari qo‘shilmoqda.
- Video yuklanganda avvalgi fayl faqat zaxira. Mavjud tasdiqlangan rasmlar aynan shu fayl Studio’da turganida tezkor mahalliy nusxadan ko‘rsatiladi. Matn va katalog boshqaruvi keyingi bosqich.

## 2026-12-30 — Sanity sozlamalari qoralamasini saqlash

- GitHub orqali yozishsiz tekshiruvda yagona to‘qnashuv hali chop etilmagan siteSettings qoralamasida ekanligi aniqlandi. Kontaktlar va qoralama o‘z holicha qoldi.
- Ko‘chirish holati alohida websiteState hujjatiga ajratildi. Bu eski kontakt qoralamasi keyin chop etilsa ham o‘chirilgan sharhni qayta chiqarmaydi.
- Yangi telefondagi loyiha tanlovi, 8 juftlik, 6 aylana, 4 tik va 3 audio fikr mahalliy Chromium sinovidan o‘tdi.

## 2026-12-30 — Aylana pleyer va Sanity ko‘chirish tekshiruvi

- Pleyer mahalliy va Sanity fayl nomlarini tekshiradi. Media manzili tasdiqlangan katalog va kodlangan fayl nomidan tuziladi.
- Media manbalari uchun SHA-256 ro‘yxati qo‘shildi. Sanity fayl identifikatorlari faqat mavjud resursni topish uchun ishlatiladi.
- Qoralamasi bor loyiha faqat e’lon qilingan havola orqali o‘qiladi. Tahrirdagi yozuvga tegilmaydi. Yangi ID to‘qnashuvi va sozlamalardagi qoralama yozishni to‘xtatadi.
- Mahalliy verify:fast va verify 1 649 testdan o‘tdi. ESLint va yozishsiz tekshiruv 15 sharh, 8 juftlik va 14 ta mahalliy rasmni tasdiqladi. GitHub tekshiruvi qayta ishga tushiriladi.

## 2026-12-30 — Mobil tanlash

- 183 ta faylda 1649 test, i18n va muvofiqlik sinovlari o‘tdi. To‘liq tekshiruvda mobil surish funksiyasining yopuvchi qavsi topildi va tuzatildi. TypeScript qayta tekshirildi.

## 2026-12-30 — Telegram Web A, Oldin/Keyin va Sanity media

- Aylana pleyer mustaqil HTML/CSS/JS sifatida qo‘shildi. Telegram Web A 5ccf8da8 dagi RoundVideo va useRoundVideoSeek moslashtirildi. GNU GPL v3, manba va o‘zgarishlar qaydi pleyer yonida. Qolgan to‘rtta video tik formatda qoldi.
- 3 ta yaxshi muqova o‘zgarmadi. 7 ta video muqovasi yaxshilandi, 3 ta audio va 2 ta yozma sharhga mos rasmlar qo‘shildi. Tasdiqlangan yuz rasmi bo‘lmaganda brend yoki ochiq biznes profili ishlatildi. 375/1280 px sinovida barcha 15 rasm yuklandi, 10 video va 3 audio ishga tushdi. Ovoz, pauza, klaviatura va kursor bilan aylana bo‘ylab surish tekshirildi.
- Oldin/Keyin uchun 7 loyiha va 8 ta juftlik tayyorlandi. Jonli GROQ eski 4 ta taqqoslashni va bitta takror portfolioni qaytardi. 4 til, 320–1440 px va kattalashtirish sinovlari o‘tdi. Mobil ekranda uch qatorga tushgan nomlar o‘rniga tanlash menyusi va chap/o‘ng surish qo‘shildi.
- Mavjud qo‘lda ko‘chirish vositasiga website-media qo‘shildi. Quruq sinov 3 yangi fikr, 12 mavjud fikr, 8 taqqoslash, 14 yangi rasm va 10 qayta ishlatiladigan rasmni tasdiqladi. Ko‘chirishdan so‘ng yashirilgan yoki nashrdan olingan materiallar mahalliy ro‘yxatdan qayta chiqmaydi. Qo‘llanma docs/SANITY-SAYT.md.
- Build 565/565 va lint o‘tdi. Dastlabki tekshiruvda aniqlangan bitta yangi fon qiymati sayt tokeniga almashtirildi. Palitra va media sinovlari qayta o‘tdi. `audio/` uchun til yo‘naltirish regressiyasi testi qo‘shildi.

## 2026-12-30 — Jonli media, muqovalar va CMS tekshiruvi

- 4bf5d8fd, CI 52593156685 va Cloudflare 52595385086 muvaffaqiyatli. Jonli domenning 53 fayli, 10 bayt oralig‘i va 375/1280 brauzer sinovida 10 video, 3 audio, Sherbek roligida 59.35 → 60.2 s o‘tish tekshirildi. Sherzod videosi dastlab 15 s da ishga tushmadi, takror sinovda o‘tdi.
- Egasi yaxshi muqovalarga tegmaslikni so‘radi. Jonli holatdan Den Aroma, Almaz Shoes va Sherzod Beknazarovning 3:4 rasmlari saqlanadi. 6 ta video xabar aylana, Umidjonning roligi tik. Telegram Web A ochiq manbasidan alohida ijro oynasini moslash boshlandi.
- Sanity'ning oshkora bazasida 255 ta kontent, 682 ta rasm va 8 ta fayl ko‘rindi. 57 portfolio yozuvi va 555 ta noyob loyiha/taqqoslash tasviridan ko‘rib chiqish jadvali tayyorlandi. Rasmiy kanalning 407 ta xabari ichidan Jafiko Light, Boyarin qadog‘i, Zayyan va Parfino o‘zgarishlari topildi. Yangi juftlikka faqat tekshirilgan ommaviy manbalar olinadi.

## 2026-12-30 — Oldin va keyin, sharhlar muqovalari

- #589 (4bf5d8fd) birlashtirildi. Lokal verify:fast 1 641 sinovdan o‘tdi. Cloudflare jonli tekshiruvi alohida bajariladi.
- Egasi taqqoslash ko‘rinishini almashtirishni va har bir sharhga mijozning chiroyli suratini qo‘yishni so‘radilar. Avvalgi blokda telefon ekranida oxirgi loyiha kesilib qolardi. To‘rtta loyiha bir xil o‘lchamdagi juft rasmlar, loyihani tanlash va kattalashtirilgan ko‘rik bilan yangilanmoqda. Mavjud asl tasvirlardan foydalaniladi.
- Profil va aloqa yozuvlari loyiha guruhlari bo‘yicha tekshirildi. Faqat tasdiqlangan ochiq suratlar, mijozning o‘z videosidan tanlangan kadrlar va tegishli loyiha materiallari qo‘llanadi. Shaxsiy yozishmalar va profil manzillari saytga qo‘shilmaydi.

## 2026-12-30 — Videoni o‘rtasidan ochish

- #588 (12c8252f) Cloudflare Workers orqali nashr qilindi. Jonli saytda yangi sahifalar, SAVOD, 34 logotip, aloqa shakli va ikkala rolik formati tekshirildi. 4 tilda 32 ta ekran o‘lchami sinaldi. Sahifa manzillari, metama’lumotlar va sitemap’dagi 454 ta manzil soni o‘zgarmadi. GitHub Lighthouse mobil SEO 100, tezlik UZ 65 → 69, EN 80 → 83. Mahalliy verify:fast va verify sinovlaridan 1 629 tasi o‘tdi, ESLint xatosiz.
- Jonli videolarni oldinga o‘tkazishda Cloudflare statik fayllarga yuborilgan Range so‘roviga to‘liq 200 javobini qaytardi. Audio va videoni Worker orqali 206 va 416 bilan uzatish qo‘shildi. Sinovda haqiqiy Sherbek MP4 va Sevara OGG fayllari bilan 10 so‘rovning tarkibi va uzunligi mos. 15 ta tegishli sinov, typecheck hamda o‘zgargan fayllar ESLint tekshiruvi o‘tdi.

## 2026-12-29 — Egasi so‘ragan nashr, sharhlar, muqovalar va aloqa

- Avvalgi mahalliy dizaynni nashr qilish, to‘rtta sharh, video, SAVOD, asoschi, logotipli ishlar muqovalari va murojaat shaklini tekshirish topshirildi. Alohida ish shoxi 6a15e6a5 dan boshlandi. Jonli chiqarish GitHub Actions va Cloudflare orqali tekshiriladi.
- Kanal tarixi qayta solishtirildi. 12, 23, 24-roliklar kanalda ochiq, manba o‘lchamlari Telegram ma’lumotlariga mos. 16-rolikning Almaz Shoes asl MOV fayli arxivda topildi. 21-postdagi yozishmadan shaxsiy ma’lumotsiz faqat fikr olinadi. Asoschining Instagram posti bo‘yicha R1 montaji va Sanity’dagi haqiqiy loyiha xizmatlari tekshirilmoqda.
- SAVOD’ning mobil kartasi, peshtoq va detal rasmi tasdiqlangan Sanity manbalaridan bevosita WebP fayllariga olindi. 375 px eski sahifada bir SAVOD tasvirining joyi 0 px edi. Sherbekning kanal №23–24 ikki qismi birlashtirildi (119,64 s), ovoz va ulanish eshitildi. №12 va №21 ham uchta yozuvning tarkibida. Almaz va Den Aroma hamda Instagram’da mahkamlangan «Men haqimda» roligi saytning ichki video pleeriga o‘tkazildi. Asoschi montaji №174, veb-nusxa №135 bilan tekshirildi. Eski jonli Lighthouse birinchi o‘lchovi mobil 35, kompyuter 74, ikkala SEO 100.
- Egasi Sherbekning ikki xabarini birlashtirishni so‘radilar. Bosh sahifa va portfolioda logotip dizayni ko‘rsatilgan 34 loyiha uchun mavjud tasdiqlangan logolarning ikki qismini jonlantirish, harakat cheklovida esa statik rasmni saqlash kiritildi. Bosh sahifaga ism, telefon, ixtiyoriy xizmat va bog‘lanishga rozilik bilan mavjud /api/submit-form oqimi ulandi. Amalga oshirilgan tekshiruvlar alohida qayd qilinadi.
- Vimeo’dagi muallif sahifasidan nomi va davomiyligi tekshirilgan Sherzod Beknazarov videosi olindi. Bosh sahifadagi uchta tashqi sharh endi saytdan MP4 sifatida ochiladi. Qayd etilgan statik xatolar (CSS ro‘yxati va logotip fonlarining media ma’lumotlari) tuzatildi. Yangi shaklning rozilik, xato, qayta yuborish va dublikat holatlari hamda to‘rt til uchun sharh testlari o‘tdi.
- Nashr oldidan 565 sahifa yig‘ildi. Chromium’da 8 ta asosiy sinov, 320/375/768/1440 px da to‘g‘ri video nisbati va bosilguncha MP4 so‘ralmasligi, 10 video va 3 audio, Sherbekning ulanish nuqtasi, SAVOD va murojaatni xatodan so‘ng qayta yuborish sinovdan o‘tdi. Ariza javobi sinovda almashtirildi, CRM’ga yangi murojaat yuborilmadi.

## 2026-12-29 — Bosh sahifa dizayni, mahalliy ko‘rik

- Egasi umumiy ko‘rinish, matn va tugmalar ko‘pligi, portfolio va mobil ko‘rinish bo‘yicha fikr bildirdilar. Jonli o‘zbekcha bosh sahifa 375×812, 768×1024 va 1440×900 o‘lchamlarda, cookie tanlovidan oldin va keyin ko‘rildi.
- 375×812 da birinchi rasm 745 px dan boshlangan, ustini tezkor aloqa paneli yopgan. Tanlangan ishlar 5 256 px da, kompyuterda 4 524 px da boshlangan. Dizayn sinovi alohida ishchi nusxada bajarilmoqda. Narxlar, CMS va jonli sayt o‘zgartirilmaydi.
- Birinchi ekranda oldindan e’lon qilingan Shirona, Rash Milk va SAVOD ishlari juft suratlar bilan ko‘rsatiladi. To‘rt tildagi sarlavhalar va amallar qisqartirildi. Portfolio ikkinchi bo‘limga, mobil menyu bilan cookie paneli alohida joylarga o‘tdi. Mijozlar va sharhlar ixchamlashtirildi. Galereyada filtrlash, yana ko‘rish, aylanishni to‘xtatish va kamaytirilgan harakat rejimi saqlandi.
- 2026-12-29 kuni Oisha orqali Telegram kanali boshigacha tekshirildi. Jonli bosh sahifa va /otzivlar sahifasida 8 video, 3 ovozli, 1 yozma sharh ko‘rindi. 7 fayl aynan mos. 4 material ro‘yxatda topilmadi. Sanity’da hech narsa o‘zgartirilmadi, xom materiallar repoga olinmadi.
- Egasi ishni davom ettirishni so‘radilar. Sayt uchun agentlik roligi portfoliodagi ishlardan qayta yig‘iladi. Kompyuter uchun 16:9 va telefon uchun 9:16 kompozitsiya alohida tayyorlanadi. Asoschi videosi saqlanadi.
- Esviro Spa, Shirona, Rash Milk, SAVOD, Arfadel va FIDDA loyihalaridan original cholg‘u musiqasi bilan 24 soniyalik ikkita rolik tayyorlandi. Har biri 720 kadr. 1920×1080 va 1080×1920 H.264/AAC fayllar, ikki WebP muqova, birinchi ekran va portfolio roligining alohida tugmasi qo‘shildi. Fayl faqat bosilganda tanlanadi. To‘rt tilda matnlar yangilandi. Asoschi roligining avvalgi manbasi saqlandi.
- Mahalliy Chromium sinovida 320 va 375 px kenglikda 9:16, 768 va 1440 px da 16:9 fayl tanlandi. Birinchi bosishgacha MP4 so‘ralmadi. Erta bosish holati uchun pleyer tugmasi tayyor bo‘lguncha o‘chiriladi. Sharhlar sahifasida 5 ta video va 3 ta audio ijro etildi. Vimeo uchta video uchun mahalliy va jonli sahifada sinov ulanishini rad etdi (HTTP 401). Qo‘shimcha ranglar ro‘yxatidan 10 ta eskirgan yozuv olib tashlandi. Filtrlar va 8 ta portfolio kartasi sinaldi.
- Harakatni kamaytirish rejimida server va brauzerdagi slayd tugmalari bir xil bo‘lishi uchun pauza boshqaruvi CSS orqali yashirildi. SAVOD uchun kichik ekranlarda portfoliodagi tik surat tanlandi. Sayt yig‘ildi (565 ta statik sahifa), 4 tilda 32 ta o‘lcham, 8 ta Playwright sinovi va dizayn detektori tekshirildi. 375×812 ekranda galereya 5 256 dan 648 px ga, 1440×900 da 4 524 dan 837 px ga ko‘tarildi. Mahalliy HTML ko‘rigi tayyorlandi.
- Yakuniy tekshiruvdan verify:fast, verify (179 fayl, 1 621 test), TypeScript, 34 ta o‘zgargan fayldagi ESLint va git diff --check o‘tdi. Mobil ekran aylantirilganda ijro uzilmadi. Oisha formasi 390 va 1280 px da yagona oynada ochildi, ariza yuborilmadi. Asoschi videosi manbasi avvalgidek, Vimeo sinov ulanishiga 401 berdi. 23 ta faylli mahalliy ko‘rik arxivi tekshirildi. Jonli sayt, CMS va narxlar o‘zgartirilmadi.

## 2026-12-29 — Logotip savollarini to‘rt tilda moslash

- #582 dan so‘ng #577 qo‘shilganda logotip sahifasida o‘zbekcha va ruscha 8 tadan, inglizcha va xitoycha 6 tadan savol qoldi. GitHub Actions tekshiruvi shu farqni topdi va yangi versiya chiqarilmadi.
- Ikki savolning mavjud inglizcha va xitoycha tarjimalari `logoDesignPage.facts.faqs` dan tegishli xizmat fayllariga olindi. Eski oltita javob, narxlar va ariza shakli o‘zgarmadi.
- Uchta fayldagi 47 ta sinov o‘tdi. Yangi savollar va javoblar lug‘atga aynan mosligi, oldingi oltita yozuv o‘zgarishsiz qolganligi alohida tekshirildi.

## 2026-12-29 — Xizmat sahifalari va asosiy tarmoqni moslash

- #583 dagi blog kodi va tarjimalari hamda #584 dagi xizmat matnlari saqlandi. To‘rtta lug‘atda faqat boshlang‘ich narxni ko‘rsatish qolipi qo‘shildi.
- #582 dagi umumiy sahifa kodi, xitoycha muqobil havola, video tavsifini iqtiboslardan chiqarish va GitHub MCP tuzatishi birlashtirildi. Lokal ulanish kalitlari repoga kiritilmadi.

## 2026-12-28 — Xizmat sahifalarini to‘rt tilda chiqarish

- Oltita xizmatning o‘zbekcha, ruscha, inglizcha va xitoycha sahifalari umumiy shablonda ishlaydi. Mahalliy nusxada 24 yo‘nalishning sarlavhasi tekshirildi. Tarjima va ariza shakllari bo‘yicha tafsilotlar `docs/DEV_LOG.md` da.
- O‘zgarishlar alohida tarmoqqa olindi. Yangi va o‘zgargan fayllar hamda beshta o‘chirilgan komponent holati zaxiradan tekshirildi. Takroriy GitHub MCP sozlamasi olib tashlandi. Ulanish foydalanuvchining Codex sozlamasidan olinadi.
- Tekshiruvda loyiha kalitlar skaneri va o‘zgargan TS/TSX fayllari bo‘yicha interfeys detektori muammo topmadi. Chiqarish GitHub tekshiruvlari va Cloudflare Workers orqali amalga oshiriladi.
- #582 tekshiruvi yangi kodning 26,8 foizida takror topdi. Besh xizmatning umumiy sahifa va metadata kodi `service-route.tsx` ga, matnlari `src/locales/service-landing/` ga ajratildi. 24 sahifaning sinov ma’lumotlari bilan chiqarilgan HTML va metadatasi ajratishdan oldingi nusxaga aynan mos keldi. To‘rt tildagi sinov arizalari tashqi tizimga yuborilmadi.
- Keyingi tekshiruvda takrorlanish 0,1 foizga tushdi. PR ko‘rigidan so‘ng umumiy matnlar to‘rt asosiy lug‘atning `serviceLanding` bo‘limiga olindi. Server faqat tanlangan tildagi matnlarni uzatadi. Firma uslubi sahifasida xitoycha muqobil havola ham ko‘rsatiladi.
- Qadoq sahifalarida Den Aroma nomi loyihalar ro‘yxatida qoldi. Video tavsifi mijoz iqtiboslaridan chiqarildi. Barcha tillarda buni va ariza tugmasining matnini tekshiradigan sinovlar qo‘shildi. 5 fayldagi 110 ta sinov o‘tdi.

## 2026-12-28 — Bosh sahifada Worker ishga tushishi

- #580 chiqarilgandan keyingi 964 ms qiymat sakkizta yangi ulanishning medianasi. Uni belgilagan ikki AMS so‘rovida ulanish o‘rtacha 263 ms, 103 gacha 138 ms va 103 dan 200 gacha 563 ms oldi. Har ikkala shablon keshdan olindi. Bir xil ulanishdagi keyingi sinovda bevosita statik fayl 191 ms, bosh sahifa 930 ms va takroriy so‘rov 162 ms oldi. Bu raqamlar hamma kechikish sababini bir xizmatga bog‘lash uchun yetarli emas.
- Tayyor shablon uchun OpenNext middleware yuklanmaydi. Keshda javob bo‘lmasa, OpenNext o‘zining avvalgi tekshiruvlarini bajaradi. Mahalliy Wrangler sinovida birinchi modul 676 832 baytdan 62 416 baytga qisqardi. Modulning birinchi fetch so‘rovi va keyingi so‘rovlar Server-Timing orqali ajratiladi. Bu belgi brauzer yoki TCP ulanishini aniqlamaydi.
- Mahalliy Miniflare sinovida to‘rt til, til yo‘naltirishi, narxlar, portfolio, admin sahifasi va formaga GET rad etilishi tekshirildi. Tayyor shablon bor holatda ikkala qo‘shimcha modul ham yuklanmadi. Kesh muddati, sessiya himoyasi va cheklovlar saqlandi.

## 2026-12-28 — Early Hints va takroriy ulanish

- Bir xil HTTP/2 ulanishlarida faqat User-Agent almashgan sinovda Chromium sarlavhasi bilan 8/8, umumiy diagnostika sarlavhasi bilan 0/8 marta 103 qaytdi. 103 va 200 javoblarida bir xil to‘rtta CSS fayli bor edi. Alohida Chromium sinovi ham oraliq javobni qayd etdi.
- To‘rt brauzer sinovida qayta kirishda cf_clearance borligi sababli OpenNext sahifani 194–210 ms davomida qayta tayyorladi. Endi Cloudflare tekshiruv belgisi va analitika roziligining aniq true/false qiymatlari umumiy HTML shablonidan foydalanishga to‘sqinlik qilmaydi. Bu cookie qiymatlari ruxsat berish uchun ishlatilmaydi, shablon yaratuvchiga ham yuborilmaydi.
- Til tanlovi, begona cookie, autentifikatsiya, qayta yuklash, RSC va oldindan ko‘rish so‘rovlari avvalgidek OpenNext orqali o‘tadi. Kesh chegarasi 30 soniya. Har javobda sessiya va CSP alohida qo‘llanadi. 147 ta maqsadli test va Miniflare orqali 7 so‘rov tekshirildi.

## 2026-12-28 — Menyularning birinchi yuklanishi

- Til tugmasi va mobil menyu tugmasi server HTML hujjatida saqlandi. Til ro‘yxati va mobil panel alohida yuklanadi. Fokus va bosish paytida kerakli kod yuklanishni boshlaydi. Ochilish so‘rovi bekor qilinsa, kech kelgan javob menyuni qayta ochmaydi.
- O‘zbekcha bosh sahifaning mahalliy production yig‘ilmasida boshlang‘ich zamonaviy JS fayllari 25 tadan 23 taga, umumiy hajm 989 314 baytdan 902 427 baytga tushdi. Har bir fayl alohida Brotli 5 bilan o‘lchanganda jami 297 518 baytdan 271 581 baytga tushdi.
- Chromium sinovlarida birinchi teginish, qayta ochish, tilni o‘zgartirish, hover, klaviatura, Escape va fokusni qaytarish tekshirildi. To‘rtta ssenariy ham o‘tdi.
- CI ranglar tekshiruvi ajratilgan panel uchun eski fayl nomini kutdi. Mavjud beshta rangning yozuvi panel bilan birga ko‘chirildi. Rang qiymatlari va tekshiruv qoidalari o‘zgarmadi.
- #578 asl manzilining Google mobil hisobotida Lenis scrollY o‘lchovi 30 ms qayta hisoblashga sabab bo‘ldi. Endi g‘ildirak animatsiyasi faqat aniq ko‘rsatkichli qurilmada va harakatni kamaytirish o‘chiq bo‘lganda yuklanadi. Kontent qayta yaratilmaydi. Teginish, fokus va sozlama almashishi uchun test qo‘shildi.
- Lenis bilan yakuniy mahalliy yig‘ilmada 23 ta boshlang‘ich JS fayli 882 582 bayt, Brotli 5 bilan 266 123 bayt. Besh Chromium ssenariysi o‘tdi. SonarCloud S9383 bo‘yicha xatoni qayta ishlaydigan mobil panel yuklovchisining fon vazifasi aniq belgilandi.

## 2026-12-28 — Yangi ulanishlar va mobil bosh sahifa

- Cloudflare boshqaruv panelida jonbranding.uz uchun Early Hints yoqildi va sahifa qayta ochilganda ham yoqilganligi tasdiqlandi. Oddiy HTTP/2 sinovida to‘rtta CSS Link keldi. Dastlabki 12 ta yangi ulanishda alohida 103 kuzatilmadi.
- CSS ko‘rsatmalari endi sahifa yangilanganda va til tanlanganida ham 200 HTML javobiga qo‘shiladi. Bu so‘rovlar avvalgidek shablon keshidan foydalanmaydi. Server-Timing sessiya va javob sarlavhalarini tayyorlash vaqtini alohida ko‘rsatadi.
- Mobil ekranda kompyuterga xos maslahat tugmasi yuklanmaydi. Ishlatilmayotgan bo‘lim o‘lchovlari olib tashlandi. Narx yonidagi 60 ellipsli bezak alohida, kech yuklanadigan SVG faylga o‘tdi. Taklif, matnlar va tillar saqlandi.
- Bosh sahifa, tugma, narx bloki, kesh, Worker va himoyaga oid 38 ta test o‘tdi.

## 2026-12-28 — Mijozlar logotiplari

- Logotiplar ekranda 96 yoki 128 piksel kenglikda chiqadi. Sanity rasmlariga faqat 96–512 piksel variantlari hisoblanadi. SVG asl holida ishlaydi. Har bir logotip uchun manzillar bir marta tuziladi va aylanma qatordagi nusxaga ham beriladi.
- Rasm yuklagich, kechiktirilgan yuklash, o‘lchamlar va matnli tavsif saqlandi. Takroriy nusxalarda tavsif o‘qilmaydi.

## 2026-12-28 — Versiya almashganda statik fayllar

- #574 ishga tushgach, #573 hujjati so‘ragan eski CSS va webpack JS fayllari 404 qaytardi. Buni yangi sahifada takrorlab bo‘lmadi. Google mobil hisobotida konsol xatosi qayd etilgan, lekin uning aniq URL manzili berilmagan.
- Asosiy tarmoq nashrida GitHub Actions avvalgi muvaffaqiyatli nashrning xeshlangan JS, CSS va WOFF2 fayllarini saqlaydi. Yangi fayllar ustidan yozilmaydi. Har safar faqat joriy nashr kelgusi safar uchun saqlanadi. Birinchi ishga tushirish yoki kesh topilmaganida yangi nusxa yaratiladi. HTML, API, maxfiy kalitlar va server kodi bu nusxaga kirmaydi.

## 2026-12-28 — Dastlabki uslublarni yuklash

- Bosh sahifadagi bloklovchi atelier.css manbasi 88 178 baytdan 16 064 baytga qisqardi. Eski dizaynning ishlatilmaydigan selektorlari olib tashlandi. Filtrdan keyin chiqadigan tugma strelkasi, galereya va taqqoslash elementlari saqlandi.
- Chrome orqali to‘rtta til, to‘rtta yo‘nalish va uchta kenglikda 48 ta taqqoslash o‘tkazildi. Dinamik galereya, filtr va “Oldin / keyin” bo‘limi alohida tekshirildi. Video tugmasining belgisi bezak sifatida SVG bilan chiqadi.
- Bosh sahifaning to‘rtta tilida ham ishlatilgan xeshlangan CSS fayllari yig‘ish vaqtida topiladi. Worker ularni HTML javobining Link sarlavhasida preload sifatida ko‘rsatadi. HTTP 103 berilishi Cloudflare sozlamasiga bog‘liq. Shaxsiy javoblar va kesh muddati o‘zgarmadi.

## 2026-12-28 — Bosh sahifaning birinchi ko‘rinishi

- #572 sinovida kompyuter bosh sahifani ochish bilan yuqori menyu uchun yettita qo‘shimcha so‘rov yubordi. Bosh sahifada logotip o‘z manzilini qayta yuklamaydi. Menyu havolasi ustiga kursor kelganda yoki klaviaturada tanlanganda keyingi sahifani tayyorlash boshlanadi.

- Bosh sahifada mobil aloqa paneli dastlabki HTML bilan chiqadi. Ilk bosish saqlanadi. Cookie oynasi foydalanuvchining oldingi tanlovini brauzerda tekshiradi. Boshqa sahifalarda yuklanish tartibi o‘zgarmadi.
- Portfolio kartasining kamida yarmi ko‘ringanda keyingi rasm yuklanadi va avtomatik almashish ishlaydi. Boshqa holatda foydalanuvchi nuqtalar orqali loyihani tanlay oladi. Havola nomi loyihaning ko‘rinadigan sarlavhasidan olinadi.
- Mahalliy Chrome sinovida to‘rtta tilda aloqa oynasi bittadan ochildi, cookie tanlovi saqlandi. Kompyuterda slayd almashishi va havolaning o‘qiladigan nomi tekshirildi. Haqiqiy ariza yuborilmadi.

## 2026-12-28 — Yangi ulanishdagi birinchi javob

- #571 da 12 ta yangi HTTP/2 ulanishining har birida ayni paytda bosh sahifa va statik WebP so‘raldi. Oltita holatda HTML sarlavhasi 1 soniyadan kechroq keldi. Xuddi shu ulanishlarda statik rasm javobi 93–179 ms edi. Keyingi HTML so‘rovi 84–199 ms oldi. Bu vaqtlarga DNS va TLS kirmaydi. Boshqa sinovda oddiy til yo‘naltirishi ham 1 194 ms kutdi.
- OpenNext tayyor sahifani qaytara olsa, katta Next serveri ishga tushmaydi. Wrangler yig‘ishda uni alohida fallback.js moduliga ajratadi. Faqat shu modulni yig‘ish uchun deploy --dry-run ishlatiladi. Ishlab turgan domenlar, sozlamalar va bog‘lanishlar o‘zgarmaydi. Oldingi tartibga qaytish uchun o‘zgarishni to‘liq qaytaring.
- Google paketidan faqat Drive qismi olinadi. Sanity Studio muharriri brauzerda yuklanadi. Xizmatlar va narxlar serverda tayyorlanadi. Murojaat oynasi so‘rov bo‘lganda ochiladi. Dastlabki JS gzip bilan mahalliy sinovda 353 776 bayt.
- Mahalliy Wrangler yig‘uvida kirish moduli 39 975 555 baytdan 675 458 baytga tushdi. Alohida Next serveri 18 770 799 bayt. Worker sinovida to‘rt til, /uz, /narxlar, /portfolio, /admin va forma uchun GET rad etilishi tekshirildi. So‘rov yuborilmadi. 43 ta tanlangan test o‘tdi. Jonli natijalar relizdan so‘ng o‘lchanadi.

## 2026-12-28 — Bosh sahifaning server javobi

- #570 Cloudflare orqali chiqdi. Mobil PageSpeed 94/100/100/100, kompyuter 93/100/100/100 bo‘ldi. Alohida Chrome tekshiruvida birinchi bayt 438–2895 ms oralig‘ida keldi. OpenNext HIT holatida ham bevosita so‘rovlar 319–2503 ms oldi.
- Cloudflare Worker jonbranding.uz bosh sahifasining to‘rtta tilida faqat anonim, yangi va ochiq HTML nusxasini ko‘pi bilan 30 soniya saqlaydi. Kalit til va build bo‘yicha ajratiladi. Keshdan o‘qish muddatni uzaytirmaydi. So‘rov cheklovi oldin tekshiriladi, sessiya va CSP har javobga alohida qo‘shiladi. Server-Timing orqali tekshirish, kesh va ilova vaqtlari o‘lchanadi.
- Dastlabki 29 ta skriptning gzip hajmi jonli versiyada 509 755 bayt edi. Brauzer uchun savdo, PWA va Oisha lug‘atlarining kerakli bo‘limlari alohida olindi. Lug‘atlarning yagona manbasi avvalgidek src/locales bo‘lib qoladi.
- Kesh va xavfsizlik sinovlari hamda to‘rt tilda mijoz matnlari bo‘yicha testlar o‘tdi. Relizdan so‘ng bosh sahifa uchun Server-Timing, sessiya, CSP, tarjimalar va PageSpeed qayta tekshiriladi.
- Mahalliy Webpack sinovida boshlang‘ich skriptlar 28 ta va gzip bilan 383 264 bayt bo‘ldi. OpenNext qayta yo‘naltirish va ISR uchun Host sarlavhasini ishlatishi tekshirildi. Shablon so‘rovida Host tasdiqlangan kanonik URL’dan olinadi.

## 2026-12-27 — Bosh sahifani tezlashtirish

- #569 [Cloudflare orqali chiqdi](https://github.com/baxtiyorjongaziyev/jonbranding-web/actions/runs/52126866690). Barcha 20 ta WebP manbadagi fayl bilan baytma-bayt mos keldi. 18:50 UTC da PageSpeed Insights mobil 99/100/100/100 va kompyuterda 96/100/100/100 ko‘rsatdi. Asosiy rasm 1,4 va 0,5 soniyada ko‘rindi.
- Mobil Lighthouse hisobotida ScrollTrigger ishga tushganda sahifa joylashuvini qayta hisoblash 89,6 ms oldi. Xizmatlar ro‘yxati va ish jarayonidagi qatorlar endi brauzerning IntersectionObserver va Web Animations API imkoniyatlari bilan ko‘rinadi. Klaviaturada fokus tushganda animatsiya bekor qilinadi. Slayddagi havolaning ovozli nomi ko‘rinadigan nom, toifa va yil bilan moslashtirildi.
- #567 jonli saytda. Slayder keyingi suratning ekran uchun mos nusxasini yuklaydi. Oldindan so‘raladigan shriftlar 10 tadan 1 taga, rasmlar 6 tadan 2 taga tushdi. Brauzerga tanlangan 8 ta loyiha uzatiladi. Inglizcha maxfiylik havolasi aniq nomlandi.
- Cloudflare qoidasi faqat `jonbranding.uz` dagi `/`, `/ru`, `/en`, `/zh` sahifalarida Google tag gateway qo‘shadigan takroriy skriptlarni to‘xtatadi. Saytning rozilik asosidagi analitikasi va CSP saqlandi. To‘rt tilda va rozilikning ikkala holatida HTML tekshirildi.
- #568 jonli saytda. Bosh sahifaning matni dastlabki HTML ichida ochiq keladi. Ichki bo‘limlarda yuklanish ekrani qoldi. JavaScript o‘chirilgan mobil Chromium testi va GitHub CI o‘tdi. [Google o‘lchovida](https://pagespeed.web.dev/analysis/https-jonbranding-uz/zmgjo4edfdnwv0aii0eho6?use_original_url=true&form_factor=mobile) mobil 100/100/100/100, kompyuter 99/100/100/100. Boshqa sinovda ikkita rasm so‘rovi 429 qaytardi.
- #569 da birinchi uch slayd uchun 20 ta statik WebP tayyorlandi. Asl surat yangilansa, `rtk node scripts/build-hero-images.mjs` buyrug‘ini bajaring. `src/lib/hero-images.json` va `public/images/home-slides/` ichidagi tegishli fayllarni birga yangilang. Boshqa o‘lchamlar odatdagi rasm xizmatidan keladi. Mahalliy build, TypeScript va 1 527 ta test o‘tdi. Shu yozuv vaqtida #569 ni chiqarish va jonli saytni qayta o‘lchash qoldi.

## 2026-12-27 — Blog muqovasi: yassilangan logo rad etiladi, rasmni qayta chizdirish mumkin

- Birinchi 10 ta 4B muqovasidan bittasida (furgon) logo yassilanib chiqdi: ko‘k plyonka L shaklida edi, burchaklari noto‘g‘ri topildi. `cover-logo.ts` endi logo asl nisbatidan 2,2 martadan ortiq buzilsa rasmni rad etadi.
- «Blog covers with logo» jarayoniga `redo` maydoni qo‘shildi: yoqmagan 4B rasmi qayta chiziladi, Drive va qo‘lda qo‘yilganiga tegilmaydi.
- PR #563 dagi takror rassom olib tashlandi: shu ish #564 da `main`ga qo‘shilgan edi.

## 2026-12-26 — GA4 sahifa ko‘rishlari va cookie roziligi

- Google tegini loader har hujjatda bir marta sozlaydi. Ichki o‘tishlarni GA4 Enhanced Measurement kuzatadi. React komponenti endi qayta `config` yubormaydi. `page_viewed` alohida hodisa sifatida saqlandi.
- Brauzer hodisalari, GTM navbati, GA mijoz ID’si va serverdagi GA4 lead uchun joriy rozilik shart. Arizani yuborish kanali mustaqil ishlaydi.
- Regressiya testlari yo‘l, query, orqaga qaytish, rad etish, cookie muddati tugashi va o‘qish bloklanishini qamraydi. GA4 oqimi va GTM konteyneri saqlandi.
- Brauzer Google tegini `GT-PZZS3M84` orqali yuklaydi. Serverdagi Measurement Protocol manzili `G-BTSGJQLMMV` bo‘lib qoladi. Jonli teg testi shu manzilni tasdiqladi.
- Cloudflare sahifaga cookie tanlovidan oldin teg qo‘shayotgan edi. Faqat asosiy domen va www uchun Worker HTML javobidagi skriptlarni nonce hamda ruxsat etilgan manbalar orqali nazorat qiladi. Yangi mahalliy skript yo‘li qo‘shilsa, ruxsatlar ro‘yxatini tekshiring.

## 2026-12-26 — 4B asosiy model, markazdagi logo, faqat bepul limit

- Egasi 4B'ni asosiy qilish, logoni ko'k yuza markaziga qo'yish va faqat bepul limitdan foydalanishni so'radi.
- cloudflare-covers.ts: mavjud Actions jarayoniga 4B → logo → Sanity ulanadi; tayyor/manual/Drive rasmlar, tarjimalar, qisman tugagan ish va revision to'qnashuvlari hisobga olinadi. Pullik provayderga o'tish yo'q.
- cloudflare-image.ts har so'rovdan oldin bepul billing holatini tekshiradi. Tekshiruv noma'lum bo'lsa rasm chizilmaydi. Bepul kunlik chegarani Cloudflare global hisob bo'yicha qo'llaydi. Billing Read ruxsati kerak; tarif va kalitlar o'zgartirilmadi.
- cover-logo.ts: 203° rang chegarasi haqiqiy 4B suratida markazda soxta teshiklar hosil qilgan. 195° minimum va faqat markazga moslash bilan ayni original suratga logo markazda bosildi.
- Muqova ishining kesh yangilashi xabarsiz /api/revalidate orqali. Eski BLOG_COVERS=api rasm chaqiruvlari Worker yo'lidan olib tashlandi.
- Tekshiruv: typecheck, lint, to‘liq verify (163 fayl / 1497 test) va 56 tegishli regressiya testi o‘tdi. Bir vaqtda ishlagan verify:fast da uchta 5 soniyalik timeout kuzatildi; alohida qayta tekshiruvda 1497 testning barchasi o‘tdi. Lokal production build tashqi shrift so‘rovida socket hang up bilan qayta urinmoqda.
- Jonli holat: kod codex/cloudflare-4b-free-covers branch’iga joylandi. Foydalanuvchi PR va CI o‘tgach main’ga ulashni tasdiqladi; PR #564 ochildi. Muqova kodi main’ga birlashganda mavjud workflow ilk ishni avtomatik bajaradi. CI va jonli natija kutilmoqda. Billing Read ruxsati va bepul tarif jonli muhitda hali tekshirilmagan.

## 2026-12-26 — Blog muqovasi: Cloudflare AI bilan bepul rassom sinovi

- Sabab: muqova chizadigan agent brauzer sessiyasi va kompyuterga bog‘liq, sessiya yopilgani uchun 25 va 26-dekabrda rasm chizilmadi.
- `src/lib/blog-autopilot/cloudflare-image.ts` Cloudflare Workers AI (FLUX.2 klein 9B va 4B) bilan rasm chizadi. Kunlik bepul limit — 10 000 neyron.
- «Blog cover trial (Cloudflare AI)» jarayoni faqat qo‘lda ishlaydi: har model bittadan rasm chizadi, logotip bosiladi, natija artifact’da qoladi. Sanity, Drive va saytga hech narsa yozilmaydi.
- Tekshiruv: `typecheck`, `eslint` va yangi modul testlari o‘tdi. Haqiqiy kalit bilan sinov birlashtirilgandan keyin o‘tkaziladi, saytga ulash egasi sifatini ma’qullagach alohida PR bilan bo‘ladi.

## 2026-12-23 — Portfolio himoya filtri: belgisiz lid raqamlari ham tozalanadi

- `sanitizePublicText` lid raqamini faqat 👤 belgisi bilan kelganda o‘chirardi: `u` bayrog‘isiz yozilgan `👤?` belgini ixtiyoriy qilmaydi. Endi `Lid: #123`, `Lead #123`, `Lead ID: 45365927`, `Лид: #123` va AmoCRM havolasi belgisiz ham o‘chadi. Xuddi shu xato qo‘ng‘iroq tahlili sarlavhasida ham tuzatildi.
- `Bog‘lanish` so‘zidagi tutuq belgisi `‘`, `ʻ` yoki `ʼ` bo‘lsa ham telefon raqami o‘chiriladi.
- "Lead: 120 ta" kabi oddiy natija matni saqlanadi: panjarasiz raqam 6 xonadan boshlab o‘chiriladi.
- Jonli Sanity’dagi 2 267 ta matn, zaxira portfolio, blog va sayt matnlarida eski va yangi filtr natijasi bir xil: oshkor bo‘lgan lid raqami topilmadi.

## 2026-12-23 — SonarCloud: takror kod va ishonchlilik xatolari tozalandi

- Asosiy tarmoqdagi SonarCloud tekshiruvi ikki sabab bilan qizil edi: yangi kodning ishonchlilik bahosi C va takror kod 5,1% (me’yor 3%).
- `telegram.ts` da tayyor funksiya `.filter()` ga to‘g‘ridan-to‘g‘ri berilgan edi, endi alohida chaqiriladi. Sekin ishlashi mumkin bo‘lgan 11 ta matn qolipi soddalashtirildi: 📞 belgisi va 3 000 ta bo‘sh joydan iborat matn himoya filtrini 14 soniya band qilardi, endi darhol o‘tadi.
- Takror kod: sotuv texnikalari va brend strategiyasi matnlari `sales-techniques.json` va `content.json` ga ko‘chirildi, tovar belgisi sinflarining o‘zbekcha va ruscha nomlari bitta jadvalga birlashtirildi, uchta ESVIRO skripti va portfolio ko‘chirish skripti `scripts/lib/sanity-portfolio.mts` dan foydalanadi. Matnlar o‘zgarmadi.
- Yagona ataylab qilingan farq: `[[matn](havola)]` yozuvida ortiqcha `[` endi havola matniga qo‘shilmaydi.
- `widget-eng-muhim/widget.js` ga tegilmadi: `widget = {` vidjet formatining talabi.
- Tekshiruv: eski va yangi kod 109 ta blog matnida va tasodifiy matnlarda (deyarli har qolip uchun 45 000 dan ortiq) solishtirildi, skriptlar soxta Sanity mijozi bilan bir xil so‘rov yubordi. `typecheck`, `lint`, `build`, `verify:fast` o‘tdi, ichki sotuv matnlari ochiq fayllarda yo‘q.

## 2026-12-20 — Jon Branding xizmatlari uchun beshta bepul taklif

- Bosh sahifada 20 daqiqalik maslahat shartlari, logotip, nom va qadoq xizmatlarida alohida tahlil takliflari ko‘rsatildi. Narxlar va xizmatlar sahifalaridagi diagnostika mavjud savolnomani tegishli til va manba bilan ochadi.
- To‘rt tilda matn va tugmalar tayyorlandi. Nom tahlilida bitta nom so‘raladi. Logotip va qadoq uchun HTTPS havolasi ixtiyoriy, suratni ariza qabul qilingach Telegram orqali yuborish mumkin. Nom va havola analitika yorlig‘iga kirmaydi.
- Mavjud ariza shakli taklif va xizmat kalitini uzatadi. Pulli xizmatlarning narxlari, paketlari va patent tekshiruvi o‘zgarmadi.
- `npm run verify:fast`, `npm run verify`, TypeScript, ESLint va Next.js yig‘ilishi muvaffaqiyatli yakunlandi. 138 ta fayldagi 1 183 ta test o‘tdi, 520 ta statik sahifa yaratildi. Impeccable CLI o‘zgargan komponentlarda muammo topmadi.
- Chromium’da 4 tilda 6 tadan sahifa tekshirildi. Ariza API javobi sinovda taqlid qilindi. CRM va Telegram’ga haqiqiy ariza yuborilmadi.

## 2026-12-20 — Blog Google manba bloki dizayni va Cookie banner to‘qnashuvi tuzatildi

- Blog va maqola sahifalaridagi `PreferredSourcesCard` (`src/components/blog/preferred-sources-card.tsx`) 60-30-10 dizayn tizimiga moslab qayta yig‘ildi: tor maqola ustunida (`max-w-3xl`) matnni 115 px ga siqib qo‘yadigan `sm:flex-row` + `shrink-0` maketi vertikal editorial tarkibga o‘tkazildi, takroriy `GOOGLE SEARCH` ustki yorlig‘i va ko‘zga tashlanuvchi ortiqcha ko‘k CTA foni olib tashlandi (`#F8F9FB` neytral yuza + `#E5E7EB` chiziq).
- Google `publisher.js` tugmasi yuklanganda dublikat zaxira havola (`[data-preferred-fallback]`) avtomatik yashiriladi; yuklanmaguncha SDK joyi bo‘sh oraliq olmaydi (`src/app/globals.css`).
- Desktop sahifalarda pastki chapdagi `CookieConsentBanner` (`[data-cookie-consent-banner]`) ochiq payti «Qo‘ng‘iroq qiling» vidjeti (`[data-oisha-callback-host]`) ustma-ust tushmasligi ta’minlandi (`src/components/cookie-consent-banner.tsx`, `src/app/globals.css`).
- Tekshiruv: `typecheck` — 0 xato, `eslint` — 0 xato, `security:secrets` — 0 sizish, Impeccable `detect.mjs` — 0 qoidabuzarlik, `verify:fast` — 136 fayl / 1 145 test yashil, Chromium `1366px` / `768px` / `375px` skrinshot va geometriya o‘lchovlari tasdiqlandi.

## 2026-12-20 — SEO xaritasidagi to‘rtta material va bepul neyming chek-listi

- #516 dan keyingi holat tekshirildi. Yangi taqqoslashlar blogga, javon namunalari va hisobot tegishli xizmat sahifalariga, bepul chek-list esa neyming sahifasi va “7 qoida” maqolasiga mo‘ljallandi.
- Ikki qo‘llanma to‘rt tilda yozildi, Cloudflare indekslari yangilandi. Blog avtomati neyming-8 va car-wrap-4 savollarini mavjud qo‘llanmalarga bog‘laydi.
- ESVIRO qadog‘ida javon tasmasi, vobler va stoper joylashuvlarini almashtirish mumkin. Bu namoyish maketlari. Targeting hisobotida faqat yaxlitlangan nisbiy farqlar berildi. Kalkulyator foydalanuvchi qiymatlarini qurilmada hisoblaydi.
- Yetti sinovli chek-list va to‘ldiriladigan to‘rtta bir betlik PDF qo‘shildi. Har bir PDFda 9 maydon, bitta lokal xizmat havolasi va belgilash funksiyasi tekshirildi. O‘zbek va xitoy nusxalari ko‘zdan kechirildi.
- TypeScript va o‘zgarishga tegishli 65 test o‘tdi. Umumiy sinovlar va nashr holati GitHub tekshiruvlarida qayd etiladi.
- Umumiy testda javon belgilaridagi palitradan tashqari rang aniqlandi. Uchala maket ham saytdagi siyoh rangiga o‘tkazildi.
- SonarCloud izohlaridan keyin chek-list kataklari matnga aniq bog‘landi. To‘rt tilda katak nomlarini tekshiruvchi test qo‘shildi va hisobot qiymatlarini o‘qish funksiyasi aniqlashtirildi.
- PDF fayllar tilga yo‘naltirishdan xoli bo‘lgan /assets/ katalogiga joylandi. Har bir til fayli cookie bilan va usiz tekshiriladi.

## 2026-12-20 — Qidiruv niyatiga mos sahifalar

- Do‘kon qo‘llanmasidan neyming xizmatiga o‘tish (`cta_clicked`, `shop_guide_to_naming`) va maslahat shaklini ochish (`blog_shop_naming`) alohida kuzatiladi. Ularning hech biri tasdiqlangan arizaga tenglashtirilmaydi.

- Alohida ishchi nusxa main ed1192a9 dan ochildi. Mavjud xizmatlar, mahsulot katalogi, maqolalar va ochiq portfolio sahifalari tekshirildi.
- Do‘konga nom tanlash qo‘llanmasi, kafe brendingi, oziq-ovqat qadog‘i, logotip va brendbuk hamda neyming va logotip sahifalari to‘rt tilda tayyorlandi.
- Xizmatlar, bosh sahifa, sayt xaritalari va “7 qoida” maqolasidan ichki havolalar qo‘shildi. Narxlar umumiy katalogdan olinadi. Ariza tanlangan yo‘nalish va xizmat kalitlarini uzatadi. Blog indeksi va Worker uchun maqolalar qayta yig‘ildi.
- 16 ta xizmat manzili uchun render, SEO va narx testlari o‘tdi. Mahalliy umumiy testda vaqt chegarasi kuzatildi. Muammoli testlar, ariza shakli, maqola va xizmatlar bir jarayonda qayta tekshirildi. 7 fayldagi 52 test o‘tdi. Nashr CI va jonli tekshiruvdan keyin baholanadi.
- Asosiy tarmoqqa birlashgan #515 dagi mavzu havolalari, xizmat tanlovi va jurnal saqlandi. Yangi maqola neyming mavzusiga biriktirildi.

## 2026-12-20 — Xizmatlar va maqolalar orasidagi havolalar

- Jonli o‘zbekcha sitemap va 68 ta sahifa tekshirildi. 40 maqola oxirida bir xil to‘rtta havola bor edi. So‘rov va sahifa kesimi Search Console orqali alohida tekshirildi.
- Ish main asosidagi alohida papkada boshlandi. Maqsad — bosh sahifa, xizmatlar, maqola va mos narx orasida to‘g‘ridan-to‘g‘ri yo‘l ochish. Mavjud manzillar va tariflar saqlanadi.
- `docs/SEO_TOPIC_MAP.md` 11 yo‘nalish va 5 xil savolni ko‘rsatadi. Bosh sahifa va xizmatlar ro‘yxati, xizmat sahifalari, patent kalkulyatori va blog o‘zaro bog‘landi. Mavzular `src/lib/service-topics.ts` da, havolalar `topic-links.tsx` da. Til va nashr holati hisobga olinadi.
- Blog avtomatiga Markdown indeksi va takroriy sarlavha tekshiruvi qo‘shildi. CMS kontenti o‘zgarmadi. Ko‘rikdan so‘ng inglizcha va xitoycha patent havolalari shu tillardagi tariflarga, blogdan murojaat manbasi tanlangan xizmatga moslandi.
- Mahalliy tekshiruvlar — TypeScript, mavzu navigatsiyasi, xizmatlar ro‘yxati va maqola takrori sinovlari. Impeccable ishlab chiqarish kodida muammo topmadi, ikki eski testdagi rasm o‘rinbosarlarini belgiladi. Yakuniy CI va nashr natijasi GitHub Actions’da tekshiriladi.
- Birinchi `verify:fast` da Windows ishchi jarayonlari vaqt chegarasiga yetdi va veb-sayt sahifasining 11 testi kontentni topa olmadi. Veb-sayt uchun ichki bo‘lim havolalari endi CMS so‘rovini kutmaydi. Tegishli to‘rtta fayldagi 23 test bir oqimda o‘tdi.

## 2026-12-06 — CSP nonce, 1-bosqich (Report-Only)
- Maqsad: `script-src` dan `'unsafe-inline'` ni olib tashlash. Bu bosqichda majburiy CSP o'zgarmaydi.
- `src/lib/website-response-security.ts`: edge worker har HTML javobga yangi nonce yaratadi, `HTMLRewriter` bilan `<script>` va skript preload teglariga qo'yadi va qat'iy siyosatni (`'nonce-…' 'strict-dynamic'`, `'unsafe-inline'`siz) `Content-Security-Policy-Report-Only` sifatida yuboradi. Nonce keshdan keyin qo'yiladi, ISR keshiga tushmaydi. 304, HEAD va HTML bo'lmagan javoblar o'tkazib yuboriladi. `HTMLRewriter` yo'q muhitda (Vitest, Vercel) javob o'zgarmaydi.
- `src/components/layout/nonced-script.tsx`: `lazyOnload` inline skriptlar (`analytics-delayed-load`, `yandex-metrika`) nonce'ni DOM'dan o'qib oladi. Analitika yuklovchisi nonce'ni GTM tegiga uzatadi.
- Blog: `marked` xom HTML'ni allaqachon tashlab yuboradi, maqola HTML'ida skript yo'q. Buni test qo'riqlaydi.
- Tekshiruv: 113 fayl / 835 test, typecheck, lint PASS. `opennextjs-cloudflare preview` da bosh sahifa, blog maqolasi, `/narxlar`, `/admin`: Report-Only buzilishi 0. Qat'iy siyosat lokal majburiy qilinganda ham (faqat build artefaktida) GTM, GA4, Google Ads konversiyasi, Clarity, Hotjar, Yandex, Oisha vidjeti yuklandi. Ommaviy GTM konteynerida (2-versiya) teg yo'q, Custom HTML inline skripti yo'q.
- Qolgan ish: prod'da Report-Only kuzatilgach, alohida PR bilan majburiyga o'tkazish. `style-src 'unsafe-inline'` bu ishga kirmaydi.

## 2026-12-05 — Xato portfolio keyslari tuzatildi
- Rash Milk, Revo, Yasira, Enros, Sarmilk sahifalarida keys matni o'rnida bot xabari, reklama ro'yxati yoki mijozga yozilgan xabar turgan edi. `src/lib/portfolio-corrections.ts` ularni kanal postlari va keys rasmlaridagi faktlar bilan almashtiradi. CMS tavsifi tuzatilsa, CMS matni ustun bo'ladi.
- 6 ta takror CMS hujjati so'rovdan chiqarildi (CMS'dan o'chirilmadi), 4 ta eski manzil `next.config.js` da 308 bilan asosiy keysga yo'naltirildi.
- `sanitize-portfolio-content.ts`: post oxiridagi reklama chaqirig'i va telefonlar kesiladi (Enros, Feel It, Geonest, Sarmilk).
- Sourcery review tuzatishlari: `portfolio-telegram` va `content-agent` sync so'rovlari `DUPLICATE_PORTFOLIO_IDS` va kanonik slug bilan cheklandi; `correctPortfolioProject` qisman CMS tahririda ham qolgan eski maydonlarni tuzatadi; `sanitizePublicText` `@` siz telefon quyruqlarini ham kesadi.

## 2026-12-04 — Portfolio Telegram cron konfiguratsiyasi
- Run 47091112005 / 6d0f482: domen 403 → workers.dev 500, SANITY_TOKEN runtime'da yo'q/bo'sh.
- Endpoint legacy SANITY_TOKEN o'qiydi; boshqa Sanity write-token nomlari avtomatik almashtirilmaydi.
- Universal cron workflow_dispatch uchun allowlist endpoint selector qo'shildi; default none, schedule o'zgarmadi.
- Sourcery review tuzatishlari: `concurrency: { group: cron-cloudflare, cancel-in-progress: false }` qo'shildi va `CRON_SECRET` bo'lmaganda qo'lda tanlangan endpoint (`MANUAL_ENDPOINT != none`) xato bilan (`exit 1`) tugaydigan qilindi (rejalashtirilgan/`none` skip saqlandi).
- docs/KOCHISH.md: aniq Worker secret tiklash, owner kontent tasdig'i va natijalarni tekshirish yo'riqnomasi.
- Production secret o'qilmadi/o'zgartirilmadi; portfolio queue chaqirilmadi. Live unauthenticated tekshiruv Cloudflare 403/1010 bilan to'sildi.
- Tekshiruv: verify:fast 109 fayl / 786 test PASS; typecheck PASS; 12 mocked workflow scenario PASS; secret scanner 0 sizish; git diff --check PASS. Full verify PASS (typecheck + 109 fayl / 786 test).
- AGENTS.md so'ragan Impeccable detector yo'li repo'da mavjud emas (MODULE_NOT_FOUND).

## 2026-12-04 — Eskirgan Gemini modellari almashtirildi
- Rasmiy hujjat (ai.google.dev/gemini-api/docs/deprecations, 2026-12-04): `gemini-2.0-flash` yopilgan; `gemini-2.5-flash` eskirgan (hujjatda avtomatik yo'naltirish yozilgan, bizda esa 404 qaytgan); `gemini-2.5-flash-lite` yopilmagan, lekin faqat 2.5 ni avval ishlatgan akkauntlarga ochiq; `gemini-3.5-flash` ham ro'yxatdan chiqarilgan.
- src/lib/integrations/gemini-api.ts: blog avtomatidagi zaxira mantig'i umumiy funksiyaga ko'chirildi (404/429/5xx — keyingi model, boshqa xato — to'xtaydi). Blog, content-agent, vimeo-webhook, telegram-testimonials, integrations/gemini.ts va scripts/ai-portfolio-sync shuni ishlatadi. `GEMINI_MODEL` (blogda `BLOG_GEMINI_MODEL`) birinchi sinaladi. API kalit URL'dan sarlavhaga ko'chdi va `redirect: 'error'` qo'shildi (`portfolio-bot` da `maxRedirects: 0`).
- services/portfolio-bot (src/gemini.ts, dist qayta yig'ildi), services/case-reels va scripts/portfolio_drive_automation.py: o'z zaxira ro'yxati, chunki src/ dan alohida ishlaydi.
- 3.x modellarda fikrlash tokenlari `maxOutputTokens` ga kiradi: chegara 8192 ga (audio 16384) oshirildi, portfolio-bot'dan eskirgan `thinkingBudget` olib tashlandi.
- Tekshiruv: `npm run verify`, portfolio-bot va case-reels testlari. Haqiqiy API kaliti bilan sinalmagan.

## 2026-12-03 — Oisha API 4xx offline fallback
- src/app/api/oisha/route.ts: Oisha backend !res.ok (jumladan 4xx) qaytarganda offline fallback javobiga o'tish.
- src/app/api/oisha/route.test.ts: 404 javobida offline fallback ishlashi uchun test qo'shildi.

## 2026-11-30 | Illustrated team books

Added a chaptered SAVOD visual identity lesson to the product book and a four-question first-conversation lesson to the sales book. Both use compact local video, picture navigation, native captions and readable steps. Service cards include visual examples and sales techniques expand on demand. Chromium coverage exercises captions, seeking, image decoding and the mobile layout.

## 2026-11-29 — PR #412 quality follow-up
- Removed duplicated package code: canonical prices, stable IDs and service membership in sales-content/packages.ts; locale text in sales-content/package-labels/*.json. Arboun amount shared by product book, pricing engine and KP builder.
- Fixed analyzer findings without disabling rules. Package quotes retain discounts with standalone add-ons; starting-price remainders show estimates, extra classes are whole counts and charged per search; promo codes use the central allowlist.
- Added keyboard tab navigation and accessible panels; warnings use the approved palette. Login prevents concurrent requests and times out after 15 seconds, with dictionary defaults.
- Verification: local full harness 108 files/754 tests passed, then focused 20 tests passed after keyboard coverage; lint and design detector passed. Chromium authenticated E2E passed across 4 locales and 375/768/1280px. Dedicated PR E2E added.
- Remote checks will rerun after push. Vercel GitHub check reports Account is blocked; connector reads do not expose an unblock reason. No paid changes or production deployment performed. Unrelated Oisha edits excluded.

## 2026-11-29 — PR #411 product-book follow-up
- Checked merged main (9308bfc1) and PR #411 review comments. Fixed route-language rendering for uz/ru/en/zh, centralized Arboun fee, and clipboard failure feedback.
- Product-book UI, login and metadata use locale dictionaries; sales content and links use the route locale. Stable package IDs preserve selection across translated names.
- Localized Arboun fee lives in sales-content modules. Clipboard denial/unavailable API shows manual-copy/retry guidance; repeat copies restart the success timer, with unmount cleanup.
- Login accepts localized labels and recovers from network errors. Added 14 focused regression tests.
- Validation: typecheck, verify:fast and verify passed (107 files / 749 tests); Impeccable detector passed. Browser E2E and build not run. Local changes only; unrelated Oisha edits preserved.


## 2026-11-27 � Mahsulot kitobi (sotuvchilar uchun, yopiq)
- Yangi: src/app/[lang]/mahsulot-kitobi/ (page, layout, product-book-client). Jamoa/admin cookie bilan himoyalangan, noindex.
- Ma'lumot manbai: src/lib/sales-content (uz). Tablar: xizmatlar (qidiruv, filtr, nusxa), paketlar, kalkulyator (paket tavsiyasi + chegirma kaskadi), jarayon/kafolat/qizil zona, FAQ.
- Tekshiruv: eslint OK, npm run verify:fast OK.


## 2026-11-30 - Claude: SEO/AEO/GEO (PR #413)
- POSM va car-wrap: Service + FAQPage JSON-LD; car-wrap hreflang (getPageAlternates)
- ServiceJsonLd: next/script o'rniga server-render <script>, id da locale
- robots: Claude-SearchBot, Claude-User, Perplexity-User, GPTBot, Google-Extended, Applebot-Extended, YandexBot
- Tekshiruv: verify:fast yashil (738 test), tsc xatosiz


## 2026-12-03 - Antigravity: Sanity token, PR merge va deploy handoff
- Sanity token (`case-sync`, Editor): Sanity boshqaruv panelida yangi token yaratildi (`200 OK` tekshirildi), GitHub Secret (`SANITY_TOKEN`) va `services/portfolio-bot/.env` yangilandi. `Daily case sync (Telegram -> Sanity + drafts)` (#46943668684) muvaffaqiyatli (`success`, 38s, `DRY_RUN=1`) o'tdi.
- PR merge'lar (`main` ga squash-merge, ochiq PR qolmadi — `0` ta):
  - PR #413 (`seo(aeo/geo)`), PR #418 (`fix(blog): fall back when a Gemini model is retired`), PR #419 (`fix(oisha): fall back to offline reply on 4xx backend responses`), PR #423 (`fix(ci): Security Audit — actions versiyalarini v4ga tushirish`), PR #424 (`fix(blog): survive overloaded Gemini models`).
  - Dependabot PRlari: #416, #417, #421, #422.
- Deploy & CI: `CI - JonBranding-Web` (#46951056189, #47056928008) va `Deploy — Cloudflare Workers` (#46952303763) muvaffaqiyatli yakunlandi; oxirgi `9f3fa37` commit bo'yicha CI/deploy navbatda.
- Keyingi agentlar uchun ochiq nuqtalar:
  1. `Security Audit` (`npm audit`) `main` da hamon `failure` bermoqda — qolgan dependency zaifliklarini tekshirish kerak.
  2. Vercel GitHub App (`Account is blocked`) har commitda qizil status qoldiradi (production Cloudflare Workers'da; Vercel integratsiyasi GitHub App sozlamasidan o'chirilishi kerak).
  3. Lokal ishchi papkada (`detached HEAD`) `package.json` va `package-lock.json` da saqlanmagan o'zgarishlar bor (`git status` tekshirilsin).
- Post-deploy smoke loop: `scripts/post-deploy-smoke.mjs` yaratildi va `.github/workflows/deploy-cloudflare.yml` ga qo'shildi (`docs/HARNESS.md` yangilandi). Jonli `jonbranding.uz` da 7 ta endpoint (`200 PASS`) va `npm run verify:fast` (`109` fayl / `786` test) + `check-secrets.mjs` (`0` sizish) o'tdi.


## 2026-12-04 - Claude: Agent saboqlari jurnali
- `docs/AGENT_EXPERIENCE.md`: Belgi / Saboq / Dalil formati va 6 ta saboq qo'shildi (g'oya: google-research/harness2). `CLAUDE.md` va `AGENTS.md` dan havola berildi.
- Kod o'zgarmadi.

## 2026-12-04 - Claude: Meta domen tasdig'i
- `src/app/[lang]/layout.tsx`: `facebook-domain-verification` metategi (ochiq qiymat, sir emas). Meta biznes tasdig'i uchun, o'chirilmasin.

## 2026-12-04 - Claude: footer yuridik nomi va ofis manzili
- `footer.legal_entity` (uz/ru/en/zh) va `footer.tsx`: "JON BRANDING" MCHJ nomi va Toshkent ofisi manzili. Egasi tasdiqlagan, Meta biznes tasdiqlashi uchun (PR #431).
- Ofis kovorking shartnomasi 31.12.2026 gacha: uzaytirilmasa, manzilni yangilash kerak.
- PR #430: maxfiylik sahifasiga Instagram ma'lumotlari va o'chirish tartibi (`/privacy#data-deletion`) qo'shildi.

## 2026-12-05 - Claude: dompurify zaifligi yopildi (PR #433)
- `dompurify` 3.4.17 -> 3.5.1 (GHSA-hrxw-jjj6-2g2j, high). `main` dagi Security Audit ham shu sabab qizil edi. `check-audit.mjs`: 0 ta zaiflik.

2026-12-17 — Veb-sayt ishlab chiqish: /xizmatlar/veb-sayt, UZ/RU/EN/ZH, menyu, sitemap, SEO, loyiha arizasi. Lokal verify va verify:fast o‘tdi.

2026-12-17 — 11 jonli xizmat sahifasi ko‘rildi. Veb-sayt tanlovi, xizmat va tarifni arizaga uzatish, oltita xizmat uchun ixtiyoriy maqsad va forma tasdig‘i yangilandi.

2026-12-17 — Oisha web: katalog, loyiha vazifasi, mijoz tanlagan to‘lov usuli, tasdiqdan so‘ng submit-form va amoCRM. To‘lov avtomatik olinmaydi.
POSM va car wrap tariflari umumiy komponentga ajratildi. Sinov uchun ajratilgan NANPA raqamli TEST so‘rovlari reklama analitikasiga uzatilmaydi.

## 2026-12-17 Oisha widget
- Replace initial welcome on proactive open, preserve conversations and draw the accessible close icon with CSS. Widget tests 6/6 and verify:fast passed.

2026-12-17 — Jon.Branding jonli bosh sahifa va logo landing namunalari, mobil/desktop tanlovi, Oisha chatida xizmat rasmlari va to‘lov ikonkalari.

2026-12-17 — Veb-sayt xizmati: asoschi portreti, ikki qisqa ariza, interaktiv namuna, 4 bosqich va FAQ. Mahalliy brauzerda 340, 390, 768, 1024, 1366px tekshirildi.

2026-12-17 — Veb-sayt xizmati: qurilmalarda almashuvchi 2 jonli sahifa va 2 dizayn konsepti, filtrlar, taklif va maslahat formasi.
Ko‘rik: ko‘rinishdagi ekranlar kesishuvi, kichik telefon CTA va reduced-motion hydration tuzatildi. Konsept kattalashtirish, telefon/desktop ko‘rinishi va arizaga tanlov uzatilishi brauzerda tekshirildi.

2026-12-17 — Veb-sayt landingining studio.module.css fayli global animatsiya nomlari testiga qo‘shildi.

2026-12-17 — Wesley, Amit, Jaberi, Matthew Lee va Suhyin tahlili. Veb-sayt sahifasi: 3 holat, 9 tavsiya, Oisha uchun mijoz tahrirlaydigan qoralama. 4 tilda test.
Visual QA 1366/375: qora fonda sarlavha kontrasti, tarjima kalitlari to‘qnashuvi va mobil cookie paneli uchun bo‘shliq tuzatildi. Oisha qoralamasi yuborilmasdan tekshirildi.

2026-12-17 — React #418: Playwright traced the root head style to a collision with a first-party Google tag. Moved background to globals.css. Oisha CRM test pending.

2026-12-17 — Production Oisha review accepted punctuation rejected by lead guard. Shared name and phone checks, 500-character summary limit, regression test. No CRM record on rejected test.

2026-12-17 — Oisha website test accepted by Telegram but CRM unconfirmed. Route phone leads via configured Oisha /api/leads with verified ID, no second writer.

2026-12-17 — Cloudflare rejected redirect:error before Oisha. Use manual fail-closed redirect, scoped bearer and Cloudflare queue with isolated retries and dead-letter queue.

## 2026-12-17 — Narx siyosati va narxlar UX
- Owner tasdig‘i. Start 22, Visual Identity System 42, Premium 55, VIP 72 mln. Patentli paketlarda tezkor tartib, boj alohida.
- Katalog, 4 til, narxlar, taqdimot, kitob va tijorat taklifi hisoblari sinxronlandi. Ariza tanlangan tarkibni oladi.
- Mobil panel o‘rniga sahifadagi tanlov, taqqoslash jadvali, portfolio va xizmatlar havolasi. 375, 768, 1440 px mahalliy ko‘rik. Real ariza yuborilmadi.

2026-12-17 — Website closing consultation redesigned across four locales. Original portrait with hand-traced SVG silhouette, blue portrait panel and integrated white form. Local visual QA 320/375/768/1024/1366: balanced heading, lightened face on mobile, fixed clipped rings. Website tests 11/11.

### 2026-12-17 — Narxlar tekshiruvi (#498)
- verify, verify:fast 1074/1074, lint va TypeScript o‘tdi. #497 bilan jurnal qo‘shildi.
- 4 tilda 16 paket tanlovi va forma qiymatlari mahalliy Chromium brauzerida tekshirildi. Mobil portfolio rasmining qisqarishi tuzatildi, 375 px da rasm 335 × 223 px. Jonli CRM yozuvi yuborilmadi.

## 2026-12-17 — Narxlar, vizual kompozitsiya
- Birinchi ekranda portfolio namunasi, to‘rtta narx va ixcham tanlov. Har paketga alohida mavjud loyiha, tarjima yoki keys mavjud bo‘lmasa kategoriya bo‘yicha zaxira.
- Mobil va desktop vizual tekshiruv. 22/42/55/72 mln, hisob, ariza va to‘lov shartlari o‘zgarmadi.

## 2026-12-18 — /narxlar

Paket muqovasi kattalashtirildi, portfolio galereyasi qo‘shildi. Paket tarkibi va shartlari Batafsil ichida. Alohida xizmatlar va FAQ yig‘iladi. Narxlar o‘zgarmadi. To‘rt til va paket tanlash testi yangilandi.

## 2026-12-18 — Narxlar portfolio tanlovi

Serverda faqat Beyaz, Shirona, ESVIRO Spa va Rash Milk qoldi. Identity tarkib bilan ko‘rsatiladi. Paketlar qisqacha taqqoslanadi. Avtomatik almashtirish va umumiy galereya olib tashlandi. Tanlov uchun test qo‘shildi.
Mobil tekshiruvdan keyin Shirona fasadi va Rash Milk sut qadog‘i tanlandi. To‘rt tilda paketlar va xizmat havolalari tekshirildi.

## 2026-12-18 — Narxlarni aylantirib ko‘rish

Paket tanlash va xizmatlarni ochish olib tashlandi. Har bir taklif kamida bitta ekran, mavjud havolalar oddiy HTML anchor bo‘lib qoldi. Narxlar va portfolio tanlovi saqlandi.

## Narxlar — Bento Grid

4 paket va 13 xizmat uchun moslashuvchan bloklar. Narx, muddat, portfolio va xizmat tarkibi ochiq. Mobil va katta ekranda tekshiruv.
375/768/1280/1440 px tekshirildi. Strategiya qatorlari ixchamlandi. Palitra testi bo‘yicha fon #F4F5F7 ga moslandi.

## VIP — to‘liq rasmlar

ESVIRO Spa va Rash Milk kadrlarini kesmasdan ko‘rsatish, nomlarini rasmdan tashqariga olish. Mobil va desktop uchun alohida joylashuv.
VIP uchun Rash Milk galereyasidan Miro sirok qo‘shildi. 13 xizmat va 4 paket ekran balandligida tekshiriladi.


- 2026-12-18 Portfolio cron recovery. Verified named Firestore database and zero pending rows. Dedicated Worker credential and database-scoped role, REST queue with conditional writes, draft-only Sanity creates and explicit failures. Local draft/auth tests passed. No manual production sweep before deployment.

- 2026-12-18 PR 505 deployed ec4f4105. Empty queue run 50280252781 returned 500. Miniflare reproduced unsupported redirect error before OAuth. Both requests now use manual and reject non-2xx. Worker Request test reached OAuth and accepted both manual requests with mock responses.

## 2026-12-18 — Tanlangan 8 keys

Paketlar va xizmatlar uchun aniq taqsimot. Instagram @jon.branding hamkorlik postlari DdJexlbDWiR (Unvan), Dfh-SBitW6K (Belif). Guvohnomalar saytdagi tasdiqlangan patent sahifasida.
Target tariflarida auditoriya va hisobot ko‘rsatkichlari. Manbalar — targeting-labels, targeting-uz FAQ, Marq va RankingCo. Instagram rasmlari mahalliy, xizmat kartalarida rasm kengligi aniq berildi.

## Narxlar — portfolio rasmlari

Kartalar rasmning asl nisbatidan hisoblanadi. Kulrang bo‘sh joy olib tashlandi, nomlar pastda. Barcha xizmat va paketlarga bitta komponent ishlatildi.

## 2026-12-18 — RU VIP planshet

768×1024 da 8 px va 800×1000 da 23 px ortiqcha balandlik o‘lchandi. Faqat ruscha VIP uchun md–lg oralig‘ida vertikal bo‘shliq ixchamlandi.

- 2026-12-18 /narxlar — Paket va xizmat buyurtma tugmalari pastki 104px hududda bo‘lganda aloqa tugmalarini vaqtincha yashirish. Ochiq chat va qo‘ng‘iroq formasi saqlanadi.

- 2026-12-18 /narxlar — Cookie so‘rovi ixchamlashtirildi. Buyurtma tugmasi pastki 128px hududga kirganda so‘rov menyu ostiga o‘tadi. Rozilik mantig‘i saqlandi.

## 2026-12-20 — Codex — Website storage via Oisha on Hetzner
- Moved 28 site operations to the fixed Oisha HTTPS endpoint. No client-provided SQL, redirects or retries of ambiguous writes. Restricted live access to the production website and server-side credentials.
- Replaced the hosted database client in affiliate, lead queue, amoCRM, rate-limit and Instagram flows. Disabled scheduled access to the old provider. The public Sanity backup remains separate and the site database uses the Oisha snapshot.
- Added a minimal no-store availability endpoint and tests for host selection, response handling, storage isolation and duplicate prevention. No lead submission or payout created in live systems.
- Local verification passed 1,098 Vitest tests across 130 files with two workers and an extended timeout, TypeScript and four off-site backup checks. Verify the Oisha route first, followed by each production website and storage availability.
- Cloudflare follow-up changed the fetch redirect mode to manual. Local Miniflare with a synthetic outbound service accepted a normal reply and rejected a 307 without a second network hop. 130 focused tests and TypeScript passed after the change.

## 2026-12-20 — Codex — Isolate the production website credential
- The owner uses the Cloudflare production website. The original chat credential was rejected by the storage route. Require a dedicated server-side binding. Block previews, the alternate host and local clients. Chat and lead secrets cannot authorize storage.
- Verified 131 tests, TypeScript and a synthetic Miniflare transport check for success and rejected redirects. Wait for the matching Hetzner identity check before live verification. No production customer or payment test.
- Added the blank Worker binding to the tracked public configuration template. Verified the variable inventory, Worker identity and edge guard in synthetic tests. No credential value in the repository.
## 2026-12-31 — KV bepul limitining yozish sarfi

- `main` 0f94bfb5 va PR #611 asosida patch tayyorlandi. Cloudflare xati 1 000 ta kunlik `put` tugaganini tasdiqlaydi; 90% xati #611 merge’idan oldin kelgan.
- Home va umumiy matn so‘rovlari hamda portfolio sahifalari/so‘rovlari uchun kunlik ISR fallback. Sanity webhook’ining darhol teg bekor qilishi, API origin va DO teg tekshiruvi saqlandi.
- Regional hit’dagi fon KV o‘qishi o‘chirildi. Blog nashri va muqovasi faqat `sanity:post` tegini darhol bekor qiladi; umumiy tegga tarqalish olib tashlandi. KV binding xatolari bevosita aniqlanadi: operatsiyalar bo‘yicha 429 backoff, kunlik limitda 00:00 UTC gacha, vaqtinchalik limitda 60 soniya. Bu global kvota hisoblagichi emas.
- Regressiyalar: haqiqiy OpenNext adapterlari, 100 regional hit, ikki hududda teg invalidatsiyasi, KV yozish xatosida yangi regional render, reset va to‘rt til. Tafsilotlar: `docs/CLOUDFLARE-KV-BUDGET.md`.
- 46 ta kesh/webhook/blog testi, TypeScript va o‘zgargan fayllar lint tekshiruvi o‘tdi. `verify:fast` 1 854 passed / 1 failed: mobil menyu dialog sinovi yiqildi; patchsiz `main` nusxasida ham aynan shu holat takrorlandi (1 failed, 4 passed). `npm run build` muvaffaqiyatli, 566 ta sahifa. To‘liq harness yashil deb belgilanmadi.
- Patch mahalliy tayyorlandi; production, tarif, binding va Quality Gate talablari o‘zgartirilmadi. Build va to‘liq harness’ning yakuniy natijalari audit artefaktida qayd etiladi.
