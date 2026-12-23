import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import AtRatings from './at-ratings';
import { clientsLabel } from '@/lib/company-facts';

afterEach(cleanup);

describe('ratings section', () => {
  // Mijozlar soni faqat company-facts'dan: qo'lda yozilgan "514" bu yerda eskirib qolgan edi.
  it.each([
    ['uz', 'mijoz'],
    ['ru', 'клиентов'],
    ['en', 'clients'],
    ['zh', '服务客户'],
  ])('shows the official client count (%s)', (lang, label) => {
    const text = render(<AtRatings lang={lang} />).container.textContent ?? '';
    expect(text).toContain(`${clientsLabel}.${label}`);
    expect(text).not.toContain('514');
  });
});
