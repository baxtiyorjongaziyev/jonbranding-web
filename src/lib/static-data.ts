
import type { Brand, Project, Testimonial } from '@/lib/types';

export const staticBrands: Brand[] = [
    { name: 'Rash Milk', logo: '/images/clients/rashmilk.svg' },
    { name: 'Sarmilk', logo: 'https://cdn.sanity.io/images/h6ymmj0v/production/397532414b3865441a468b33dacc295f195030d1-511x112.png' }, 
    { name: 'M-Karim', logo: 'https://cdn.sanity.io/images/h6ymmj0v/production/fad5b1fdb82621fbd2172ec3db4f07ddfe93d032-198x101.png' }, 
    { name: 'Prime Fit', logo: 'https://cdn.sanity.io/images/h6ymmj0v/production/c703c9e98c9bec5e8b1b4c82e5e82f22cb713730-518x103.png' }, 
    { name: 'Revo', logo: 'https://cdn.sanity.io/images/h6ymmj0v/production/e4a0a8cdbea0ecfc5493501f962f7454856ee038-595x294.png' }, 
    { name: 'Aisha Mebel', logo: 'https://cdn.sanity.io/images/h6ymmj0v/production/9dbd2b8a7a6adb43828abc2c8a595c148260f5f8-333x201.png' }, 
    { name: 'Den Aroma', logo: 'https://cdn.sanity.io/images/h6ymmj0v/production/eba37120fa078eaf1cfabb93273ef5a8755e89bc-286x63.png' }, 
    { name: 'Velzo', logo: 'https://cdn.sanity.io/images/h6ymmj0v/production/5789862c43bcf1423a4e7d9abfa9e976dcdce4c9-383x141.png' }, 
    { name: 'Bodomchi', logo: 'https://cdn.sanity.io/images/h6ymmj0v/production/6bd5ebb503173ffe04133091154e5a30cc2380ef-555x141.png' },
    { name: 'Fidda by Sevara', logo: 'https://cdn.sanity.io/images/h6ymmj0v/production/0485c3ac7efb8043632c9bb57db90cca1223fbe0-219x71.png' }, 
    { name: 'Boyarin', logo: 'https://cdn.sanity.io/images/h6ymmj0v/production/e3f60742daeebc03b51ab018d630a87eb62ae7b1-546x140.png' }, 
    { name: 'Viton', logo: 'https://cdn.sanity.io/images/h6ymmj0v/production/5fb8453d398d0449e03e81c16b31a331a8ca2a79-455x141.png' }, 
    { name: 'Ravza Mebel', logo: 'https://cdn.sanity.io/images/h6ymmj0v/production/43c823497d60761a33fb26ba3750df418d4989b4-203x71.png' }, 
    { name: 'Dayan Color', logo: 'https://cdn.sanity.io/images/h6ymmj0v/production/268a1937ed65a252612009c1cc9c6a45d768ff01-379x102.png' }, 
    { name: 'Bekbazar', logo: 'https://cdn.sanity.io/images/h6ymmj0v/production/8486f9c94f7e86bad6f00c7b8a9e1465dc6be38d-554x129.png' }, 
    { name: 'InControl', logo: 'https://cdn.sanity.io/images/h6ymmj0v/production/463a452a75d8b134f56ceb32bab199a273c09cd2-302x36.png' }, 
    { name: 'Sunnah Products', logo: 'https://cdn.sanity.io/images/h6ymmj0v/production/1819adae1b4f694dc745f7b91ab1c73f15a7e56a-222x71.png' }, 
    { name: 'Goodwell', logo: 'https://cdn.sanity.io/images/h6ymmj0v/production/d89fe54a631efe865287f027a6aca058a27cdf7d-282x50.png' }, 
    { name: 'Perfona', logo: 'https://cdn.sanity.io/images/h6ymmj0v/production/d15ee419cf4e240767079d33eea7134c5f3bc70b-273x71.png' }, 
    { name: 'Esviro', logo: 'https://cdn.sanity.io/images/h6ymmj0v/production/cfb6ffc9d0b3cc771838b15198945a236de5e749-281x58.png' }, 
    { name: 'Savod', logo: 'https://cdn.sanity.io/images/h6ymmj0v/production/da6470ae1385649582580bdb921a5425824c4aeb-189x71.png' },
    { name: 'Sherzod Beknazarov', logo: 'https://cdn.sanity.io/images/h6ymmj0v/production/ae451b575490ad8a4db0972fa4749481c81a3c37-325x50.png' }, 
    { name: 'O\'rman', logo: 'https://cdn.sanity.io/images/h6ymmj0v/production/6f8df6b8492a4f8d589d21dd878defe0d0c97097-256x70.png' }, 
    { name: 'R Studio', logo: 'https://cdn.sanity.io/images/h6ymmj0v/production/bac06c52a51cb129a7fd208f087bd8cfd45befd7-173x100.png' },
    { name: 'Jafiko light', logo: 'https://cdn.sanity.io/images/h6ymmj0v/production/03951d04813db448837410a1ef8c0ed56a071d74-259x69.png' },
    { name: 'Vibro', logo: 'https://cdn.sanity.io/images/h6ymmj0v/production/a8b14b944c1a4117eb865c7f95c7207c65c803da-538x141.png' },
    { name: 'Russkiy les', logo: 'https://cdn.sanity.io/images/h6ymmj0v/production/a73e842fb9e17341b1dafb4f7558c6cb9525b62d-537x99.png' },
    { name: 'Rahimov School', logo: 'https://cdn.sanity.io/images/h6ymmj0v/production/f0bd19cd92e27f45f3db5494628bf0df8755ce2a-220x101.png' },
    { name: 'Doctor Herbal', logo: 'https://cdn.sanity.io/images/h6ymmj0v/production/ce13a1989e90a24704e6060b0f1d1e61a5acab97-485x201.png' },
    { name: 'Doctor Fresh', logo: 'https://cdn.sanity.io/images/h6ymmj0v/production/960d380dd5d945a7bf1ce656d78a13d9535f0ecd-401x96.png' },
    { name: 'online hamshira', logo: 'https://cdn.sanity.io/images/h6ymmj0v/production/30ef7cbd09698b25b80dd14fdbae81e3fe780c10-541x201.png' },
    { name: 'Korsun', logo: 'https://cdn.sanity.io/images/h6ymmj0v/production/496fb3ed5037376575d4d38ca45c52c3b15b0e1f-447x101.png' }, 
    { name: 'Petron Polymer', logo: 'https://cdn.sanity.io/images/h6ymmj0v/production/b264411a23fb746328c95310b2762cb096f79d22-539x200.png' }, 
    { name: 'Climart', logo: 'https://cdn.sanity.io/images/h6ymmj0v/production/e96949247fc5f9fb4330621333bb85685fab61ae-628x142.png' }, 
];

