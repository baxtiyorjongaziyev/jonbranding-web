# Saytni Sanity orqali boshqarish

[Jon Branding boshqaruv paneli](https://jonbranding.uz/admin/) saytning o‘zida ochiladi. O‘zgartirishni saqlang, ko‘rinishni tekshiring va tayyor bo‘lganda **Publish** ni bosing. Qoralamalar ommaga chiqmaydi.

## Bosh sahifa

**Bosh sahifa** yozuvida uchta slayd, sakkizta tanlangan loyiha, mijozlar tartibi va videolar bor. Slayd bilan «Ishlarimiz» uchun turli loyihalarni tanlash mumkin. Har birida mavjud portfolio loyihasini belgilang. Keyin muqovani tanlang. Mobil rasm va qo‘shimcha ko‘rinish ixtiyoriy. Havola loyiha manzilidan olinadi.

Shirona va Rash Milk slaydlarining tasdiqlangan o‘lchamlari tezroq yuklanishi uchun saytda saqlanadi. Yangi surat tanlasangiz, sayt uni Sanity’dan oladi. Texnik tekshiruv uchun `node scripts/verify-approved-slides.mjs` fayllarni Sanity bilan solishtiradi. Hech qaysi suratni almashtirmaydi.

**Agentlik videosi** uchun kompyuterga 16:9, telefonga 9:16 MP4 yuklang. Har biriga mos kadrni muqova qiling va davomiylikni soniyada yozing. Asoschi videosining o‘z maydoni bor. Unda 9:16 MP4 ishlating. Saytdagi dastlabki fayl saqlanadi. Yangi video biriktirilsa, o‘sha video ustun turadi. Avval telefon va kompyuterda videoni oxirigacha sinab ko‘ring. Uzun videolar uchun trafikni [Sanity hisobida](https://www.sanity.io/manage/project/h6ymmj0v) kuzating.

**Bo‘limlar va ularning tartibi** orqali pastdagi bo‘limlarni sudrab joyini almashtiring. Bo‘limni ro‘yxatdan olsangiz, u bosh sahifada yashiriladi. Ichidagi ma’lumotlar saqlanadi. Asosiy sarlavha, navigatsiya va doimiy aloqa tugmasi qoladi.

## Portfolio va logotiplar

- **Portfolio Loyihalar** ichida kerakli loyihani oching. **Ishlarimiz · logotip animatsiyasi** bo‘limida animatsiyani yoqish yoki o‘chirish, fayl, harakat, fon va bo‘linish nuqtasini tanlash mumkin. Faqat logotip dizayni qilingan loyihalarda yoqing.
- Shaffof fondagi logotipni PNG yoki WebP’da yuklang. Harakat tugaganda loyiha muqovasi qaytadi. Harakatni kamaytirish sozlamasini yoqqan tashrifchilar faqat muqovani ko‘radi.
- **Brand / Mijoz Logo** orqali mijozlar qatoriga logotip qo‘shing yoki uni yashiring. Bosh sahifadagi avval ko‘rsatiladigan mijozlar ro‘yxati umumiy tartibdan ustun.
- [Fadak Market](https://t.me/jonbranding/383) uchun logotip brendbukning 15-betidagi asl maketdan ko‘rsatiladi. Fayldagi boshqa rang variantlari muqovada ko‘rinmaydi.

## Matn va aloqa

**Sayt matnlari** ichida bo‘lim nomini oching. Sarlavha yoki tugma matnini tanlang. O‘zbekcha, ruscha, inglizcha va xitoycha tarjimalar alohida maydonlarda. Tilni tahrirlash boshqa tillarni o‘zgartirmaydi. `{{years}}`, `{{clients}}`, `{{projects}}` va boshqa o‘rin tutuvchi belgilar saqlanishi kerak.

Alohida sahifalarning matnlari ham shu ro‘yxatda:

- **Targeting reklama**, **Targeting · hisobot va kalkulyator**
- **POSM materiallar**, **POSM · polka namunasi**
- **Yechimlar** bilan boshlanadigan uchta bo‘lim: to‘rtta yechim sahifasi, ularning umumiy yozuvlari va xizmat sahifasidagi havolalar
- **Neyming chek-listi**, **Patent chek-listi**, **Bosmaxona chek-listi**
- **Xizmat arizasi · maqsad tanlovi**, **Hamkorlik dasturi**, **Portfolio · tugmalar**

Patent va bosmaxona chek-listlarida faqat sahifadagi matn o‘zgaradi. PDF faylni dasturchi qayta yig‘adi. Matnga narx yozilmaydi: `{standardPrice}` kabi belgi o‘rniga narxni sayt qo‘yadi. POSM tariflari va hamkorlik bonuslarining summasi Studio’da yo‘q, ularni dasturchi o‘zgartiradi. Oisha chati POSM tariflarini saytdagi dastlabki nomi bilan aytadi.

**Kontaktlar** ichida agentlikning telefonini mamlakat kodi bilan va ijtimoiy tarmoqlarning profil havolalarini kiriting. Instagram va Telegram nomlari havoladan olinadi. Mijozga yozish uchun ochiq Telegram hisobi bilan portfolio kanalini alohida belgilang. Tasdiqlashdan oldin hisobga yozish mumkinligini tekshiring. Noto‘g‘ri havolalarda saytdagi avvalgi rasmiy kontaktlar ishlaydi.

Nashrdan keyin [Aloqa](https://jonbranding.uz/aloqa), yuqori menyu, pastki tugmalar, maslahat shakli va xizmat sahifalaridagi manzillarni tekshiring. Telefon va ijtimoiy tarmoqlar qidiruv tizimlariga ham shu ma’lumotlardan beriladi. Oisha qo‘ng‘iroqlarni hisoblash uchun tashrifga qarab alohida raqam ko‘rsatishi mumkin. Statik `llms.txt` saytdagi navbatdagi nashr bilan yangilanadi.

Nashr qilinmagan qoralama saytda ko‘rinmaydi. Mijoz arizalarini, telefonlarini yoki CRM ma’lumotlarini bu yerga kiritmang. Faqat e’lon qilishga tasdiqlangan rasmiy kontaktlardan foydalaning.

Bosh sahifa sozlamalari va tarjimalar saytda bir soatlik kesh bilan o‘qiladi. Har bir bo‘limning boshqa ma’lumotlari o‘z yangilanish muddatiga ega. Kesh muddati tugagach birinchi tashrif uni yangilashni boshlashi mumkin. Darhol ko‘rinmasa, [texnik yo‘riqnomani](./SANITY-WEBHOOK.md) tekshiring.

## Dizayn yangilanganda

Loyihalar, logotiplar, sharhlar, jamoa, guvohnomalar, narxlar va kontaktlar dizaynga bog‘liq emas. Yangi ko‘rinish ham ularni Sanity’dan oladi.

**Sayt matnlari** esa bo‘lim va satr nomiga bog‘langan. Dizayn bilan bu nom almashsa, Studio’dagi tahrir saytda chiqmay qoladi. Shuning uchun `npm run build` nashrdan oldin ikkalasini solishtiradi:

- Tahrirlangan matnning joyi kodda topilmasa, nashr to‘xtaydi va saytda avvalgi ko‘rinish qoladi. Kodda eski nomni qaytaring yoki tahrirni yangi nomdagi qatorga ko‘chiring.
- Saytda bor, Studio’da yo‘q yangi matnlar ogohlantirishda sanab beriladi. Studio’da qator qo‘shish tugmasi yo‘q: yangi qatorni dizaynni o‘zgartirgan dasturchi yoki agent qoralama qilib qo‘shadi, egasi **Publish** qiladi.
- Yangi bo‘lim uchun nomini `scripts/lib/public-copy-groups.json` ga yozing va `node --import tsx scripts/migrate-website-content.mts --missing` ni ishga tushiring. U Studio’da yo‘q bo‘limlarni qoralama fayliga yozadi va Sanity’ga qo‘shish buyrug‘ini chiqaradi. Mavjud yozuv va qoralamaga tegmaydi.

Mahsulot kitobi va sotuv texnikalari jamoa paroli ostida. Sanity dataset’i ochiq, shuning uchun ularning matni Studio’ga qo‘shilmaydi.

## Oldin/Keyin

- Portfolio loyihasiga **Oldin** va **Keyin** rasmlarini yuklang. Ikkala rasm bo‘lganda taqqoslash ro‘yxatga kiradi. Muqova uchun bir xil yoki boshqa mijozga tegishli rasmlarni tanlamang.
- Alohida izoh, nom o‘zgarishi, bitta loyiha uchun ikki juftlik yoki maxsus tartib kerak bo‘lsa, **Oldin/Keyin** yozuvini oching. **Portfolio loyihasi** maydonida loyihani tanlang. Bu yozuv o‘sha loyihaning avtomatik juftligi o‘rniga ishlaydi.
- Faqat nom tasdiqlanganida **Avvalgi nom va yangi logotip** turini tanlang. Avvalgi nom matn sifatida ko‘rsatiladi.
- **Saytda yashirish** juftlikni ro‘yxatdan oladi. Biriktirilgan avtomatik juftlik ham yashirin qoladi. Alohida yozuvni o‘chirsangiz va loyihada ikkala rasm saqlangan bo‘lsa, avtomatik juftlik yana paydo bo‘ladi.
- Tartib raqami kichik bo‘lgan loyiha oldin chiqadi.

## Mijoz sharhlari

**Muqova** orqali yangi rasm tanlang. Rasm ichidagi nuqtani yuz markaziga qo‘ying. Oddiy videoning muqovasi 3:4 nisbatda chiqadi. Telegram video xabari uchun **Video shakli** maydonida **Aylana video**ni tanlang. Davomiylikni soniyada kiriting.

Bosh sahifada [aylana videolar](https://jonbranding.uz/#aylana-sharhlar) va [boshqa videolar](https://jonbranding.uz/#video-sharhlar) alohida qatorlarda turadi. Har bir qator ichida Sanity tartibi saqlanadi. Shaklini almashtirganingizda video boshqa qatorga o‘tadi. Qayta yuklash kerak emas. Yozuv qolmagan bo‘lim yashiriladi.

Sharhlar sahifasida [aylana videolar](https://jonbranding.uz/otzivlar#aylana), [video sharhlar](https://jonbranding.uz/otzivlar#video), [audio](https://jonbranding.uz/otzivlar#audio) va [yozma sharhlar](https://jonbranding.uz/otzivlar#text) uchun alohida havola bor. Ikki video sarlavhasini **Sayt matnlari → Sharhlar sahifasi** ichidagi `round` va `video` satrlaridan tahrirlang. Ular ikkala sahifada ham yangilanadi.

Yangi ovozli sharhni MP3 formatida yuklash tavsiya etiladi. Hozirgi uchta sharhning asl OGG yozuvi va unga mos MP3 nusxasi bor. Brauzer mos faylni ijro tugmasi bosilganda yuklaydi. Sanity’da yangi audio yuklansa, eski ovozga tegishli MP3 ishlatilmaydi.

Video yoki audioni o‘zgartirish uchun fayl maydonidan foydalaning. Yangi fayl birinchi o‘rinda ishlaydi. Avvalgi asl faylning saytdagi nusxasi aynan bir xil ekanligi tekshirilgan bo‘lsa, uni Cloudflare uzatadi. Saytdagi fayl manzili o‘zgartirilsa, eski fayl biriktirmasini ham tekshiring. Matnli fikr uchun faqat mijoz tasdiqlagan iqtibosni kiriting.

Sayt uchun ochiq bo‘lgan rasmlar va sharhlardan foydalaning. Ariza, telefon raqami, CRM ma’lumoti va shaxsiy yozishmalarni Sanity'dagi ochiq hujjatga joylamang.

## Jamoa va patent guvohnomalari

**Jamoa a’zosi** bo‘limida ism, lavozim, tajriba yili va 4:5 portret bor. Bitta kishiga **Asoschi** belgisini qo‘ying. **Patent guvohnomasi** bo‘limida guvohnoma raqami, brend, egasi, sanalar, sinflar va belgi tasviri bor. Egasining to‘liq F.I.Sh. yozilmaydi.

Har bir bo‘limda birinchi nashr paytida hamma yozuvni birga **Publish** qiling. Bitta yozuv e’lon qilinishi bilan sayt faqat Studio ro‘yxatini ko‘rsatadi. Bo‘lim bo‘sh bo‘lsa, saytdagi avvalgi ro‘yxat chiqadi.

Patent sahifalaridagi guvohnoma soni va eng tez muddat shu ro‘yxatdan hisoblanadi. Xizmat matnida shu sonli satrni Studio’da o‘zingiz tahrirlasangiz, u satr endi avtomatik yangilanmaydi.

## Narxlar va xizmatlar

**Xizmatlar va paketlar** bo‘limida 13 ta xizmat, patent uchun qo‘shimcha sinf va 4 ta paket bor. Kerakli qatorni oching, summani butun so‘mda kiriting. Paket tarkibi avvalgidek qoladi. Sayt alohida xizmatlar yig‘indisi va mijoz tejaydigan summani o‘zi hisoblaydi. Yig‘indiga teng yoki undan qimmat paketni Studio e’lon qilishga ruxsat bermaydi.

**Xizmat matnlari · keyingi nashr** bo‘limida narxlar sahifasi, taqdimot va oltita xizmat sahifasining tahrirlanadigan matnlari bor. Qatorni ochib, kerakli tilni tanlang. Matn ichiga narx yozmang. Bu summalar yuqoridagi ro‘yxatdan olinadi. Mijoz iqtiboslari, CRM kalitlari, davlat bojlari va hisoblash qoidalari ushbu tahrirga kirmaydi.

1. To‘rt til va o‘zgargan summalarni solishtiring. Tasdiqlangan hujjatlarda **Publish** tugmasini bosing.
2. Narxlar va shu bo‘lim matnlari saytning keyingi nashrida birga yangilanadi. Darhol chiqarish uchun [Cloudflare nashri](https://github.com/baxtiyorjongaziyev/jonbranding-web/actions/workflows/deploy-cloudflare.yml) ichida **Run workflow** tugmasi bilan tekshiruvlardan o‘tgan `main` tarmog‘ini tanlang.
3. [Narxlar](https://jonbranding.uz/narxlar), [taqdimot](https://jonbranding.uz/credentials) va [mahsulot kitobi](https://jonbranding.uz/mahsulot-kitobi)da yangilangan xizmat, paket va tejaladigan summani solishtiring. Xato bo‘lsa Studio tarixidan oldingi narxlarni tiklang va qayta nashr qiling.

Sanity’dagi bir martalik ko‘chirish uchun `website-catalog` ishlatiladi. `npm run build` oldidan `scripts/prepare-website-catalog.mts` barcha e’lon qilingan qatorlarni tekshiradi. To‘liq bo‘lmagan yoki yaroqsiz katalog nashrni to‘xtatadi. Narxlar, taklif va tavsiflar barcha yo‘nalishlarda bir xil chiqishi uchun sayt nashr davomida bitta tasdiqlangan nusxaga tayanadi.

## Blog

**Blog Post** bo‘limida maqolaning sarlavhasi, tili va manzilini tekshiring. Uchta eski maqola to‘rt tilda bor. Har bir tilning matni alohida yozuvda. Kerakli tilda **Content** maydonini tahrirlang. Havolalarni tekshiring. **Slug** ni o‘zgartirsangiz maqola manzili ham o‘zgaradi.

Maqolaga muqova biriktirilgan bo‘lsa, shu rasm ishlatiladi. Do‘kon nomini tanlash haqidagi maqolada Zayyan loyihasidan olingan surat saqlanadi. Boshqa ikkita maqolada avvalgi muqova rasmlariga havola biriktiriladi. Har bir tarjimada rasmni alohida tahrirlash mumkin.

`node --import tsx scripts/migrate-blog-to-sanity.mts` saytda allaqachon e’lon qilingan maqolalar bilan Sanity ro‘yxatini yozishsiz solishtiradi. Saytdagi zaxira matnlar saqlanadi. `blog` ko‘chirish amali bir xil ID yoki til va manzil juftligi bo‘yicha mavjud maqolani ham, qoralamani ham saqlaydi. Faqat yetishmagan yozuvlar bitta tranzaksiyada yaratiladi. Maqolani ko‘chirish uning dastlabki nashr sanasini o‘zgartirmaydi.

## Ulashish rasmi

**Kontaktlar** yozuvidagi **Ulashish rasmi** maydoniga 1200×630 rasm yuklang va **Publish** qiling. Sayt havolasi ulashilganda shu rasm chiqadi. Maydon bo‘sh bo‘lsa, saytdagi logo ishlatiladi. Telegram eski rasmni ko‘rsatsa, havolani @WebpageBot’ga yuboring.

## Nashr va texnik tekshiruv

Sayt Sanity’dan e’lon qilingan yozuvlarni o‘qiydi. Keshni yangilash tafsilotlari [SANITY-WEBHOOK.md](./SANITY-WEBHOOK.md) da. Tekshiruv uchun bosh sahifani va [mijozlar fikrlarini](https://jonbranding.uz/otzivlar) telefon va kompyuterda oching.

`scripts/migrate-website-media.mts` tekshirilgan sayt materiallarini bir marta ko‘chiradi. Avval yozishsiz ishga tushadi. `--write` faqat tekshirilgan manbalarni ko‘chiradi va mavjud qiymatlarning ustiga yozmaydi. Muvaffaqiyatli ko‘chirilgan kutubxona qaytadan to‘ldirilmaydi. Studio orqali olib tashlangan yozuvlar saytdagi eski ro‘yxatdan tiklanmaydi.

`scripts/migrate-website-content.mts` tasdiqlangan 35 ta loyiha logotipi, 3 ta slayd, 8 ta galereya yozuvi, 3 ta video manzili va 42 ta bo‘limning 4 tildagi matnlarini tayyorlaydi. Bu ham bir martalik ko‘chirish. Matn yoki bosh sahifa hujjati allaqachon mavjud bo‘lsa uni almashtirmaydi. Qoralamasi bor loyihaga animatsiya yozilmaydi. Kontaktlar va arizalar bilan ishlamaydi.

### Taqqoslashlar uchun ochiq manbalar

- [Jafiko Light avvalgi peshlavha taklifi](https://t.me/jonbranding/108) va [loyiha](https://t.me/jonbranding/109)
- [Boyarin logotipi](https://t.me/jonbranding/119) va [500 grammli qadoqlar](https://t.me/jonbranding/129)
- [Bekmarket va Zayyan](https://t.me/jonbranding/208)
- [Parfino do‘konining nomi](https://t.me/jonbranding/247)

Aylana pleyer alohida ochiq dastur sifatida taqdim etiladi. [Telegram Web A](https://github.com/Ajaxy/telegram-tt) dagi ijro chizig‘i va surish boshqaruvi moslashtirildi. Manba va GNU GPL v3 litsenziyasi [pleyer papkasida](../public/assets/round-video/NOTICE.txt).
