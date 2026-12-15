# TXXT sinf tavsiyasi (patent kalkulyatori)

Mijoz faoliyatini yozadi → `/api/trademark-classes` sinflarni **asosiy / yordamchi / qo'shimcha** qilib qaytaradi.

- **Ma'lumot:** `src/data/txxt-items.json` — 45 sinf, 10 153 tovar/xizmat (`[o'rni, uz, ru]`). Manba: im.adliya.uz/interactive/classes, 2026-12-15.
  5- va 6-sinfda aynan 500 qator — to'liqligi tasdiqlanmagan.
- **Mantiq:** `src/lib/txxt/recommend.ts`. 1) model 45 sarlavhadan nomzod sinf + kalit so'z beradi; 2) kalit so'z bo'yicha tovarlar lokal qidiriladi; 3) model rol va sabab beradi. Javob tekshiriladi: uydirma sinf, ro'yxatda yo'q tovar, noma'lum rol tashlanadi.
- **Qoida jadvali:** `RELATED_CLASSES` — sinflararo bog'liqlik. **Qoralama, patent mutaxassisi tasdiqlashi kerak.**
- **LLM:** `src/lib/txxt/llm.ts`. Avval Oisha backend `POST {OISHA_API_URL}/api/llm/json` (`X-Secret-Key`, `{prompt}` → `{text}`) — u yerda Claude `claude setup-token` bilan ishlaydi. Endpoint hali Oisha'da yo'q; yo'q bo'lsa yoki xato bersa — Gemini (`GEMINI_API_KEY`).
  Setup-token saytga (Workers) qo'yilmaydi: u yerda Claude CLI ishlamaydi.
- **Cheklov:** IP'ga 5 so'rov/daqiqa. Natija ostida "yuridik xulosa emas" eslatmasi.
