import { renderToStaticMarkup } from 'react-dom/server';
import { describe, it, expect, vi } from 'vitest';
import { WebsiteText, useSalesFlow } from '@/components/website-text';
import { getPublishedText } from './website-text';
import { getDictionary } from '../dictionaries';
import { sanityFetch } from '@/sanity/lib/client';
import uz from '@/locales/uz.json';

vi.unmock('@/lib/data/website-text');
vi.mock('@/sanity/lib/client', () => ({
  SANITY_TAGS: { all: 'sanity', text: 'sanity:text' }, sanityFetch: vi.fn(),
}));

function Caption() {
  const flow = useSalesFlow('uz');
  return <span>{flow.consultation}</span>;
}

describe('website text projection', () => {
  it('keeps server and interactive content in sync without accepting new keys or drafts', async () => {
    const edits = [{ path: 'consultation', value: uz.atelier.gallery_title }];
    const published = {
      _id: 'web-text-salesFlow', section: 'salesFlow',
      edits: [...edits, { path: 'missing', value: uz.header.portfolio }],
    };
    vi.mocked(sanityFetch).mockResolvedValue([
      published,
      { ...published, _id: 'drafts.web-text-salesFlow' },
      { ...published, _id: 'web-text-other', section: 'other' },
    ]);
    const changes = await getPublishedText('uz');
    expect(changes).toEqual({ salesFlow: edits });
    expect((await getDictionary('uz')).salesFlow.consultation).toBe(uz.atelier.gallery_title);
    expect(renderToStaticMarkup(<WebsiteText lang="uz" edits={changes}><Caption /></WebsiteText>))
      .toContain(uz.atelier.gallery_title);
    expect(renderToStaticMarkup(<WebsiteText lang="ru" edits={changes}><Caption /></WebsiteText>))
      .not.toContain(uz.atelier.gallery_title);
  });

  it('returns the original dictionary when no overrides exist', async () => {
    vi.mocked(sanityFetch).mockResolvedValue([]);
    expect(await getPublishedText('uz')).toEqual({});
    expect((await getDictionary('uz')).salesFlow.consultation).toEqual(uz.salesFlow.consultation);
  });
});
