
## 2026-11-27 — Mahsulot kitobi (sotuvchilar uchun, yopiq)
- Yangi: src/app/[lang]/mahsulot-kitobi/ (page, layout, product-book-client). Jamoa/admin cookie bilan himoyalangan, noindex.
- Ma'lumot manbai: src/lib/sales-content (uz). Tablar: xizmatlar (qidiruv, filtr, nusxa), paketlar, kalkulyator (paket tavsiyasi + chegirma kaskadi), jarayon/kafolat/qizil zona, FAQ.
- Tekshiruv: eslint OK, npm run verify:fast OK.


## 2026-11-30 - Claude: SEO/AEO/GEO (PR #413)
- POSM va car-wrap: Service + FAQPage JSON-LD; car-wrap hreflang (getPageAlternates)
- ServiceJsonLd: next/script o'rniga server-render <script>, id da locale
- robots: Claude-SearchBot, Claude-User, Perplexity-User, GPTBot, Google-Extended, Applebot-Extended, YandexBot
- Tekshiruv: verify:fast yashil (738 test), tsc xatosiz
