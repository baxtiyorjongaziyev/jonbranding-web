/** Shared sales fee. Currency formatting follows the selected route language. */
export const ARBOUN_FEE_USD = 50;

export function getArbounFee(lang: string): string {
  switch (lang) {
    case 'ru': return `${ARBOUN_FEE_USD} долларов США`;
    case 'en': return `US$${ARBOUN_FEE_USD}`;
    case 'zh': return `${ARBOUN_FEE_USD}美元`;
    default: return `$${ARBOUN_FEE_USD}`;
  }
}
