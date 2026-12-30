import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import LeadModal from './lead-modal';
import { getSalesContent } from '@/lib/sales-content';
import { getSalesFlow } from '@/lib/sales-flow';
import { DEFAULT_CONTACTS, TELEGRAM_CONTACT_URL } from '@/lib/contacts';
import { trackEvent, trackLead } from '@/lib/analytics';
import { submitFormSchema } from '@/lib/validation/submit-form';

vi.mock('@/lib/analytics', () => ({ trackEvent: vi.fn(), trackLead: vi.fn(), trackContactClick: vi.fn(), generateEventId: () => 'test-event', getGaClientId: () => undefined }));
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

describe('free service audits', () => {
  function openAudit(audit: 'logo' | 'packaging' | 'naming', lang = 'uz') {
    const offers = getSalesFlow(lang).freeOffers;
    const offer = offers[audit];
    const fetch = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ ok: true }) });
    vi.stubGlobal('fetch', fetch);
    render(<LeadModal open onClose={() => {}} lang={lang} source={`free_${audit}_audit`}
      presetService={offer.label} projectScope={{ title: offer.label, serviceKeys: [audit], audit }} />);
    fireEvent.change(screen.getByLabelText(getSalesContent(lang).ui.modal.phone), { target: { value: '+12025550186' } });
    return {
      offer, fetch, field: screen.getByLabelText(offer.field),
      submit: screen.getByRole('button', { name: offers.submit }),
    };
  }

  it.each([
    ['logo', 'uz', 'https://example.com/logo.svg?version=2'],
    ['packaging', 'ru', 'https://example.com/pack.jpg'],
    ['naming', 'en', 'Example 24'],
    ['naming', 'zh', '示例名称'],
  ] as const)('preserves %s audit scope and keeps submitted material private in %s', async (audit, lang, material) => {
    vi.clearAllMocks();
    const { offer, fetch, field, submit } = openAudit(audit, lang);
    expect(screen.getByRole('dialog')).toHaveAccessibleName(offer.label);
    expect(screen.getByRole('dialog')).toHaveAccessibleDescription(offer.formIntro);
    expect(screen.queryByRole('checkbox')).toBeNull();
    fireEvent.change(field, { target: { value: `  ${material}  ` } });
    fireEvent.click(submit);
    const link = await screen.findByRole('link', { name: offer.telegramCta });
    expect(link).toHaveAttribute('href', `${TELEGRAM_CONTACT_URL}?text=${encodeURIComponent(offer.telegramDraft)}`);
    expect(screen.getByText(offer.done)).toBeVisible();
    expect(fetch).toHaveBeenCalledOnce();
    expect(fetch.mock.calls[0][0]).toBe('/api/submit-form');
    const body = submitFormSchema.parse(JSON.parse(fetch.mock.calls[0][1].body));
    expect(body).toMatchObject({
      lang, role: offer.label, serviceKeys: [audit], offerType: `free_${audit}_audit`,
      source: `free_${audit}_audit_modal`, packageSummary: `${offer.label}\n${material}`,
    });
    expect(body.totalPrice).toBeUndefined();
    expect(trackLead).toHaveBeenCalledWith(expect.objectContaining({ service: offer.label }));
    expect(JSON.stringify([vi.mocked(trackLead).mock.calls, vi.mocked(trackEvent).mock.calls])).not.toContain(material);
  });

  it.each([
    ['naming', '   '],
    ['logo', 'http://example.com/logo.jpg'],
    ['packaging', 'https://'],
    ['logo', 'https://user:password@example.com/logo.jpg'],
  ] as const)('focuses invalid %s material without transmitting it', (audit, value) => {
    const { field, submit, offer, fetch } = openAudit(audit);
    fireEvent.change(field, { target: { value } });
    fireEvent.click(submit);
    expect(fetch).not.toHaveBeenCalled();
    expect(field).toHaveFocus();
    expect(field).toHaveAttribute('aria-invalid', 'true');
    expect(field).toHaveAccessibleDescription(offer.invalid);
  });

  it('shows the actual character limit and does not truncate a long artwork link', () => {
    const { field, submit, offer, fetch } = openAudit('packaging');
    const value = 'https://example.com/' + 'x'.repeat(500);
    fireEvent.change(field, { target: { value } });
    fireEvent.click(submit);
    expect(fetch).not.toHaveBeenCalled();
    expect(field).toHaveValue(value);
    expect(screen.getByRole('alert')).toHaveTextContent(String(500 - offer.label.length - 1));
  });

  it.each(['logo', 'packaging'] as const)('allows sending the %s photo on Telegram after submission', async audit => {
    const { field, submit, offer, fetch } = openAudit(audit);
    expect(field).not.toBeRequired();
    fireEvent.click(submit);
    expect(await screen.findByRole('link', { name: offer.telegramCta })).toBeVisible();
    expect(JSON.parse(fetch.mock.calls[0][1].body).packageSummary).toBe(offer.label);
  });

  it('retains the required name for retry after a server error', async () => {
    const { field, submit, offer, fetch } = openAudit('naming');
    fetch.mockResolvedValueOnce({ ok: false, json: async () => ({ ok: false }) });
    expect(field).toBeRequired();
    fireEvent.change(field, { target: { value: 'Example' } });
    fireEvent.click(submit);
    await screen.findByRole('alert');
    expect(field).toHaveValue('Example');
    expect(submit).toBeEnabled();
    fireEvent.click(submit);
    expect(await screen.findByText(offer.done)).toBeVisible();
    expect(fetch).toHaveBeenCalledTimes(2);
  });
});

