# Lead magnetlar

Maqsad: saytga kirgan, lekin hali buyurtmaga tayyor bo'lmagan odamning aloqasini olish.
Egasi 2026-12-24 da tasdiqlagan yo'l: har xizmatga bitta magnet, odam o'sha mavzuni o'qib turgan joyda.
O'zi ochiladigan oyna yo'q, o'ylab topilgan raqam va va'da yo'q.

## Bor magnetlar

| Magnet | Qayerda | Aloqa oladimi | CRM'dagi manba |
|---|---|---|---|
| "Nomingiz patentdan o'tadimi?" (PDF, 4 til) | `/xizmatlar/neyming`, `/xizmatlar/patent`, nom va patent maqolalari ichida | ha | `magnet_patent_check` |
| Shu chek-listdan keyin "Menga qo'ng'iroq qiling" | o'sha joyda, PDF berilgach | ha | `magnet_patent_check_call` |
| "Bosmaxonaga berishdan oldin" (rasmli PDF, 4 til) | `/xizmatlar/qadoq-dizayni`, qadoq maqolalari ichida | ha | `magnet_print_check` |
| Shu chek-listdan keyin "Menga qo'ng'iroq qiling" | o'sha joyda, PDF berilgach | ha | `magnet_print_check_call` |
| Patent kalkulyatori | `/xizmatlar/patent-kalkulyatori` | ha | kalkulyator |
| Brend diagnostikasi | `/diagnostika`; taklif bloki bosh sahifada, `/xizmatlar`, `/narxlar`, `/blog` ro'yxatida va brending maqolalari ichida | ha | `diagnostika` yoki havoladagi `source`: `free_diagnostics_bosh_sahifa`, `_xizmatlar`, `_narxlar`, `_blog_royxati`, `_blog` |
| Neyming chek-listi (7 sinov) | `/xizmatlar/neyming`, bitta maqola | sahifada ochiq, PDF'i patent formasi orqali | `magnet_patent_check` |
| "7 ta xato" chek-listi | `/checklist` | yo'q | yo'q |

2026-12-24 da tasdiqlangan reja (nom va patent, qadoq, diagnostika) to'liq bajarilgan.

## Patent chek-listi

- Forma: `src/components/sections/patent-name-magnet.tsx`, matni `src/locales/resources/patent-check.json`.
- PDF matni: `src/locales/resources/patent-check-pdf.json`. O'zgarsa: `node scripts/build-patent-check-pdf.mjs`
  (PDF `public/magnets/`, muqova `public/assets/magnets/`; matn sahifaga sig'masa skript to'xtaydi).
  Muqovada faqat dastlabki 2 savol o'qiladi: hammasi ko'rinsa, rasmni saqlab olgan odamga PDF kerak bo'lmaydi.
