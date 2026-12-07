import { getPackages } from './packages';
/**
 * Sotuv kontenti — O'ZBEK (asosiy til).
 *
 * `/narxlar` va `/credentials` shu yerdan o'qiydi.
 * Uzbek-first: har qanday o'zgarish avval shu faylda, keyin ru/en/zh ga.
 */

import type { SalesContent, Service, ServiceGroup } from './types';

export const SERVICE_GROUPS: ServiceGroup[] = [
  {
    title: 'Brend qurish',
    intro: 'Nomdan to‘liq vizual tizimgacha. Har birini alohida ham olsangiz bo‘ladi.',
    items: [
      {
        id: 'brand-strategy',
        cta: 'Strategiya bo‘yicha maslahat',
        name: "Brend strategiyasi",
        price: '48 000 000',
        lead: 'Brendingiz bozorda qaysi joyni egallashi kerakligini aniqlaymiz. Kim uchun ishlaysiz, nimasi bilan farqlanasiz va nima deysiz — bitta strategik tizimga keltiramiz.',
        deliverables: [
          'Brand Strategy Deck — 30–40+ sahifali strategik hujjat (biznes, bozor, auditoriya, positioning, messaging)',
          'Brand Strategy Map — butun strategik tizim bir sahifada',
          'Creative Brief — keyingi dizayn, marketing va kommunikatsiya qarorlari uchun kompas',
          'Biznes diagnostikasi va bozor tendensiyalari tahlili',
          'Raqobatchilar tahlili va bo‘sh strategik pozitsiyalarni aniqlash',
          'Auditoriya segmentlari va JTBD ehtiyojlar tahlili',
          'Positioning formulasi, Value Proposition va asoslangan farqlanish',
          'Brand Essence, Brand Personality va asosiy Messaging ustunlari',
        ],
        benefit: 'Marketing, sotuv va dizayn bitta yo‘nalishda ishlaydi. 48 million so‘m taqdimot uchun emas — kompaniyaning keyingi brend qarorlariga asos bo‘ladigan strategik tizim uchun.',
        audience: 'Kompaniya asoschilari, CEO, marketing rahbarlari, yangi brend yoki rebranding qilayotgan bizneslar',
      },
      {
        id: 'naming',
        cta: 'Neyming bo‘yicha maslahat',
        name: "Neyming — nom ishlab chiqish",
        price: '10 000 000',
        duration: '10 kun',
        lead: "Biznesingizga mos, esda qoladigan nom va uning tanlash asosini ishlab chiqamiz.",
        deliverables: [
          'Biznesingizga mos professional nom',
          'Nomning strategik izohi — nega aynan shu nom',
          'Raqobatchilar tahlili va ular nomlari bilan o‘xshashlik tekshiruvi',
          '.uz va .com domen, Telegram va Instagram username tekshiruvi',
          'O‘zbekiston bo‘yicha patent/trademark tekshiruvi',
          '3 ta bepul tahrir',
        ],
        benefit: "Biznesingizga mos nom, tanlash izohi va mavjudlik tekshiruvlarini olasiz. Ro‘yxatdan o‘tkazish alohida xizmat.",
        audience: 'Yangi biznes ochayotgan yoki hozirgi nomi ishlamayotganlar uchun',
        note: "Nom tanlashda domen, ijtimoiy tarmoq va tovar belgisi bo‘yicha mavjudlik hisobga olinadi.",
        proof: {
          label: 'Biz ishlab chiqqan nomlar',
          items: [
            'Savod', 'Fidda', 'Shirona', 'Belif', 'Unvan', 'Parfino', 'Enros', 'Revo', 'Petron', 'Estem',
            'Zayyan', 'Mercato', 'Geonest', 'Rutera', 'Sofmir', 'Arfadel', 'Melamus', 'Polentra', 'Viton',
          ],
        },
      },
      {
        id: 'logo',
        cta: 'Logotip bo‘yicha maslahat',
        name: "Logotip",
        price: '8 000 000',
        duration: '7 kun',
        lead: 'Kichkina ekranda ham, katta bannerda ham bir xil ishlaydigan belgi.',
        deliverables: [
          '3 ta konsepsiya, tanlanganini oxirigacha sayqallaymiz',
          'Barcha formatlar: AI, EPS, SVG, PDF, PNG',
          'Rangli, oq-qora va bitta rangdagi versiyalar',
          'Gorizontal, vertikal va ixcham (ikonka) variantlari',
          'Minimal o‘lcham va bo‘sh joy qoidalari',
        ],
        benefit: "Turli o‘lcham va formatdagi tayyor logotip fayllari ishlatishni osonlashtiradi.",
        audience: 'Logosi yo‘q yoki eskirgan, zamonaviy ko‘rinmayotgan biznes uchun',
      },
      {
        id: 'visual-identity',
        cta: 'Firma uslubi bo‘yicha maslahat',
        name: "Firma uslubi",
        price: '18 000 000',
        duration: '10 kun',
        lead: 'Logotip — bitta belgi. Firma uslubi — ranglar, shriftlar va grafik elementlarning turli materiallarda bir xil ishlashi.',
        deliverables: [
          'Rang palitrasi (Pantone, CMYK, RGB, HEX)',
          'Shrift tizimi: sarlavha, matn, urg‘u',
          'Grafik elementlar va patternlar',
          'Foto va rasm uslubi',
          '10 dan ortiq tashuvchi maketi: vizitka, blank, konvert, forma, banner, ijtimoiy tarmoq shablonlari',
        ],
        benefit: "Ranglar, shriftlar va maketlar turli materiallarda bir xil ko‘rinish yaratishga yordam beradi.",
        audience: 'Logosi bor, lekin har joyda har xil ko‘rinayotgan biznes uchun',
      },
      {
        id: 'brandbook',
        cta: 'Brendbuk bo‘yicha maslahat',
        name: "Brendbuk — qo‘llash qoidalari",
        price: '24 000 000',
        duration: '7 kun',
        lead: 'Brendingiz qoidalari bitta hujjatda. Yangi dizayner kelsa ham tizim buzilmaydi.',
        deliverables: [
          '60 dan ortiq sahifali PDF qo‘llanma',
          'Logoni ishlatish va ishlatmaslik qoidalari (xato misollari bilan)',
          'Ranglar va tipografika to‘liq spetsifikatsiyasi',
          'Barcha tashuvchilar bo‘yicha tayyor maketlar',
          'Brend tili va murojaat uslubi (tone of voice)',
        ],
        benefit: 'Brendingiz odamga emas, qoidaga bog‘lanadi. Dizayner ketsa ham, yangi xodim kelsa ham brend o‘sha-o‘sha qoladi.',
        audience: 'Jamoasi o‘sayotgan, bir nechta dizayner va tipografiya bilan ishlaydiganlar uchun',
        note: 'Visual identity bilan birga olinsa, ikkalasi bitta tizim sifatida ishlanadi.',
      },
    ],
  },
  {
    title: 'Qadoq',
    intro: 'Do‘kon javonida mahsulotingizni qo‘lga oldiradigan qadoq.',
    items: [
      {
        id: 'packaging',
        cta: 'Qadoq bo‘yicha maslahat',
        name: "Qadoq dizayni (1 mahsulot turi)",
        price: '12 000 000',
        duration: '7 kun',
        lead: 'Bitta mahsulot uchun to‘liq qadoq dizayni — tipografiyaga tayyor holda.',
        deliverables: [
          'Qadoq dizayni va javondagi ko‘rinishi hisobga olinadi',
          'Dieline — texnik chizma bilan birga',
          '3D vizualizatsiya (taqdimot va marketplace uchun)',
          'Shtrix-kod, tarkib, muddat va belgilarning to‘g‘ri joylashuvi',
          'Tipografiyaga topshirishga tayyor fayllar',
        ],
        benefit: "Qadoq mahsulotni ajratib ko‘rsatishga va uning ma’lumotlarini tushunarli berishga yordam beradi.",
        audience: 'Do‘kon, marketplace yoki tarmoqqa chiqayotgan ishlab chiqaruvchilar uchun',
      },
      {
        id: 'packaging-extra',
        cta: 'Qadoq bo‘yicha maslahat',
        name: "Har qo‘shimcha mahsulot turi",
        price: '4 000 000 dan',
        duration: '+3 kun',
        lead: 'Birinchi qadoq tayyor bo‘lgach, qolgan mahsulotlar arzonroq.',
        deliverables: [
          'Bir xil tizimda, lekin har mahsulotga moslashtirilgan',
          'Ta’m, hajm va turlarni ajratib turadigan yechim',
          'Tayyor dieline va tipografiya fayllari',
        ],
        benefit: 'Butun liniyangiz javonda bitta oila bo‘lib turadi — bittasini olgan xaridor qolganini ham taniydi.',
        audience: 'Bir nechta mahsulot turi bor ishlab chiqaruvchilar uchun',
        note: 'Aniq narx qadoq turining murakkabligiga qarab belgilanadi.',
      },
    ],
  },
  {
    title: 'Huquqiy himoya',
    intro: 'Nom sizniki bo‘lishi uchun uni ro‘yxatdan o‘tkazish kerak. Shu ishni ham biz qilamiz.',
    items: [
      {
        id: 'trademark-search',
        cta: 'Patent bo‘yicha maslahat',
        name: 'Patent tekshiruvi',
        price: '880 000',
        duration: '1 ish kuni',
        lead: 'Nomingiz band emasligini oldindan bilib oling — bu eng arzon xavfsizlik choralari.',
        deliverables: [
          'Rasmiy bazadan to‘liq tekshiruv',
          'O‘xshash belgilar ro‘yxati va xavf darajasi',
          'Ro‘yxatdan o‘tish ehtimoli bo‘yicha xulosa',
          'Sizga qaysi sinflar kerakligini o‘zimiz aniqlab beramiz',
        ],
        benefit: "O‘xshash nomlar va ro‘yxatdan o‘tish xavflari haqida xulosa olasiz. Bu ro‘yxatdan o‘tish kafolati emas.",
        audience: 'Nomni tanlagan, lekin hali ro‘yxatdan o‘tkazmaganlar uchun',
        note: 'Narx bitta sinf uchun. Naming xizmatiga bu tekshiruv allaqachon kiritilgan.',
        addon: { label: 'Har qo‘shimcha sinf', price: '+440 000 so‘m' },
      },
      {
        id: 'trademark-standard',
        cta: 'Patent bo‘yicha maslahat',
        name: 'Patent (oddiy)',
        price: '5 000 000',
        duration: '7 oy',
        lead: 'Tovar belgisini ro‘yxatdan o‘tkazish — odatdagi tartibda.',
        deliverables: [
          'Hujjatlar to‘liq tayyorlanadi va topshiriladi',
          'Sinflar to‘g‘ri tanlanadi',
          'Jarayon oxirigacha kuzatib boriladi',
          'Guvohnoma qo‘lingizga topshiriladi',
        ],
        benefit: "Ro‘yxatdan o‘tkazish uchun hujjatlar tayyorlanadi va jarayon kuzatiladi. Qaror ekspertiza natijasiga bog‘liq.",
        audience: 'Shoshilmayotgan, lekin nomini himoyalamoqchi bo‘lganlar uchun',
      },
      {
        id: 'trademark-express',
        cta: 'Patent bo‘yicha maslahat',
        name: 'Patent (tezkor)',
        price: '7 000 000',
        duration: '20–40 kun',
        lead: 'Xuddi shu ish, lekin tezlashtirilgan tartibda.',
        deliverables: [
          'Oddiy patentdagi barcha ishlar',
          'Tezlashtirilgan ekspertiza',
          'Muddat 7 oydan 20–40 kunga qisqaradi',
        ],
        benefit: "Tezlashtirilgan tartibda ariza tayyorlash va jarayonni kuzatish. Yakuniy muddat rasmiy jarayonga bog‘liq.",
        audience: 'Tender, marketplace yoki eksport muddati siqib turganlar uchun',
      },
    ],
  },
  {
    title: 'Targeting reklama',
    intro: 'Reklamani sozlash va har oy boshqarish. Reklama byudjeti alohida to‘lanadi.',
    items: [
      {
        id: 'targeting-standard',
        cta: 'Targeting bo‘yicha maslahat',
        name: 'Targeting — Standart',
        price: '3 600 000',
        duration: '1 oy',
        lead: 'Bitta platformada reklamani sozlaymiz va bir oy davomida boshqaramiz.',
        deliverables: [
          '1 ta platforma: Instagram va Facebook, Telegram Ads, Google va YouTube, TikTok yoki ChatGPT Ads',
          'Reklama kabineti va kampaniyalarni sozlash',
          'Auditoriya tanlash va kundalik boshqaruv',
          'Piksel va konversiya kuzatuvi',
          'Oyiga 1 marta hisobot',
        ],
        benefit: 'Reklama puli qayerga ketgani va nechta ariza kelgani raqamlarda ko‘rinadi.',
        audience: 'Reklamani bitta platformadan boshlayotgan biznes uchun',
        note: 'Narx bir oylik ish uchun. Reklama byudjeti va kreativlar (banner, video) tarifga kirmaydi.',
      },
      {
        id: 'targeting-premium',
        cta: 'Targeting bo‘yicha maslahat',
        name: 'Targeting — Premium',
        price: '6 000 000',
        duration: '1 oy',
        lead: 'Uchtagacha platformada reklamani birga yuritamiz va natijani tez-tez ko‘rsatamiz.',
        deliverables: [
          '3 tagacha platforma',
          'Standart tarifdagi barcha ishlar',
          'Piksel, hodisalar va analitikani to‘liq sozlash',
          '2 haftada 1 marta hisobot',
        ],
        benefit: 'Qaysi platforma arzonroq ariza berayotganini solishtirib, byudjetni o‘sha yerga yo‘naltirasiz.',
        audience: 'Bir nechta platformada reklama berayotgan biznes uchun',
        note: 'Narx bir oylik ish uchun. Reklama byudjeti va kreativlar (banner, video) tarifga kirmaydi.',
      },
      {
        id: 'targeting-vip',
        cta: 'Targeting bo‘yicha maslahat',
        name: 'Targeting — VIP',
        price: '8 400 000',
        duration: '1 oy',
        lead: 'Barcha platformalarda reklamani to‘liq boshqaramiz, hisobot har hafta.',
        deliverables: [
          'Barcha 5 platforma: Instagram va Facebook, Telegram Ads, Google va YouTube, TikTok, ChatGPT Ads',
          'Premium tarifdagi barcha ishlar',
          'Har hafta hisobot',
        ],
        benefit: 'Har hafta raqamlarni ko‘rib, qarorni tez qabul qilasiz.',
        audience: 'Reklamaga katta byudjet ajratadigan va barcha kanallarda ko‘rinmoqchi bo‘lgan biznes uchun',
        note: 'Narx bir oylik ish uchun. Reklama byudjeti va kreativlar (banner, video) tarifga kirmaydi.',
      },
    ],
  },
];

