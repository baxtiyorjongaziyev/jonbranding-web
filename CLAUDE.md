# jonbranding-web

**jonbranding.uz** — Markaziy Osiyo brend-agentligi. Next.js 16, TypeScript, Tailwind, Sanity, Cloudflare Workers (OpenNext).
**GitHub**: `baxtiyorjongaziyev/jonbranding-web`

## Buyruqlar
```bash
npm run dev        # localhost:9002
npm run build
git push origin main  # → CI; Cloudflare deploy faqat CI yashil va GitHub secret'lari bo'lsa (aks holda: npx wrangler deploy)
```

## Stack
- Framework: Next.js 16 App Router
- Styling: Tailwind CSS + ShadCN UI + `cn()` utility
- CMS: Sanity (project: h6ymmj0v, dataset: production)
- i18n: uz, ru, en, zh — `src/locales/[lang].json`
- Animations: Framer Motion + Lenis smooth scroll

## Asosiy fayllar
```
src/app/[lang]/page.tsx          # Bosh sahifa
src/components/home-component.tsx # Section assembler
src/components/sections/         # 30+ section (hero, founder, process…)
src/components/layout/           # header, footer, main-layout
src/locales/                     # i18n JSON fayllar
src/lib/static-data.ts           # staticBrands, staticTestimonials
```

## Qoidalar
1. Matnlar — `src/locales/uz.json` (va boshqa tillar). Dictionary pattern: `dictionary.section.key`
2. Rasmlar — `next/image`, CDN: `cdn.sanity.io` yoki `public/`
3. Animatsiyalar — `framer-motion` (`motion.div`, `whileInView`) yoki GSAP (`gsap-scrolltrigger`). Layout transitionlar (`transition: all`) qat'iyan man etiladi, faqat GPU transform/opacity.
4. Yangi section — `src/components/sections/` + `export default FC<Props>`
5. TypeScript: `FC<Props>` pattern, `ignoreBuildErrors: false` (tip xatosi build'ni to'xtatadi). Server log uchun `console.log` emas, `logger` (`src/lib/logger.ts`)
6. **Uzbek-first Policy** — O'zbek tili saytimizning asosiy tili. Har qanday matn yoki o'zgarish birinchi navbatda o'zbek tilida (uz.json da) amalga oshiriladi, so'ngra boshqa 3 ta tilga tarjima qilinadi.
   - **Dizayn o'zgarsa ham ma'lumot CMS'dan olinadi** (egasi, 2026-12-31): tafsiloti `AGENTS.md`, 12-qoida.
7. **Master Design & Anti-AI-Slop Qoidalari (.claude/skills/ va .agents/skills/)**:
   - **Iyerarxiya:** Yangi sahifa (0 dan): `no-slop-design` → `hallmark` (`sloplint.mjs`); mavjud sahifa audit/polish: `impeccable` + `ui-craft-editorial` + `design-taste-frontend` + `ui-ux-pro-max`; motion: `emil-design-eng` + `ui-animation`.
   - **Ustunlik:** `jonbranding-web` brend qoidalari (60-30-10, `Instrument Serif` kursiv sarlavha) umumiy skill qoidalaridan ustun (`hallmark` 3-qoidasi — sarlavhada kursiv so'z taqiqi — rasman waive qilinadi, faux-bold taqiqi kuchda qoladi).
   - Har qanday UI/UX yoki sahifa yaratish/tahrirlashda `design-taste-frontend`, `ui-craft`, `ui-craft-editorial`, `colorize`, `kinetic-typography` skill'lariga amal qilinadi.
   - **60-30-10 tizimi:** 60% fon oq `#FFFFFF`, 30% struktura to'q siyoh `#0A0B0E`, 10% elektr aksent `#2554FF` (hover `#1D4ED8`).
   - **Rang qo'riqchisi:** `src/lib/palette.test.ts` — yangi begona hex rang CI'ni yiqitadi. Eski ranglar `palette-baseline.json`da muzlatilgan (faqat kichrayadi). Tozalagach: `UPDATE_PALETTE_BASELINE=1 npx vitest run src/lib/palette.test.ts`.
   - `Instrument Serif` kursivida sun'iy qalinlashuv (faux/synthetic bold) taqiqlanadi.
   - O'zgarishlardan keyin `npm run verify:fast` tekshirilishi shart. `node .agents/skills/impeccable/scripts/detect.mjs` (0 anti-pattern) — faqat skript mavjud bo'lsa: `.agents/` repoda yo'q (`.gitignore`), CI uni ishlata olmaydi.

## Hosting

Production — **Cloudflare Workers** (Vercel 2026-11-05'dan to'xtatilgan, `402`). Deploy: `npx wrangler deploy`.
**Ko'chish/deploy'dan oldin `docs/KOCHISH.md` ni o'qing** (secret'lar, DNS tartibi, tuzoqlar). `src/lib/portability.test.ts` qo'riqchisi
`firebase-admin` static import, `proxy.ts` va `@libsql/client` (non-web)ni taqiqlaydi.

