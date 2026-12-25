import { readFileSync } from 'node:fs';
import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { locales } from '@/lib/i18n/locale';
import { submitFormSchema } from '@/lib/validation/submit-form';
import { pdfFormPath } from '@/lib/pdf-access';
import copy from '@/locales/resources/print-check.json';
import pdfCopy from '@/locales/resources/print-check-pdf.json';
import PrintCheckMagnet, { PRINT_MAGNET_SOURCE } from './print-check-magnet';

const fetchMock = vi.fn();
beforeEach(() => {
  fetchMock.mockReset().mockImplementation(async () => Response.json({ ok: true, eventId: 'lead_1', pdfKey: '1.abc' }));
  vi.stubGlobal('fetch', fetchMock);
});
afterEach(() => vi.unstubAllGlobals());

describe('Print checklist magnet', () => {
  it.each(locales)('ships the PDF, a cover and complete copy in %s', (lang) => {
    const file = readFileSync(`public/magnets/bosmaxona-${lang}.pdf`);
    expect(file.subarray(0, 5).toString()).toBe('%PDF-');
    expect(readFileSync(`public/assets/magnets/bosmaxona-muqova-${lang}.webp`).byteLength).toBeGreaterThan(5_000);
    expect(pdfCopy[lang].items).toHaveLength(8);
    expect(pdfCopy[lang].map).toHaveLength(8);
    expect(JSON.stringify(copy[lang].form)).not.toMatch(/telegram|username/i);
    const { container } = render(<PrintCheckMagnet lang={lang} placement="qadoq" />);
    expect(screen.queryByRole('link')).toBeNull();
    // PDF manziliga kalitsiz kirgan odam aynan shu bo'limga tushadi.
    const anchor = pdfFormPath(`/magnets/bosmaxona-${lang}.pdf`)?.split('#')[1];
    expect(container.querySelector(`#${anchor}`)).not.toBeNull();
  });

  it('hands over the PDF for a phone number, tagged as a packaging lead', async () => {
    const t = copy.uz;
    render(<PrintCheckMagnet lang="uz" placement="qadoq" />);
    fireEvent.change(screen.getByLabelText(t.form.name), { target: { value: 'Sardor' } });
    fireEvent.change(screen.getByLabelText(t.form.contact), { target: { value: '90 123 45 67' } });
    fireEvent.click(screen.getByRole('button', { name: t.form.submit }));
    expect(await screen.findByRole('link', { name: t.done.download })).toHaveAttribute('href', '/magnets/bosmaxona-uz.pdf?k=1.abc');
    const body = JSON.parse(fetchMock.mock.calls[0][1].body);
    expect(submitFormSchema.safeParse(body).success).toBe(true);
    expect(body).toMatchObject({
      phone: '+998901234567', source: PRINT_MAGNET_SOURCE, section: 'qadoq', offerType: 'lead_magnet', serviceKeys: ['packaging'],
    });

    fireEvent.click(screen.getByRole('button', { name: t.done.call }));
    await screen.findByText(t.done.called);
    expect(JSON.parse(fetchMock.mock.calls[1][1].body).source).toBe(`${PRINT_MAGNET_SOURCE}_call`);
  });
});
