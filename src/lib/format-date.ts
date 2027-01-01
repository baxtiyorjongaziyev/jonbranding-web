import type { Locale } from '@/lib/i18n/locale';

// Cloudflare Workers'dagi workerd'da o'zbekcha locale ma'lumoti yo'q:
// toLocaleDateString('uz-UZ') "2026 M12 20" qaytaradi. Shuning uchun oy nomlari shu yerda.
const MONTHS = {
  uz: ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'],
  ru: ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'],
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
};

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
  if (lang === 'zh') return `${y}年${m + 1}月${d}日`;
  if (lang === 'ru') return `${d} ${MONTHS.ru[m]} ${y} г.`;
  if (lang === 'en') return `${MONTHS.en[m]} ${d}, ${y}`;
  return `${d}-${MONTHS.uz[m]}, ${y}`;
}