export const staticTestimonials: Testimonial[] = [
  {
    name: "Ibrohimjon Mahammadjonov",
    company: "Den Aroma asoschisi",
    avatar: "IM",
    image: "https://cdn.sanity.io/images/h6ymmj0v/production/a7036b241bf2b285df4b970561d47b0f5bc41b4f-1074x1909.jpg",
    imageHint: "male founder portrait",
    quote: "Den Aroma asoschisi biz bilan ishlagani haqida videoda gapiradi.",
    videoUrl: "https://player.vimeo.com/video/1141138719?h=fdc64d08aa"
  },
  {
    name: "Sherzod Beknazarov",
    company: "Incontrol Consulting asoschisi",
    avatar: "SB",
    image: "https://cdn.sanity.io/images/h6ymmj0v/production/1cb59ff629f31dd2721b4a978bd2cde4bccf2621-640x640.png",
    imageHint: "male business owner",
    quote: "",
    videoUrl: "https://player.vimeo.com/video/1109892890?badge=0&autopause=0&player_id=0&app_id=58479"
  },
  {
    name: "Sevara Holmanova",
    company: "Fidda by Sevara asoschisi",
    avatar: "SH",
    image: "https://cdn.sanity.io/images/h6ymmj0v/production/0485c3ac7efb8043632c9bb57db90cca1223fbe0-219x71.png",
    imageHint: "female entrepreneur portrait",
    quote: "Bu jamoa bilan ishlaganimdan juda xursandman. Tez va kutilganidan ham a'lo darajada natija oldim. O'zim ham brending, ham stiker, ham patentlash bo'yicha buyurtma qoldirgandim. 7 oydan so'ng hammasi tayyor bo'ladi Xudo xohlasa. Halol ishlaysizlar, Alloh rozi bo'lsin. Juda xursandman, ishlaringizda zafarlar tilab qolaman. Rahmat.",
    audioUrl: "/audio/sevara-holmanova.ogg"
  },
  {
    _id: "testimonial-nodirbek",
    name: "Nodirbek",
    company: "Barakah Restoran asoschisi",
    avatar: "N",
    image: "",
    imageHint: "restaurant manager portrait",
    quote: "3 yil oldin shu brendning logosini sizlar ishlab bergandingiz. Ajoyib chiqqan, rostdan hamma maqtayapti. Rahmat katta, Baxtiyor aka."
  },
  {
    name: "Javohir Haqberdiyev",
    company: "Perfona asoschisi",
    avatar: "JH",
    image: "",
    imageHint: "tech startup founder",
    quote: "Kutganimdan ham yaxshiroq bo'lib chiqibdi. Hozir logotipga qarab o'zim maza qilyapman. Menga yoqqan tarafi - ishonchli. Vaqtidan ertaroq qilib berganliklari ham juda yaxshi bo'ldi. Natijalarni tezroq ulashganlari a'lo. Katta rahmat aka!",
    audioUrl: "/audio/javohir-haqberdiyev.ogg"
  },
  {
    name: "Hikmatulloh Toxirov",
    company: "Almaz Shoes asoschisi",
    avatar: "HT",
    image: "/images/testimonials/hikmatulloh-toxirov-cover.webp",
    imageHint: "Almaz Shoes founder",
    quote: "Tezkor patent juda foydali bo'ldi. Brend himoyasi haqida o'ylab yurgan edim, juda o'z vaqtida taklif qildingiz. Hujjatlar tez tayyorlandi, jarayon aniq va shaffof. Rahmat!",
    videoUrl: "https://player.vimeo.com/video/1205182267?badge=0&autopause=0&player_id=0&app_id=58479"
  },
  {
    name: "Sherzodbek Jumanov",
    company: "Zayan brendi asoschisi",
    avatar: "SJ",
    image: "/images/testimonials/sherzodbek-jumanov.jpg",
    imageHint: "Zayan brendi asoschisi",
    quote: "Yaqinda Zayan brendimizni Jon Branding agentligidan patentladik. Baxtiyorjon va jamoasiga kattakon rahmat! Bizni ortiqcha ovora qilmasdan hamma ishni o'zlari qilib, ruxsatnomalarigacha qo'limizga topshirishdi. Shunaqa xizmat kerak bo'lsa, bemalol Jon Branding'ga murojaat qilishni tavsiya qilaman.",
    videoUrl: "/videos/testimonials/sherzodbek-jumanov.mp4"
  },
  {
    name: "Umidjon Rahimov",
    company: "Velzo (Avto Moy) asoschisi",
    avatar: "UR",
    image: "/images/testimonials/umidjon-velzo.jpg",
    imageHint: "Velzo servis asoschisi",
    quote: "Moy almashtirish servisimizga Velzo deb nom qo'ydik, logotipidan tortib Adliya vazirligidan patent guvohnomalarigacha to'liq chiqarib berishdi. Baxtiyorjondan va Jon Branding jamoasidan juda minnatdormiz, ishlaringizga baraka!",
    videoUrl: "/videos/testimonials/umidjon-velzo.mp4"
  },
  {
    name: "Ramziddin",
    company: "Arfadel brendi asoschisi",
    avatar: "R",
    image: "/images/testimonials/ramziddin-arfadel.jpg",
    imageHint: "Arfadel brendi asoschisi",
    quote: "Jon Branding jamoasi bilan birga ishladik, Arfadel nomini topib, brend va logotiplarini qilib berishdi. Bizga ishlari rosa yoqdi. Ishonchli va juda tez hal qilib berishadi. Jamoa asoschisi Baxtiyor aka ham juda samimiy inson. Hammaga tavsiya qilaman!",
    videoUrl: "/videos/testimonials/ramziddin-arfadel.mp4"
  },
  {
    name: "Tulqin Xolmirzayev",
    company: "Tadbirkor, brending mijozi",
    avatar: "TX",
    image: "/images/testimonials/tulqin-xolmirzayev.jpg",
    imageHint: "Brending va patent mijozi",
    quote: "Jon Branding'da brend qildirdik va patent oldik. O'z vaqtida va sifatli qilib berishdi. Logotip, qadoq va korobkalar dizaynlari judayam chiroyli chiqdi, o'zimizga rosa yoqdi. Baxtiyor akaga va jamoaga kattakon rahmat!",
    videoUrl: "/videos/testimonials/tulqin-xolmirzayev.mp4"
  },
  {
    name: "Xoshimboy Usmanov",
    company: "Dilbaroy Clinic asoschisi",
    avatar: "XU",
    image: "/images/testimonials/xoshimboy-usmanov.jpg",
    imageHint: "Dilbaroy Clinic asoschisi",
    quote: "Baxtiyor aka, rahmat kattakon, sog' bo'ling! Ishlarimizni a'lo darajada qilib berdingiz. Yana yangi loyihalarimiz bo'lsa, albatta yana sizlarga murojaat qilamiz.",
    videoUrl: "/videos/testimonials/xoshimboy-usmanov.mp4"
  },
  {
    name: "Saltanat Axmedova",
    company: "Sadiya Cakes asoschisi",
    avatar: "SA",
    image: "https://cdn.sanity.io/images/h6ymmj0v/production/1819adae1b4f694dc745f7b91ab1c73f15a7e56a-222x71.png",
    imageHint: "Sadiya Cakes asoschisi",
    quote: "Jon Branding jamoasiga rahmat, baraka topinglar! Dizayn judayam kuchli o'ylangan. Variantlar berganingizda qaysi birini tanlashni bilmay qoldik, hammasi ajoyib. Jamoamiz bilan karamel rangini tanladik. Hozir biznes tanishlarim so'rayapti, barchasiga sizlarni tavsiya beryapman!",
    audioUrl: "/audio/saltanat-axmedova.ogg"
  },
  {
    name: "Azizjon Dexkonov",
    company: "Azel Shoes asoschisi",
    avatar: "AD",
    image: "/images/testimonials/azel-patent.jpg",
    imageHint: "Azel Shoes patent guvohnomasi",
    quote: "Azel Shoes tovar belgisi Jon Branding patentlash agentligi tomonidan to'liq qonuniy ro'yxatdan o'tkazildi (№ MGU 66985). Hujjatlar to'liq va o'z vaqtida qo'limizga topshirildi."
  },
  {
    name: "Sunnah Products jamoasi",
    company: "Sunnah Products brendi",
    avatar: "SP",
    image: "https://cdn.sanity.io/images/h6ymmj0v/production/1819adae1b4f694dc745f7b91ab1c73f15a7e56a-222x71.png",
    imageHint: "Sunnah Products jamoasi",
    quote: "Sunnah Products jamoasidan shirin hadya va samimiy minnatdorchilik. Brending va qadoqlash loyihasidagi samarali va mehr bilan qilingan hamkorlik uchun katta rahmat!"
  },
];

