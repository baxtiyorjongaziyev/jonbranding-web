# Hosting ko'chishi (Vercel ⇄ Cloudflare Workers)

2026-11-05: Vercel `402 DEPLOYMENT_DISABLED` sabab sayt o'chdi, production Cloudflare Workers'ga
ko'chirildi. Shu tajriba asosida hujjat: keyingi ko'chish soatlarda, tunda emas.

## Muhim holat (2026-11-05)
- Vercel Hobby: "Fast Origin Transfer" limiti oshgani uchun **2026-12-04 gacha** pauza. Qaytsangiz ham Cloudflare'ni oldida qoldiring (trafik kamayadi).
- Cloudflare **Free** tarif (10 ms CPU, `limits.cpu_ms` mumkin emas). **Next 16.4.1 Worker'ni CPU chegarasidan oshirgan (500).**
  2026-11-08: egasi qarori bilan Next **16.4.5**'ga o'tildi (critical RCE/DoS zaifliklari yopildi), tarif Free'ligicha.
  `package.json`da aniq versiya (`^`siz) — har yangilash ongli. **Deploydan oldin CPU'ni tekshiring:**
  `npx wrangler versions upload` → preview URL'da bosh sahifa, `/narxlar`, `/portfolio`, `/api/submit-form` ni bir necha marta oching;
  Cloudflare dashboard → Workers → `jonbranding-web` → Logs/Metrics'da `Exceeded CPU` yoki 500 bo'lmasa — `versions deploy`.
  500 bo'lsa: production'ni eski versiyada qoldiring (`versions deploy <eski-id>@100%`) va Workers Paid ($5/oy) yoki `16.3.8`ga qaytish haqida qaror qiling.
- Production versiyasini `npx wrangler versions deploy <id>@100% --name jonbranding-web --message "..." -y` bilan almashtirish/qaytarish mumkin; yangi build'ni avval `npx wrangler versions upload` (preview URL) bilan sinang.
- `open-next.config.ts`dagi static-assets keshi sinaldi, foydasi isbotlanmadi va Sanity kontentini muzlatadi — yoqilmagan.

## Hozirgi holat
- Hosting: Cloudflare Worker `jonbranding-web` (OpenNext adapter), hisob `e29fda2e66e08927a6423c2d8d7320ce`.
- Domenlar: `jonbranding.uz`, `www`, `patent` — `wrangler.jsonc` ichidagi `routes` (custom domain).
- Test: Worker `jonbranding-web-staging` → `staging.jonbranding.uz` (Cloudflare Access OTP bilan yopiq).
- DNS: Cloudflare (nameserver `karl`/`katja`). Pochta (Zoho MX/SPF/DKIM/DMARC), `crm`, `oisha`, `n8n` — tegilmaydi.
- Vercel: to'xtatilgan, zaxira emas.

