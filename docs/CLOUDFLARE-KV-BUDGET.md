# Cloudflare KV: bepul limit va Sanity yangilanishi

## Tekshirilgan asos

- Sana: 2026-12-31, Toshkent vaqti.
- `main`: `0f94bfb5aa6e8ad97aa716e7fb32203a3885ae2f`.
- Git tree: `76faa245278b093cef4237f21960057adcffc772`.
- PR #611: https://github.com/baxtiyorjongaziyev/jonbranding-web/pull/611
- Ogohlantirish: 30-dekabr 17:58:22 UTC (22:58:22 Toshkent), 90%.
- Keyingi xat: 30-dekabr 20:29:12 UTC (31-dekabr 01:29:12 Toshkent): **1 000 ta `put` limiti tugagan**.
- Limit yangilanishi: 31-dekabr 00:00 UTC, Toshkentda 05:00. Xat kelgan vaqt bilan kvota davri bir xil tushuncha emas.

90% xati PR #611 main’ga qo‘shilgan 18:29:38 UTC vaqtidan oldin kelgan.
Ushbu PR dastlabki ogohlantirishning sababi ekanini dalillar tasdiqlamaydi.
Email hisob darajasidagi sarfni ko‘rsatadi; unda loyiha yoki namespace kesimidagi statistika yo‘q.

## Koddagi sarf manbalari

| Manba | `main` holati | Patch |
| --- | --- | --- |
| Bosh sahifa ma’lumotlari | 3 600 soniya | Umumiy 86 400 soniyalik fallback |
| To‘rt tildagi umumiy matn | 3 600 soniya; unga bog‘langan statik sahifalar umrini ham qisqartiradi | 86 400 soniya |
| Portfolio so‘rovlari va ikkala sahifa turi | 21 600 soniya | 86 400 soniya |
| Blog nashri va muqova yangilanishi | Uch joyda `sanity` umumiy tegi ham bekor qilinadi | Faqat `sanity:post`, darhol `expire: 0`; blogga bog‘lanmagan ma’lumotlar eskirtirilmaydi |
| Regional keshga tushgan so‘rov | Next 16 standartida fon orqali backing store’dan yana o‘qiydi | Fon o‘qishi o‘chirilgan; teg tekshiruvi saqlangan |
| `put` cheklovi | Har keyingi render yana yozishga urinadi | Faqat shu operatsiya uchun backoff; bir isolate ichida yozishlar navbat bilan tekshiriladi |
| KV `get` xatosi | Upstream adapter xatoni ichkarida yutadi | Binding bevosita o‘qiladi; cheklov aniqlanadi |
| Deploy | Build keshi Static Assets’ga nusxalanadi | Saqlangan; KV’ni bulk-populate qilish qo‘shilmagan |

`fetch` uchun kichik `revalidate` statik sahifaning butun regeneratsiya oralig‘ini kamaytiradi.
Shuning uchun faqat sahifadagi `revalidate = 86400` yetarli emas edi.
Bu soatlik majburiy eskirishni kunlikka kamaytiradi; amaldagi sarf 24 baravar kamaygani o‘lchangani yo‘q.
Portfolio uchun vaqt bo‘yicha eskirish imkoniyati kuniga to‘rttadan bittaga tushadi.
`blog-agent`dagi umumiy teg hammasini eskirtirardi: maqola yoki muqova yangilanishi portfolio, matn va boshqa so‘rovlarni ham qayta yozishga olib kelishi mumkin edi.
Blog, feed, sitemap va statik muqova so‘rovlari `sanity:post` bilan teglanganligi tekshirildi.
Mavzu havolalarini chiqaradigan sahifalar ham blogga bog‘liq; ular shu teg orqali yangilanishda davom etadi.
Shuning uchun blog uchun umumiy tegni bekor qilish talab qilinmaydi. Sitemap yo‘lining yangilanishi saqlangan. `blogCover` webhooki ham `sanity:post` sifatida taniladi.
Tashrif bo‘lmasa ISR o‘z-o‘zidan har soatda yozmaydi: regeneratsiya so‘rov bilan boshlanadi.
KV yozuvining 14 kunlik `expirationTtl` qiymati saqlash hajmini chegaralaydi, yozishlar sonini emas.
Bir isolate ichida bir vaqtdagi `put` urinishlari oldingi natijani kutadi (ko‘pi bilan 1 soniya); uzoq yoki bekor qilingan yozuv 15 soniyadan so‘ng navbatni to‘sib qo‘ymaydi. Kesh yozuvi yordamchi amal, o‘ta band davrda o‘tkazib yuborilishi mumkin. Turli isolate’lar uchun yagona limit kafolatlanmaydi.