describe('contextual lead form', () => {
  it('keeps the project scope and its source without assuming a package or amount', async () => {
    const fetch = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ ok: true }) });
    vi.stubGlobal('fetch', fetch);
    const projectScope = { title: 'Neyming va logotip', serviceKeys: ['naming', 'logo'] };
    render(<LeadModal open onClose={() => {}} presetService={projectScope.title}
      projectScope={projectScope} source="solution_neyming-va-logotip" />);
    expect(screen.getByText(projectScope.title)).toBeVisible();
    expect(screen.queryByRole('checkbox')).toBeNull();
    fireEvent.change(screen.getByLabelText('Telefon *'), { target: { value: '+998901234567' } });
    fireEvent.click(screen.getByRole('button', { name: getSalesFlow('uz').submit }));
    await waitFor(() => expect(fetch).toHaveBeenCalledOnce());
    expect(fetch.mock.calls[0][0]).toBe('/api/submit-form');
    const body = JSON.parse(fetch.mock.calls[0][1].body);
    expect(body).toMatchObject({
      role: projectScope.title, packageSummary: projectScope.title, serviceKeys: projectScope.serviceKeys,
      source: 'solution_neyming-va-logotip_modal', lang: 'uz',
    });
    expect(body.totalPrice).toBeUndefined();
  });
  it.each(['posm-materiallar_page', 'car-wrap-design_page', 'website_development', 'targeting_page'])(
    'preserves a service-specific choice from %s', (source) => {
      const name = source + ' — Premium';
      render(<LeadModal open onClose={() => {}} presetService={name} source={source} />);
      expect(screen.getByLabelText('Xizmat')).toHaveValue(name);
    }
  );
  it('preserves the selected service and source in the server request', async () => {
    const fetch = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ ok: true }) });
    vi.stubGlobal('fetch', fetch);
    const name = getSalesContent('uz').serviceGroups[0].items.find(item => item.id === 'logo')!.name;
    render(<LeadModal open onClose={() => {}} presetService={name} source="home_logo" />);
    expect(screen.getByLabelText('Xizmat')).toHaveValue(name);
    fireEvent.change(screen.getByLabelText('Telefon *'), { target: { value: '+998901234567' } });
    fireEvent.click(screen.getByRole('button', { name: getSalesFlow('uz').submit }));
    await waitFor(() => expect(fetch).toHaveBeenCalledOnce());
    const body = JSON.parse(fetch.mock.calls[0][1].body);
    expect(body).toMatchObject({ role: name, source: 'home_logo_modal', phone: '+998901234567' });
    expect(fetch.mock.calls[0][1].signal).toBeInstanceOf(AbortSignal);
  });
  it.each(['uz', 'ru', 'en', 'zh'] as const)('keeps a targeting tier as the requested service, not a brand package (%s)', async (lang) => {
    const fetch = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ ok: true }) });
    vi.stubGlobal('fetch', fetch);
    const content = getSalesContent(lang);
    const name = content.serviceGroups.flatMap(group => group.items).find(item => item.id === 'targeting-standard')!.name;
    render(<LeadModal open onClose={() => {}} presetService={name} source="narxlar" lang={lang} />);
    fireEvent.change(screen.getByLabelText(/\*$/), { target: { value: '+998901234567' } });
    fireEvent.click(screen.getByRole('button', { name: getSalesFlow(lang).submit }));
    await waitFor(() => expect(fetch).toHaveBeenCalledOnce());
    expect(JSON.parse(fetch.mock.calls[0][1].body).role).toBe(name);
  });
  // K-2: reklamadan kelgan mehmon boshqa sahifada yozsa ham manba amoCRM'ga borsin.
  it('sends the stored campaign source with the lead', async () => {
    const fetch = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ ok: true }) });
    vi.stubGlobal('fetch', fetch);
    window.localStorage.setItem('jb_lead_attribution_v1', JSON.stringify({
      utmSource: 'google', utmCampaign: 'logo', referrer: 'https://www.google.com', landingPage: '/narxlar', capturedAt: Date.now(),
    }));
    render(<LeadModal open onClose={() => {}} presetService="Logotip" source="narxlar" />);
    fireEvent.change(screen.getByLabelText('Telefon *'), { target: { value: '+998901234567' } });
    fireEvent.click(screen.getByRole('button', { name: getSalesFlow('uz').submit }));
    await waitFor(() => expect(fetch).toHaveBeenCalledOnce());
    expect(JSON.parse(fetch.mock.calls[0][1].body)).toMatchObject({
      utmSource: 'google', utmCampaign: 'logo', referrer: 'https://www.google.com', landingPage: '/narxlar', source: 'narxlar_modal',
    });
    window.localStorage.clear();
  });
  it('distinguishes consultation intent and keeps retry available after failure', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('network unavailable')));
    render(<LeadModal open onClose={() => {}} presetService={getSalesContent('uz').ui.notSure} intent="consultation" />);
    expect(screen.getByRole('dialog')).toHaveAccessibleName(getSalesFlow('uz').consultation);
    fireEvent.change(screen.getByLabelText('Telefon *'), { target: { value: '+998901234567' } });
    fireEvent.click(screen.getByRole('button', { name: getSalesFlow('uz').submit }));
    const error = await screen.findByRole('alert');
    expect(error.querySelector('a')).toHaveAttribute('href', DEFAULT_CONTACTS.phoneHref);
    expect(screen.getByRole('button', { name: getSalesFlow('uz').submit })).toBeEnabled();
  });
  // Xizmat tanlovi matnlari JSX'da qattiq yozilgan edi: ru/zh'da inglizcha izoh,
  // barcha tillarda o'zbekcha "Tanlangan:" chiqardi.
  it.each(['uz', 'ru', 'en', 'zh'] as const)('shows the service picker texts in %s', (lang) => {
    const modal = getSalesContent(lang).ui.modal;
    render(<LeadModal open onClose={() => {}} presetService="Brendbuk" lang={lang} />);
    expect(screen.getByText(modal.servicesLabel)).toBeInTheDocument();
    expect(screen.getByText(modal.multiSelectHint)).toBeInTheDocument();
    expect(screen.getByText(`${modal.selectedPrefix}: Brendbuk`)).toBeInTheDocument();
    if (lang !== 'uz') {
      expect(screen.queryByText(/Tanlangan|Bir nechtasini|Qaysi xizmatlar/)).toBeNull();
    }
    if (lang === 'ru' || lang === 'zh') {
      expect(screen.queryByText('Multiple options allowed')).toBeNull();
    }
  });
  it.each(['uz', 'ru', 'en', 'zh'] as const)('never picks a service on the customer’s behalf in %s', async lang => {
    const { ui } = getSalesContent(lang);
    const labels = getSalesFlow(lang).enquiryOptions;
    const fetch = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ ok: true }) });
    vi.stubGlobal('fetch', fetch);
    render(<LeadModal open onClose={() => {}} lang={lang} />);
    const advice = screen.getByRole('checkbox', { name: labels.consultation });
    expect(advice).toBeChecked();
    fireEvent.click(advice);
    expect(screen.getByRole('checkbox', { name: labels.naming })).not.toBeChecked();
    expect(screen.getByLabelText(ui.modal.service)).toHaveValue(ui.notSure);
    fireEvent.click(screen.getByRole('checkbox', { name: labels.packaging }));
    expect(screen.getByLabelText(ui.modal.service)).toHaveValue(labels.packaging);
    fireEvent.change(screen.getByLabelText(ui.modal.phone), { target: { value: '+12025550186' } });
    fireEvent.click(screen.getByRole('button', { name: getSalesFlow(lang).submit }));
    await waitFor(() => expect(fetch).toHaveBeenCalledOnce());
    expect(JSON.parse(fetch.mock.calls[0][1].body)).toMatchObject({ role: labels.packaging, lang });
  });

  it.each(['uz', 'ru', 'en', 'zh'] as const)('shows only the actual selections when switching from a specific offer in %s', lang => {
    const content = getSalesContent(lang);
    const { modal, notSure } = content.ui;
    const labels = getSalesFlow(lang).enquiryOptions;
    const name = content.serviceGroups.flatMap(group => group.items).find(item => item.id === 'trademark-express')!.name;
    render(<LeadModal open onClose={() => {}} lang={lang} presetService={name} />);
    const field = screen.getByLabelText(modal.service);
    const custom = screen.getByRole('checkbox', { name: `${modal.selectedPrefix}: ${name}` });
    expect(custom).toBeChecked();
    expect(field).toHaveValue(name);
    fireEvent.click(screen.getByRole('checkbox', { name: labels.consultation }));
    expect(custom).not.toBeChecked();
    expect(field).toHaveValue(notSure);
    expect(screen.queryByText(`${modal.selectedPrefix}: ${name}`)).toBeNull();
    fireEvent.click(custom);
    expect(field).toHaveValue(name);
    expect(screen.getByRole('checkbox', { name: labels.consultation })).not.toBeChecked();
    fireEvent.click(custom);
    expect(field).toHaveValue(notSure);
  });

  it('prevents duplicate submissions and puts keyboard focus on the phone error', async () => {
    const fetch = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ ok: true }) });
    vi.stubGlobal('fetch', fetch);
    render(<LeadModal open onClose={() => {}} />);
    const phone = screen.getByLabelText('Telefon *');
    const form = phone.closest('form')!;
    fireEvent.submit(form);
    expect(phone).toHaveFocus();
    expect(phone).toHaveAccessibleDescription(getSalesContent('uz').ui.modal.phoneError);
    expect(fetch).not.toHaveBeenCalled();
    fireEvent.change(phone, { target: { value: '+12025550186' } });
    fireEvent.submit(form);
    fireEvent.submit(form);
    await screen.findByRole('link', { name: getSalesFlow('uz').doneTelegram });
    expect(fetch).toHaveBeenCalledOnce();
  });

  it('does not confirm a new enquiry when the previous response arrives late', async () => {
    let resolve!: (response: Response) => void;
    const response = new Promise<Response>(done => { resolve = done; });
    const fetch = vi.fn().mockReturnValueOnce(response);
    vi.stubGlobal('fetch', fetch);
    const view = render(<LeadModal open onClose={() => {}} presetService="Logotip" />);
    fireEvent.change(screen.getByLabelText('Telefon *'), { target: { value: '+12025550186' } });
    fireEvent.click(screen.getByRole('button', { name: getSalesFlow('uz').submit }));
    expect(fetch).toHaveBeenCalledOnce();
    view.rerender(<LeadModal open={false} onClose={() => {}} presetService="Logotip" />);
    view.rerender(<LeadModal open onClose={() => {}} presetService="Brendbuk" />);
    await act(async () => { resolve(Response.json({ ok: true })); });
    expect(screen.getByLabelText('Xizmat')).toHaveValue('Brendbuk');
    expect(screen.getByRole('button', { name: getSalesFlow('uz').submit })).toBeEnabled();
    expect(screen.queryByText(getSalesFlow('uz').done)).toBeNull();
  });

  // Yuborilgandan keyin mijozga darhol qadam: kanalga emas, yoziladigan akkauntga.
  it('offers an immediate Telegram next step after a successful submit', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => ({ ok: true }) }));
    render(<LeadModal open onClose={() => {}} presetService="Naming" source="test" />);
    fireEvent.change(screen.getByLabelText('Telefon *'), { target: { value: '+998901234567' } });
    fireEvent.click(screen.getByRole('button', { name: getSalesFlow('uz').submit }));
    const telegram = await screen.findByRole('link', { name: getSalesFlow('uz').doneTelegram });
    expect(telegram).toHaveAttribute('href', TELEGRAM_CONTACT_URL);
    expect(screen.getByText(getSalesFlow('uz').done)).toBeInTheDocument();
  });
  it('allows selecting multiple services via checkboxes and sends combined services', async () => {
    const fetch = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ ok: true }) });
    vi.stubGlobal('fetch', fetch);
    render(<LeadModal open onClose={() => {}} presetService="Naming" source="test" />);
    const patentCheckbox = screen.getByRole('checkbox', { name: /patent/i });
    fireEvent.click(patentCheckbox);
    expect(screen.getByLabelText('Xizmat')).toHaveValue('Naming, Patent');
    fireEvent.change(screen.getByLabelText('Telefon *'), { target: { value: '+998901234567' } });
    fireEvent.click(screen.getByRole('button', { name: getSalesFlow('uz').submit }));
    await waitFor(() => expect(fetch).toHaveBeenCalledOnce());
    const body = JSON.parse(fetch.mock.calls[0][1].body);
    expect(body.role).toBe('Naming, Patent');
  });
});

it.each(['uz','ru','en','zh'] as const)('submits only the chosen package contents in %s', lang=>{
  const content=getSalesContent(lang);
  for(const pkg of content.packages){
    const preset=pkg.name+' '+content.ui.modal.packageSuffix;
    const view=render(<LeadModal open onClose={()=>{}} presetService={preset} lang={lang} source="narxlar"/>);
    expect(view.container.ownerDocument.querySelector('#tariflar-service')).toHaveValue([preset,...pkg.features].join(', '));
    view.unmount();
  }
});
