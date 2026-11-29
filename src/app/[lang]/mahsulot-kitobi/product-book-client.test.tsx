import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { getSalesContent } from '@/lib/sales-content';
import { getDictionary, type Locale } from '@/lib/dictionaries';
import ProductBookClient from './product-book-client';

afterEach(() => { cleanup(); vi.useRealTimers(); vi.restoreAllMocks(); });

async function setup(lang: Locale = 'en', fee?: string) {
  const content = { ...getSalesContent(lang), ...(fee ? { arbounFee: fee } : {}) };
  const labels = (await getDictionary(lang)).productBook;
  render(<ProductBookClient content={content} lang={lang} labels={labels} />);
  return { content, labels };
}

describe('product book locales', () => {
  it.each<Locale>(['uz', 'ru', 'en', 'zh'])('renders %s controls, content, links and standard package', async (lang) => {
    const { content, labels } = await setup(lang);
    expect(screen.getByRole('heading', { level: 1 }).textContent).toContain(labels.heading);
    expect(screen.getByRole('link', { name: labels.salesTechniques })).toHaveAttribute('href', `/${lang}/sotuv-texnikalari`);
    expect(screen.getByText(content.serviceGroups[0].items[0].name)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('tab', { name: labels.packages }));
    const standard = content.packages.find(p => p.id === 'standard')!;
    const card = screen.getByRole('heading', { name: standard.name }).closest('article')!;
    fireEvent.click(within(card).getByRole('button', { name: labels.calculate }));
    expect(screen.getByRole('tab', { name: labels.calc })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByText(labels.total).nextElementSibling).toHaveTextContent('18 000 000');
    expect(screen.getByText(labels.arboun.replace('{fee}', content.arbounFee))).toBeInTheDocument();
    fireEvent.click(screen.getByRole('tab', { name: labels.process }));
    expect(screen.getByRole('heading', { name: labels.guarantees })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('tab', { name: labels.faq }));
    expect(screen.getByText(content.faqs[0].q)).toBeInTheDocument();
  });

  it('reads the Arboun amount from supplied sales content', async () => {
    const { labels } = await setup('en', 'TEST FEE');
    fireEvent.click(screen.getByRole('tab', { name: labels.calc }));
    expect(screen.getByText(labels.arboun.replace('{fee}', 'TEST FEE'))).toBeInTheDocument();
  });
});

describe('copy feedback', () => {
  async function openPitch() {
    const { content, labels } = await setup();
    const service = content.serviceGroups[0].items[0];
    fireEvent.click(screen.getByRole('button', { name: new RegExp(service.name) }));
    return { labels, service };
  }

  it.each(['denied', 'unavailable'])('shows actionable feedback when clipboard is %s and permits retry', async (mode) => {
    const writeText = vi.fn().mockRejectedValue(new Error('Denied'));
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: mode === 'denied' ? { writeText } : undefined });
    const { labels, service } = await openPitch();
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: labels.copy })); });
    expect(screen.getByRole('status')).toHaveTextContent(labels.copyError);
    writeText.mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } });
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: labels.copy })); });
    expect(writeText).toHaveBeenLastCalledWith(expect.stringContaining(service.name));
    expect(screen.getByRole('status')).toHaveTextContent(labels.copied);
  });

  it('keeps success visible for 1.5 seconds after the most recent copy and cleans up on unmount', async () => {
    vi.useFakeTimers();
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: vi.fn().mockResolvedValue(undefined) } });
    const { labels } = await openPitch();
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: labels.copy })); });
    act(() => vi.advanceTimersByTime(1000));
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: labels.copied })); });
    act(() => vi.advanceTimersByTime(500));
    expect(screen.getByRole('status')).toHaveTextContent(labels.copied);
    act(() => vi.advanceTimersByTime(1000));
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: labels.copy })); });
    cleanup();
    expect(vi.getTimerCount()).toBe(0);
  });
});
