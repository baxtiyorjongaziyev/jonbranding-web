import { BRAND_STRATEGY_SERVICE } from '@/lib/sales-content';
import { strategyCopy } from '@/lib/sales-content/published';
import content from './content.json';

export const SOURCE = 'brand_strategy_page';
export const PRICE = `${BRAND_STRATEGY_SERVICE.price} so‘m`;
export const PRICE_VALUE = Number(BRAND_STRATEGY_SERVICE.price.replace(/\D/g, ''));

export const h2Style = {
  fontSize: 'clamp(28px, 4vw, 44px)',
  letterSpacing: '-0.03em',
  lineHeight: 1.1,
} as const;

export const mono = {
  fontFamily: 'var(--font-mono), "JetBrains Mono", monospace',
  letterSpacing: '0.12em',
} as const;

export interface DeliverableItem {
  num: string;
  title: string;
  subtitle: string;
  details: string[];
  result?: string;
  formula?: string;
  contrast?: { left: string; right: string };
  layers?: { label: string; question: string }[];
}

/** content.json dagi har bir matnni tarjimondan o'tkazadi; tuzilishi o'zgarmaydi. */
function translateCopy<T>(value: T, t: (copy: string) => string): T {
  if (typeof value === 'string') return t(value) as T;
  if (Array.isArray(value)) return value.map((item) => translateCopy(item, t)) as T;
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, translateCopy(item, t)])) as T;
  }
  return value;
}

export function getBrandStrategyDetails(t: (copy: string) => string) {
  const DELIVERABLES: DeliverableItem[] = translateCopy(content.deliverables, t);
  return {
    DELIVERABLES,
    PROCESS_STEPS: translateCopy(content.processSteps, t),
    FAQS: translateCopy(content.faqs, text => strategyCopy(t(text), 'uz')),
  };
}

export const { DELIVERABLES, PROCESS_STEPS, FAQS } = getBrandStrategyDetails(copy => copy);