export const staticTestimonialsRu: Testimonial[] = [
  {
    name: "Иброхимжон Махаммаджонов",
    company: "Основатель Den Aroma",
    avatar: "ИМ",
    image: "https://cdn.sanity.io/images/h6ymmj0v/production/a7036b241bf2b285df4b970561d47b0f5bc41b4f-1074x1909.jpg",
    imageHint: "male founder portrait",
    quote: "",
    videoUrl: "https://player.vimeo.com/video/1141138719?h=fdc64d08aa"
  },
  {
    name: "Шерзод Бекназаров",
    company: "Основатель Incontrol Consulting",
    avatar: "ШБ",
    image: "https://cdn.sanity.io/images/h6ymmj0v/production/1cb59ff629f31dd2721b4a978bd2cde4bccf2621-640x640.png",
    imageHint: "male business owner",
    quote: "",
    videoUrl: "https://player.vimeo.com/video/1109892890?badge=0&autopause=0&player_id=0&app_id=58479"
  },
  {
    name: "Севара Холманова",
    company: "Основательница Fidda by Sevara",
    avatar: "СХ",
    image: "https://cdn.sanity.io/images/h6ymmj0v/production/0485c3ac7efb8043632c9bb57db90cca1223fbe0-219x71.png",
    imageHint: "female entrepreneur portrait",
    quote: "Я работала с этой командой, мне очень понравилось. Эффективно, и результат превзошел все ожидания. Я заказывала и брендинг, и стикеры, и патентование. Через 7 месяцев, даст Бог, все будет готово. Вы работаете честно, да будет доволен вами Аллах. Я очень рада, успехов в вашей работе. Спасибо.",
    audioUrl: "/audio/sevara-holmanova.ogg"
  },
  {
    _id: "testimonial-nodirbek",
    name: "Нодирбек",
    company: "Основатель ресторана Barakah",
    avatar: "Н",
    image: "",
    imageHint: "restaurant manager portrait",
    quote: "Если помните, 3 года назад вы разработали логотип для этого бренда. Огромное вам спасибо, получилось великолепно, действительно все хвалят. Большое спасибо, Бахтиёр ака! 🤝🏻😊",
  },
  {
    name: "Джавохир Хакбердиев",
    company: "Основатель Perfona",
    avatar: "ДХ",
    image: "",
    imageHint: "tech startup founder",
    quote: "Получилось даже лучше, чем я ожидал. Сейчас смотрю на логотип и сам наслаждаюсь. Что мне понравилось — это доверие. И то, что сдали раньше срока, было здорово. Отлично, что быстро поделились результатами. Большое спасибо, ака!",
    audioUrl: "/audio/javohir-haqberdiyev.ogg"
  },
  {
    name: "Хикматулло Тохиров",
    company: "Основатель Almaz Shoes",
    avatar: "ХТ",
    image: "/images/testimonials/hikmatulloh-toxirov-cover.webp",
    imageHint: "Almaz Shoes founder",
    quote: "Быстрый патент оказался очень полезным. Я думал о защите бренда, и вы предложили это очень вовремя. Документы были быстро готовы, процесс чёткий и прозрачный. Спасибо!",
    videoUrl: "https://player.vimeo.com/video/1205182267?badge=0&autopause=0&player_id=0&app_id=58479"
  },
  {
    name: "Шерзодбек Джуманов",
    company: "Основатель бренда Zayan",
    avatar: "ШД",
    image: "/images/testimonials/sherzodbek-jumanov.jpg",
    imageHint: "Основатель Zayan",
    quote: "Недавно мы запатентовали наш бренд Zayan через агентство Jon Branding. Огромное спасибо Бахтиёржону и его команде! Все процессы выполнили сами без лишних хлопот для нас и выдали официальные разрешения. Рекомендую обращаться в Jon Branding!",
    videoUrl: "/videos/testimonials/sherzodbek-jumanov.mp4"
  },
  {
    name: "Умиджон Рахимов",
    company: "Основатель автосервиса Velzo",
    avatar: "УР",
    image: "/images/testimonials/umidjon-velzo.jpg",
    imageHint: "Основатель сервиса Velzo",
    quote: "Для нашего сервиса по замене масла выбрали название Velzo, разработали логотип и получили свидетельство о регистрации от Министерства юстиции. Очень благодарны Бахтиёржону и команде Jon Branding!",
    videoUrl: "/videos/testimonials/umidjon-velzo.mp4"
  },
  {
    name: "Рамзиддин",
    company: "Основатель Arfadel",
    avatar: "Р",
    image: "/images/testimonials/ramziddin-arfadel.jpg",
    imageHint: "Основатель бренда Arfadel",
    quote: "Работали с командой Jon Branding: разработали название Arfadel, айдентику и логотип. Работа очень понравилась — надежно, быстро и профессионально. Сам основатель Бахтиёр ака — очень искренний человек. Всем рекомендую!",
    videoUrl: "/videos/testimonials/ramziddin-arfadel.mp4"
  },
  {
    name: "Тулкин Холмирзаев",
    company: "Предприниматель, клиент брендинга",
    avatar: "ТХ",
    image: "/images/testimonials/tulqin-xolmirzayev.jpg",
    imageHint: "Клиент брендинга и патентования",
    quote: "Заказывали в Jon Branding создание бренда и патентование. Все сделали в срок и качественно. Логотип, дизайн упаковки и коробок вышли великолепно. Большое спасибо Бахтиёр ака и всей команде!",
    videoUrl: "/videos/testimonials/tulqin-xolmirzayev.mp4"
  },
  {
    name: "Хошимбой Усманов",
    company: "Основатель Dilbaroy Clinic",
    avatar: "ХУ",
    image: "/images/testimonials/xoshimboy-usmanov.jpg",
    imageHint: "Основатель Dilbaroy Clinic",
    quote: "Бахтиёр ака, огромное спасибо, будьте здоровы! Выполнили нашу работу на высшем уровне. По новым проектам обязательно обратимся именно к вам.",
    videoUrl: "/videos/testimonials/xoshimboy-usmanov.mp4"
  },
  {
    name: "Салтанат Ахмедова",
    company: "Основательница Sadiya Cakes",
    avatar: "СА",
    image: "https://cdn.sanity.io/images/h6ymmj0v/production/1819adae1b4f694dc745f7b91ab1c73f15a7e56a-222x71.png",
    imageHint: "Основательница Sadiya Cakes",
    quote: "Спасибо команде Jon Branding! Дизайн продуман невероятно глубоко. Когда прислали варианты, мы даже не знали, какой выбрать — все потрясающие. Выбрали карамельный цвет. Знакомые предприниматели спрашивают — всем рекомендую вас!",
    audioUrl: "/audio/saltanat-axmedova.ogg"
  },
  {
    name: "Азизжон Дехконов",
    company: "Основатель Azel Shoes",
    avatar: "АД",
    image: "/images/testimonials/azel-patent.jpg",
    imageHint: "Патентное свидетельство Azel Shoes",
    quote: "Товарный знак Azel Shoes был официально зарегистрирован патентным агентством Jon Branding (№ MGU 66985). Все документы были подготовлены точно и в срок."
  },
  {
    name: "Команда Sunnah Products",
    company: "Бренд Sunnah Products",
    avatar: "СП",
    image: "https://cdn.sanity.io/images/h6ymmj0v/production/1819adae1b4f694dc745f7b91ab1c73f15a7e56a-222x71.png",
    imageHint: "Команда Sunnah Products",
    quote: "Искренняя благодарность от команды Sunnah Products за отличное сотрудничество в создании брендинга и упаковки. Спасибо за теплое отношение и качественную работу!"
  },
];