## Muhim ogohlantirishlar
- `git push` → HTTP 403 (local proxy bloklaydi). MCP `mcp__github__push_files` ishlatish
- `src/locales/uz.json` 74KB — to'liq o'qima, `grep` ishlat
- `src/locales/` fayllarini o'qish o'rniga grep bilan key topib, kerak qismini o'qi

## Env
```
NEXT_PUBLIC_SANITY_PROJECT_ID=h6ymmj0v
NEXT_PUBLIC_SANITY_DATASET=production
```

## Narxlar sahifasi

`/narxlar` — narxlar sahifasi, `/credentials` — sotuvchi taqdimoti. Ikkalasining
matni va narxlari `src/lib/sales-content.ts` da (JSX'da qattiq yozilgan narx yo'q).
Eski manzillar `/tariflar` va `/presentation` 308 bilan yo'naltiriladi.

**Tegishdan oldin `docs/NARXLAR.md` ni o'qing** — barcha narxlar, paket tarkibi,
kafolatlar va egasining uslub talablari o'sha yerda.

## Saboqlar

Ish boshida [`docs/AGENT_EXPERIENCE.md`](docs/AGENT_EXPERIENCE.md) dagi `Belgi` qatorlarini ko'ring. Ildizi topilgan va tuzatilgan takrorlanuvchi xatoni o'sha yerga dalili bilan yozing.

## Agentlik raqamlari

Yil (2018-yil 27-noyabrdan), tajriba, mijoz (600+) va loyiha (1200+) soni — faqat
`src/lib/company-facts.ts` dan. Lug'atda `{{years}}`, `{{clients}}`, `{{projects}}`, `{{founded}}`.
**Batafsil: `docs/FAKTLAR.md`.**

## Blog avtomati

Har kuni 09:00 (Toshkent) Cloudflare cron bitta o'zbekcha maqola yozib e'lon qiladi; sifat qo'riqchisidan
o'tmasa qoralama + Telegram. **Batafsil va to'xtatish: `docs/BLOG-AVTOMAT.md`.** Kod: `src/lib/blog-autopilot/`.

## LinkedIn avtomati

Har kuni bitta post kompaniya sahifasiga, o'zbek + rus tilida (keys yoki maslahat); Telegram'ga faqat o'zbekcha. `LINKEDIN_AUTOPILOT=on` bo'lmaguncha faqat Telegram'ga ko'rik.
**Batafsil: `docs/LINKEDIN-AVTOMAT.md`.** Kod: `src/lib/linkedin-autopilot/`.

## Lead magnetlar

"Nomingiz patentdan o'tadimi?" chek-listi: ism va aloqa evaziga PDF (neyming, patent sahifalari va nom/patent maqolalari ichida).
"Bosmaxonaga berishdan oldin" chek-listi: shu tartibda, qadoq sahifasida va qadoq maqolalari ichida.
Brend diagnostikasi: bosh sahifa, xizmatlar, narxlar, blog ro'yxati va brending maqolalari ichida.
**Batafsil: `docs/LEAD-MAGNETLAR.md`.** O'zi ochiladigan oyna (popup) qo'yilmaydi.

## Keys nomlari

Format: `{Brend} — {ish turi}` (masalan `Rash Milk — qadoq dizayni`), kod `src/lib/case-naming.ts`.
**Batafsil: `docs/KEYS-NOMLARI.md`.**

## Arxitektura qarorlari (sessiya xotirasi)
Kelajakdagi sessiyalar kontekstni qayta so'ramasligi uchun asosiy qarorlar:

