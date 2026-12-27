import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { locales } from '@/lib/i18n/locale';
import copy from '@/locales/resources/naming.json';
import NamingChecklist from './naming-checklist';

describe('Free naming checklist', () => {
  it.each(locales)('offers seven independent checks and sends the PDF through the phone form in %s', lang => {
    const t = copy[lang];
    const { container } = render(<NamingChecklist lang={lang} />);
    expect(container.querySelector('#neyming-chek-list')).toBeTruthy();
    const link = screen.getByRole('link');
    expect(link).toHaveAttribute('href', '#patent-chek-list');
    expect(container.innerHTML).not.toContain('.pdf');
    expect(screen.getByText(t.gate, { exact: false })).toBeInTheDocument();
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