## Buyruqlar
```bash
npm run build:cloudflare           # .open-next/ yaratadi
npx wrangler deploy                # production (jonbranding-web)
npx wrangler deploy -c wrangler.staging.json   # staging (config'ni docs ichidagi namunadan yarating)
npx wrangler tail jonbranding-web --format json  # jonli xatolar
```
CI: `.github/workflows/deploy-cloudflare.yml` (kerakli GitHub secret'lar pastda).

## Secret'lar (nomlari; qiymatlar repo'da YO'Q)
2026-11-05 ko'chishidagi tarixiy snapshot (joriy secret inventari emas): `AMOCRM_SUBDOMAIN`, `OISHA_API_URL`, `OISHA_SECRET_KEY`, `OISHA_CAPI_URL`,
`OISHA_CAPI_INGEST_SECRET`, `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`, `TELEGRAM_MESSAGE_THREAD_ID`,
`TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN`.

**2026-11-05 da hali ko'chirilmagan** (Vercel'da bor edi): `FIREBASE_SERVICE_ACCOUNT_JSON` (lead zaxira navbati;
yo'qligida javobda `saved:false`), `TURNSTILE_SECRET_KEY`, `ADMIN_SECRET`, `CRON_SECRET`, Sanity/Gemini/
Instagram/Vimeo kalitlari. Ko'chishdan OLDIN Vercel'dan to'liq ro'yxatni eksport qilib qo'ying
(Vercel → Settings → Environment Variables), keyin `wrangler secret put` / `wrangler secret bulk`.
`NEXT_PUBLIC_*` qiymatlar build paytida kerak (lokal `.env.production.local`).

Cloudflare Worker secret'larini O'QIB bo'lmaydi — qiymatlarni parol menejerida ham saqlang.

## Ko'chish tartibi (har qanday yo'nalishda)
1. Yangi hostda STAGING: build, deploy, secret'lar.
2. Sinov ro'yxati (pastda) staging'da to'liq o'tsin.
3. Eski DNS yozuvlarining qiymatlarini yozib oling (qaytarish uchun).
4. Eski redirect/page qoidalarini tekshiring (Cloudflare → Rules). 2026-11-05'da apex'ni eski
   `brandboost-landing` ilovasiga yo'naltiruvchi **Redirect Rule** topildi va o'chirildi.
5. DNS: custom domain ulash uchun Cloudflare mavjud A/CNAME yozuvlarini o'chirishni talab qiladi
   (`code 100117`). O'chiring → `wrangler deploy` yozuvlarni o'zi yaratadi.
6. Tekshiruv, keyin eski hostni zaxirada ushlang (to'lov/limit muammosi bo'lmasa).

## Sinov ro'yxati
- `/`, `/ru`, `/en`, `/zh`, `/narxlar`, `/portfolio`, `/blog`, `sitemap.xml`, `robots.txt` — 200
- `patent.` bosh sahifa menejer kalkulyatori, boshqa yo'llar `www`ga yo'naladi
- Rasmlar (`/_next/image`) — brauzerda `naturalWidth > 0`
- `/api/oisha?user_id=web_00000000-0000-4000-8000-000000000001` — 200 (proxy faqat `web_<UUID>` qabul qiladi)
- Forma → amoCRM + Telegram (test lid: `TEXNIK TEST ...`, keyin CRM'dan o'chirish)
- Konsolda React #418 yo'q

## Tuzoqlar (2026-11-05'da topilgan)
| Alomat | Sabab | Yechim |
|---|---|---|
| `/api/*` 500, logda `EvalError: Code generation from strings` | `firebase-admin` → protobufjs `eval` import paytida | Faqat lazy `require` (`src/lib/integrations/firebase.ts`). Test: `portability.test.ts` |
| Build: `Node.js middleware is not supported` | Next 16 `proxy.ts` Node runtime | `src/middleware.ts` (Edge) |
| Rasmlar ko'rinmaydi | `wrangler.jsonc`da `IMAGES` binding yo'q | `"images": {"binding": "IMAGES"}` |
| Turso build xatosi | libsql web transport trace'ga kirmaydi | `@libsql/client/web` + `outputFileTracingIncludes` |
| Oisha 401 | Backend `Authorization: Bearer` talab qiladi | route.ts ikkala sarlavhani yuboradi |
| Hero tugmasi formani ochmaydi | Oisha skripti hydration'dan oldin DOM'ga qo'shilgan | `next/script` `afterInteractive` |
| Apex boshqa saytga o'tadi | Cloudflare Redirect Rule | Rules'dan o'chirish |
| `www` brauzerda `NXDOMAIN`, serverda OK | Provayder DNS keshi (10–30 daq) | `ipconfig /flushdns`, kuting |
| Butun sayt `429`, "temporarily rate limited" (Error 1027) | Free tarif: kuniga 100 000 Worker so'rovi tugagan (2026-11-14: `run_worker_first: true` har bir statik faylni ham hisobga qo'shgan) | 00:00 UTC'da o'zi tiklanadi; darhol — Workers Paid. `run_worker_first`da `!/_next/static/*` qolsin |
| `workers.dev` 404 | Qisman trigger yangilanishida o'chadi | `"workers_dev": true` |

## Qo'lda bajariladigan (Claude/agent qila olmaydi)
DNS yozuvlarini o'zgartirish va Cloudflare Rules tahriri xavfsizlik siyosati bo'yicha bloklangan;
wrangler OAuth'da DNS-yozish ruxsati yo'q. Ularni Dashboard'da egasi bajaradi.

## Hosting'dan mustaqillik qoidalari (kodda)
- Faqat Web API: Node-only modul (`fs`, `net`, gRPC, `eval`/`new Function` ishlatuvchi paketlar) top-level import qilinmaydi.
- Env faqat `process.env` orqali, `src/lib/` ichida bitta joyda o'qiladi.
- Cron: `vercel.json` cron'lari Cloudflare'da ishlamaydi. Universal endpointlar hozir `.github/workflows/cron-cloudflare.yml` orqali 01:00 / 04:00 / 09:00 UTC'da chaqiriladi. GitHub va Worker'dagi `CRON_SECRET` mos bo'lishi kerak. `wrangler.jsonc`dagi native cron esa `scripts/website-security-runtime.cjs` orqali `/api/blog-agent`ni chaqiradi; universal workflow'dan alohida.