- **Dizayn tizimi**: Bosh sahifa "Atelier" tizimida — `src/components/atelier/atelier-sections.tsx` (faqat `ATGallery` va `ATQuotes` qolgan; qolgan bo'limlar `src/components/sections/at-*.tsx`da), CSS tokenlar `src/app/atelier.css`da `.atelier-theme` klassi ichida scoped (`--bg`, `--paper`, `--ink`, `--accent`...). Global `--at-*` tokenlar `globals.css`da. AT* komponent ishlatish uchun `.atelier-theme` o'rami SHART.
- **Body fon qoidasi**: `body:has(.atelier-home)` — faqat bosh sahifa uchun (home-component.tsx'da `atelier-theme atelier-home`). Boshqa sahifalarda `.atelier-theme` o'rami body'ga ta'sir qilmaydi.
- **Testimonials birlashtirilgan**: bosh sahifa bitta `ATQuotes` (atelier-sections.tsx) ishlatadi. `sections/testimonials.tsx` (oq karusel) endi faqat zaxira.
- **Soxta mijozlar taqiqlangan**: Qumri Coffee, Teshabay osh, Humo Fintech, Oltin Bulut, Nur Sopol — shablondan qolgan to'qima mijozlar, o'chirilgan. Mijoz nomi va raqam faqat portfolio'dagi tasdiqlangan keysdan olinadi (`src/lib/content-integrity.test.ts` tekshiradi).
- **Promokodlar**: faqat `VALID_PROMO_CODES` ro'yxati (`src/lib/pricing.ts`): RAMAZON, PCG, TEZNATIJA, KURSDOSH, SALOM, ISTISNO.
- **Fallback tizimlar**: comparisons (`comparison-fallbacks.ts`) va testimonials (`static-data.ts`) — Sanity bo'sh bo'lsa ishlaydi. CMS'dan rasmsiz yozuvlar `fetchComparisons`da filtrlash bilan tozalanadi (fallback merge'dan OLDIN).
- **Portfolio-bot** (`services/portfolio-bot/`): Telegram kanaldan keys nomini olib Gdrive'dan qidiradi (link kerak emas), LLM (Claude `claude setup-token` bilan, zaxira — Gemini; `src/llm.ts`) cover tanlaydi, Sanity'ga SEO bilan yozadi. Ishga tushirish: `deploy/README.md` (Telegram sessiya + kalitlar hali sozlanmagan).
- **framer-motion 12**: `Variants` obyektlariga aniq `: Variants` tipi shart (`type: 'spring'` literal xatosi).
- **vitest**: `tests/` katalogi exclude qilingan (Playwright testlari), faqat `src/**/*.test.ts`.
- **Affiliate tizimi**: `src/lib/affiliate/*` + Supabase 3 jadval (`affiliates`/`referrals`/`payouts`, RLS to'liq deny, faqat service-role). Ro'yxat: `/[lang]/hamkor/qoshilish`. Hamkor kabineti: `/[lang]/hamkor/[token]` (login yo'q, maxfiy token). Admin: `/admin/hamkorlar` (`ADMIN_SECRET`, HMAC cookie). Attribution — `submit-form` promokod bo'yicha; bonus — `amocrm-webhook` `AMOCRM_WON_STATUS_ID` bo'yicha, idempotent. Bonuslar konstanta: `src/lib/affiliate/payouts.ts`.
- **CI**: GitHub Actions (`test.yml`) typecheck+lint+test+build; deploy — `deploy-cloudflare.yml` (CI yashil bo'lgandan keyin). Vercel preview 2026-12-04 gacha to'xtatilgan. CI `npm ci` ishlatadi — `package-lock.json` asosiy lockfile.
- **Sandbox cheklovlari**: jonbranding.uz, cdn.sanity.io, instagram tarmoqdan bloklangan — lokal testda Sanity rasm xatolari soxta signal. Dev server tez-tez o'chadi, birinchi kompilyatsiya 1-3 daqiqa.

<!-- BRAIN-CAPTURE -->
## brain — ikkinchi miya (majburiy)

Bu loyiha konteksti Obsidian vault'da: **`10-Projects/JonBranding.md`** (agentlik biznesi, sayt shu brendning bir qismi).

- Ish boshida `brain_context()`, keyin `brain_search("jonbranding-web")`.
- Bu loyiha haqida yangi fakt/qaror bilsang -> `brain_append("10-Projects/JonBranding.md", ...)`.
- Ish tugagach -> `brain_log(action, detail)` — boshqa AI agentlar ko'radi.
- Owner va biznes konteksti: `20-Areas/Baxtiyorjon.md`, `10-Projects/JonBranding.md`.
- `90-AI/Context.md` va tasdiqlangan qarorlarni o'zgartirma —
  `brain_memory_proposal()` ishlat.

Repo — kod uchun haqiqat manbai. Vault — biznes va qaror konteksti uchun.
<!-- BRAIN-CAPTURE -->