/** Ekspert tekshiruv (`/expert-tekshiruv`) — narx va muddat shu yozuvdan olinadi. */
export const EXPERT_CHECK_SERVICE: Service = SERVICE_GROUPS
  .flatMap((group) => group.items)
  .find((item) => item.id === 'trademark-search')!;

/** Brand Strategy (`/brand-strategy`) — narx shu yozuvdan olinadi. */
export const BRAND_STRATEGY_SERVICE: Service = SERVICE_GROUPS
  .flatMap((group) => group.items)
  .find((item) => item.id === 'brand-strategy')!;

export const PACKAGES = getPackages('uz');

export const FAQS = [
  {
    q: 'Nega 8 mln, Instagramda 500 mingga logo qilishadi-ku?',
    a: "Logotip narxiga uchta konsepsiya, tanlangan yo‘nalishni sayqallash, turli format va versiyadagi fayllar hamda qo‘llash qoidalari kiradi. Tovar belgisi tekshiruvi va ro‘yxatdan o‘tkazish alohida xizmatlar.",
  },
  {
    q: 'Yoqmasa nima bo‘ladi?',
    a: 'Birdan tayyor ishni ko‘rmaysiz. Avval 3 ta yo‘nalish ko‘rsatamiz, bittasini siz tanlaysiz — shundan keyingina sayqallashga o‘tamiz. Siz tasdiqlamaguningizcha keyingi bosqich boshlanmaydi. Tanlangan yo‘nalish bo‘yicha tahrirlar ham kiritiladi.',
  },
  {
    q: 'Mendan nima talab qilinadi, qancha vaqtimni oladi?',
    a: 'Boshida bir marta brif — 40–60 daqiqa suhbat yoki savollarga javob. Keyin har bosqichda taqdimotni ko‘rib, fikr bildirasiz: odatda 2–3 marta, har biri yarim soatdan oshmaydi. Qolgan ishni biz qilamiz.',
  },
  {
    q: 'To‘lovni bo‘lib to‘lasam bo‘ladimi?',
    a: 'Ha, to‘lov ikki bosqichda: 50% shartnoma imzolanganda, 50% loyiha topshirilganda. Ya‘ni yarmini oldindan, yarmini natijani ko‘rgach to‘laysiz.',
  },
  {
    q: 'Patent chiqmay qolsa-chi?',
    a: 'Shuning uchun ariza topshirishdan oldin rasmiy bazadan tekshiruv o‘tkazamiz va xavf darajasini aytamiz. Xavf yuqori bo‘lsa, ochig‘ini aytamiz va nomni o‘zgartirishni taklif qilamiz — pulingizni bilib turib xavfga tikmaymiz.',
  },
];

