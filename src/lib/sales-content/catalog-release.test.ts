import { describe, expect, it } from 'vitest';
import {
  approvedRelease, editorialDocuments, rates,
} from '../../../scripts/lib/website-catalog.mts';
import { currentPrices } from './published';

const complete = () => ({ managed: true, catalog: { rates }, groups: editorialDocuments() });

describe('published catalog import', () => {
  it('uses bundled content before initialization and rejects a partial published revision', () => {
    expect(approvedRelease({ groups: [] })).toEqual({});
    expect(() => approvedRelease({ managed: true, groups: [] })).toThrow();
    expect(() => approvedRelease({ ...complete(), groups: [] })).toThrow();
    expect(() => approvedRelease({ ...complete(), managed: false })).toThrow();
  });

  it('keeps the current approved rates and excludes unchanged translations from the client', () => {
    expect(approvedRelease(complete())).toEqual({ prices: currentPrices, copy: {} });
  });

  it('publishes a single translated field without leaking the other languages', () => {
    const snapshot = complete();
    const group = snapshot.groups.find(item => item.section === 'logo')!;
    const entry = group.entries.find(item => item.path === 'hero.title')!;
    const value = group.entries.find(item => item.path === 'hero.eyebrow')!.baseline.uz;
    Object.assign(entry, { uz: value });
    expect(approvedRelease(snapshot).copy).toEqual({ uz: { logo: [{ path: 'hero.title', value }] } });
  });

  it.each(['price', 'hero.title', 'serviceKey', '__proto__.title'])('blocks manual rate edits through %s', path => {
    const snapshot = complete();
    Object.assign(snapshot.groups.find(item => item.section === 'logo')!.entries[0], {
      path, uz: String(currentPrices.logo),
    });
    expect(() => approvedRelease(snapshot)).toThrow();
  });
});