export const staticTestimonialsEn: Testimonial[] = [
   {
    name: "Ibrohimjon Mahammadjonov",
    company: "Founder of Den Aroma",
    avatar: "IM",
    image: "https://cdn.sanity.io/images/h6ymmj0v/production/a7036b241bf2b285df4b970561d47b0f5bc41b4f-1074x1909.jpg",
    imageHint: "male founder portrait",
    quote: "The founder of Den Aroma talks about working with us in this video.",
    videoUrl: "https://player.vimeo.com/video/1141138719?h=fdc64d08aa"
  },
  {
    name: "Sherzod Beknazarov",
    company: "Founder of Incontrol Consulting",
    avatar: "SB",
    image: "https://cdn.sanity.io/images/h6ymmj0v/production/1cb59ff629f31dd2721b4a978bd2cde4bccf2621-640x640.png",
    imageHint: "male business owner",
    quote: "",
    videoUrl: "https://player.vimeo.com/video/1109892890?badge=0&autopause=0&player_id=0&app_id=58479"
  },
  {
    name: "Sevara Kholmanova",
    company: "Founder of Fidda by Sevara",
    avatar: "SK",
    image: "https://cdn.sanity.io/images/h6ymmj0v/production/0485c3ac7efb8043632c9bb57db90cca1223fbe0-219x71.png",
    imageHint: "female entrepreneur portrait",
    quote: "I worked with this team and I really liked it, it was effective and the result was even better than I expected. I ordered branding, stickers, and patenting. In 7 months, God willing, it will be ready. You work honestly, may Allah be pleased with you. I am very happy, success to your work. Thank you.",
    audioUrl: "/audio/sevara-holmanova.ogg"
  },
  {
    _id: "testimonial-nodirbek",
    name: "Nodirbek",
    company: "Founder of Barakah Restaurant",
    avatar: "N",
    image: "",
    imageHint: "restaurant manager portrait",
    quote: "If you remember, 3 years ago you designed the logo for this brand. Thank you so much, it turned out great, everyone really praises it. Thanks a lot, Bakhtiyor aka! 🤝🏻😊"
  },
  {
    name: "Javohir Haqberdiyev",
    company: "Founder of Perfona",
    avatar: "JH",
    image: "",
    imageHint: "tech startup founder",
    quote: "It turned out even better than I expected. I'm looking at the logo now and I'm enjoying it myself. What I liked was the trust. And the fact that it was delivered ahead of schedule was great. It's great that you shared the results quickly. Thanks a lot, aka!",
    audioUrl: "/audio/javohir-haqberdiyev.ogg"
  },
  {
    name: "Hikmatulloh Toxirov",
    company: "Founder of Almaz Shoes",
    avatar: "HT",
    image: "/images/testimonials/hikmatulloh-toxirov-cover.webp",
    imageHint: "Almaz Shoes founder",
    quote: "The quick patent service was very useful. I was thinking about brand protection, and you offered it at the right time. The documents were prepared quickly, the process was clear and transparent. Thank you!",
    videoUrl: "https://player.vimeo.com/video/1205182267?badge=0&autopause=0&player_id=0&app_id=58479"
  },
  {
    name: "Sherzodbek Jumanov",
    company: "Founder of Zayan",
    avatar: "SJ",
    image: "/images/testimonials/sherzodbek-jumanov.jpg",
    imageHint: "Founder of Zayan",
    quote: "We recently patented our Zayan brand through Jon Branding agency. Huge thanks to Bakhtiyorjon and the team! They handled everything seamlessly without taking our time and delivered all official permits directly. I highly recommend Jon Branding!",
    videoUrl: "/videos/testimonials/sherzodbek-jumanov.mp4"
  },
  {
    name: "Umidjon Rahimov",
    company: "Founder of Velzo Auto Service",
    avatar: "UR",
    image: "/images/testimonials/umidjon-velzo.jpg",
    imageHint: "Founder of Velzo Auto Service",
    quote: "We named our oil-change service Velzo. The team developed the logo and successfully obtained the official trademark certificate from the Ministry of Justice. We are very grateful to Bakhtiyorjon and Jon Branding!",
    videoUrl: "/videos/testimonials/umidjon-velzo.mp4"
  },
  {
    name: "Ramziddin",
    company: "Founder of Arfadel",
    avatar: "R",
    image: "/images/testimonials/ramziddin-arfadel.jpg",
    imageHint: "Founder of Arfadel",
    quote: "We worked with the Jon Branding team: they crafted the name Arfadel, identity, and logo. We loved their work — reliable, prompt, and smooth. Founder Bakhtiyor aka is a genuinely sincere person. Highly recommended!",
    videoUrl: "/videos/testimonials/ramziddin-arfadel.mp4"
  },
  {
    name: "Tulqin Kholmirzayev",
    company: "Entrepreneur, branding client",
    avatar: "TK",
    image: "/images/testimonials/tulqin-xolmirzayev.jpg",
    imageHint: "Branding and patent client",
    quote: "We created our brand and obtained patents through Jon Branding. Everything was delivered on time with high quality. The logo, packaging, and box designs turned out beautiful. Thank you so much!",
    videoUrl: "/videos/testimonials/tulqin-xolmirzayev.mp4"
  },
  {
    name: "Khoshimboy Usmanov",
    company: "Founder of Dilbaroy Clinic",
    avatar: "KU",
    image: "/images/testimonials/xoshimboy-usmanov.jpg",
    imageHint: "Founder of Dilbaroy Clinic",
    quote: "Bakhtiyor aka, thank you so much! You completed our project at the highest level. For our future projects, we will definitely work with you again.",
    videoUrl: "/videos/testimonials/xoshimboy-usmanov.mp4"
  },
  {
    name: "Saltanat Akhmedova",
    company: "Founder of Sadiya Cakes",
    avatar: "SA",
    image: "https://cdn.sanity.io/images/h6ymmj0v/production/1819adae1b4f694dc745f7b91ab1c73f15a7e56a-222x71.png",
    imageHint: "Founder of Sadiya Cakes",
    quote: "Thank you to the Jon Branding team! The design strategy is exceptionally thoughtful. When you provided the concept variations, every single one was stunning. Our entire team chose the caramel colorway. Business peers keep asking who designed it, and I recommend you to everyone!",
    audioUrl: "/audio/saltanat-axmedova.ogg"
  },
  {
    name: "Azizjon Dexkonov",
    company: "Founder of Azel Shoes",
    avatar: "AD",
    image: "/images/testimonials/azel-patent.jpg",
    imageHint: "Azel Shoes trademark certificate",
    quote: "The Azel Shoes trademark was officially registered and protected by Jon Branding patent agency (No. MGU 66985). All legal documents were delivered on schedule."
  },
  {
    name: "Sunnah Products Team",
    company: "Sunnah Products Brand",
    avatar: "SP",
    image: "https://cdn.sanity.io/images/h6ymmj0v/production/1819adae1b4f694dc745f7b91ab1c73f15a7e56a-222x71.png",
    imageHint: "Sunnah Products Team",
    quote: "Warm appreciation and gifts from the Sunnah Products team for our productive branding and packaging partnership. Thank you for your care and outstanding dedication!"
  },
];