## Portfolio Telegram cron: `SANITY_TOKEN` tiklash (2026-12-04)

Run `47091112005` (`6d0f482`) da asosiy domen 403 qaytargach, ayni
`jonbranding-web` Worker'ning `workers.dev` manzili 500 va
`Sozlanmagan: SANITY_TOKEN` qaytargan. Bu Cloudflare challenge'dan alohida
runtime konfiguratsiya xatosi. `src/app/api/portfolio-telegram/route.ts` ichida
Sanity client aynan SANITY_TOKEN o‘qiydi. Yangi versiya avval auth tekshiradi.

### Portfolio queue, 2026-12-18

- Worker uchun alohida PORTFOLIO_FIREBASE_JSON secret ishlatiladi.
  Unda portfolio-queue-worker akkauntining client_email va private_key maydonlari bor.
  Umumiy FIREBASE_SERVICE_ACCOUNT_JSON ni bu maqsadda yoqmang.
- Firestore REST uchun loyiha va baza src/lib/portfolio-queue.ts ichida belgilangan.
  PortfolioQueueWorker roli faqat shu bazada get/list/create/update huquqlariga ega.
  Kalit almashganda yangi kalitni tekshiring va eski kalitni bekor qiling.
- Auth o'tgach SANITY_TOKEN, GEMINI_API_KEY, TELEGRAM_BOT_TOKEN va
  PORTFOLIO_FIREBASE_JSON talab qilinadi. Webhook uchun TELEGRAM_WEBHOOK_SECRET kerak.
- Sweep oldidan processed=false yozuvlarini tekshiring. Tasdiqlanmagan navbat bilan
  diagnostika sweep'ini ishlatmang. GitHub cron workflow'da portfolio-telegram
  tanlansa GET beshtagacha yozuvni qayta ishlaydi. 403 uchun workers.dev fallback bor.
- Sanity hujjatlari faqat drafts. prefiksi bilan yaratiladi. Mavjud ochiq hujjat
  o'zgarishsiz qoladi. Muharrir drafti bilan konflikt bo'lsa uni qo'lda ko'rib chiqing.
  Rasm assetlari yuklanadi. Nashr qilishdan oldin egasi tasdiqlashi kerak.
- HTTP 500 yoki failed natijani tekshiring. Bo'sh queue bilan 200 javobi
  Sanity yozish huquqini tasdiqlamaydi. Eski versiyaga qaytsangiz umumiy Firebase
  kalitini ulamang, chunki eski kod ochiq hujjatga yozishi mumkin.

## 2026-12-30 — Cloudflare’da `/llms.txt` ochilmayapti

- **Belgi** — Next serverida 200 qaytadi. Ikkala asosiy domenda va workers.dev’da javob 404 va bo‘sh. Chiqarish paytidagi birinchi tekshiruv 200 ko‘rsatishi ham mumkin.
- **Saboq** — `wrangler.jsonc` bu yo‘lni statik fayl sifatida uzatadi. Narxlar bilan yig‘ilgan `.next/server/app/llms.txt.body` matnini `.open-next/assets/llms.txt` ga yozing. Yonidagi metadata va server kodini ko‘chirmang. Chiqarilgach qayta o‘qib, matnni solishtiring.
- **Dalil** — `7fb5e6c7` chiqqach, 2026-12-29 22:07 UTC da uchala manzilda 404 takrorlandi. `src/lib/worker-entry.test.ts` faqat tayyor matn o‘tishini, yo‘q yoki chala fayl yig‘ishni to‘xtatishini tekshiradi. Mahalliy yig‘ilgan 5 144 baytlik nusxa tasdiqlangan matn bilan mos tushdi.
- **Qayta tekshirish** — `3b3dee1c` nashrida Workers faylni qabul qildi. 52627462249 ishining darhol o‘tkazilgan so‘rovi 404 qaytardi. Keyingi tekshiruvda `jonbranding.uz`, `www.jonbranding.uz` va `workers.dev` manzillarida 200 va to‘g‘ri matn olindi. Tekshiruv faqat shu faylning avvalgi matni yoki 404 javobini olganda 3, 6 va 12 soniyadan so‘ng qayta urinadi. Hali ham mos kelmasa xato saqlanadi.
