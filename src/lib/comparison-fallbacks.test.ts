import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { FALLBACK_COMPARISONS, publishedComparisons } from './comparison-fallbacks';
import cases from '@/data/comparisons.json';

const automatic = { ...FALLBACK_COMPARISONS[0], _id: cases[0].projectId };

describe('Oldin/Keyin', () => {
  it('includes all verified comparisons and a new published portfolio pair without a frontend allowlist', () => {
    const rows = publishedComparisons({ managed: false, entries: [], projects: [automatic] });
    expect(rows).toHaveLength(8);
    expect(new Set(rows.map(x => x.slug)).size).toBe(7);
    expect(rows.filter(x => x.kind === 'name').map(x => x.oldName)).toEqual(['Bekmarket', 'LA’ROMA']);
    for (const row of rows) {
      expect(existsSync('public' + row.newImg)).toBe(true);
      if (row.oldImg) expect(existsSync('public' + row.oldImg)).toBe(true);
    }
    expect(publishedComparisons({ managed: true, entries: [], projects: [automatic] }))
      .toMatchObject([{ slug: automatic.slug, _id: automatic._id }]);
  });

  it('does not bring back hidden pairs, duplicate projects or deleted library entries', () => {
    const entries = [{ ...FALLBACK_COMPARISONS[0], hidden: true }];
    expect(publishedComparisons({ managed: true, entries, projects: [automatic] })).toEqual([]);
    expect(publishedComparisons({ managed: true, entries: [], projects: [] })).toEqual([]);
    expect(publishedComparisons({ managed: true, entries: FALLBACK_COMPARISONS, projects: [automatic] })).toHaveLength(8);
  });

  it('keeps variable order and captions, rejects missing or repeated sides, and uses a changed image', () => {
    const [first, second] = FALLBACK_COMPARISONS;
    const entries = [
      { ...first, order: 7, oldAsset: cases[0].assets[0], newImg: first.newImg + '?w=600' },
      { ...second, order: 1, caption: second.brand },
      { ...automatic, newImg: undefined },
      { ...automatic, oldImg: automatic.newImg },
    ];
    const result = publishedComparisons({ managed: true, entries, projects: [] });
    expect(result).toHaveLength(2);
    expect(result[0].caption).toBe(second.brand);
    expect(result[1].oldImg).toBe(first.oldImg);
    expect(result[1].newImg).toBe(first.newImg + '?w=600');
  });
});