## Sanity tezligi

- PR #611 dagi `revalidateTag(tag, { expire: 0 })` saqlangan.
- DO teg vaqtining regional keshi o‘chiq; regional javoblarda ham `bypassTagCacheOnCacheHit: false`.
- `useCdn: false` saqlangan: regeneratsiya Sanity API’dan o‘qiydi.
- Webhook yetib kelib, tegni muvaffaqiyatli bekor qilgach, tegga bog‘langan eski kesh birinchi so‘rovda rad etiladi.
- Ochiq brauzer oynasi avtomatik yangilanmaydi. Qoralamalar va build katalogi bu mexanizmga kirmaydi.
- Webhook yetib kelmasa, vaqt bo‘yicha fallback endi 24 soat. ISR’da eskirgandan keyingi tashrif fon yangilanishini boshlashi mumkin; bu aniq 24 soat ichida ko‘rinish kafolati emas.
- Fon o‘qishini o‘chirish boshqa hududda oddiy vaqt bo‘yicha regeneratsiya bo‘lganini darhol ko‘chirmaydi. Regional TTL yoki teg bekor qilinishi keyingi yangilanishga olib keladi.
- KV eventually consistent bo‘lib qoladi. Mavjud stack bilan barcha hududlarga bir vaqtda tarqalish yoki Sanity/DO uzilishida darhol yangilanish kafolatlanmaydi.

## 429 xatolari

- `status/statusCode: 429`, xabar ichidagi 429 yoki KV limit xabari taniladi.
- `for the day`, `daily`, `per day` xabari: keyingi 00:00 UTC gacha shu operatsiyaga urinish yo‘q.
- Boshqa rate-limit xabari: 60 soniyalik pauza, keyingi so‘rovda qayta urinish.
- `get`, `put`, `delete` mustaqil. Yozish limiti o‘qishni to‘xtatmaydi.
- Kutib turish yoki cheksiz retry yo‘q; oddiy storage xatosidan keyin keyingi urinish ruxsat etiladi.
- KV o‘qilmasa, build keshi asl `lastModified` bilan qaytadi yoki `null` olinadi. Eski kontentga yangi vaqt qo‘yilmaydi; OpenNext teg tekshiruvini bajaradi.
- KV yozilmasa, xato yutiladi va tashqi regional kesh joriy renderni saqlay oladi.
- Backoff bir Worker isolate’iga tegishli. Yangi isolate boshqa urinish qilishi mumkin. Bu global kvota hisoblagichi emas.

## Bepul limitni baholash

Rasmiy KV limitlari: kuniga 100 000 o‘qish, 1 000 yozish, 1 000 o‘chirish va 1 000 list;
saqlash 1 GB. Ular hisob bo‘yicha umumiy; dashboard, CLI va boshqa loyihalar ham sarflaydi.

Ishchi budjet tenglamasi:

`kunlik put = vaqt bo‘yicha renderlar + data-cache yangilanishlari + webhookdan keyingi renderlar + takrorlar/boshqa loyihalar`

Kunlik TTL katta sahifalar katalogi yoki ko‘p nashrlar uchun 1 000 yozuvdan past qolishni matematik kafolatlamaydi.
Patch asosiy takroriy sarfni kamaytiradi va limit tugaganda xizmatning kesh qatlami xatosini boshqaradi.
Global qat’iy 800/1 000 kvota va’dasi yoki har isolate’da alohida «kunlik hisoblagich» kiritilmagan.
Tarif, namespace, binding, cron, production va Quality Gate talablari o‘zgarmagan.

