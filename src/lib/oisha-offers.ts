import type { Locale } from '@/lib/dictionaries';
import { getSalesContent } from '@/lib/sales-content';
import uz from '@/locales/uz.json?client-oisha.json';
import ru from '@/locales/ru.json?client-oisha.json';
import en from '@/locales/en.json?client-oisha.json';
import zh from '@/locales/zh.json?client-oisha.json';
import posmUz from '@/locales/posm-uz.json';
import posmRu from '@/locales/posm-ru.json';
import posmEn from '@/locales/posm-en.json';
import posmZh from '@/locales/posm-zh.json';

export type Offer = { id: string; name: string; summary: string; details: string; serviceKey?: string };
const aliases: Record<string, RegExp> = {
  'brand-strategy': /strateg|стратег|战略/i,
  'visual-identity': /aydent|identit|firmenniy-stil|firma (uslub|stil)|фирменн|视觉识别/i,
  brandbook: /br[ae]nd[ -]?(book|buk)|брендбук|品牌手册/i,
  naming: /naming|neyming|nom (top|kerak|tanla)|нейминг|названи|命名/i,
  logo: /logo|лого|标志/i,
  packaging: /qado|packag|упаков|包装/i,
  trademark: /patent|trademark|патент|товарн|商标/i,
  targeting: /target|таргет|定向广告/i,
  website: /sayt|web[ -]?site|landing|lending|сайт|лендинг|网站|落地页/i,
  posm: /posm|посм/i,
  car: /car.wrap|mashina|avtomobil|авто|车身/i,
};

const webOffers = {
  uz: uz.websiteDevelopment, ru: ru.websiteDevelopment, en: en.websiteDevelopment, zh: zh.websiteDevelopment,
};
const carOffers = { uz: uz.carWrapPage, ru: ru.carWrapPage, en: en.carWrapPage, zh: zh.carWrapPage };

export function offersFor(lang: Locale): Offer[] {
  const sales = getSalesContent(lang);
  const posm = { uz: posmUz, ru: posmRu, en: posmEn, zh: posmZh }[lang];
  const web = webOffers[lang];
  const items: Offer[] = sales.serviceGroups.flatMap(g => g.items).map(s => ({
    id: s.id, serviceKey: s.id, name: s.name,
    summary: [s.name, s.price + ' ' + sales.ui.currency, s.duration, s.note].filter(Boolean).join(' · '),
    details: [s.lead, ...s.deliverables].join('\n'),
  }));
  for (const [key, page] of [['posm', posm], ['car', carOffers[lang]]] as const) {
    page.pricing.tiers.forEach((tier, i) => {
      const name = page.hero.title + ' — ' + tier.name;
      items.push({ id: key + '-' + i, name, summary: name + ' · ' + tier.price, details: tier.features.join('\n') });
    });
  }
  for (const [id, title, details] of [['landing', web.landing, web.landingText], ['company', web.corporate, web.corporateText]]) {
    const name = web.title + ' — ' + title;
    items.push({ id: 'website-' + id, name, summary: name + ' · ' + web.note, details });
  }
  return items;
}

export function matchOffers(offers: Offer[], input: string) {
  const exact = offers.filter(o => o.name.toLowerCase() === input.trim().toLowerCase());
  if (exact.length) return exact;
  const keys = Object.keys(aliases).filter(k => aliases[k].test(input));
  if (keys.includes('website') && /landing|lending|лендинг|落地页/i.test(input)) return offers.filter(o => o.id === 'website-landing');
  return offers.filter(o => keys.some(key => o.id === key || (key !== 'packaging' && o.id.startsWith(key + '-'))));
}
