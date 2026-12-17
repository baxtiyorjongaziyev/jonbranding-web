import { BRAND_STRATEGY_SERVICE } from '@/lib/sales-content';

export const SOURCE = 'brand_strategy_page';
export const PRICE = `${BRAND_STRATEGY_SERVICE.price} so‘m`;
export const PRICE_VALUE = Number(BRAND_STRATEGY_SERVICE.price.replace(/\D/g, ''));

export const h2Style = {
  fontSize: 'clamp(28px, 4vw, 44px)',
  letterSpacing: '-0.03em',
  lineHeight: 1.1,
} as const;

export const mono = {
  fontFamily: 'var(--font-mono), "JetBrains Mono", monospace',
  letterSpacing: '0.12em',
} as const;

export interface DeliverableItem {
  num: string;
  title: string;
  subtitle: string;
  details: string[];
  result?: string;
  formula?: string;
  contrast?: { left: string; right: string };
  layers?: { label: string; question: string }[];
}

export function getBrandStrategyDetails(t: (copy: string) => string) {
const DELIVERABLES: DeliverableItem[] = [
  {
    num: '01',
    title: t('Biznes diagnostikasi'),
    subtitle: t('Kompaniya realiyatini ichidan o‘rganamiz'),
    details: [
      t('Biznes modeli va daromad mexanikasi'),
      t('Mahsulot va xizmatlar portfeli'),
      t('Asosiy daromad manbalari'),
      t('Kompaniyaning uzoq muddatli maqsadlari'),
      t('Hozirgi to‘siqlar va muammolar'),
      t('Kelajakdagi rivojlanish yo‘nalishi'),
    ],
    result: t('Strategiya biznes realiyatidan ajralib qolmaydi.'),
  },
  {
    num: '02',
    title: t('Bozor tahlili'),
    subtitle: t('Kategoriya dinamikasi va imkoniyatlar'),
    details: [
      t('Biznes faoliyat yuritadigan kategoriya chegaralari'),
      t('Bozor qanday mantiqda ishlaydi'),
      t('Asosiy tendensiyalar va o‘zgarishlar'),
      t('Kategoriyaning yozilmagan qoidalari'),
      t('Raqobatchilar e’tibordan chetda qoldirgan bo‘sh imkoniyatlar'),
    ],
    result: t('Bozorda qaysi yo‘nalish ochiqligi aniq ko‘rinadi.'),
  },
  {
    num: '03',
    title: t('Raqobatchilar tahlili'),
    subtitle: t('Raqobat maydonini xaritalash'),
    details: [
      t('Kimlar bilan to‘g‘ridan-to‘g‘ri va bilvosita raqobat qilasiz'),
      t('Ular bozorda nima va’da qiladi'),
      t('Qanday positioning va narx modelidan foydalanadi'),
      t('Kimga murojaat qiladi va qanday gapiradi'),
      t('Nimasi bilan farqlanadi yoki bir xil ko‘rinadi'),
      t('Bozorda qaysi pozitsiyalar band qilingan'),
    ],
    result: t('“Hamma kabi” positioningdan chiqish.'),
  },
  {
    num: '04',
    title: t('Auditoriya segmentlari'),
    subtitle: t('Demografiyadan chuqurroq: JTBD yondashuvi'),
    details: [
      t('Oddiy “25–45 yosh erkak va ayollar” bilan cheklanmaymiz'),
      t('Xarid vaziyati va iste’mol konteksti'),
      t('Mijoz hal qilmoqchi bo‘lgan asosiy muammo'),
      t('Ichki ehtiyoj va motivatsiya'),
      t('Xarid oldidagi qo‘rquv va to‘siqlar'),
      t('Mijoz tanlaydigan alternativalar'),
      t('Yakuniy qaror qabul qilish mezonlari (JTBD)'),
    ],
    result: t('Mijoz qaysi vaziyatda aynan sizni tanlashi aniq bo‘ladi.'),
  },
  {
    num: '05',
    title: t('Category'),
    subtitle: t('Mijoz ongida qaysi javonga joylashasiz?'),
    details: [
      t('Mijoz bizni qaysi kategoriya vakili sifatida qabul qilishi kerak?'),
      t('Kategoriyani qayta belgilash yangi qiymat yaratadi'),
      t('Kategoriya mijoz kutuvini va narx mezonini shakllantiradi'),
    ],
    contrast: {
      left: t('“Dizayn studiyasi”'),
      right: t('“Biznes uchun branding agentligi”'),
    },
    result: t('Bu ikki tushuncha butunlay boshqacha narx va ishonch talab qiladi.'),
  },
  {
    num: '06',
    title: t('Positioning'),
    subtitle: t('Eng muhim strategik blok'),
    details: [
      t('Formula: Kim uchun + qaysi muammoni + qanday farqli usulda hal qilamiz'),
      t('Bu reklama slogani emas — bu kompaniyaning ichki strategik yo‘nalishi'),
    ],
    formula:
      t('[Auditoriya] uchun [Brend] — [kategoriya], u [asosiy qiymat] beradi, chunki [ishonish uchun sabab].'),
    result: t('Ichki strategik yo‘nalish kompaniyadagi har bir xodim uchun bitta bo‘ladi.'),
  },
  {
    num: '07',
    title: t('Value Proposition'),
    subtitle: t('Qiymatning uchta qatlami'),
    details: [t('Mijozga taklif qilinadigan foyda faqat bitta sathda bo‘lmasligi kerak.')],
    layers: [
      { label: t('Functional benefit'), question: t('Mijoz amalda nima oladi?') },
      { label: t('Emotional benefit'), question: t('Mijoz o‘zini qanday his qiladi?') },
      { label: t('Business benefit'), question: t('Bu mijozning biznesiga yoki hayotiga nima beradi?') },
    ],
    result: t('Mijoz narxni emas, oladigan qiymatni ko‘radi.'),
  },
  {
    num: '08',
    title: t('Differentiation'),
    subtitle: t('“Sifatli xizmat” farqlanish emas'),
    details: [
      t('Farqlanish quyidagilardan kelib chiqishi mumkin: metod, expertise, specialization, mahsulot modeli, jarayon, texnologiya, kategoriya yoki ishonchli proof.'),
      t('Quyidagilarni differentiation sifatida sotmaymiz: sifat, professional jamoa, individual yondashuv, hamyonbop narx — agar ularning isbotlangan real asosi bo‘lmasa.'),
    ],
    result: t('Raqobatchi nusxa ko‘chira olmaydigan asos paydo bo‘ladi.'),
  },
  {
    num: '09',
    title: t('Reason to Believe (RTB)'),
    subtitle: t('Mijoz nima uchun bu va’daga ishonishi kerak?'),
    details: [
      t('Tadbirkorlik va sohadagi real tajriba'),
      t('Amalga oshirilgan case’lar va o‘lchanadigan natijalar'),
      t('Mualliflik yoki tasdiqlangan metodologiya'),
      t('Ishlab chiqarish quvvati yoki texnologik ustunlik'),
      t('Sertifikatlar, patentlar va yuridik kafolatlar'),
      t('Haqiqiy raqamlar va faktlar'),
    ],
    result: t('Va’da havoda qolmaydi — uning orqasida mustahkam isbot turadi.'),
  },
  {
    num: '10',
    title: t('Brand Essence'),
    subtitle: t('Brendni bitta markaziy g‘oyaga keltirish'),
    details: [
      t('Katta savol: Brenddan barcha tashqi elementlarni olib tashlasak, markazda qanday g‘oya qoladi?'),
      t('Brand Essence slogan emas. Bu keyingi barcha qarorlar uchun filtr:'),
      t('Naming → Visual Identity → Messaging → Marketing'),
    ],
    result: t('Yillar davomida eskirmaydigan mustahkam yadro.'),
  },
  {
    num: '11',
    title: t('Brand Personality'),
    subtitle: t('Brend xarakteri va nutq chegaralari'),
    details: [
      t('Brend xarakterini aniqlaymiz: dadil, ekspert, zamonaviy, samimiy yoki vazmin.'),
      t('Faqat sifatlar ro‘yxati bilan to‘xtamaymiz. Aniq chegaralarni belgilaymiz:'),
    ],
    contrast: {
      left: t('Biz qanday gapiramiz: aniq, faktlarga asoslangan, xotirjam va professional'),
      right: t('Biz qanday gapirmaymiz: balandparvoz, qo‘rqituvchi, bachkana yoki bo‘sh va’dalar bilan'),
    },
    result: t('Kompaniyaning barcha kommunikatsiyasida yagona ovoz yangraydi.'),
  },
  {
    num: '12',
    title: t('Messaging Pillars'),
    subtitle: t('Brend doimiy gapiradigan asosiy g‘oyalar'),
    details: [
      t('Asosiy ustunlar: muammo, yechim, farqlanish, isbot va natija.'),
      t('Bu tizim keyinchalik quyidagilar uchun poydevor bo‘ladi:'),
      t('Marketing kampaniyalari · Kontent rejasi · Sayt matnlari · Taqdimotlar · Sotuv skriptlari'),
    ],
    result: t('Marketing va sotuv har safar noldan velosiped ixtiro qilmaydi.'),
  },
];

const PROCESS_STEPS = [
  {
    num: '01',
    title: t('Founder / rahbar intervyusi'),
    desc: t('Biznesni rahbar nuqtai nazaridan tushunamiz: kelajak maqsadi, og‘riqli nuqtalar va ambitsiyalar.'),
  },
  {
    num: '02',
    title: t('Biznes diagnostikasi'),
    desc: t('Mahsulotlar, xizmatlar, daromad manbalari va operatsion realiyat chuqur o‘rganiladi.'),
  },
  {
    num: '03',
    title: t('Bozor va raqobatchilar'),
    desc: t('Kategoriya qoidalari, asosiy o‘yinchilar va ularning bo‘sh qolgan strategik pozitsiyalari tahlil qilinadi.'),
  },
  {
    num: '04',
    title: t('Auditoriya'),
    desc: t('Eng muhim mijoz segmentlari, ularning xarid konteksti va JTBD ehtiyojlari aniqlanadi.'),
  },
  {
    num: '05',
    title: t('Strategik gipotezalar'),
    desc: t('Positioning, value proposition va farqlanish bo‘yicha aniq strategik variantlar shakllantiriladi.'),
  },
  {
    num: '06',
    title: t('Strategiya taqdimoti'),
    desc: t('Asosiy strategik qarorlar rahbarga interaktiv muhokama va asoslar bilan taqdim etiladi.'),
  },
  {
    num: '07',
    title: t('Final hujjatlar'),
    desc: t('Yakuniy Brand Strategy Deck, Brand Strategy Map va Creative Brief to‘liq topshiriladi.'),
  },
];

const FAQS = [
  {
    q: t('Brand Strategy narxi qancha?'),
    a: t('Brand Strategy xizmati narxi 48 000 000 so‘m. Bu yuqori darajadagi B2B strategik xizmat bo‘lib, biznes diagnostikasi, bozor va raqobatchilar tahlili, positioning, value proposition, auditoriya xaritasi, Brand Strategy Deck, Strategy Map va Creative Brief’ni to‘liq o‘z ichiga oladi.'),
  },
  {
    q: t('Brand Strategy’dan keyin logo ham kiradimi?'),
    a: t('Yo‘q. Brand Strategy alohida strategik xizmat. Naming, Logo, Visual Identity, Brandbook va Packaging alohida xizmatlar hisoblanadi. Strategiya esa aynan shu xizmatlar noldan adashmasdan, to‘g‘ri yo‘nalishda ishlanishi uchun kompas vazifasini bajaradi.'),
  },
  {
    q: t('Brand Strategy bilan Brandbook farqi nima?'),
    a: t('Brand Strategy — brend bozorda kim bo‘lishini, kim uchun ishlashini va nima deyishini aniqlaydi (Direction). Brandbook esa tayyor bo‘lgan vizual tizimni qanday ishlatish va qanday qoidalarga amal qilishni belgilaydi (Rules). Strategiyasiz Brandbook shunchaki chiroyli qoidalar to‘plami bo‘lib qoladi.'),
  },
  {
    q: t('Brand Strategy marketing strategiyasimi?'),
    a: t('Yo‘q. Marketing strategiyasi qayerda, qachon va qaysi kanal orqali sotishni (media, byudjet, kampaniyalar) rejalashtiradi. Brand Strategy esa brend bozorda kim bo‘lishi, nima va’da qilishi va qanday farqlanishini belgilaydi. Marketing Brand Strategy bergan yo‘nalish asosida ishlaydi.'),
  },
  {
    q: t('Rahbar jarayonda qatnashishi kerakmi?'),
    a: t('Ha, albatta. Brand Strategy kompaniya kelajagiga taalluqli bo‘lgani uchun loyihada founder, CEO yoki yakuniy qaror qabul qiluvchi rahbarning ishtiroki shart. Boshlang‘ich chuqur intervyu va oraliq strategik gipotezalar aynan rahbar bilan muhokama qilinadi.'),
  },
  {
    q: t('Bizda allaqachon logo bor. Brand Strategy kerak bo‘ladimi?'),
    a: t('Ha, ko‘p holatlarda kerak bo‘ladi. Logo bo‘lishi — bozorda aniq o‘ringa ega bo‘lishni anglatmaydi. Agar marketing, sotuv va rahbariyat biznesni har xil tushuntirayotgan bo‘lsa, mavjud logo bo‘lsa ham Brand Strategy biznesning positioning’ini tartibga solib beradi.'),
  },
  {
    q: t('Qancha vaqt oladi?'),
    a: t('Loyihaning aniq muddati biznes ko‘lami, faoliyat yo‘nalishlari soni va tahlil qilinadigan bozor hajmiga qarab individual belgilanadi va shartnomada qat’iy qayd etiladi.'),
  },
];

return { DELIVERABLES, PROCESS_STEPS, FAQS };
}

export const { DELIVERABLES, PROCESS_STEPS, FAQS } = getBrandStrategyDetails(copy => copy);
