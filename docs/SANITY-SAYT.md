# Saytni Sanity orqali boshqarish

[Jon Branding boshqaruv paneli](https://jonbranding.uz/admin/) saytning o‘zida ochiladi. O‘zgartirishni saqlang, ko‘rinishni tekshiring va tayyor bo‘lganda **Publish** ni bosing. Qoralamalar ommaga chiqmaydi.

## Oldin/Keyin

- Portfolio loyihasiga **Oldin** va **Keyin** rasmlarini yuklang. Ikkala rasm bo‘lganda taqqoslash ro‘yxatga kiradi. Muqova uchun bir xil yoki boshqa mijozga tegishli rasmlarni tanlamang.
- Alohida izoh, nom o‘zgarishi, bitta loyiha uchun ikki juftlik yoki maxsus tartib kerak bo‘lsa, **Oldin/Keyin** yozuvini oching. **Portfolio loyihasi** maydonida loyihani tanlang. Bu yozuv o‘sha loyihaning avtomatik juftligi o‘rniga ishlaydi.
- Faqat nom tasdiqlanganida **Avvalgi nom va yangi logotip** turini tanlang. Avvalgi nom matn sifatida ko‘rsatiladi.
- **Saytda yashirish** juftlikni ro‘yxatdan oladi. Biriktirilgan avtomatik juftlik ham yashirin qoladi. Alohida yozuvni o‘chirsangiz va loyihada ikkala rasm saqlangan bo‘lsa, avtomatik juftlik yana paydo bo‘ladi.
- Tartib raqami kichik bo‘lgan loyiha oldin chiqadi.

## Mijoz sharhlari

**Muqova** orqali yangi rasm tanlang. Aylana videoda yuzni kadr markazida qoldiring. Oddiy videoning muqovasi 3:4 nisbatda chiqadi. **Video shakli** orqali Telegram video xabariga **Aylana video** ni tanlang. Davomiylik soniyada kiritiladi.

Video yoki audioni o‘zgartirish uchun fayl maydonidan foydalaning. Yangi fayl birinchi o‘rinda ishlaydi. Avvalgi asl faylning saytdagi nusxasi aynan bir xil ekanligi tekshirilgan bo‘lsa, uni Cloudflare uzatadi. Saytdagi fayl manzili o‘zgartirilsa, eski fayl biriktirmasini ham tekshiring. Matnli fikr uchun faqat mijoz tasdiqlagan iqtibosni kiriting.

Sayt uchun ochiq bo‘lgan rasmlar va sharhlardan foydalaning. Ariza, telefon raqami, CRM ma’lumoti va shaxsiy yozishmalarni Sanity'dagi ochiq hujjatga joylamang.

## Nashr va texnik tekshiruv

Sayt Sanity’dan e’lon qilingan yozuvlarni o‘qiydi. Keshni yangilash tafsilotlari [SANITY-WEBHOOK.md](./SANITY-WEBHOOK.md) da. Tekshiruv uchun bosh sahifani va [mijozlar fikrlarini](https://jonbranding.uz/otzivlar) telefon va kompyuterda oching.

`scripts/migrate-website-media.mts` tekshirilgan sayt materiallarini bir marta ko‘chiradi. Avval yozishsiz ishga tushadi. `--write` faqat tekshirilgan manbalarni ko‘chiradi va mavjud qiymatlarning ustiga yozmaydi. Muvaffaqiyatli ko‘chirilgan kutubxona qaytadan to‘ldirilmaydi. Studio orqali olib tashlangan yozuvlar saytdagi eski ro‘yxatdan tiklanmaydi.

### Taqqoslashlar uchun ochiq manbalar

- [Jafiko Light avvalgi peshlavha taklifi](https://t.me/jonbranding/108) va [loyiha](https://t.me/jonbranding/109)
- [Boyarin logotipi](https://t.me/jonbranding/119) va [500 grammli qadoqlar](https://t.me/jonbranding/129)
- [Bekmarket va Zayyan](https://t.me/jonbranding/208)
- [Parfino do‘konining nomi](https://t.me/jonbranding/247)

Aylana pleyer alohida ochiq dastur sifatida taqdim etiladi. [Telegram Web A](https://github.com/Ajaxy/telegram-tt) dagi ijro chizig‘i va surish boshqaruvi moslashtirildi. Manba va GNU GPL v3 litsenziyasi [pleyer papkasida](../public/assets/round-video/NOTICE.txt).
