import { beforeEach, describe, expect, it, vi } from 'vitest';

const sanityFetch = vi.hoisted(() => vi.fn());
vi.mock('@/sanity/lib/client', () => ({ SANITY_TAGS: { all: 'sanity', settings: 'sanity:settings' }, sanityFetch }));

import { GET } from './route';

describe('share image route', () => {
  beforeEach(() => { sanityFetch.mockReset(); });

  it('uses the CMS image when set', async () => {
    sanityFetch.mockResolvedValue('https://cdn.sanity.io/images/x/a.png');
    expect((await GET()).headers.get('location')).toBe('https://cdn.sanity.io/images/x/a.png?w=1200&h=630&fit=crop&fm=jpg');
  });

  it('falls back to the repo logo when CMS is empty or down', async () => {
    sanityFetch.mockRejectedValue(new Error('down'));
    expect((await GET()).headers.get('location')).toBe('https://www.jonbranding.uz/images/cms/og-image-v2.jpeg');
  });
});
