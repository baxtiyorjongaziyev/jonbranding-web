# Jon Branding · vizual tizim 1.0

Bu birinchi taklif. Qo‘llanish sohasi — Portfolio ro‘yxati. Bosh sahifa, loyiha ichki sahifalari va mijozlarning logotiplari o‘zgarmaydi.

## Logotip va kompozitsiya

Asl chizmalar `public/assets/logos/` ichida. Oq yuzada `logo-black.svg` ishlatiladi. Asl qoramtir rang `#2B2A29`. Ko‘k va to‘q yuzalarda `logo-white.svg`, kam joyda `jon-white.svg` ishlatiladi. Harflarni qayta termang va nisbatini o‘zgartirmang.

- J ning tik chizig‘i 30,898 SVG birligi. Taklif etilgan himoya maydoni har tomondan bir chiziq qalinligicha.
- O ning tashqi o‘lchami 223,533 × 149,072. Galereya muqovalarida taxminan 3:2 nisbatdan foydalaniladi. Ko‘k O shakli faol filtrni bildiradi. U mustaqil logotip emas.
- N dagi qiya chiziq gorizontal bilan taxminan 55,2° burchak hosil qiladi. Katta grafikada O shakli shu burchakka burilishi mumkin.
- Rasm ustiga tavsif yozilmaydi. Avval brend nomi, keyingi satrda xizmat turi chiqadi. Ranglar va dizayn mijozning asl loyihasidan qoladi.

## Dasturchilar uchun

`src/styles/jon.css` uslublarini sahifaga import qiling. `jon` klassini faqat yangi dizaynni ishlatadigan yuzaga bering. Saytda shriftlar `src/app/[lang]/layout.tsx` orqali yuklanadi. Mustaqil to‘plamda esa avval `Fonts/fonts.css` faylini ulang.

```tsx
<div className="jon">
  <button type="button" className="jon-button">{dictionary.salesFlow.consultation}</button>
  <span aria-hidden="true" className="jon-oval" />
</div>
```

`data-jon-tone="ink"` alohida yuzani to‘q qiladi. Rejim almashishi bitta komponentga ta’sir qiladi. Oq rejim sayt uchun asosiy variant.

| Qatlam | Misol | Qo‘llanishi |
| --- | --- | --- |
| Qiymat | `--jon-blue-600`, `--jon-u11` | Asosiy rang yoki o‘lcham |
| Vazifa | `--jon-action`, `--jon-target` | Rejim va foydalanish maqsadi |
| Komponent | `--jon-button-fill`, `--jon-button-min` | Elementning aniq xossasi |

Asosiy shrift Hanken Grotesk. Display matn 32–72 px. Urg‘u uchun Instrument Serif kursiv 400. Texnik yozuvda JetBrains Mono. Asosiy masofa 4 px, tugma kamida 44 × 44 px. Klaviatura fokusi 2 px. Xatoni matnda ham ko‘rsating. `prefers-reduced-motion` tanlovini saqlang.

## Portfolio va Studio

`Portfolio loyihalar → Portfolio ro‘yxatidagi muqova` alohida rasmni tanlash, kesish, muhim nuqtani belgilash, kadrga to‘liq sig‘dirish va juft qatorda keng joy so‘rash uchun. Bu maydon loyiha ichidagi, bosh sahifadagi yoki ijtimoiy tarmoqlarda ulashiladigan asosiy muqovani o‘zgartirmaydi. Yangi kadr tanlash uchun mavjud rasmlardan foydalanish mumkin. Asosiy rasmni qayta yuklash shart emas.

Avval ro‘yxat uchun tanlangan rasm, so‘ng asosiy muqovaning Studio’da belgilangan kesimi yoki muhim nuqtasi ishlaydi. Ikkalasi ham bo‘sh bo‘lsa, avval ko‘rib chiqilgan avtomatik tanlov ishlaydi. Muhim nuqta kesilgan kadrga nisbatan hisoblanadi. To‘liq sig‘dirish tanlanganda rasm markazda turadi.

`fetchPortfolioList` tasdiqlangan loyihalarni beradi. `portfolioCard` brauzerga ro‘yxat uchun kerakli ma’lumotni uzatadi. Galereya, natijalar va SEO ma’lumoti alohida loyiha sahifasida qoladi. Tahrirchilar logotip harakatini Studio orqali boshqaradilar.

Ba’zi taqdimotlarda xizmat belgisi yoki mahsulot sarlavha ostida qolgan. `src/lib/portfolio-card.ts` ichida ko‘rib chiqilgan muqovaga tegishli ikkita manba IDsi yoki rasm chegaralari saqlangan. Muqova almashtirilsa yoki tanlangan rasm galereyadan olib tashlansa, tegishli tanlov qo‘llanmaydi. Rasmni yangi nusxa bilan almashtirganda eski koordinatalarni ishlatmang. Muhim materialni suratda tabiiy holda to‘liq saqlang.

Toifalar `dictionary.atelier.gallery_filters` dan olinadi. Nomi va havola tilda mos bo‘lsin. `?category=packaging` kabi manzillar ishlaydi. Filtrni almashtirish UTM parametrlarini saqlaydi. Maslahat tugmasi `portfolio_list` manbasi bilan avvalgi oynani ochadi.

## Tekshirish

- `src/components/portfolio-list-client.test.tsx` filtrlar, havolalar, tartib, muqova tanlovi va maslahat oynasini tekshiradi.
- `tests/portfolio-gallery.spec.ts` kichik ekran, boshqa til, JavaScript o‘chirilgandagi holat, sahifaga qaytish va oynani kengaytirishni tekshiradi.
- Yangi rasm joylashtirilganda tasvir va bosish maydonini 320, 375, 768 va 1280 px da, cookie tanlovi ochiq turganda ham tekshiring.
