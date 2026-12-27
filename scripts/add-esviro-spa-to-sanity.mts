// ESVIRO Spa (Diamonds Diaz) keysini Sanity `portfolio` ga qo'shadi. Matn egasi tasdiqlagan (2026-12-15).
// node scripts/add-esviro-spa-to-sanity.mts            — dry-run
// SANITY_TOKEN=... node scripts/add-esviro-spa-to-sanity.mts --write
// Idempotent: _id = portfolio-esviro-spa, createIfNotExists; slug bor bo'lsa o'tkaziladi.
import { addEsviroCase } from './lib/sanity-portfolio.mts';

await addEsviroCase({
  slug: 'esviro-spa',
  title: 'ESVIRO Spa — qadoq dizayni',
  cover: '05_lineup.jpg',
  gallery: ['01_ocean.jpg', '02_paradise.jpg', '03_romantic.jpg', '04_bubblegum.jpg'],
  tags: ['qadoq dizayni', 'etiketka dizayni', 'dush geli'],
  description: 'Diamonds Diaz uchun ESVIRO dush geli liniyasi: SPA THERAPY seriyasi. Shampunlardagidek talab: oddiy mevali hidlar emas, noodatiy hidlar.',
  body: [
    ['Vazifa', "ESVIRO shampunlaridan keyin Diamonds Diaz uchun dush geli liniyasi kerak edi. Talab shampunlardagi bilan bir xil: oddiy mevali hidlar bo‘lmasin, hidlar noodatiy bo‘lsin. Va to‘rtta dush geli rastada bir-biridan ajralib, bitta brend bo‘lib ko‘rinsin."],
    ['Yechim', "Har bir hidga bitta yumshoq rang berdik: yashil, pushti, binafsha, havorang. Hidni ingichka chiziqli rasm bilan ko‘rsatdik: kokos, gul, pufakchalar, to‘lqin. Etiketka tartibini hammasida bir xil qildik."],
    ['Natija', "To‘rtta hid uzoqdan ajraladi, to‘rttasi birga bitta oila bo‘lib turadi: Paradise Holiday, Romantic Bliss, Bubblegum Pop, Ocean Breeze."],
  ],
});
