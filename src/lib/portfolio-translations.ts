import { CASE_TITLE_SEPARATOR, caseCategoryLabel, type CaseLang } from '@/lib/case-naming';
import type { PortfolioProject } from '@/lib/portfolio-fallbacks';

type TranslatedLang = Exclude<CaseLang, 'uz'>;

/**
 * Sanity'dagi keyslar tavsifi faqat o'zbekcha. Bu yerda ularning ru/en/zh tarjimasi (slug bo'yicha).
 * Faktlar faqat keysning o'zidan olinadi, tasdiqlanmagan natija yozilmaydi. Batafsil: docs/KEYS-NOMLARI.md.
 */
export const CASE_DESCRIPTIONS: Readonly<Record<string, Record<TranslatedLang, string>>> = {
  'agro-bravo': {
    ru: 'Реклама масла Bravo на автобусе: крупные упаковки на синем фоне, знак бренда и одна короткая фраза. Текст и продукт расположены ниже окон.',
    en: 'Bus advertising for Bravo butter: large packs on a blue field, the brand mark and one short line. Text and product sit below the windows.',
    zh: 'Bravo 黄油公交车身广告：蓝色底面上放大呈现产品包装，配以品牌标志和一句短语，文字与产品均位于车窗下方。',
  },
  arfadel: {
    ru: 'Айдентика парфюмерного бренда на основе монограммы «RR»: единый золотой стиль от этикетки флакона до витрины магазина.',
    en: 'Visual identity for a perfume brand built on an “RR” monogram: one golden style from the bottle label to the shop window.',
    zh: '以“RR”字母组合为核心的香水品牌视觉形象：从瓶身标签到店铺橱窗，统一的金色风格。',
  },
  'bekmarket-zayyan-naming-branding': {
    ru: 'Супермаркет Bekmarket получил новое имя — Zayyan. Мы разработали название, логотип и визуальный стиль и помогли с регистрацией имени.',
    en: 'The Bekmarket supermarket became Zayyan. We developed the new name, logo and visual style, and helped with registering the name.',
    zh: 'Bekmarket 超市更名为 Zayyan。我们完成了新名称、标志和视觉风格的设计，并协助名称注册。',
  },
  'belif-cafe-bakery': {
    ru: 'Фирменный стиль Belif Café & Bakery. Вывеску, стаканы для кофе и коробки для выпечки объединяют терракотовый и кремовый цвета.',
    en: 'Corporate identity for Belif Café & Bakery. Terracotta and cream tones unite the storefront sign, coffee cups and pastry boxes.',
    zh: 'Belif Café & Bakery 企业形象设计。赤陶色与奶油色将门头招牌、咖啡杯和糕点盒统一起来。',
  },
  beyaz: {
    ru: 'Знак из буквы «B», варианты логотипа и чёрно-белый фирменный стиль для магазина мужской одежды Beyaz.',
    en: 'A mark built from the letter “B”, logo variants and a black-and-white identity for the Beyaz menswear store.',
    zh: '为 Beyaz 男装店设计的字母“B”标志、多种标志版式以及黑白企业形象。',
  },
  'bodomchi-brend-aydentikasi': {
    ru: 'Айдентика бренда Bodomchi и брендбук: правила использования логотипа, цветовая палитра и фирменные шрифты.',
    en: 'Brand identity and brandbook for Bodomchi: logo usage rules, colour palette and corporate typefaces.',
    zh: '为 Bodomchi 打造的品牌形象与品牌手册：标志使用规范、配色方案和企业字体。',
  },
  boyarin: {
    ru: 'Ребрендинг и новый дизайн упаковки сливочного масла Boyarin 200 и 500 г: красный цвет, чистая композиция, жирность и вес видны сразу.',
    en: 'Rebranding and new packaging for Boyarin butter, 200 g and 500 g: red colour, a clean layout, fat content and weight visible at once.',
    zh: 'Boyarin 黄油（200 克与 500 克）品牌重塑与全新包装设计：红色主调、简洁构图，脂肪含量与重量一目了然。',
  },
  coloray: {
    ru: 'Этикетка для эмали Coloray: самое крупное слово — «ЭМАЛЬ», под ним цвет «СЕРАЯ». Серая полоса на белом фоне подсказывает оттенок краски.',
    en: 'Label for Coloray enamel paint: the word “ЭМАЛЬ” (enamel) is the largest, with the shade “СЕРАЯ” (grey) below. A grey stripe on white hints at the colour.',
    zh: 'Coloray 瓷漆标签设计：“ЭМАЛЬ”（瓷漆）字样最为醒目，下方标注“СЕРАЯ”（灰色），白底上的灰色条纹提示产品颜色。',
  },
  'den-aroma-brend-transformatsiyasi': {
    ru: 'Парфюмерный бренд «3 atirchi» стал Den Aroma: новое имя, стратегия и образ премиального бренда.',
    en: 'The perfume brand “3 atirchi” became Den Aroma: a new name, strategy and premium brand image.',
    zh: '香水品牌“3 atirchi”转型为 Den Aroma：全新名称、品牌战略与高端品牌形象。',
  },
  diletta: {
    ru: 'Фирменный стиль модного ателье на основе изящной монограммы «D» — в сочетании бордового и золотого.',
    en: 'Identity for a fashion atelier built around an elegant “D” monogram, in burgundy and gold.',
    zh: '为时装工作室打造的企业形象：以优雅的字母“D”花押为核心，酒红与金色相配。',
  },
  'doctor-dental': {
    ru: 'Обновление упаковки зубной пасты Doctor Dental 105 г: основу сохранили, а 4 вида получили свой цвет и рисунок.',
    en: 'Packaging refresh for Doctor Dental 105 g toothpaste: the familiar base stayed, and each of the 4 variants got its own colour and image.',
    zh: 'Doctor Dental 105 克牙膏包装升级：保留原有基础，4 款产品各有专属颜色与图案。',
  },
  'doctor-fresh': {
    ru: 'Doctor Fresh Professional: дизайн 6 флаконов бальзама, у каждого свой цвет и характер.',
    en: 'Doctor Fresh Professional: design of 6 hair balm bottles, each with its own colour and character.',
    zh: 'Doctor Fresh Professional：6 款护发素瓶身设计，每款都有自己的颜色与个性。',
  },
  'doctor-fresh-katalog': {
    ru: 'Каталог продукции для бренда по уходу за волосами Doctor Fresh: обложка, страницы разделов и страницы товаров.',
    en: 'Product catalogue for the Doctor Fresh hair care brand: cover, section pages and product pages.',
    zh: '为 Doctor Fresh 护发品牌设计的产品目录：封面、章节页与产品页。',
  },
  'doctor-herbal': {
    ru: 'Серия шампуней Doctor Herbal 700 мл: этикетки для 7 ароматов, у каждого свой цвет и фон.',
    en: 'Doctor Herbal 700 ml shampoo range: labels for 7 scents, each with its own colour and background.',
    zh: 'Doctor Herbal 700 毫升洗发水系列：7 种香型的标签设计，各有专属颜色与背景。',
  },
  enros: {
    ru: 'Название, логотип и фирменный стиль для магазина электротоваров, кабеля и стройматериалов.',
    en: 'Name, logo and corporate identity for a store selling electrical goods, cable and building materials.',
    zh: '为电气用品、电缆与建材商店打造的名称、标志和企业形象。',
  },
  'esviro-home': {
    ru: 'Экспортная линейка шампуней ESVIRO для Diamonds Diaz: вместо фруктов — редкие растительные ароматы: лаванда, шалфей, крапива и чеснок.',
    en: 'ESVIRO export shampoo range for Diamonds Diaz: unusual plant scents instead of fruit — lavender, sage, nettle and garlic.',
    zh: '为 Diamonds Diaz 设计的 ESVIRO 出口洗发水系列：以薰衣草、鼠尾草、荨麻和大蒜等独特植物香型取代果香。',
  },
  'esviro-perfume': {
    ru: 'Линейка шампуней ESVIRO Perfume Collection для Diamonds Diaz: четыре аромата в чёрных флаконах, у каждого свой цвет.',
    en: 'ESVIRO Perfume Collection shampoo range for Diamonds Diaz: four scents in black bottles, each with its own colour.',
    zh: '为 Diamonds Diaz 设计的 ESVIRO Perfume Collection 洗发水系列：黑色瓶身，四种香型，各有专属颜色。',
  },
  'esviro-spa': {
    ru: 'Линейка гелей для душа ESVIRO SPA THERAPY для Diamonds Diaz: четыре необычных аромата вместо привычных фруктовых.',
    en: 'ESVIRO SPA THERAPY shower gel range for Diamonds Diaz: four unusual scents instead of the familiar fruity ones.',
    zh: '为 Diamonds Diaz 设计的 ESVIRO SPA THERAPY 沐浴露系列：四种不寻常的香型，告别普通果香。',
  },
  'feel-it': {
    ru: 'Логотип для онлайн-платформы Feel It, которая готовит к SAT на английском языке. В знаке — рост, модульное обучение и скрытая буква «F».',
    en: 'Logo for Feel It, an online platform for SAT preparation in English. The mark combines growth, modular learning and a hidden letter “F”.',
    zh: '为英语 SAT 备考在线平台 Feel It 设计的标志：融合成长、模块化学习与隐藏的字母“F”。',
  },
  'fidda-by-sevara-kumush-brendi': {
    ru: 'Бренд серебряных украшений Sevara Silver стал FIDDA by Sevara: новое имя, ребрендинг и фирменный стиль.',
    en: 'The silver jewellery brand Sevara Silver became FIDDA by Sevara: a new name, rebranding and corporate identity.',
    zh: '银饰品牌 Sevara Silver 更名为 FIDDA by Sevara：全新名称、品牌重塑与企业形象。',
  },
  geonest: {
    ru: 'Название и айдентика для Geonest Engineering — компании в сфере инженерии, геологии и ландшафтного проектирования. В букве «G» — линии рельефа.',
    en: 'Name and identity for Geonest Engineering, a company in engineering, geology and landscape design. The letter “G” carries terrain contour lines.',
    zh: '为从事工程、地质与景观设计的 Geonest Engineering 打造的名称与品牌形象，字母“G”融入地形等高线。',
  },
  'jafiko-light-brend-identifikatsiyasi': {
    ru: 'Новый современный логотип и система фирменного стиля для бренда освещения Jafiko Light.',
    en: 'A new modern logo and corporate identity system for the Jafiko Light lighting brand.',
    zh: '为照明品牌 Jafiko Light 打造的现代标志与企业形象系统。',
  },
  macsfera: {
    ru: 'Логотип и фирменный стиль для магазина и сервиса техники Macsfera: линейный знак, форма, пакет, фасад, флаг, бейдж и кружка.',
    en: 'Logo and identity for the Macsfera electronics store and service centre: a linear mark, uniform, bag, storefront, flag, badge and mug.',
    zh: '为 Macsfera 电子产品商店与维修中心设计的标志和企业形象：线条标志、制服、购物袋、门面、旗帜、胸牌与马克杯。',
  },
  'marka-one': {
    ru: 'Логотип и брендбук для бренда мужской одежды Marka One: леопард в круге стоит рядом с названием на вывеске и над ним на футболке.',
    en: 'Logo and brandbook for the Marka One menswear brand: a leopard in a circle sits beside the name on the sign and above it on T-shirts.',
    zh: '为男装品牌 Marka One 设计的标志与品牌手册：圆形豹子图案在招牌上与名称并列，在 T 恤上则位于名称上方。',
  },
  'master-mould-logotip': {
    ru: 'Логотип на основе буквы «M» и фирменный стиль для производителя металлических пресс-форм Master Mould.',
    en: 'A logo based on the letter “M” and a corporate identity for Master Mould, a manufacturer of metal moulds.',
    zh: '为金属模具制造商 Master Mould 设计的字母“M”标志与企业形象。',
  },
  mercato: {
    ru: 'Логотип и фирменный стиль Mercato для пищевой отрасли: зелёный и жёлтый цвета на фургоне, воротах склада, коробках и пакетах.',
    en: 'Logo and identity for Mercato in the food industry: green and yellow across the van, warehouse gates, boxes and bags.',
    zh: '为食品行业品牌 Mercato 设计的标志与企业形象：绿黄配色应用于货车、仓库大门、纸箱与包装袋。',
  },
  muborak: {
    ru: 'Логотип и фирменный стиль клуба предпринимателей Muborak Club: солнце из букв «M» — от карты участника до тюбетейки и флага.',
    en: 'Logo and identity for Muborak Club, a club for entrepreneurs: a sun built from letters “M”, from the member badge to the skullcap and flag.',
    zh: '企业家俱乐部 Muborak Club 的标志与企业形象：由字母“M”组成的太阳，从会员证到花帽和旗帜。',
  },
  parfino: {
    ru: 'Парфюмерный магазин работал под именем чужого бренда. Мы придумали имя PARFINO, разработали логотип и айдентику и зарегистрировали товарный знак.',
    en: 'A perfume store was trading under another maker’s brand name. We named it PARFINO, designed the logo and identity, and registered the trademark.',
    zh: '这家香水店此前使用其他厂商的品牌名。我们为其设计了 PARFINO 名称、标志与视觉形象，并完成商标注册。',
  },
  'perfona-logotip-va-brending': {
    ru: 'Минималистичный логотип и современная визуальная система для ИТ-стартапа Perfona.',
    en: 'A minimalist logo and modern visual system for the IT startup Perfona.',
    zh: '为 IT 初创公司 Perfona 设计的极简标志与现代视觉系统。',
  },
  'petron-polymer-brendini-yaratish': {
    ru: 'Бренд для компании Petron Polymer с нуля: от названия и логотипа до фирменного стиля.',
    en: 'A brand built from scratch for Petron Polymer: from the name and logo to the corporate identity.',
    zh: '为 Petron Polymer 从零打造品牌：从命名、标志到企业形象。',
  },
  'prime-fit-brend-identikasi': {
    ru: 'Айдентика для фитнес-бренда Prime Fit: логотип соединяет силуэт бегуна, ступени и букву «P». Слоган — «Push. Power. Peak.»',
    en: 'Identity for the Prime Fit fitness brand: the logo joins a runner’s silhouette, steps and the letter “P”. Slogan: “Push. Power. Peak.”',
    zh: '为健身品牌 Prime Fit 打造的形象：标志融合跑者剪影、阶梯与字母“P”，口号为“Push. Power. Peak.”。',
  },
  'r-studio-brend-logotipi': {
    ru: 'Минималистичный премиальный логотип и визуальная система для R Studio — компании по организации свадеб и мероприятий.',
    en: 'A minimal premium logo and visual system for R Studio, a company that organises weddings and events.',
    zh: '为婚礼与活动策划公司 R Studio 设计的极简高端标志与视觉系统。',
  },
  rashmilk: {
    ru: 'Дизайн упаковки молока и сырков MIRO от Rash Milk. Каждый вкус сырка узнаётся отдельно, а вместе они выглядят одной семьёй.',
    en: 'Packaging design for MIRO milk and curd bars by Rash Milk. Each flavour stands out on its own, and together they look like one family.',
    zh: '为 Rash Milk 旗下 MIRO 牛奶与奶酪棒设计的包装：每种口味各具辨识度，放在一起又是统一的系列。',
  },
  revo: {
    ru: 'Название и дизайн упаковки для бренда подшипников. Каждый тип подшипника отличается цветом и рисунком на коробке.',
    en: 'Name and packaging design for a bearings brand. Each bearing type is told apart by the colour and image on its box.',
    zh: '为轴承品牌打造的名称与包装设计，每种轴承通过包装盒的颜色和图案加以区分。',
  },
  'rubi-gold': {
    ru: 'Знак в виде кольца с бриллиантом, узор и фирменный стиль для ювелирного бренда Rubi Gold в тёмно-красном и золотом.',
    en: 'A diamond ring mark, a pattern and a corporate identity for the Rubi Gold jewellery brand in deep red and gold.',
    zh: '为珠宝品牌 Rubi Gold 设计的钻戒标志、图案与企业形象，以深红与金色呈现。',
  },
  'rutera-brending-va-patent': {
    ru: 'Название, логотип, айдентика и брендбук для логистической компании Rutera. Имя прошло патентование.',
    en: 'Name, logo, identity and brandbook for the logistics company Rutera. The name has trademark protection.',
    zh: '为物流公司 Rutera 打造的名称、标志、品牌形象与品牌手册，名称已获商标保护。',
  },
  sarmilk: {
    ru: 'Логотип и фирменный стиль для производителя сливочного масла: единый образ от машин до упаковки.',
    en: 'Logo and corporate identity for a butter producer: one look from vehicles to packaging.',
    zh: '为黄油生产商设计的标志与企业形象：从车辆到包装，统一呈现。',
  },
  savod: {
    ru: 'Ребрендинг учебного центра Iyman Academy: по новым требованиям закона прежнее имя нельзя было рекламировать. Новое имя — SAVOD, логотип и стиль.',
    en: 'Rebranding of the Iyman Academy learning centre: new legal rules meant the old name could not be advertised. It became SAVOD, with a new logo and style.',
    zh: '教育中心 Iyman Academy 品牌重塑：因新法规限制，原名称无法用于广告，故更名为 SAVOD，并设计全新标志与视觉风格。',
  },
  shirona: {
    ru: 'Бренд кафе-пекарни из Самарканда: название, логотип с силуэтом портала Регистана, фирменный стиль, брендбук и патент.',
    en: 'A brand for a café and bakery in Samarkand: name, a logo hinting at the Registan portal, corporate identity, brandbook and trademark.',
    zh: '为撒马尔罕咖啡烘焙店打造的品牌：名称、融入雷吉斯坦拱门轮廓的标志、企业形象、品牌手册与商标。',
  },
  'sofmir-mebel-aksessuarlari-brendingi': {
    ru: 'Название, логотип и фирменный стиль для магазина мебельной фурнитуры Sofmir. Знак соединяет дверную ручку и букву «S».',
    en: 'Name, logo and identity for the Sofmir furniture hardware store. The mark joins a door handle and the letter “S”.',
    zh: '为家具五金店 Sofmir 打造的名称、标志与企业形象，标志将门把手与字母“S”合为一体。',
  },
  tomaris: {
    ru: 'Логотип со всадницей с мечом, фирменный стиль и брендбук на 65 страниц для супермаркета To\'maris: красный, чёрный, белый и национальный узор.',
    en: 'A logo with a sword-bearing horsewoman, identity and a 65-page brandbook for the To\'maris supermarket: red, black, white and a national pattern.',
    zh: '为 To\'maris 超市设计的持剑女骑士标志、企业形象与 65 页品牌手册：红、黑、白三色与民族纹样。',
  },
  'velzo-brend-tizimi': {
    ru: 'Система бренда для марки смазочных материалов Velzo: брендбук, правила логотипа, цвета и шрифты.',
    en: 'A brand system for the Velzo lubricants brand: brandbook, logo rules, colours and typefaces.',
    zh: '为润滑油品牌 Velzo 打造的品牌系统：品牌手册、标志规范、配色与字体。',
  },
  yasira: {
    ru: 'Фирменный стиль для магазина косметики, парфюмерии, средств ухода и товаров для дома.',
    en: 'Corporate identity for a store selling cosmetics, perfume, personal care and household goods.',
    zh: '为化妆品、香水、个人护理与家居用品商店打造的企业形象。',
  },
};

