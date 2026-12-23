# TXXT sinf tavsiyasi (patent kalkulyatori)

Mijoz faoliyatini yozadi → `/api/trademark-classes` sinflarni **asosiy / yordamchi / qo'shimcha** qilib qaytaradi.

- **Ma'lumot:** `src/data/txxt-items.json` — 45 sinf, 10 153 tovar/xizmat (`[o'rni, uz, ru]`). Manba: im.adliya.uz/interactive/classes, 2026-12-15.
  5- va 6-sinfda aynan 500 qator — to'liqligi tasdiqlanmagan.
- **Mantiq:** `src/lib/txxt/recommend.ts`. 1) model 45 sarlavhadan nomzod sinf + kalit so'z beradi; 2) kalit so'z bo'yicha tovarlar lokal qidiriladi; 3) model rol va sabab beradi. Javob tekshiriladi: uydirma sinf, ro'yxatda yo'q tovar, noma'lum rol tashlanadi.
- **Qoida jadvali:** `RELATED_CLASSES` — sinflararo bog'liqlik. **Qoralama, patent mutaxassisi tasdiqlashi kerak.**
- **LLM:** `src/lib/txxt/llm.ts`. Avval Oisha backend `POST {OISHA_API_URL}/api/llm/json` (`X-Secret-Key`, `{prompt}` → `{text}`) — u yerda Claude `claude setup-token` bilan ishlaydi. Endpoint hali Oisha'da yo'q; yo'q bo'lsa yoki xato bersa — Gemini (`GEMINI_API_KEY`).
  Setup-token saytga (Workers) qo'yilmaydi: u yerda Claude CLI ishlamaydi.
- **Zaxira (model ishlamasa):** `src/lib/txxt/local.ts`. Ro'yxat va sinf sarlavhalari bo'yicha kalit so'z qidiruvi: lotin/kirill va `parfumeriya`/`parfyumeriya` bir xil solishtiriladi, umumiy so'zlar ("kompaniya", "ishlab chiqarish") tashlanadi, asosiy sinfga `RELATED_CLASSES` qo'shiladi. Javobda `source: 'local'`. Hech narsa topilmasa — 503.
  2026-12-15: production'da Oisha'da `/api/llm/json` yo'q va Cloudflare'da `GEMINI_API_KEY` yo'q (DEV_LOG 2026-11-16) — shuning uchun hozir faqat zaxira ishlaydi.
- **Cheklov:** IP'ga 5 so'rov/daqiqa. Natija ostida "yuridik xulosa emas" eslatmasi.
- **Mijoz ko'rinishi (2026-12-23):** asosiy sinflar tavsiya kelishi bilan belgilanadi va narxga kiradi; shartli sinflar belgilanmagan holda turadi, mijoz o'zi belgilaydi. Belgilangan sinf raqamlari lead xabariga va menejer rasmiga tushadi. Matn o'zgarsa natija o'chmaydi, eskirgani aytiladi.
- **Til:** sarlavha va sabab 4 tilda (`class-titles.ts`). Tovar nomlari faqat uz/ru ro'yxatda, shuning uchun en/zh sahifada ko'rsatilmaydi.
- **40 va 42-sinf:** o'z mahsulotini ishlab chiqarish yoki loyihalash bu sinflarga sabab emas (promptda qoida). 2026-12-23 da "Kiyim ishlab chiqaramiz" uchun 40 "asosiy" chiqib, narxni oshirgan edi.
- **Zaxira en/zh da:** ro'yxat uz/ru bo'lgani uchun faqat aniq kalit so'zlar (`FOREIGN_HINTS`), topilmasa xato matni. Namuna tugmalari `examples.test.ts` da 4 tilda tekshiriladi.