export const WHY_US = [
  {
    title: 'Shartnoma va rasmiy to‘lov',
    desc: 'Ish shartnoma asosida boshlanadi: muddat, hajm va topshiriladigan fayllar yozib qo‘yiladi. Yo‘qolib qoladigan odam emassiz — yuridik shaxs bilan ishlaysiz.',
  },
  {
    title: 'Patent ham biz tomondan',
    desc: "Patent tekshiruvi va ro‘yxatdan o‘tkazish alohida xizmat sifatida tanlanadi. Dizayn narxiga avtomatik qo‘shilmaydi.",
  },
  {
    title: 'Tizimli jarayon va ichki nazorat',
    desc: "Har loyiha brif, tahlil, konsepsiya va topshirish bosqichlaridan o‘tadi. Qarorlar taqdimot va tasdiq bilan yuradi.",
  },
  {
    title: 'Fayllar sizda qoladi',
    desc: 'Barcha manba fayllar va qoidalar sizga topshiriladi. Bizdan ketsangiz ham brendingiz ishlayveradi — hech kimga bog‘lanib qolmaysiz.',
  },
];

export const GUARANTEES = [
  'Shartnoma: muddat, hajm va topshiriladigan fayllar oldindan yoziladi',
  'Siz tasdiqlamaguningizcha keyingi bosqichga o‘tmaymiz',
  'Konsepsiya bittada emas — 3 ta yo‘nalishdan tanlaysiz',
  'Naming bo‘yicha 3 ta bepul tahrir kiritiladi',
  'To‘lov bosqichma-bosqich: natijani ko‘rib borib to‘laysiz',
];

