# Sanity va portfolio keshi

Sanity loyihasi [h6ymmj0v](https://www.sanity.io/manage/project/h6ymmj0v/api/webhooks), dataset `production`. Nashr holatini Sanity belgilaydi. Mahalliy rasm, tarjima va matnlar faqat nashrdagi hujjatni boyitadi. Sayt arxivdagi keyslar ro‘yxatini nashr manbasi sifatida ishlatmaydi.

## Ulash va tekshirish

Node 22 bilan repozitoriy ildizida ishga tushiring. Atrof-muhitga qiymatlarni himoyalangan saqlash joyidan bering. Kalitni buyruqqa, URL’ga, chatga yoki Git’ga yozmang. Sanity tokeniga webhooklarni o‘qish, faollashtirishda esa yaratish va tahrirlash huquqi kerak. Skript javob tanasi va sarlavhalarni chop etmaydi.

| Buyruq | Vazifasi |
|---|---|
| `node scripts/sanity-webhook.mjs status` | Faqat o‘qiydi. SANITY_TOKEN bilan mos webhook, faollik va oxirgi 10 urinishni tekshiradi. |
| `node scripts/sanity-webhook.mjs activate` | Avval Worker’dagi mavjud REVALIDATE_SECRET bilan portfolio tegini tekshiradi. So‘ng bitta mos webhookni yoqadi va holatni qayta o‘qiydi. |
| `node scripts/sanity-webhook.mjs probe` | Alohida rozilik bilan, faol webhook uchun. Yopiq texnik yozuv yaratadi, tahrirlaydi va finally orqali o‘chiradi. Har biriga alohida HTTP 200 yetkazilishini kutadi. |

Cloudflare’dagi `REVALIDATE_SECRET` va ishga tushiruvchi muhitdagi qiymat mos bo‘lishi shart. Mavjud kalitlarni almashtirmang. Cron yoki Sanity API kalitini webhookga bermang. Avval `status`ni ishlating. Boshqa qoida yoki bir nechta mos webhook topilsa, avtomatik ulash to‘xtaydi. Yangi webhook avval o‘chirilgan holda saqlanadi. Nom, qoida va URL mos kelganda faollashadi. Faol webhookning saqlangan sarlavhasi yashirilgan bo‘lsa uni almashtirmasdan `probe` bilan tekshirish mumkin.

`probe` uchun Sanity’da yozish huquqi kerak. `webhookcheck.<uuid>` ko‘rinishidagi [yopiq ID](https://www.sanity.io/docs/content-lake/ids) saytda anonim so‘rovga tushmaydi. Skript faqat shu ID bilan ishlaydi. Jarayon tashqaridan majburan uzilsa, Studio’da shu sinovga tegishli yozuv qolmaganini tekshiring. Mijoz keyslarini sinov uchun nashrdan olmang.

## Sanity sozlamalari

[JSON shablon](sanity-webhook.template.json) maxfiy qiymatsiz va o‘chirilgan. Sanity Manage → API → Webhooks ichida mavjud integratsiyani avval tekshiring.

| Maydon | Qiymat |
|---|---|
| Type / dataset | Document / production |
| URL va usul | POST https://jonbranding.uz/api/revalidate |
| Trigger | Create, Update, Delete |
| Drafts / versions | Ikkalasi o‘chiq |
| API version | v2025-02-19 |
| HTTP header | `Authorization: Bearer <REVALIDATE_SECRET>` |
| Secret | Bo‘sh. Sanity imzosining o‘zi joriy endpoint uchun yetarli emas. |

Filter

```groq
coalesce(after()._type, before()._type) in ["portfolio","post","testimonial","comparison","brand","siteSettings"]
&& !(coalesce(after()._id, before()._id) in path("drafts.**"))
&& !(coalesce(after()._id, before()._id) in path("versions.**"))
```

Projection

```groq
{"_type": coalesce(after()._type, before()._type), "slug": coalesce(after().slug.current, before().slug.current)}
```

Nashrdan olishda `after()` bo‘sh keladi. `before()` turi saqlangani uchun `sanity:portfolio` yangilanadi. Bitta POST uchun kutilgan javob `200 {"ok":true,"tags":["sanity:portfolio"],"paths":[]}`. Kalitsiz so‘rovga `401` kelishi faollikni isbotlamaydi. `400` bo‘lsa JSON’ni, `401` bo‘lsa maxfiy qiymat mosligini, `5xx` bo‘lsa Worker va keshni tekshiring. Yetkazish tarixida haqiqiy muvaffaqiyatli urinishni tasdiqlang.

## Regressiya

```sh
npm test -- src/app/api/revalidate src/lib/data/portfolio src/lib/portfolio-presentation.test.ts src/lib/pwa-service-worker.test.ts scripts/sanity-webhook.test.mjs
npm run verify
```

Portfolio tegi `{ expire: 0 }` bilan bekor qilinadi. Qolgan turlar `max` rejimida. Next kesh muddati 21 600 soniya. Yangilanishda Sanity CDN chetlab o‘tiladi. Cloudflare hududiy keshi sababli turli nuqtalarda yangilanish vaqtini alohida o‘lchang. API xatosi sahifani yo‘q deb saqlashga yoki arxivga qaytishga sabab bo‘lmaydi. Tarmoqsiz rejimda yangi service worker keysli HTML o‘rniga 503 qaytaradi.

| Sinov | Kutiladigan natija |
|---|---|
| Nashr | Ochiq keys ro‘yxat va sitemap’da bir marta chiqadi, sahifa 200 |
| Tahrir va qayta nashr | Yangi matn ko‘rinadi, manzil o‘zgarsa eski manzil 404. Faqat hujjatlashtirilgan alias amaldagi nashrga yo‘naltiriladi. |
| Nashrdan olish | Ro‘yxat, sitemap, bosh sahifa va xizmatlardagi keys yo‘qoladi, sahifa 404, eski SEO ma’lumoti chiqmaydi |
| Draft, release, takror | Yangi ochiq keys paydo bo‘lmaydi |

Ochiq sahifalardagi to‘liq siklni staging’da oldindan keshlangan sahifalarda tekshiring. Har bir qadamda `/portfolio`, `/ru/portfolio`, `/en/portfolio`, `/zh/portfolio`, tegishli detal sahifalari va `/sitemap.xml`ni kuzating. Yopiq sinov webhookni tekshiradi. Ochiq URL natijasini alohida o‘lchang.

Muammo bo‘lsa faqat shu integratsiyani Manage ichida vaqtincha o‘chiring. Boshqa webhooklar, kalitlar va tarifga tegmang. [Sanity Webhooks API](https://www.sanity.io/docs/http-reference/webhooks) · [Next revalidateTag](https://nextjs.org/docs/app/api-reference/functions/revalidateTag)