- Qaysi maqolada qaysi magnet chiqishi: `src/lib/article-magnet.ts`. Maqolada joyi: `src/lib/article-split.ts`, o'rtaga eng yaqin bo'lim sarlavhasi oldidan.
- Manba: 267-II-son Qonun ([o'zbekcha](https://lex.uz/uz/docs/-24925)). 10-modda — rad etish asoslari;
  15-modda — ekspertiza 14-bandni tekshirmaydi; 24-modda — 13- va 14-bandlar bo'yicha 5 yil ichida bekor qilish mumkin.
  Qonun o'zgarsa, matn va undagi sana yangilanadi. Tekshirilgan: 2026-12-24.

## PDF faqat telefon qoldirganga

Egasi 2026-12-24 da shunday dedi. Forma faqat telefon qabul qiladi (Telegram username emas).

- Ariza saqlangach `/api/submit-form` 24 soatlik imzolangan kalit beradi (`pdfKey`, `src/lib/pdf-access.ts`).
- `/magnets/*` Worker'dan o'tadi (`website-edge-guard.ts`): kalit yo'q, eskirgan yoki soxta bo'lsa, odam formaga yuboriladi.
- Eski ochiq manzillar (`/assets/neyming-*.pdf`, `/assets/magnets/nom-patent-*.pdf`) ham formaga olib boradi: `public/_redirects`.
- Yangi PDF ham `public/magnets/`ga qo'yiladi. `/assets/` ichidagi fayl tekshiruvsiz beriladi, test buni ushlaydi.
- Chegarasi: raqamning formati tekshiriladi, egasi emas (SMS kod yo'q). Repo ochiq, fayllar GitHub'da ko'rinadi.
- Lokal `next dev`da qulf ishlamaydi, u Worker o'ramida (`scripts/website-security-runtime.cjs`).

## Bosma chek-listi

- Ikkala chek-listning formasi bitta: `src/components/sections/lead-magnet.tsx`. Bosma chek-listining CRM belgisi va joyi
  `print-check-magnet.tsx`da, matni `src/locales/resources/print-check.json`da.
- PDF: matni `print-check-pdf.json`, chizmalari `scripts/print-check-art.mjs`. O'zgarsa: `node scripts/build-print-check-pdf.mjs`.
- Manbalar (tekshirilgan: 2026-12-25): 221-I-son Qonun, 6-modda ([lex.uz](https://lex.uz/docs/-4704)); raqamli markirovka, 737-son qaror
  ([lex.uz](https://lex.uz/uz/docs/-5115923)); shtrix-kod o'lchami va rangi, [GS1 UK](https://gs1uk.org/knowledge-hub/barcodes/how-big-should-a-point-of-sale-barcode-be);
  bosma talablari, [copy.uz](https://copy.uz/printing-terms/).
- Oziq-ovqat yorlig'i reglamenti (490-son) 2025-yil sentabrda bekor bo'lgan, o'rniga kelgani topilmadi: shu sabab PDF
  sertifikatlashtirish organiga yo'llaydi. Yangi reglament chiqsa, matn yangilanadi.

## Diagnostika bloki

- Blok: `src/components/sections/free-offer.tsx`, matni lug'atdagi `salesFlow.freeOffers.diagnostics`. U faqat `/diagnostika`ga havola, oyna ochmaydi.
- Bosh sahifada narxlardan keyin turadi: asosiy taklif "20 daqiqalik bepul maslahat" bo'lib qoladi, diagnostika unga hali tayyor bo'lmagan odam uchun.
- `/blog` ro'yxatida: dastlabki 4 maqoladan keyin.
- Natija uchun telefon raqami majburiy (egasining qarori, 2026-12-25), Telegram username qabul qilinmaydi: u bilan kelgan ariza CRM'ga tushmay qolishi mumkin edi.
  Qoida bitta: `intakePhone` (`src/lib/intake-validation.ts`), uni forma, himoya qatlami (`website-edge-guard.ts`) va `/api/diagnostics` ishlatadi.
- Maqolalarda: brending, logotip, firma uslubi va brendbuk mavzulari. Avtomobil, POSM, targeting maqolalarida va
  "Brending mutaxassisi bo'lish yo'li"da yo'q (oxirgisi mijozga emas, kasb o'rganuvchiga yozilgan).

## Arizalar qayerga tushadi

Telefonli ariza Oisha orqali amoCRM'ga ketadi, xato bo'lsa navbatda qayta uriniladi. Sotuvchi manbani lid izohida ko'radi
(`Manba:`, `Section:`, `Paket:`). Diagnostika ham 2026-12-24 dan shu yo'lda: ungacha u amoCRM'ga to'g'ridan-to'g'ri yozardi,
productionda esa bunday kalit yo'q. Boshqa formalarda faqat Telegram username qoldirilgan arizada Oisha yo'li ishlamaydi (telefon talab qiladi),
u Telegram xabari va eski amoCRM yo'liga tayanadi.

**CRM'ga tushmagan ariza.** Raqam CRM'da bir nechta kontaktda bo'lsa, Oisha lid ochmaydi (qaysi biriga yozishni bilmaydi).
`jb-website-crm` navbati 5 daqiqa oralab qayta urinadi, taxminan 40 daqiqadan keyin ariza `jb-website-crm-failed`ga o'tadi
va "Biznes asisstant" guruhiga "CRM'ga tushmadi, qo'lda kiriting" xabari boradi (`src/lib/website-crm.ts`).
Telegram qabul qilmasa, xabar har 10 daqiqada qayta yuboriladi; navbat arizani 24 soat saqlaydi.