export const projects: Project[] = [
    { 
        brand: "Incontrol", 
        oldImg: "https://cdn.sanity.io/images/h6ymmj0v/production/0b4fa7dd0b430fa8780052e91d3a54e37c65ab56-640x640.jpg", 
        newImg: "https://cdn.sanity.io/images/h6ymmj0v/production/0d186b596c06589c57fc3a2cdcc7fe51458bf69e-3213x1808.png", 
        newHint: "generic restaurant logo", 
        oldHint: "unique restaurant branding",
        galleryImages: []
    },
    { 
        brand: "Barakah", 
        oldImg: "https://cdn.sanity.io/images/h6ymmj0v/production/bd117123129a09c497f28984de3c4fb7e45e4d5c-494x880.png", 
        newImg: "https://cdn.sanity.io/images/h6ymmj0v/production/c02f0468758f0231648b33324f08f7fa8d74ef8d-608x614.png", 
        newHint: "sleek professional branding", 
        oldHint: "outdated branding",
        galleryImages: []
    },
    {
        brand: "Animatsion logolar",
        oldImg: "",
        newImg: "",
        oldHint: "",
        newHint: "",
        galleryImages: [
            { src: 'https://cdn.prod.website-files.com/6732e36be7888a23d003baac/6747f48137e17a98411d6346_LOGO.gif', alt: 'Animatsion logo', hint: 'animated logo', unoptimized: true },
            { src: 'https://cdn.prod.website-files.com/6732e36be7888a23d003baac/67513d8fe1caee5495e0f9bd_ezgif-6-3f24b1faa6.gif', alt: 'Animatsion logo 2', hint: 'gif logo', unoptimized: true }
        ]
    },
    {
        brand: "Brending Identifikatsiyasi",
        oldImg: "",
        newImg: "",
        oldHint: "",
        newHint: "",
        galleryImages: [
            { src: 'https://cdn.sanity.io/images/h6ymmj0v/production/ad4e5b4a2b5e1044accc01c93ab3b837a7b6c408-2570x1729.png', alt: 'Premium brend aydentikasi mockupi', hint: 'corporate style', unoptimized: false },
            { src: 'https://cdn.sanity.io/images/h6ymmj0v/production/743c9388832fe183504b77f6af795e5416fbce04-2560x1440.jpg', alt: 'Brandbook sahifalari va vizual qoida namunasi', hint: 'brandbook example', unoptimized: false },
            { src: 'https://cdn.sanity.io/images/h6ymmj0v/production/9a8ad66f616f90f1bab30c9eddf48b9fdb482f25-1280x720.jpg', alt: 'ESVIRO 3D Mockup', hint: '3D product branding', unoptimized: false },
            { src: 'https://cdn.sanity.io/images/h6ymmj0v/production/f4763a990390239063c4cb13fa0f3d4b1446b9e0-2560x1440.jpg', alt: 'Sayt va raqamli brend ko‘rinishi', hint: 'website branding', unoptimized: false },
            { src: 'https://cdn.sanity.io/images/h6ymmj0v/production/34f1114b5b4383f1070b740c4994983fcae671ca-3840x2160.jpg', alt: 'Logotip konsepti va premium mockup', hint: 'logo concept', unoptimized: false },
        ]
    },
    { 
        brand: "Fidda by Sevara", 
        oldImg: "https://cdn.sanity.io/images/h6ymmj0v/production/b7aacef76cdd192ebfb1d696cbbaad1ada27e65f-1080x1080.jpg", 
        newImg: "https://cdn.sanity.io/images/h6ymmj0v/production/57184a0fb4221b6295f1547db7bc9a0b16812f15-1080x1080.png", 
        newHint: "modern premium branding", 
        oldHint: "basic branding",
        galleryImages: [],
        hiddenInHero: true
    }
];

