// ESVIRO Home (Diamonds Diaz) keysini Sanity `portfolio` ga qo'shadi. Matn egasi tasdiqlagan (2026-12-08).
// node scripts/add-esviro-home-to-sanity.mts            — dry-run
// SANITY_TOKEN=... node scripts/add-esviro-home-to-sanity.mts --write
// Idempotent: _id = portfolio-esviro-home, createIfNotExists; slug bor bo'lsa o'tkaziladi.
import { addEsviroCase } from './lib/sanity-portfolio.mts';

await addEsviroCase({
  slug: 'esviro-home',
  title: 'ESVIRO Home — qadoq dizayni',
  cover: '05_lineup.jpg',
  gallery: ['01_lavender.jpg', '02_sage.jpg', '03_nettle.jpg', '04_garlic.jpg', '06_detail_sage.jpg', '07_detail_nettle.jpg', '08_group_float.jpg'],
  tags: ['qadoq dizayni', 'etiketka dizayni', 'shampun', 'eksport'],
  description: 'Diamonds Diaz eksport uchun ESVIRO shampun liniyasi: meva o‘rniga noyob o‘simlik hidlari — lavanda, shalfey, gazanda va sarimsoq.',
  body: [
    ['Vazifa', "Rastadagi shampunlarning ko‘pi mevali: olma, qulupnay, mango. Nomini yopsangiz, qaysi biri ekanini ajratolmaysiz. Diamonds Diaz — Toshkentdagi maishiy kimyo zavodi, mahsulotlarini chet elga chiqarishadi. Yangi ESVIRO shampun liniyasi uchun bizga murojaat qilishdi. Ularning sharti bitta edi: mevali bo‘lmasin."],
    ['Yechim', "Bozorni o‘rganib chiqdik va meva o‘rniga noyob o‘simlik hidlarini topdik. Har bir shampunga bitta o‘simlik tanladik: lavanda, shalfey, gazanda va sarimsoq. O‘simlikni surat bilan emas, ingichka chiziqli rasm bilan berdik. Idishni oq qoldirdik, har bir hidni bitta rangli chiziq bilan ajratdik. Etiketka tartibini hammasida bir xil qildik, shunda to‘rttasi bitta oila bo‘lib ko‘rinadi."],
    ['Natija', "Chet el do‘konlari rastasida ham premium ko‘rinadigan ESVIRO liniyasi. Shu tizim asosida 12 ta mahsulot qildik: oq va qora idishli shampunlar, dush geli."],
    ['Jamoa', 'Dizayner: Rahmatulloh. Art-direktor: Baxtiyorjon Gaziyev.'],
  ],
});
