# Sanity → sayt keshi (webhook)

Studio'da nashr/olib tashlash saytga o'zi yetib bormaydi: kesh `/api/revalidate` chaqirilganda tozalanadi.
Webhook sozlanmasa, `/portfolio` kabi sahifalar 24 soatlik `revalidate` davri eskirgach, keyingi tashriflarda yangilanadi.
KV sarfi va 429 xatolarini boshqarish: [CLOUDFLARE-KV-BUDGET.md](CLOUDFLARE-KV-BUDGET.md).

**2026-12-15 holat:** `sanity hook list -p h6ymmj0v` — bo'sh, webhook yo'q edi. Shu sabab yangi keyslar
(mercato, macsfera, tomaris, esviro-spa) ~22 soat ko'rinmadi, nashrdan olingan `beyaz` esa ro'yxatda qoldi.

## Webhook yaratish (bir marta, sanity.io/manage → API → Webhooks)

| Maydon | Qiymat |
|---|---|
| URL | `https://jonbranding.uz/api/revalidate` |
| Dataset | `production` |
| Trigger on | Create, Update, **Delete** (unpublish ham Delete) |
| Filter | `_type in ["portfolio","post","testimonial","comparison","brand","teamMember","certificate","siteSettings","homePage","websiteText","websiteState"]` |
| Projection | `{_type, "slug": slug.current}` |
| HTTP method | POST |
| Drafts | o'chiq |
| HTTP headers | `Authorization` = `Bearer <REVALIDATE_SECRET>` (Cloudflare'dagi qiymat) |
| Secret | bo'sh qoldiring |

**Diqqat:** Sanity'ning "Secret" maydoni qiymatni sarlavhada yubormaydi, faqat payload'ni imzolaydi
(`sanity-webhook-signature`). Endpoint imzoni tekshirmaydi: u `Authorization: Bearer` yoki
`x-sanity-webhook-secret` sarlavhasini kutadi. Shu sabab secret "HTTP headers" maydoniga yoziladi,
aks holda webhook `401` oladi.
`_type` → tag (`portfolio` → `sanity:portfolio`), shu tag ro'yxat va detal sahifalarni birdan eskirtiradi.

Bosh sahifa bo‘limlari va videolar uchun `homePage` yozuvi `sanity:home` tegini, tarjima uchun `websiteText` yozuvi `sanity:text` tegini yangilaydi. Ikkala so‘rov keshi webhook bo‘lmasa 24 soatda eskiradi; webhook ularni darhol bekor qiladi. Logotip animatsiyasi `portfolio` bilan, taqqoslash `comparison` yoki `portfolio` bilan birga yangilanadi.

## Qo'lda tozalash

```bash
curl -X POST https://jonbranding.uz/api/revalidate \
  -H "Authorization: Bearer $REVALIDATE_SECRET" \
  -H "Content-Type: application/json" \
  -d '{"_type":"portfolio"}'
```

Javob `{"ok":true,"tags":["sanity:portfolio"],...}`. Webhook ishlagach, tegga bog‘langan
sahifalar keyingi so‘rovda yangilanadi (`expire: 0`). Cloudflare sahifani hududiy keshda
saqlaydi, teg vaqtini esa Durable Object’dan tekshiradi. Yangi ma’lumot Sanity API’dan olinadi.
Ochiq oynani yangilash kerak. Qoralamalar va nashr vaqtida yig‘iladigan narxlar katalogi
bu mexanizmga kirmaydi (qarang [SANITY-SAYT.md](SANITY-SAYT.md)).
