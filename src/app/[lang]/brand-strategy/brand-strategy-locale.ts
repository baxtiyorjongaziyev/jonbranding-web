'use client';

import { createContext, useContext } from 'react';
import { strategyCopy } from '@/lib/sales-content/published';
import { brandStrategyRu } from './brand-strategy-ru';
import { getBrandStrategyDetails, PRICE as uzPrice } from './data';

export const BrandStrategyLocale = createContext(false);
const translateRu = (copy: string) => strategyCopy(brandStrategyRu[copy] ?? copy, 'ru');
const translateDefault = (copy: string) => strategyCopy(copy, 'uz');
const ru = { ...getBrandStrategyDetails(translateRu), t: translateRu, PRICE: uzPrice.replace('so‘m', 'сумов'), isRu: true };
const fallback = { ...getBrandStrategyDetails(translateDefault), t: translateDefault, PRICE: uzPrice, isRu: false };
export function useBrandStrategyLocale() {
  return useContext(BrandStrategyLocale) ? ru : fallback;
}
