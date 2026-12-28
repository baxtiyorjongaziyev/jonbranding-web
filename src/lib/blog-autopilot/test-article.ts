// Testlar uchun sifat qo'riqchisidan o'tadigan namunaviy maqola (faqat testlarda ishlatiladi).
import type { GeneratedArticle } from './quality';

const section = (i: number) =>
  `## ${i}-savol: nimaga e'tibor berish kerak?\n\nLogotip ustida ishlaganda biz avval biznesning maqsadini aniqlaymiz, keyin raqobatchilarni ko'rib chiqamiz va eskizlar chizamiz. Har bir variantni kichik o'lchamda, oq-qora rangda va katta banner ustida sinab ko'ramiz. Shunda belgi telefon ekranida ham, peshlavhada ham bir xil yaxshi o'qiladi va mijoz uni tez eslab qoladi.`;

const SAMPLE_STRUCTURED_BLOCK = [
  '> [!TIP]',
  '> Logotipni tasdiqlashdan oldin uni 24px belgi va oq-qora muhr ko‘rinishida tekshirib oling.',
  '',
  '| Variant | Kimga mos | Fayl to‘plami |',
  '|---|---|---|',
  '| Oddiy belgi | Yangi boshlovchi do‘kon | SVG va PNG |',
  '| To‘liq tizim | O‘sayotgan kompaniya | SVG, PDF, PNG, qoidalar |',
].join('\n');

export const SAMPLE_ANSWER =
  'Toshkentda logotip narxi dizaynerning tajribasi, konsepsiyalar soni va topshiriladigan fayllar to‘plamiga bog‘liq. Arzon variant tez tayyorlanadi, lekin keyin bosma va tashqi reklamada muammo chiqaradi. Professional jarayonda brif, tahlil, eskizlar va barcha vektor formatlar bor, shuning uchun natija yillar davomida ishlaydi.';

export function sampleArticle(href = '/xizmatlar/logo-dizayni', extra = '', overrides: Partial<GeneratedArticle> = {}): GeneratedArticle {
  return {
    title: 'Toshkentda logotip narxi nimaga bog‘liq: amaliy yo‘riqnoma',
    description: 'Logotip narxi tajriba, konsepsiyalar soni va fayllar to‘plamiga bog‘liq. Qanday tanlashni va nimaga pul to‘lashni tushuntiramiz.',
    content: `${SAMPLE_ANSWER}\n\n${SAMPLE_STRUCTURED_BLOCK}\n\n${Array.from({ length: 20 }, (_, i) => section(i + 1)).join('\n\n')}\n\nBatafsil: [Xizmat](${href}). ${extra}`,
    faq: [
      { question: 'Logotip necha kunda tayyor bo‘ladi?', answer: 'Odatda bir hafta atrofida.' },
      { question: 'Qaysi fayllar beriladi?', answer: 'SVG, PDF va PNG.' },
      { question: 'Logotipni keyin o‘zgartirsa bo‘ladimi?', answer: 'Ha, kelishilgan tahrirlar doirasida.' },
    ],
    keywords: ['logotip narxi'],
    ...overrides,
  };
}