Deploy alohida tasdiqlangandan keyin dashboard’da shu namespace va butun hisob bo‘yicha kamida bir to‘liq UTC kunini kuzatish kerak:
`put/get`, 429, DO so‘rovlari, Worker CPU, cache hit ulushi va Sanity API sarfi.
Nazorat uchun 800 ta yozuvdan past ichki maqsad 200 ta zaxira qoldiradi; bu o‘lchangan prognoz emas.
KV zaxirasini tejash uchun namespace’ni tozalash yoki qayta bulk-populate qilish tavsiya etilmaydi.
Qaytarish: faqat ushbu patch commitini revert qilish.

## Regressiya testlari

- Haqiqiy o‘rnatilgan OpenNext 1.20.19 regional wrapper va AWS 4.2.1 cache adapteri ishlatiladi; KV, Cache API va teg storage’i mahalliy test double.
- 100 ta regional hit: 0 ta backing `get`, 100 ta teg tekshiruvi.
- Ikki regional kesh: bekor qilingan sahifa `null`; KV yozilishi rad etilganda yangi render keyingi o‘qishda olinadi.
- Kunlik limitdan keyingi 100 ta yozish chaqiruvi: faqat dastlabki muvaffaqiyatsiz `put`; UTC resetdan keyin yozish qayta ishlaydi.
- Vaqtinchalik 429, read fallback, operatsiyalar mustaqilligi, eski build yozuvlari, build/prefix/cacheType, kontekst yo‘qligi va oddiy xatodan tiklanish.
- Haqiqiy `sanityFetch` orqali to‘rt til, home va portfolio TTL hamda teglar; API origin va `revalidate: 0/false` saqlanishi.
- Webhook autentifikatsiyasi va barcha qo‘llab-quvvatlangan kontent turlarining darhol eskirtirilishi.
- Blog nashri va muqova hisobotida faqat `sanity:post` darhol bekor qilinishi; blog testlarida umumiy teg chaqirilmasligi.

Bular mahalliy sinovlar. Jonli Sanity hujjati nashr qilinmagan va production webhook chaqirilmagan.

## Umumiy tekshiruvdagi mavjud to‘siq

`src/components/layout/header-mobile-menu.test.tsx` dagi
`keeps the SSR trigger while preloading, opens once and restores focus after Escape or close`
sinovi `screen.findByRole('dialog')` da yiqildi.
Xuddi shu test patch qo‘llanmagan, tree’i tekshirilgan `main` nusxasida ham 1 ta xato / 4 ta muvaffaqiyat bilan yakunlandi.
Shuning uchun to‘liq harness’ni yashil deb ko‘rsatish mumkin emas. Mobil menyu kodi ushbu kesh patchida tahrirlanmagan.
Kesh, webhook va blog testlarining alohida to‘plami: 5 fayl, 46 ta muvaffaqiyatli test.
TypeScript va o‘zgargan TypeScript fayllari lint tekshiruvi o‘tdi.
`VITEST_MAX_WORKERS=2 npm run verify:fast`: 200 test fayli va 1 854 test o‘tdi; faqat shu mobil menyu testi yiqildi (jami 201 fayl, 1 855 test).
`npm run build`: muvaffaqiyatli, 566 ta statik sahifa yig‘ildi.
OpenNext konfiguratsiyasi va haqiqiy kesh factory’sini Node’da yuklash ham o‘tdi.
Cloudflare paketlash va to‘liq harness’ning yakuniy natijalari alohida audit artefaktida beriladi.

## Manbalar

- Cloudflare 90% ogohlantirish xati: 2026-12-30 17:58:22 UTC. Asl xatga havola shaxsiy auditda saqlangan.
- Cloudflare `put` limiti tugashi xati: 2026-12-30 20:29:12 UTC. Asl xatga havola shaxsiy auditda saqlangan.
- https://developers.cloudflare.com/kv/platform/pricing/
- https://developers.cloudflare.com/kv/platform/limits/
- https://opennext.js.org/cloudflare/caching
- https://opennext.js.org/cloudflare/perf
- Mahalliy Next 16.4.5 hujjatlari: `node_modules/next/dist/docs/01-app/03-api-reference/04-functions/fetch.md`, `revalidateTag.md`.
