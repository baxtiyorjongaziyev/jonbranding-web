## 2026-11-29 â€” PR #411 product-book follow-up
- Checked merged main (9308bfc1) and PR #411 review comments. Fixed route-language rendering for uz/ru/en/zh, centralized Arboun fee, and clipboard failure feedback.
- Product-book UI, login and metadata use locale dictionaries; sales content and links use the route locale. Stable package IDs preserve selection across translated names.
- Localized Arboun fee lives in sales-content modules. Clipboard denial/unavailable API shows manual-copy/retry guidance; repeat copies restart the success timer, with unmount cleanup.
- Login accepts localized labels and recovers from network errors. Added 14 focused regression tests.
- Validation: typecheck, verify:fast and verify passed (107 files / 749 tests); Impeccable detector passed. Browser E2E and build not run. Local changes only; unrelated Oisha edits preserved.


## 2026-11-27 — Mahsulot kitobi (sotuvchilar uchun, yopiq)
- Yangi: src/app/[lang]/mahsulot-kitobi/ (page, layout, product-book-client). Jamoa/admin cookie bilan himoyalangan, noindex.
- Ma'lumot manbai: src/lib/sales-content (uz). Tablar: xizmatlar (qidiruv, filtr, nusxa), paketlar, kalkulyator (paket tavsiyasi + chegirma kaskadi), jarayon/kafolat/qizil zona, FAQ.
- Tekshiruv: eslint OK, npm run verify:fast OK.