export const JOBS = [
  {
    pain: 'Mahsulotingiz raqobatchinikidan yaxshi, lekin xaridor javondan chiroyliroq qadoqni oladi.',
    gain: "Mahsulotni ajratib ko‘rsatadigan va ma’lumotlarini tushunarli beradigan qadoq.",
  },
  {
    pain: '“Sifatimiz yuqori” deysiz, lekin ko‘rinishi arzon. Shuning uchun arzon narxga rozi bo‘lasiz.',
    gain: "Mahsulot sifati va biznes yo‘nalishiga mos vizual ko‘rinish.",
  },
  {
    pain: 'Har safar boshqa dizayner, har safar boshqa rang. Odam o‘n marta ko‘rsa ham esda qolmaydi.',
    gain: "Har xil reklama va materiallarda bir xil rang, shrift va uslub.",
  },
  {
    pain: 'Nomingiz ro‘yxatdan o‘tmagan. Bir kun kelib “bu nom bizniki” degan xat kelishi mumkin.',
    gain: "Tovar belgisi bo‘yicha tekshiruv va ro‘yxatdan o‘tkazish jarayonida yordam.",
  },
];

export const PROCESS_STEPS = [
  { title: 'Brif va tahlil', desc: 'Biznesingizni, raqobatchilaringizni, auditoriyangizni o‘rganamiz' },
  { title: 'Konsepsiya', desc: '3 ta yo‘nalish taqdim etamiz, bittasini tanlaysiz' },
  { title: 'Ishlab chiqish', desc: 'Tanlangan yo‘nalish sayqallanadi' },
  { title: 'Topshirish', desc: 'Barcha fayllar va hujjatlar qo‘lingizda' },
];

