import type { Locale } from '@/lib/i18n/locale';

export type CalloutKind = 'tip' | 'example' | 'takeaway' | 'checklist' | 'warning';

export const CALLOUT_LABELS: Record<Locale, Record<CalloutKind, string>> = {
  uz: {
    tip: 'Amaliy maslahat',
    example: 'Amaliy misol',
    takeaway: 'Asosiy xulosa',
    checklist: 'Tekshiruv ro‘yxati',
    warning: 'Muhim ogohlantirish',
  },
  ru: {
    tip: 'Практический совет',
    example: 'Практический пример',
    takeaway: 'Главный вывод',
    checklist: 'Чек-лист',
    warning: 'Важное предупреждение',
  },
  en: {
    tip: 'Pro tip',
    example: 'Practical example',
    takeaway: 'Key takeaway',
    checklist: 'Checklist',
    warning: 'Important note',
  },
  zh: {
    tip: '实战建议',
    example: '实战案例',
    takeaway: '核心要点',
    checklist: '检查清单',
    warning: '重要提示',
  },
};

export function calloutLabel(kind: CalloutKind, lang: Locale = 'uz'): string {
  return CALLOUT_LABELS[lang]?.[kind] ?? CALLOUT_LABELS.uz[kind];
}

export function mapCalloutKind(tag: string): CalloutKind {
  switch (tag.toUpperCase()) {
    case 'EXAMPLE':
      return 'example';
    case 'TAKEAWAY':
    case 'IMPORTANT':
      return 'takeaway';
    case 'CHECKLIST':
    case 'NOTE':
      return 'checklist';
    case 'WARNING':
    case 'CAUTION':
      return 'warning';
    default:
      return 'tip';
  }
}
