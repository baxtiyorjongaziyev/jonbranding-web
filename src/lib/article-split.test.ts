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

  it('does not cut in after one paragraph when the only other h2 is at the start', () => {
    // "Kichik biznes logotipidagi 5 ta asosiy xato" shunday tuzilgan; h2 dan keyingi birinchi h3 ham olinmaydi.
    const blocks = ['h2', 'normal', 'h2', 'h3', 'normal', 'h3', 'normal', 'h3', 'normal', 'h3', 'normal', 'h3', 'normal', 'h3', 'normal', 'normal'].map(block);
    const [before, after] = splitBlocksAtHeading(blocks);
    expect(before).toHaveLength(7);
    expect(after[0].style).toBe('h3');
    expect(splitBlocksAtHeading(['h2', 'normal', 'h2', 'h3', 'normal', 'normal', 'normal', 'normal', 'normal'].map(block))[0]).toHaveLength(2);
  });

  it('uses subheadings when an article has a single h2', () => {
    const blocks = ['h2', 'normal', 'h3', 'normal', 'h3', 'normal', 'normal', 'h3', 'normal'].map(block);
    expect(splitBlocksAtHeading(blocks)[0]).toHaveLength(4);
    const html = '<h2>a</h2><p>b</p><h3>c</h3><p>d</p>';
    expect(splitHtmlAtHeading(html)).toEqual(['<h2>a</h2><p>b</p>', '<h3>c</h3><p>d</p>']);
  });

  it('splits rendered markdown without losing text', () => {
    const html = '<p>a</p><h2 id="x">b</h2><p>c</p><h2>d</h2><p>e</p>';
    const [before, after] = splitHtmlAtHeading(html);
    expect(before + after).toBe(html);
    expect(after.startsWith('<h2>d')).toBe(true);
  });
});