export const PRICE_FACTORS = [
  'Mahsulot turlari soni',
  'Patent klasslari soni',
  'Tashuvchilar soni (vizitka, banner, forma va boshqalar)',
  'Muddat — tezkor bajarish +50%',
];

export const uz: SalesContent = {
  serviceGroups: SERVICE_GROUPS,
  packages: PACKAGES,
  faqs: FAQS,
  whyUs: WHY_US,
  guarantees: GUARANTEES,
  jobs: JOBS,
  processSteps: PROCESS_STEPS,
  priceFactors: PRICE_FACTORS,
  ui: {
    currency: 'so‘m',
    stats: { experience: 'aniq bosqich', clients: 'bo‘lib to‘lash', projects: 'oldindan to‘lov' },
    payment: {
      contract: 'Shartnoma imzolanganda',
      delivery: 'Loyiha topshirilganda',
    },
    notSure: 'Aniq emas — maslahat kerak',
    eyebrows: {
      prices: 'Narxlar', task: 'Vazifa', services: 'Xizmatlar', process: 'Jarayon',
      factors: 'Omillar', packages: 'Paketlar', trust: 'Ishonch', difference: 'Farq',
      faq: 'Savollar', talk: 'Suhbat',
    },
    hero: {
      pre: 'Narxlarimiz', hi: 'ochiq',
      sub: 'Hamma uchun birdek, shaffof ishlaymiz. Narxni ham yashirmaymiz, ishni ham.',
    },
    jobs: {
      pre: 'Biz aslida nimani', hi: 'hal qilamiz',
      sub: 'Mijoz bizga logo uchun kelmaydi. Mijoz bozorda jiddiy qabul qilinishi va narxini oqlay olishi uchun keladi.',
      now: 'Hozir', withUs: 'Biz bilan',
    },
    services: {
      pre: 'Bittalab', hi: 'olish',
      sub: 'Hammasi birdan kerak emas. Hozir nima kerak bo‘lsa, shuni olasiz — har bir xizmat o‘zicha to‘liq ish va oxirida sizga tayyor fayllar topshiriladi.',
      note: 'Narxlar xizmat uchun. Davlat bojlari alohida to‘lanadi.',
      showcase: 'Brendbuklarimizdan lavhalar', cases: 'Shu xizmat bo‘yicha ishlarimiz',
      price: 'Narx', duration: 'Muddat', audience: 'Kimga', details: 'Batafsil',
      deliverables: 'Nima olasiz', benefit: 'Bu sizga nima beradi',
    },
    process: { pre: 'Qanday', hi: 'ishlaymiz', paymentTitle: 'To‘lov bosqichlari' },
    factors: { pre: 'Narxga nima', hi: 'ta’sir qiladi' },
    packages: {
      pre: 'Bir nechtasi kerakmi? Paket', hi: 'arzonroq',
      sub: 'Xizmatlarni alohida-alohida olgandan ko‘ra paket bilan olsangiz, ham arzonroq chiqadi, ham hammasi bitta tizim bo‘lib ishlanadi.',
      separate: { pre: 'Alohida olinsa', mid: '—', suf: 'tejaysiz' },
      cta: 'Paket bo‘yicha maslahat',
      note: 'Muddat dizayn ishlari uchun. Patent guvohnomasi rasmiy tartibda alohida muddatda chiqadi.',
    },
    trust: { pre: 'Biz bilan', hi: 'ishlaganlar' },
    difference: { pre: 'Nega arzon dizayner', hi: 'emas', guaranteesTitle: 'Xavfingizni kamaytirish uchun' },
    faq: { pre: 'Ko‘p so‘raladigan', hi: 'savollar' },
    cta: {
      pre: 'Qaysi paket sizga to‘g‘ri kelishini', hi: 'bilmayapsizmi?',
      sub: '20 daqiqalik bepul suhbatda aytamiz. Sotmaymiz — maslahat beramiz.',
      button: 'Suhbatga yozilish',
    },
    footnote: 'Narxlar 2026 yil sentyabr holatiga. Yakuniy narx loyiha hajmiga qarab aniqlanadi.',
    modal: {
      title: 'Ariza qoldirish',
      titleDone: 'Rahmat!',
      desc: 'Ism va telefon raqamingizni qoldiring, o‘zimiz aloqaga chiqamiz.',
      descDone: 'Tez orada siz bilan bog‘lanamiz.',
      close: 'Yopish',
      name: 'Ism',
      namePlaceholder: 'Ismingiz',
      phone: 'Telefon *',
      phonePlaceholder: '+998 90 123 45 67',
      service: 'Xizmat',
      servicesLabel: 'Qaysi xizmatlar kerak?',
      multiSelectHint: 'Bir nechtasini tanlash mumkin',
      selectedPrefix: 'Tanlangan',
      submit: 'Yuborish',
      sending: 'Yuborilmoqda…',
      phoneError: 'Telefon raqamini to‘g‘ri kiriting',
      submitError: 'Xatolik yuz berdi. Qayta urinib ko‘ring.',
      packageSuffix: 'paket',
    },
  },
};