// Chinese testimonials with proper UTF-8 encoding
export const staticTestimonialsZh: Testimonial[] = [
  {
    name: "Ibrohimjon Mahammadjonov",
    company: "Den Aroma 创始人",
    avatar: "IM",
    image: "https://cdn.sanity.io/images/h6ymmj0v/production/a7036b241bf2b285df4b970561d47b0f5bc41b4f-1074x1909.jpg",
    imageHint: "male founder portrait",
    quote: "Den Aroma 创始人在视频中谈与我们合作的感受。",
    videoUrl: "https://player.vimeo.com/video/1141138719?h=fdc64d08aa"
  },
  {
    name: "Sherzod Beknazarov",
    company: "Incontrol Consulting 创始人",
    avatar: "SB",
    image: "https://cdn.sanity.io/images/h6ymmj0v/production/1cb59ff629f31dd2721b4a978bd2cde4bccf2621-640x640.png",
    imageHint: "male business owner",
    quote: "",
    videoUrl: "https://player.vimeo.com/video/1109892890?badge=0&autopause=0&player_id=0&app_id=58479"
  },
  {
    name: "Sevara Xolmanova",
    company: "Fidda by Sevara 创始人",
    avatar: "SX",
    image: "https://cdn.sanity.io/images/h6ymmj0v/production/0485c3ac7efb8043632c9bb57db90cca1223fbe0-219x71.png",
    imageHint: "female entrepreneur portrait",
    quote: "我和这个团队合作过，非常满意。效率很高，成果甚至比我预期的还要好。我订购了品牌设计、贴纸和商标注册。7个月后，如果真主愿意，一切都会办好。你们做事诚实，愿真主喜悦你们。我非常高兴，祝你们工作顺利。谢谢。",
    audioUrl: "/audio/sevara-holmanova.ogg"
  },
  {
    _id: "testimonial-nodirbek",
    name: "Nodirbek",
    company: "Barakah 餐厅创始人",
    avatar: "N",
    image: "",
    imageHint: "restaurant manager portrait",
    quote: "如果您还记得的话，3年前您为这个品牌设计了标志。非常感谢，效果极佳，大家都对设计赞不绝口。非常感谢您，巴赫蒂约尔大哥！🤝🏻😊"
  },
  {
    name: "Javohir Haqberdiyev",
    company: "Perfona 创始人",
    avatar: "JH",
    image: "",
    imageHint: "tech startup founder",
    quote: "最终效果比我想象的还要棒。每次看到标志我自己都非常享受。最让我感动的是彼此间的信任，而且提前交付真的很惊艳。多谢你们迅速分享成果！",
    audioUrl: "/audio/javohir-haqberdiyev.ogg"
  },
  {
    name: "Hikmatulloh Toxirov",
    company: "Almaz Shoes 创始人",
    avatar: "HT",
    image: "/images/testimonials/hikmatulloh-toxirov-cover.webp",
    imageHint: "Almaz Shoes founder",
    quote: "快速商标专利服务非常及时有效。我当时正考虑品牌保护，你们在最关键的时刻提供了方案。文件办理迅速，流程透明清晰。十分感谢！",
    videoUrl: "https://player.vimeo.com/video/1205182267?badge=0&autopause=0&player_id=0&app_id=58479"
  },
  {
    name: "Sherzodbek Jumanov",
    company: "Zayan 品牌创始人",
    avatar: "SJ",
    image: "/images/testimonials/sherzodbek-jumanov.jpg",
    imageHint: "Zayan 品牌创始人",
    quote: "我们最近通过 Jon Branding 机构为 Zayan 品牌成功申请了专利。非常感谢巴赫蒂约尔及团队！他们专业高效地处理了所有手续，直接将官方许可交付给我们。强烈推荐 Jon Branding！",
    videoUrl: "/videos/testimonials/sherzodbek-jumanov.mp4"
  },
  {
    name: "Umidjon Rahimov",
    company: "Velzo 汽车养护创始人",
    avatar: "UR",
    image: "/images/testimonials/umidjon-velzo.jpg",
    imageHint: "Velzo 汽车养护创始人",
    quote: "我们将机油更换养护服务命名为 Velzo，团队设计了标志并顺利取得了司法部的官方商标注册证。非常感谢巴赫蒂约尔和 Jon Branding 团队！",
    videoUrl: "/videos/testimonials/umidjon-velzo.mp4"
  },
  {
    name: "Ramziddin",
    company: "Arfadel 创始人",
    avatar: "R",
    image: "/images/testimonials/ramziddin-arfadel.jpg",
    imageHint: "Arfadel 创始人",
    quote: "我们与 Jon Branding 团队合作，他们为我们构思了 Arfadel 品牌名称、全套设计与标志。我们非常喜欢他们的成果，可靠又高效。创始人巴赫蒂约尔大哥非常真诚。向大家极力推荐！",
    videoUrl: "/videos/testimonials/ramziddin-arfadel.mp4"
  },
  {
    name: "Tulqin Xolmirzayev",
    company: "企业家，品牌客户",
    avatar: "TX",
    image: "/images/testimonials/tulqin-xolmirzayev.jpg",
    imageHint: "品牌客户",
    quote: "我们委托 Jon Branding 进行了品牌建设和商标注册。一切都按时高质量完成。标志、包装和包装盒设计非常美观。非常感谢巴赫蒂约尔大哥及团队！",
    videoUrl: "/videos/testimonials/tulqin-xolmirzayev.mp4"
  },
  {
    name: "Xoshimboy Usmanov",
    company: "Dilbaroy Clinic 创始人",
    avatar: "XU",
    image: "/images/testimonials/xoshimboy-usmanov.jpg",
    imageHint: "Dilbaroy Clinic 创始人",
    quote: "巴赫蒂约尔大哥，非常感谢！你们以最高水准完成了我们的项目。如果有新的业务，我们一定还会再次与你们合作。",
    videoUrl: "/videos/testimonials/xoshimboy-usmanov.mp4"
  },
  {
    name: "Saltanat Axmedova",
    company: "Sadiya Cakes 创始人",
    avatar: "SA",
    image: "https://cdn.sanity.io/images/h6ymmj0v/production/1819adae1b4f694dc745f7b91ab1c73f15a7e56a-222x71.png",
    imageHint: "Sadiya Cakes 创始人",
    quote: "非常感谢 Jon Branding 团队！设计构思极其深入。当你们提供不同方案时，每一个都惊艳至极。我们整个团队最终选定了焦糖色系。周围的商业朋友都在打听，我向所有人极力推荐你们！",
    audioUrl: "/audio/saltanat-axmedova.ogg"
  },
  {
    name: "Azizjon Dexkonov",
    company: "Azel Shoes 创始人",
    avatar: "AD",
    image: "/images/testimonials/azel-patent.jpg",
    imageHint: "Azel Shoes 商标专利证书",
    quote: "Azel Shoes 商标由 Jon Branding 专利代理机构顺利完成全面法律注册（编号 MGU 66985）。所有法定证书均如期交付。"
  },
  {
    name: "Sunnah Products 团队",
    company: "Sunnah Products 品牌",
    avatar: "SP",
    image: "https://cdn.sanity.io/images/h6ymmj0v/production/1819adae1b4f694dc745f7b91ab1c73f15a7e56a-222x71.png",
    imageHint: "Sunnah Products 团队",
    quote: "来自 Sunnah Products 团队的诚挚感谢与心意礼品，感谢在品牌塑造与包装设计项目中的卓越合作与用心投入！"
  },
];
