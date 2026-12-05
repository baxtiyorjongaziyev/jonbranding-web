# LinkedIn avtomati — har kuni bitta post

Sahifa: linkedin.com/company/jonbranding (org ID `106096719`). Egasi so'radi (2026-12-05):
"har kuni bittadan automation post joylab ber".

## Qanday ishlaydi

```
Cloudflare cron 0 4,6,8 * * * (09:00 Toshkent, blog bilan bir tikda; 11:00/13:00 — qayta urinish)
  → security-worker `scheduled()` → GET /api/linkedin-agent (Bearer CRON_SECRET)
  → bugun `linkedin-post-YYYY-MM-DD` hujjati bormi? bo'lsa — to'xtaydi
  → manba: Sanity portfolio'dagi ishlatilmagan eng yangi keys; har 4-kun — foydali maslahat (mijozsiz)
  → Gemini → bitta post ikki tilda: o'zbekcha (lotin) blok, rus bloki (har biri 250–1100 belgi), keys havolasi, 3–5 xeshteg
  → sifat qo'riqchisi; o'tmasa xatolar bilan 1 marta qayta yozdiradi
  → LINKEDIN_AUTOPILOT=on va o'tdi: LinkedIn'ga e'lon → Telegram'ga havola
  → on emas (standart "preview"): e'lon QILINMAYDI, matn Telegram'ga ko'rik uchun
  → Telegram'ga faqat o'zbekcha qism boradi (egasining qarori, 2026-12-05: ruschani o'qimaydi)
  → o'tmadi: e'lon qilinmaydi, Telegram'ga sabablar bilan
  → har holatda Sanity'ga `linkedinPost` hujjati (sourceId, text, status) — takrorlanmaslik uchun
```

## Nega to'g'ridan-to'g'ri LinkedIn API (Postiz/Zapier emas)

- Blog avtomati bilan bir joyda: bitta cron, bitta sifat qo'riqchisi, bitta Telegram — yangi servis yo'q.
- Pul va obuna yo'q; kalitlar faqat Workers secret'larida.
- Postiz/Zapier ham baribir LinkedIn ilovasi orqali ishlaydi va post matnini bizdan olishi kerak edi —
  qo'shimcha bo'g'in, qo'shimcha xavf.
- Kamchiligi: Community Management API'ga LinkedIn tasdig'i kerak (bir necha kundan haftagacha).
  Tasdiq kelguncha avtomat **preview** rejimida ishlaydi: har kuni postni Telegram'ga yuboradi,
  egasi xohlasa qo'lda joylaydi.

## Sifat qo'riqchisi (`src/lib/linkedin-autopilot/post.ts` → `checkPost`)

| Kod | Tekshiruv |
|---|---|
| LENGTH | har bir til 250–1100 belgi, jami ≤ 2600 (LinkedIn chegarasi 3000) |
| NOT_LATIN / NOT_RUSSIAN | o'zbekcha qismda kirill yo'q; rus qismi ruscha |
| BANNED_VERB | "yaratamiz" va shakllari |
| FAKE_CLIENT | `fabricated-clients.ts` ro'yxati |
| INVENTED_STAT | foiz — faqat keysning `results` maydonida bo'lsa |
| UNVERIFIED_NUMBER | mijoz/loyiha/yil soni `company-facts.ts` dan farq qilsa |
| NO_LINK / NO_HASHTAG | keys havolasi, xeshteg |

Mijoz nomi faqat Sanity portfolio keysidan keladi — prompt boshqa faktni taqiqlaydi.

## Egasi qiladigan ishlar (bir marta)

1. https://www.linkedin.com/developers/apps → **Create app**. Company: Jon Branding sahifasi.
   Sahifa admini ilovani tasdiqlaydi (Settings → Manage → Verify).
2. **Products** → **Community Management API** → Request access (forma: kompaniya, foydalanish —
   "o'z sahifamizga post"). Tasdiqni kuting.
3. **Auth** → Redirect URL qo'shing (masalan `https://www.jonbranding.uz/`), scope: `w_organization_social`.
   Brauzerda OAuth orqali kirib `code` oling va uni `access_token` + `refresh_token`ga almashtiring
   (LinkedIn "OAuth 2.0 tools" sahifasi ham token beradi). Token egasi sahifada Super admin yoki Content admin bo'lsin.
4. Secret'lar:

```powershell
npx wrangler secret put LINKEDIN_CLIENT_ID
npx wrangler secret put LINKEDIN_CLIENT_SECRET
npx wrangler secret put LINKEDIN_REFRESH_TOKEN   # ~1 yil amal qiladi; tugasa 3-qadamni takrorlang
```

Refresh token berilmasa: `LINKEDIN_ACCESS_TOKEN` (60 kun) — muddati tugasa Telegram'ga xato keladi.
Ixtiyoriy: `LINKEDIN_ORG_ID` (standart 106096719), `LINKEDIN_API_VERSION` (standart `202511`, YYYYMM).

5. Birinchi ko'rikni tasdiqlagach jonli rejimni yoqing:

```powershell
npx wrangler secret put LINKEDIN_AUTOPILOT   # qiymati: on
```

Boshqa ishlar (`CRON_SECRET`, `GEMINI_API_KEY`, `SANITY_API_WRITE_TOKEN`, Telegram) blog avtomati bilan umumiy.

## Qo'lda sinov

```powershell
# hech narsa yozmaydi va e'lon qilmaydi, postni JSON'da ko'rsatadi:
curl.exe -H "Authorization: Bearer $env:CRON_SECRET" "https://www.jonbranding.uz/api/linkedin-agent?dryRun=1"
```

Testlar: `src/lib/linkedin-autopilot/linkedin-autopilot.test.ts`.

## To'xtatish

- `LINKEDIN_AUTOPILOT=off` — hech narsa qilmaydi. `preview` (yoki secret yo'q) — faqat Telegram.
- Yomon post chiqsa: LinkedIn sahifasida post → ⋯ → Delete.
