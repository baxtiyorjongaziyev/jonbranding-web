> 2026-12-30 — Amaldagi xizmat va paket narxlari Sanity’dagi **Xizmatlar va paketlar** yozuvida boshqariladi. Saytning navbatdagi nashri barcha tillar va kalkulyatorlarda bir xil tasdiqlangan summalarni ishlatadi. Paket tarkibi va hisoblash qoidalari kodda qoladi. Ma’lumotlarni kiritish va nashr bo‘yicha [Sanity qo‘llanmasi](./SANITY-SAYT.md#narxlar-va-xizmatlar).

> 2026-11-29 source update: package prices, stable IDs and service quantities are centralized in `src/lib/sales-content/packages.ts`; localized package copy is in `src/lib/sales-content/package-labels/{uz,ru,en,zh}.json`. Other sales copy stays in the locale `.ts` modules. Arboun amount is in `src/lib/sales-content/arboun.ts`. `getSalesContent(lang)` exposes the complete localized catalog; the product-book calculator uses `quote.ts`.

# Narxlar sahifasi — barcha AI agentlar uchun ma'lumotnoma

> Bu fayl `/narxlar` sahifasining **hozirgi holati** haqida. ChatGPT, Claude, Claude Code,
> Gemini, Codex, Antigravity — kim ishlashidan qat'i nazar, narx yoki sotuv matniga
> tegishdan oldin shu faylni o'qisin.
>
> **Oxirgi yangilanish:** 2026-11-07

---

## 1. Qayerda joylashgan

| Narsa | Yo'l |
|---|---|
| Sahifa (server) | `src/app/[lang]/narxlar/page.tsx` |
| Sahifa (client) | `src/app/[lang]/narxlar/narxlar-client.tsx` |
| **Matn va narxlar** | **`src/lib/sales-content/{uz,ru,en,zh}.ts`** (`index.ts` eksporti) |
| Ariza formasi | `src/components/sales/lead-modal.tsx` |
| Sotuvchi taqdimoti | `src/app/[lang]/credentials/` |
| Brand Strategy sahifasi | `src/app/[lang]/brand-strategy/` |

**Eng muhim qoida:** narx, xizmat tarkibi, kafolat, FAQ — hammasi
`src/lib/sales-content/` dagi til modullarida. Eski `src/lib/sales-content.ts` manzili shu modulga ajratilgan. JSX ichida qattiq yozilgan narx **yo'q** va
bo'lmasligi kerak. `/narxlar` va `/credentials` ikkalasi shu moduldan o'qiydi,
shuning uchun bir joyda o'zgartirish ikkala sahifada ham aks etadi.

`/credentials` ning faqat slayd sarlavhalari, eyebrow va neyming sohalari
`src/lib/credentials-content/` da (4 til). Nomlar baribir `sales-content` dagi
naming `proof.items` dan olinadi — ikkinchi ro'yxat yo'q.

Eski manzillar: `/tariflar` → `/narxlar`, `/presentation` → `/credentials`
(`next.config.js` dagi 308 redirect).

---

## 2. Alohida xizmatlar

### Brend qurish

| Xizmat | Narx (so'm) | Muddat |
|---|---|---|
| Brend strategiyasi | 48 000 000 | — |
| Neyming — nom ishlab chiqish | 10 000 000 | 10 kun |
| Logotip | 8 000 000 | 7 kun |
| Firma uslubi | 18 000 000 | 7 kun |
| Brendbuk — qo‘llash qoidalari | 24 000 000 | 7 kun |

### Qadoq

| Xizmat | Narx (so'm) | Muddat |
|---|---|---|
| Qadoq dizayni (1 mahsulot turi) | 12 000 000 | 7 kun |
| Har qo‘shimcha mahsulot turi | 4 000 000 dan | +3 kun |

### Huquqiy himoya

| Xizmat | Narx (so'm) | Muddat |
|---|---|---|
| Patent tekshiruvi | 880 000 | 1 ish kuni |
| Patent (oddiy) | 5 000 000 | **7 oy** |
| Patent (tezkor) | 7 000 000 | **20–40 kun** |

Patent narxlari (5 000 000 va 7 000 000) **faqat agentlik xizmati**; davlat boji
alohida to'lanadi (egasi tasdiqlagan, 2026-12-15). Sahifada `note` bilan ko'rsatilgan.

**2-bosqich davlat boji** (guvohnoma chiqqanda, 1 sinf): jismoniy **6,8 BHM**, yuridik **11,6 BHM**
(BHM 440 000 so'm bo'lganda 2 992 000 va 5 104 000). Manba: "Davlat boji to'g'risida"gi qonun (O'RQ-600), ilova,
12-band: b) ro'yxat, e'lon, guvohnoma (2,8 / 5,6 BHM) va v) guvohnomani amalda saqlash (4 / 6 BHM). Izohga ko'ra
ikkalasi bir vaqtda to'lanadi. Faqat b) ni hisoblab "2 464 000" deyish — xato (2026-12-24 da tekshirildi).

Patent tekshiruviga qo'shimcha: **har qo‘shimcha sinf +440 000 so'm**.
Bu alohida xizmat emas — ekspert tekshiruviga qo'shilib ketadigan summa.

### Targeting reklama

Oylik xizmat: narx bir oylik ish haqi. **Reklama byudjeti va kreativlar (banner, video) tarifga kirmaydi.**
Platformalar: Instagram va Facebook, Telegram Ads, Google va YouTube, TikTok, ChatGPT Ads.
Sahifa: `/xizmatlar/targeting` (matni `src/locales/targeting-{uz,ru,en,zh}.json`, narx shu yerdan emas, `sales-content` dan).

| Xizmat | Narx (so'm) | Muddat | Platforma | Hisobot |
|---|---|---|---|---|
| Targeting — Standart | 3 600 000 | 1 oy | Instagram | oyiga 1 marta |
| Targeting — Premium | 6 000 000 | 1 oy | Facebook, Instagram, Telegram | 2 haftada 1 marta |
| Targeting — VIP | 8 400 000 | 1 oy | barchasi | har hafta |

Hammasida: kabinet va kampaniyalarni sozlash, auditoriya, kundalik boshqaruv, piksel va konversiya kuzatuvi.
Natija (sotuv soni) kafolati YO'Q, uni o'zingizdan qo'shmang.

---

## 3. Paketlar

| Paket | Narx | Alohida olinsa | Tejaladi | Tarkibi | Muddat |
|---|---|---|---|---|---|
| VIP | 72 000 000 | 87 000 000 | 15 000 000 | Neyming, Logotip, Firma uslubi, Brendbuk, Tezkor patent, Qadoq dizayni va 2 ta moslashtirish | 35–45 kun |
| PREMIUM | 55 000 000 | 67 000 000 | 12 000 000 | Neyming, Logotip, Firma uslubi, Brendbuk, Tezkor patent | 30–35 kun |
| START | 22 000 000 | 25 000 000 | 3 000 000 | Neyming, Logotip, Tezkor patent | 20–25 kun |
| Visual Identity System | 42 000 000 | 50 000 000 | 8 000 000 | Logotip, Firma uslubi, Brendbuk | Brifdan so‘ng |

**Diqqat — ziddiyatga o'xshaydi, lekin to'g'ri:** paket muddatlari (20–45 kun) faqat
dizayn ishlariga tegishli. Patent guvohnomasi alohida chiqadi: oddiy tartibda 7 oy,
tezkorda 20–40 kun. Sahifada shu izoh bor, uni olib tashlamang.

---

## 4. Ish jarayoni va to'lov

1. **Brif va tahlil** — biznes, raqobatchilar, auditoriya o'rganiladi
2. **Konsepsiya** — 3 ta yo'nalish taqdim etiladi, mijoz bittasini tanlaydi
3. **Ishlab chiqish** — tanlangan yo'nalish sayqallanadi
4. **Topshirish** — barcha fayllar va hujjatlar mijozda

Tekshiruv va patent uchun 100% oldindan. Neyming, logotip va START uchun 50/50. Visual Identity System, PREMIUM va VIP uchun 50% boshida, 30% konsepsiya tasdiqlanganda, 20% yakuniy fayllardan oldin. Alohida xizmatga 100% oldindan to‘lovda 5% chegirma. Paketlarga qo‘shimcha chegirma yo‘q. Davlat boji alohida.

---

## 5. Kafolatlar (`GUARANTEES`)

Sahifada aytilgan va shartnomada yoziladigan narsalar:

- Shartnoma: muddat, hajm va topshiriladigan fayllar oldindan yoziladi
- Mijoz tasdiqlamaguncha keyingi bosqichga o'tilmaydi
- Konsepsiya bittada emas — 3 ta yo'nalishdan tanlanadi
- Naming bo'yicha 3 ta bepul tahrir
- To'lov bosqichma-bosqich

**Bu ro'yxatga pul qaytarish kafolati YO'Q va uni o'zingizdan qo'shmang.**
Kafolat — biznes majburiyati, uni faqat egasi (Baxtiyorjon) belgilaydi.

---

## 6. Sahifa tuzilishi

1. **Narxlar ro‘yxati** (`#price-index`) sarlavha ostida ochiladi. `getSalesContent(lang)` dan olingan alohida xizmatlar va paketlar summasi tegishli bo‘limga havola qiladi. Boshlang‘ich narxning valyutasi `serviceLanding.priceFromPattern` ichida keladi.
2. **Paketlar** (`#packages`). Har bir paketda ish namunalari, tarkib, summa, tejam, muddat, to‘lov va maslahat tugmasi bor. `#offer-{id}` shu paketga, yuqoriga yo‘naltirilgan tugma ro‘yxatga qaytaradi.
3. Paketlarni taqqoslash jadvali, to‘lov shartlari va diagnostika havolasi keladi.
4. **Alohida xizmatlar** (`#services`). `#service-{id}` havolasi to‘g‘ri xizmatga olib keladi. Mobil telefonda nom, izoh, narx va maslahat tugmasi ish namunalaridan oldin ko‘rinadi. Ro‘yxatga qaytish havolasi uni ochadi. Portfolio ishidan tegishli narxga o‘tish ham shu identifikatorga bog‘langan.
5. Savol-javoblar alohida ochiladi.

**Maslahat tugmalari** xizmat uchun `service.cta`, paket uchun `pricingPolicy.ask` matnidan foydalanadi. Mijoz alohida xizmatni almashtirishi yoki qo‘shimcha xizmatni belgilashi mumkin. Paket tanlanganda uning tarkibi saqlanadi. Hech narsa belgilanmasa, ariza maslahat so‘rovi sifatida qoladi.

---

## 7. Matnga tegishda qoidalar

Egasining uslub talablari — bularni buzmang:

- **Ko'plik, birinchi shaxs**: "Narxlarimiz ochiq", "shaffof ishlaymiz". Birlik emas.
- **"Yaratish" so'zi ishlatilmaydi** — o'rniga: qurish, ishlab chiqish, tayyorlash.
- **"Javon" so'zi ishlatilmaydi** — o'rniga: rasta (do'konda), polka (bitta tokcha).
- Ikkala qoida butun saytning o'zbekcha matniga tegishli: `src/lib/uz-copy-words.test.ts` tekshiradi.
  Slug va `keywords` (qidiruv so'zlari) bundan mustasno.
- **"Legenda"** kabi tushunarsiz jargon yo'q.
- Sodda jumlalar, jonli til, ortiqcha badiiylik yo'q.
- Har bir xizmat FAB bo'yicha yozilgan: funksiya emas, **mijoz oladigan foyda**.
- Raqamlar bo'shliq bilan ajratiladi: `10 000 000`, `tabular-nums`.

---

## 8. Ochiq qolgan ishlar

- **i18n**: narx matnlari 4 til modulida. Bosh sahifa maslahat/FAQ/jarayon matnlari `src/locales/*.json` dagi `salesFlow` bo‘limidan olinadi.
- **Paket kalkulyatori** (`PackageBuilder`) hozir hech qayerdan chaqirilmaydi —
  eski narxlar sahifasi olib tashlanganda o'lik kodga aylandi. Qarori kutilmoqda.

---

## 9. Narxni o'zgartirish kerak bo'lsa

1. `src/lib/sales-content/uz.ts` va boshqa uchta til modulini tahrirlang.
2. Paket narxini o'zgartirsangiz, `separate` va `saving` ni ham qayta hisoblang —
   ular avtomatik hisoblanmaydi.
3. `npm run typecheck && npm run lint && npx vitest run && npm run build`.
4. O'zgarishni `DEV_LOG.md` ga yozing (AGENTS.md 10-qoida).

## Chegirma siyosati (2026-12-11, egasi tasdiqlagan)

| Shart | Nima beriladi |
|---|---|
| 100% oldindan to'lov | Xizmat narxidan 5% chegirma |
| Paket olish | Paket narxi o'zi tejamli — qo'shimcha chegirma yo'q |
| Tavsiya (yangi mijoz olib kelsa) | Keyingi xizmatga bonus (miqdorini menejer belgilaydi) |

Boshqa holatda mijoz chegirma so'rasa, chegirma o'rniga bonus taklif qilinadi.
