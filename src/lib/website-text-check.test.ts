import { describe, expect, it } from 'vitest';
import { checkWebsiteText } from '../../scripts/lib/website-text-check.mts';

const text = { hero: { title: 'Brend {{years}} yil', cta: 'Bog‘lanish' } };
const locales = { uz: text, ru: text, en: text, zh: text };
const row = (path: string, uz: string, baseline: string) => ({ path, uz, baseline: { uz: baseline } });
const all = [row('title', 'Brend {{years}} yil', 'Brend {{years}} yil'), row('cta', 'Bog‘lanish', 'Bog‘lanish')];

describe('Studio texts after a redesign', () => {
  it('does not ask the editor for a text that holds a price', () => {
    const prices = { hero: { ...text.hero, bonus: 'Logo — 500 000 so‘m' } };
    expect(checkWebsiteText({ ...locales, uz: prices }, [{ section: 'hero', entries: all }]).unlisted).toEqual([]);
  });

  it('accepts edited and untouched texts that still have a place on the site', () => {
    expect(checkWebsiteText(locales, [{ section: 'hero', entries: [all[0], row('cta', 'Yozing', 'Bog‘lanish')] }]))
      .toEqual({ lost: [], ignored: [], unlisted: [] });
  });

  it('reports an edited text whose key or section was removed', () => {
    expect(checkWebsiteText(locales, [
      { section: 'hero', entries: [...all, row('button', 'Yozing', 'Bog‘lanish')] },
      { section: 'banner', entries: [row('title', 'Yangi', 'Eski')] },
    ]).lost).toEqual(['hero.button (uz)', 'banner.title (uz)']);
  });

  it('lets a redesign drop a text nobody edited', () => {
    expect(checkWebsiteText(locales, [{ section: 'hero', entries: [...all, row('button', 'Eski', 'Eski')] }]).lost).toEqual([]);
  });

  it('separates an unusable edit and a new text missing from Studio', () => {
    expect(checkWebsiteText(locales, [{ section: 'hero', entries: [row('title', 'Brend', 'Brend {{years}} yil')] }]))
      .toEqual({ lost: [], ignored: ['hero.title (uz)'], unlisted: ['hero.cta'] });
  });
});
