// ESVIRO Perfume Collection (Diamonds Diaz) keysini Sanity `portfolio` ga qo'shadi. Matn egasi tasdiqlagan (2026-12-21).
// node scripts/add-esviro-perfume-to-sanity.mts            — dry-run
// SANITY_TOKEN=... node scripts/add-esviro-perfume-to-sanity.mts --write
// Idempotent: _id = portfolio-esviro-perfume, createIfNotExists; slug bor bo'lsa o'tkaziladi.
import { addEsviroCase } from './lib/sanity-portfolio.mts';

await addEsviroCase({
  slug: 'esviro-perfume',
  title: 'ESVIRO Perfume Collection — qadoq dizayni',
  cover: '05_lineup.jpg', // 3:2
  gallery: ['01_sandalwood.jpg', '02_for_men.jpg', '03_for_women.jpg', '04_black_seed.jpg'],
  tags: ['qadoq dizayni', 'etiketka dizayni', 'shampun'],
  description: 'Diamonds Diaz uchun ESVIRO Perfume Collection shampun liniyasi: qora idishda to‘rtta hid.',
  body: [
    ['Vazifa', "ESVIRO liniyasiga hidi bilan ajralib turadigan shampunlar kerak edi. To‘rttasi rastada bir-biridan farq qilib, bitta brend bo‘lib ko‘rinishi lozim edi."],
    ['Yechim', "To‘rttasiga qora idish tanladik. Har bir hidga bitta rang berdik: yashil, ko‘k, pushti, oltin. Hidni ingichka chiziqli rasm bilan ko‘rsatdik. Etiketka tartibini hammasida bir xil qildik."],
    ['Natija', "Hidni rangidan topish oson, to‘rttasi birga bitta oila bo‘lib turadi: Sandalwood, For Men, For Women, Black Seed."],
  ],
});
