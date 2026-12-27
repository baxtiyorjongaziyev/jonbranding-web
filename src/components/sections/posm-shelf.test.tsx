import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { locales } from '@/lib/i18n/locale';
import copy from '@/locales/resources/shelf.json';
import PosmShelf from './posm-shelf';

describe('POS materials on a shelf', () => {
  it.each(locales)('switches formats without replacing the product in %s', lang => {
    const { container } = render(<PosmShelf lang={lang} />);
    const t = copy[lang];
    const product = screen.getByAltText(t.alt);
    expect(container.querySelector('#posm-javon')).toContainElement(product);
    expect(t.variants).toHaveLength(3);
    t.variants.forEach(([name, , explanation]) => {
      const button = screen.getByRole('button', { name });
      fireEvent.click(button);
      expect(screen.getAllByRole('button', { pressed: true })).toEqual([button]);
      expect(screen.getByText(explanation)).toBeInTheDocument();
      expect(screen.getByAltText(t.alt)).toBe(product);
    });
    const prefix = lang === 'uz' ? '' : '/' + lang;
    expect(screen.getByRole('link')).toHaveAttribute('href', prefix + '/xizmatlar/posm-materiallar#posm-tariffs');
  });
});
