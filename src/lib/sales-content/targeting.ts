import uz from './targeting-labels/uz.json';
import ru from './targeting-labels/ru.json';
import en from './targeting-labels/en.json';
import zh from './targeting-labels/zh.json';
import type { ServiceGroup } from './types';

type TargetingLabels = typeof uz;
const translations = new Map<string, TargetingLabels>(Object.entries({ uz, ru, en, zh }));

/** Narx va ID barcha tillarda bitta; tarjima faqat matnni beradi (docs/NARXLAR.md, "Targeting reklama"). */
const TIERS = [
  { id: 'targeting-standard', price: '3 600 000' },
  { id: 'targeting-premium', price: '6 000 000' },
  { id: 'targeting-vip', price: '8 400 000' },
] as const;

export function getTargetingGroup(lang: string): ServiceGroup {
  const labels = translations.get(lang) ?? uz;
  return {
    title: labels.title,
    intro: labels.intro,
    items: TIERS.map(({ id, price }) => ({
      id,
      price,
      cta: labels.cta,
      duration: labels.duration,
      note: labels.note,
      ...labels.tiers[id],
    })),
  };
}