/** Kategoriya nomi ishni aniq aytmaydigan keyslar uchun Google sarlavhasi. */
const CASE_TITLES: Readonly<Record<string, Record<TranslatedLang, string>>> = {
  'doctor-fresh-katalog': {
    ru: 'Doctor Fresh — каталог продукции',
    en: 'Doctor Fresh — product catalogue',
    zh: 'Doctor Fresh — 产品目录',
  },
  'feel-it': {
    ru: 'Feel It — дизайн логотипа',
    en: 'Feel It — logo design',
    zh: 'Feel It — 标志设计',
  },
  revo: {
    ru: 'Revo — нейминг и дизайн упаковки',
    en: 'Revo — naming and packaging design',
    zh: 'Revo — 命名与包装设计',
  },
  sarmilk: {
    ru: 'Sarmilk — логотип и фирменный стиль',
    en: 'Sarmilk — logo and corporate identity',
    zh: 'Sarmilk — 标志与企业形象',
  },
};

/**
 * Sanity keysini ru/en/zh sahifaga moslaydi. O'zbekcha `metaTitle` va teglar tashlanadi: sarlavhani
 * `caseSeoTitle` kategoriyadan yasaydi, teg o'rnida ish turi turadi. Tarjimasi yo'q yangi keysda
 * tavsif o'zbekcha qoladi.
 */
export function localizePortfolioProject<T extends PortfolioProject>(project: T, lang: string): T {
  if (lang !== 'ru' && lang !== 'en' && lang !== 'zh') return project;
  const text = CASE_DESCRIPTIONS[project.slug]?.[lang];
  const title = CASE_TITLES[project.slug]?.[lang];
  const categoryLabel = caseCategoryLabel(project.category, lang);
  const tag = title?.split(CASE_TITLE_SEPARATOR)[1] ?? categoryLabel;
  return {
    ...project,
    // "Zayyan (sobiq Bekmarket)" kabi izohlar o'zbekcha.
    client: project.client?.includes('(') ? project.title : project.client,
    categoryLabel,
    tags: tag ? [tag] : [],
    metaTitle: title,
    description: text ?? project.description,
    metaDescription: text ?? project.metaDescription,
  };
}
