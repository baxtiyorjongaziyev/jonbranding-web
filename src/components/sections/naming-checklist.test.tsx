import { readFileSync } from 'node:fs';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { locales } from '@/lib/i18n/locale';
import copy from '@/locales/resources/naming.json';
import NamingChecklist from './naming-checklist';

describe('Free naming checklist', () => {
  it.each(locales)('offers seven independent checks and the local PDF in %s', lang => {
    const t = copy[lang];
    const { container } = render(<NamingChecklist lang={lang} />);
    expect(container.querySelector('#neyming-chek-list')).toBeTruthy();
    const link = screen.getByRole('link');
    const href = '/downloads/neyming-' + lang + '.pdf';
    expect(link).toHaveAttribute('href', href);
    expect(link).toHaveAttribute('download');
    expect(readFileSync('public' + href).subarray(0, 5).toString()).toBe('%PDF-');
    const reset = screen.getByRole('button', { name: t.reset });
    expect(reset).toBeDisabled();
    const boxes = screen.getAllByRole('checkbox');
    expect(boxes).toHaveLength(7);
    t.items.forEach(([title, test], index) => {
      expect(screen.getByRole('checkbox', { name: `${title}. ${test}` })).toBe(boxes[index]);
    });
    boxes.forEach(box => fireEvent.click(box));
    expect(screen.getByRole('status')).toHaveTextContent(t.done);
    fireEvent.click(boxes[1]);
    expect(screen.getByRole('status')).toHaveTextContent(t.items[1][0]);
    expect(screen.getByRole('status')).toHaveTextContent('6 / 7');
    fireEvent.click(reset);
    boxes.forEach(box => expect(box).not.toBeChecked());
    expect(reset).toBeDisabled();
  });
});
