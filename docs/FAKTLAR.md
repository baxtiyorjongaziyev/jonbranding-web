# Jon.Branding — rasmiy faktlar

Saytdagi yil, tajriba, mijoz va loyiha raqamlari uchun **yagona manba**.
Egasi tasdiqlagan: Baxtiyorjon Gaziyev, 2026-yil oktabr.

## Asosiy raqamlar

| Fakt | Qiymat | Izoh |
|---|---|---|
| Professional faoliyat boshlangan sana | **2018-yil 27-noyabr** | Agentlik ham, asoschi ham shu sanadan hisoblanadi |
| Tajriba | **To'liq yillar soni + "+"** | Avtomatik hisoblanadi: 2026-yil 27-noyabrgacha "7+", shu kundan "8+", va hokazo |
| Mijozlar | **600+** | Ish topshirilgan mijozlar |
| Loyihalar | **1200+** | Topshirilgan loyihalar |
| Bepul suhbat / Brand Audit | **20 daqiqa** | Hamma joyda bir xil; "15 daqiqa" va "30 daqiqa" emas |
| Asoschi lavozimi | **Asoschi va Art-direktor** | "Bosh dizayner" emas; manba `src/lib/team.ts` |

Alohida ko'rsatkich (yuqoridagilar bilan aralashtirilmaydi):
- **240+ tashxis** — o'tkazilgan brend tashxislari soni (`atelier.hero_stat_conducted_val`, kafolat bloki).

## Kodda qanday ishlatiladi

- Raqamlar: `src/lib/company-facts.ts`
  - `FOUNDED_AT`, `FOUNDED_YEAR`, `CLIENTS_COUNT`, `PROJECTS_COUNT`
  - `yearsOfExperience()`, `yearsLabel()` → `"7+"`, `clientsLabel` → `"600+"`, `projectsLabel` → `"1200+"`
- TSX'da: `import { yearsLabel, clientsLabel, projectsLabel, FOUNDED_YEAR } from '@/lib/company-facts'`
- Lug'atda (`src/locales/*.json`) raqam qattiq yozilmaydi, belgi ishlatiladi:
  - `{{years}}` → tajriba (`7+`)
  - `{{clients}}` → `600+`
  - `{{projects}}` → `1200+`
  - `{{founded}}` → `2018`
  
  Belgilarni `getDictionary()` (`src/lib/dictionaries.ts`) to'ldiradi.
  Lug'atni `getDictionary` siz to'g'ridan-to'g'ri import qiladigan fayl (masalan `sales-flow.ts`)
  bu belgilarni ishlatadigan bo'limni o'qisa, `fillFacts()` ga o'rash shart.

## Qoidalar

1. Raqam o'zgarsa — faqat `company-facts.ts` va shu faylni yangilang. Matnlarga qo'lda yozmang.
2. "9 yil", "2017", "2019", "500+ mijoz", "240+ loyiha", "120+ brend", "514 brend" kabi eski raqamlar **noto'g'ri**, qaytarilmasin.
3. Manbasi yo'q da'vo yozilmaydi. 2026-12-23 da olib tashlangan: "37 bozor sohasi", "5.0 mijozlar baholashi",
   reyting nishonlari (Markaziy Osiyo BA, UZ Branding Top, Runet Rating, Jon Top 100), "87% mijoz tanlaydi",
   "sotuvlarning 80% birinchi rasmga bog'liq". Qaytarish uchun manba, sana va havola kerak.
   2026-12-24 da olib tashlangan: blogdagi tezkor patent "10–20 kun" va oddiy patent "7–9 oy" (rasmiysi 20–40 kun va 7 oy),
   Den Aroma va nomsiz restoran keysidagi natija foizlari, "bir restoran 3 yil o'z logotipi ostida ishladi" voqeasi,
   lug'atdagi "68%+", "42%+", "90% mijozlarimiz", "bozorning 80%", "100% pul qaytarish", muammo sahifalaridagi "marginani 15% ga oshirish".
   Qaytsa, `src/lib/content-integrity.test.ts` yiqiladi.
4. `/credentials` dagi brend sohasi faqat keys, guvohnoma, mijoz kartasi yoki egasining so'zidan olinadi, taxmin yozilmaydi.
5. Ish muddati va narx faqat `src/lib/sales-content/` dan (izohi `docs/NARXLAR.md`). Blog avtomati ham o'sha yerdan oladi.
6. Mijoz natijasi (chek, sotuv, obunachi) faqat mijoz aytgan va egasi tasdiqlagan bo'lsa yoziladi.
7. Statik sahifalar raqamni build vaqtida hisoblaydi — 27-noyabrdan keyingi birinchi deploy'da yangi yil chiqadi.
