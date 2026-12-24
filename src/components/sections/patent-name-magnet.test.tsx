import { readFileSync } from 'node:fs';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { locales } from '@/lib/i18n/locale';
import { submitFormSchema } from '@/lib/validation/submit-form';
import copy from '@/locales/resources/patent-check.json';
import pdfCopy from '@/locales/resources/patent-check-pdf.json';
import PatentNameMagnet, { PATENT_MAGNET_SOURCE } from './patent-name-magnet';

const fetchMock = vi.fn();
beforeEach(() => {
  fetchMock.mockReset().mockImplementation(async () => Response.json({ ok: true, eventId: 'lead_1' }));
  vi.stubGlobal('fetch', fetchMock);
});
afterEach(() => vi.unstubAllGlobals());

const fill = (contact: string, t = copy.uz) => {
  fireEvent.change(screen.getByLabelText(t.form.name), { target: { value: 'Sardor' } });
  fireEvent.change(screen.getByLabelText(t.form.contact), { target: { value: contact } });
  fireEvent.click(screen.getByRole('button', { name: t.form.submit }));
};

describe('Patent name checklist magnet', () => {
  it.each(locales)('ships a real two-page PDF, a cover and complete copy in %s', (lang) => {
    const file = readFileSync(`public/assets/magnets/nom-patent-${lang}.pdf`);
    expect(file.subarray(0, 5).toString()).toBe('%PDF-');
    expect(file.byteLength).toBeGreaterThan(20_000);
    expect(readFileSync(`public/assets/magnets/nom-patent-${lang}.webp`).byteLength).toBeGreaterThan(5_000);
    expect(pdfCopy[lang].items).toHaveLength(8);
    expect(pdfCopy[lang].results).toHaveLength(3);
    render(<PatentNameMagnet lang={lang} placement="neyming" />);
    expect(screen.queryByRole('link')).toBeNull();
  });

  it('hands over the PDF only after the lead is accepted, tagged for sales', async () => {
    render(<PatentNameMagnet lang="uz" placement="neyming" />);
    fill('90 123 45 67');
    const link = await screen.findByRole('link', { name: copy.uz.done.download });
    expect(link).toHaveAttribute('href', '/assets/magnets/nom-patent-uz.pdf');
    const body = JSON.parse(fetchMock.mock.calls[0][1].body);
    expect(submitFormSchema.safeParse(body).success).toBe(true);
    expect(body).toMatchObject({ phone: '+998901234567', source: PATENT_MAGNET_SOURCE, section: 'neyming', offerType: 'lead_magnet' });

    fireEvent.click(screen.getByRole('button', { name: copy.uz.done.call }));
    await screen.findByText(copy.uz.done.called);
    const call = JSON.parse(fetchMock.mock.calls[1][1].body);
    expect(call.source).toBe(`${PATENT_MAGNET_SOURCE}_call`);
    expect(call.eventId).not.toBe(body.eventId);
  });

  it('accepts a Telegram username', async () => {
    render(<PatentNameMagnet lang="uz" placement="blog" variant="article" />);
    fill('@Sardor_uz');
    await screen.findByRole('link', { name: copy.uz.done.download });
    const body = JSON.parse(fetchMock.mock.calls[0][1].body);
    expect(body).toMatchObject({ telegram: 'sardor_uz' });
    expect(body.phone).toBeUndefined();
  });

  it('explains a wrong contact and sends nothing', () => {
    render(<PatentNameMagnet lang="uz" placement="blog" />);
    fill('12');
    expect(screen.getByRole('alert')).toHaveTextContent(copy.uz.form.contactError);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('keeps the form and shows an error when the lead was not saved', async () => {
    fetchMock.mockResolvedValue(Response.json({ ok: false }, { status: 503 }));
    render(<PatentNameMagnet lang="uz" placement="blog" />);
    fill('90 123 45 67');
    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent(copy.uz.form.submitError));
    expect(screen.queryByRole('link')).toBeNull();
    expect(screen.getByLabelText(copy.uz.form.name)).toHaveValue('Sardor');
  });
});
