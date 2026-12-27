import uz from '@/locales/uz.json?client-flow.json';
import ru from '@/locales/ru.json?client-flow.json';
import en from '@/locales/en.json?client-flow.json';
import zh from '@/locales/zh.json?client-flow.json';

// Keep the property accesses static so Webpack can remove unrelated JSON keys.
const flows = { uz: uz.salesFlow, ru: ru.salesFlow, en: en.salesFlow, zh: zh.salesFlow };

export function getSalesFlow(lang = 'uz') {
  return Object.hasOwn(flows, lang) ? flows[lang as keyof typeof flows] : flows.uz;
}
