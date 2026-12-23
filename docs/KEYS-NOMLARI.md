# Keys nomlari standarti

Portfolio keyslarining nomi saytning hamma joyida (kartochka, keys sahifasi, Google, AI javoblari)
bir xil va tushunarli bo'lishi uchun. Kod: `src/lib/case-naming.ts`, test: `src/lib/case-naming.test.ts`.

## 1. Sarlavha (`title`)

**Format:** `{Brend} — {ish turi}`

| Til | Misol |
|---|---|
| uz | Rash Milk — qadoq dizayni |
| ru | Rash Milk — дизайн упаковки |
| en | Rash Milk — packaging design |
| zh | Rash Milk — 包装设计 |

Qoidalar:
- Ajratuvchi — faqat **` — `** (bo'shliq, uzun tire, bo'shliq). Ikki nuqta `:` ishlatilmaydi.
- **Ish turi** — kategoriyaning rasmiy nomi (pastdagi jadval), uz/ru/en'da kichik harf bilan.
  O'zimizcha "Premium", "Rebrending va Identika", "Samarqand xarakterida..." kabi so'zlar yozilmaydi.
- Uzunligi — **48 belgigacha**.
- `!`, `?`, qo'shtirnoq, emoji — yo'q. "Keys" so'zi ham yozilmaydi (sahifaning o'zi keys).
- Bitta keysda bir nechta ish qilingan bo'lsa — asosiysi (eng katta hajmlisi) yoziladi.
  Qolganlari teglarda va keys matnida.

Kod: `buildCaseTitle(brand, category, lang)`.

## 2. Brend (`client`)

- Brend **logotipda qanday yozilsa, shunday**: `Rash Milk`, `Fidda by Sevara`, `Shirona Café & Bakery`.
- Yuridik shakl yozilmaydi: ~~MChJ~~, ~~XK~~, ~~ООО~~, ~~LLC~~.
- **4 tilda bir xil** — brend nomi tarjima qilinmaydi va transliteratsiya qilinmaydi.
- Mijoz nomi faqat tasdiqlangan keysdan olinadi (`content-integrity.test.ts`).

## 3. Kartochkadagi nom

Kartochkada faqat **brend** ko'rinadi (`caseBrandName(title)` → `Rash Milk`).
Ish turi kartochkada alohida yorliq bo'lib chiqadi, shuning uchun takrorlanmaydi.

## 4. Kategoriyalar (rasmiy nomlar)

| `category` | uz | ru | en | zh |
|---|---|---|---|---|
| `brand-strategy` | Brend-strategiya | Бренд-стратегия | Brand strategy | 品牌战略 |
| `logo-design` | Logotip dizayni | Дизайн логотипа | Logo design | 标志设计 |
| `brandbook` | Brendbuk | Брендбук | Brandbook | 品牌手册 |
| `corporate-style` | Firma uslubi | Фирменный стиль | Corporate identity | 企业形象 |
| `packaging` | Qadoq dizayni | Дизайн упаковки | Packaging design | 包装设计 |
| `naming` | Neyming | Нейминг | Naming | 命名 |

`categoryLabel` maydoni shu jadvaldagi nom bilan bir xil bo'ladi.

## 5. Manzil (`slug`)

- Faqat brend, lotin harflarda, kichik harf, so'zlar orasida `-`: `rash-milk`, `den-aroma`.
- Ish turi slug'ga yozilmaydi — keys keyinroq kengaysa ham manzil o'zgarmaydi.
- E'lon qilingan slug **o'zgartirilmaydi** (o'zgarsa — eski manzildan 308 yo'naltirish).

## 6. SEO sarlavha (`metaTitle`) — ixtiyoriy

- Google uchun kengroq: `{Brend} — {ish turi}: {asosiy natija yoki farq}`, 60 belgigacha.
  Masalan: `Rash Milk — qadoq dizayni: sut mahsulotlari liniyasi`.
- Bo'sh qolsa, kod o'zi yasaydi (`caseSeoTitle`): o'zbekchada Sanity'dagi to'liq `title`, ru/en/zh'da
  `{Brend} — {kategoriya nomi}`. Shuning uchun bitta brendning ikki keysi har xil kategoriyada bo'lsin.

- Bir nechta eski keysning sarlavhasi kodda almashtirilgan: `src/data/case-meta-titles.json`.
  Sanity'da `metaTitle` o'zgartirilsa, Sanity'dagi matn ustun bo'ladi.
- `metaTitle` faqat o'zbekcha sahifada ishlaydi. ru/en/zh sarlavhasi kategoriyadan yasaladi.

### Tavsif tarjimasi (ru, en, zh)

- Sanity'da tavsif faqat o'zbekcha. Tarjimalar: `src/lib/portfolio-translations.ts` (`CASE_DESCRIPTIONS`), slug bo'yicha.
- **Yangi keys qo'shilsa**, shu faylga uchta tarjimasini qo'shing. Aks holda ru/en/zh sahifada tavsif o'zbekcha chiqadi.
- Sanity'da tavsif mazmuni o'zgarsa, tarjimani ham yangilang.
- Uzunligi: ru/en 160, zh 90 belgigacha. Keys matnida yo'q natija yoki raqam yozilmaydi.

### Batafsil matn (`body`, 4 tilda)

- Tarjimalar: `src/data/case-bodies.json`, slug bo'yicha: `[bo'lim kaliti, matn]`. Bo'lim sarlavhalari
  `src/lib/portfolio-bodies.ts` dagi `CASE_SECTIONS` da.
- `uz` faqat Sanity'da shablon yoki reklama matni turgan keyslarda bor. U Sanity matnida `from` parchasi
  turgandagina ishlaydi: Sanity'da matn tuzatilsa, Sanity ustun. O'shanda ru/en/zh'ni ham yangilang.
- **Yangi keys qo'shilsa**, shu faylga ru/en/zh matnini qo'shing, aks holda u o'zbekcha chiqadi.
- Faktlar faqat keysning o'zidan, rasmlaridan yoki kanaldagi postdan olinadi. "Bozorda o'rnini egalladi",
  "qiymatini yuksaltirdi" kabi dalilsiz gap yozilmaydi (test tekshiradi).
- O'zbekcha matnda "yaratdik" va "javon" ishlatilmaydi: "ishlab chiqdik", "chizdik", "rasta", "polka" yozing.
- Matnni yozishdan oldin rasmlarni oching: `muborak` keysida CMS matni MELAMUS haqida, rasmlar esa
  Muborak Club'niki edi.

## 7. Qayerda tekshiriladi

- `npm test` — `case-naming.test.ts` saytdagi zaxira keyslarni (`portfolio-fallbacks.ts`) shu standartga tekshiradi.
- Portfolio-bot (`services/portfolio-bot`) Sanity'ga yozishda sarlavhani o'zi shu formatda yasaydi
  (`caseTitle`, `cleanBrandName` — `services/portfolio-bot/src/sanity.ts`).
- Sanity'da qo'lda kiritilgan eski keyslar avtomatik o'zgarmaydi — ularni Studio'da shu qoida bo'yicha tahrirlash kerak.
