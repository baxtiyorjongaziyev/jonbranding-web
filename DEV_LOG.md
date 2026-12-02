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
