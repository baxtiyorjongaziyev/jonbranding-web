import { describe, expect, it } from 'vitest';
import { splitBlocksAtHeading, splitHtmlAtHeading } from './article-split';

const block = (style: string) => ({ style });

describe('article split', () => {
  it('splits before the heading nearest to the middle and keeps every block', () => {
    const blocks = ['normal', 'h2', 'normal', 'normal', 'h2', 'normal', 'normal', 'h2', 'normal'].map(block);
    const [before, after] = splitBlocksAtHeading(blocks);
    expect(before).toHaveLength(4);
    expect(after[0].style).toBe('h2');
    expect([...before, ...after]).toEqual(blocks);
  });

  it('never splits before the first heading', () => {
    expect(splitBlocksAtHeading(['normal', 'h2', 'normal'].map(block))[1]).toEqual([]);
    expect(splitHtmlAtHeading('<p>a</p><h2>b</h2><p>c</p>')).toEqual(['<p>a</p><h2>b</h2><p>c</p>', '']);
  });

  it('splits rendered markdown without losing text', () => {
    const html = '<p>a</p><h2 id="x">b</h2><p>c</p><h2>d</h2><p>e</p>';
    const [before, after] = splitHtmlAtHeading(html);
    expect(before + after).toBe(html);
    expect(after.startsWith('<h2>d')).toBe(true);
  });
});
