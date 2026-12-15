# Sanity → sayt keshi (webhook)

Studio'da nashr/olib tashlash saytga o'zi yetib bormaydi: kesh `/api/revalidate` chaqirilganda tozalanadi.
Webhook sozlanmasa, `/portfolio` kabi sahifalar keshdan (`revalidate`, hozir portfolio uchun 1 soat) yangilanadi.

**2026-12-15 holat:** `sanity hook list -p h6ymmj0v` — bo'sh, webhook yo'q edi. Shu sabab yangi keyslar
(mercato, macsfera, tomaris, esviro-spa) ~22 soat ko'rinmadi, nashrdan olingan `beyaz` esa ro'yxatda qoldi.

## Webhook yaratish (bir marta, sanity.io/manage → API → Webhooks)

| Maydon | Qiymat |
|---|---|
| URL | `https://jonbranding.uz/api/revalidate` |
| Dataset | `production` |
| Trigger on | Create, Update, **Delete** (unpublish ham Delete) |
| Filter | `_type in ["portfolio","post","testimonial","comparison","brand","siteSettings"]` |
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

## Qo'lda tozalash

```bash
curl -X POST https://jonbranding.uz/api/revalidate \
  -H "Authorization: Bearer $REVALIDATE_SECRET" \
  -H "Content-Type: application/json" \
  -d '{"_type":"portfolio"}'
```

Javob `{"ok":true,"tags":["sanity:portfolio"],...}`. Keyin `/portfolio` ni 1-2 marta yangilang
(`'max'` profil: birinchi so'rov eskisini beradi, fonda yangilaydi).
