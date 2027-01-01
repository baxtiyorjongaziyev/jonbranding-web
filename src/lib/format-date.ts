import type { Locale } from '@/lib/i18n/locale';
import uz from '@/locales/uz.json';
import ru from '@/locales/ru.json';
import en from '@/locales/en.json';
import zh from '@/locales/zh.json';

// Cloudflare Workers'dagi workerd'da o'zbekcha locale ma'lumoti yo'q:
// toLocaleDateString('uz-UZ') "2026 M12 20" qaytaradi. Tarjima lug'atlardan olinadi.
const dictionaries = { uz, ru, en, zh };

const pad = (n: number) => String(n).padStart(2, '0');

/** Sana UTC bo'yicha: production (Workers) ham shunday hisoblaydi. */
export function formatDate(value: string | number | Date, lang: Locale, style: 'long' | 'short' = 'long'): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const y = date.getUTCFullYear();
  const m = date.getUTCMonth();
  const d = date.getUTCDate();

  if (style === 'short') {
    if (lang === 'zh') return `${y}/${m + 1}/${d}`;
    if (lang === 'en') return `${m + 1}/${d}/${y}`;
    return `${pad(d)}${lang === 'uz' ? '/' : '.'}${pad(m + 1)}${lang === 'uz' ? '/' : '.'}${y}`;
  }
  const dictionary = dictionaries[lang];
  return dictionary.dateTime.long
    .replace('{day}', String(d))
    .replace('{month}', dictionary.dateTime.months[m])
    .replace('{year}', String(y));
}
