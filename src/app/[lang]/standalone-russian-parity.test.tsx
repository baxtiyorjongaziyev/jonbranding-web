import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import BrandStrategy from './brand-strategy/brand-strategy-client';
import { generateMetadata as brandMetadata } from './brand-strategy/page';
import ExpertCheck from './expert-tekshiruv/expert-check-client';
import { generateMetadata as expertMetadata } from './expert-tekshiruv/page';

function checkStructure(russian: string, uzbek: string) {
  for (const tag of ['section', 'form', 'input', 'select', 'button', 'details', 'h2']) {
    const pattern = new RegExp('<' + tag + '\\b', 'g');
    expect(russian.match(pattern)?.length ?? 0, tag).toBe(uzbek.match(pattern)?.length ?? 0);
  }
}

describe('Russian standalone services', () => {
  it('shares the expert-check layout, fields and price with Uzbek', async () => {
    const russian = renderToStaticMarkup(<ExpertCheck language="ru" />);
    const uzbek = renderToStaticMarkup(<ExpertCheck language="uz" />);
    expect(russian).toContain('Прежде чем вложить деньги в название');
    expect(russian).toContain('Ваше имя');
    expect(russian).toContain('880 000 сумов');
    expect(russian).toContain('1 рабочий день');
    expect(uzbek).toContain('Brend nomiga katta mablag‘ sarflashdan oldin');
    checkStructure(russian, uzbek);
    const meta = await expertMetadata({ params: Promise.resolve({ lang: 'ru' }) });
    expect(meta.alternates?.canonical).toBe('https://www.jonbranding.uz/ru/expert-tekshiruv');
    expect(meta.robots).toMatchObject({ index: true });
  });

  it('shares the strategy layout and price and keeps old English canonical behavior', async () => {
    const russian = renderToStaticMarkup(<BrandStrategy language="ru" />);
    const uzbek = renderToStaticMarkup(<BrandStrategy language="uz" />);
    expect(russian).toContain('Определим, какое место ваш бренд должен занять на рынке');
    expect(russian).toContain('48 000 000 сумов');
    expect(russian).toContain('Диагностика бизнеса');
    expect(uzbek).toContain('Brendingiz bozorda qaysi joyni egallashi');
    checkStructure(russian, uzbek);
    const meta = await brandMetadata({ params: Promise.resolve({ lang: 'ru' }) });
    expect(meta.alternates?.canonical).toBe('https://www.jonbranding.uz/ru/brand-strategy');
    expect(meta.robots).toMatchObject({ index: true });
    const fallback = await brandMetadata({ params: Promise.resolve({ lang: 'en' }) });
    expect(fallback.alternates?.canonical).toBe('https://www.jonbranding.uz/brand-strategy');
    expect(fallback.robots).toMatchObject({ index: false });
  });

  it('renders Russian validation for an empty strategy application', () => {
    render(<BrandStrategy language="ru" />);
    const next = screen.getByRole('button', { name: 'Перейти к следующему шагу' });
    fireEvent.submit(next.closest('form')!);
    expect(screen.getByText('Введите ваше имя')).toBeTruthy();
    expect(screen.getByText('Введите корректный номер телефона (+998...)')).toBeTruthy();
  });
});
