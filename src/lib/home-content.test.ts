import { describe, expect, it } from 'vitest';
import { defaultHome, homeContent } from './home-content';
import { logoSource } from './approved-work-logos';
import { logoLayout, workLogos } from './work-logos';
import { selectHomePortfolioProjects } from './portfolio-presentation';
import { dictionaryFor } from './base-dictionary';
import { applySections, applyText, isEditorialText, textFields } from './website-copy';
import uz from '@/locales/uz.json';

const picture = defaultHome.slides[0].image!;
const clip = 'https://cdn.sanity.io/files/h6ymmj0v/production/9c82977e0329b51d87d43b9c818fdf6df3e32d6c.mp4';

describe('homepage editorial controls', () => {
  it('preserves the original three slides, gallery, two agency cuts and founder during outages', () => {
    expect(homeContent(null)).toEqual(defaultHome);
    expect(defaultHome.slides.map(s => s.slug)).toEqual(['shirona', 'rashmilk', 'savod']);
    expect(defaultHome.gallery).toHaveLength(8);
    expect(defaultHome.sections).toHaveLength(10);
    expect(defaultHome.agencyWide.file).toMatch(/wide\.mp4$/);
    expect(defaultHome.agencyPhone.file).toMatch(/portrait\.mp4$/);
    expect(defaultHome.founder.file).toMatch(/men-haqimda\.mp4$/);
  });

  it('accepts editor order, drops hidden or repeated sections and skips unpublished references', () => {
    const result = homeContent({
      sections: ['inquiry', 'reviews', 'inquiry', 'unknown'],
      gallery: [{ slug: 'enros' }, {}, { slug: 'enros' }, { slug: '../' }, { slug: 'savod' }],
      slides: [{ slug: 'boyarin' }],
    });
    expect(result.sections).toEqual(['inquiry', 'reviews']);
    expect(result.gallery.map(entry => entry.slug)).toEqual(['enros', 'savod']);
    expect(result.slides).toHaveLength(1);
    expect(selectHomePortfolioProjects([{ slug: 'savod', coverImage: picture }], result.gallery)[0].coverImage).toBe(picture);
    expect(homeContent({ gallery: [] }).gallery).toEqual([]);
  });

  it('uses a local mirror for its exact imported image only', () => {
    const row = { slug: 'savod', image: { url: picture, original: 'a', id: 'a' } };
    expect(homeContent({ gallery: [row] }).gallery[0].image).toMatch(/savod-sign.webp$/);
    row.image.id = 'b';
    expect(homeContent({ gallery: [row] }).gallery[0].image).toBe(picture);
  });

  it('separates desktop, phone and founder media and ignores unsupported hosts', () => {
    const home = homeContent({ agencyPhone: { url: clip, seconds: 31 },
      founder: { url: 'https://example.org/video.mp4' }, linkedin: 'https://example.org' });
    expect(home.agencyPhone).toMatchObject({ file: clip, seconds: 31 });
    expect(home.agencyWide).toEqual(defaultHome.agencyWide);
    expect(home.founder).toEqual(defaultHome.founder);
    expect(home.linkedin).toBe(defaultHome.linkedin);
  });

  it('animates only approved commissions or explicit new marks and keeps the editor switch', () => {
    expect(Object.keys(workLogos)).toHaveLength(35);
    for (const [slug, item] of Object.entries(workLogos)) {
      const [file, viewport, ratio, motion, division] = item!;
      expect(logoLayout(slug, { enabled: true, original: true, url: picture })).toMatchObject({
        src: logoSource(file), viewport, ratio, motion, division,
      });
      expect(logoLayout(slug, { enabled: false })).toBeNull();
    }
    expect(logoLayout('rashmilk')).toBeNull();
    expect(logoLayout('constructor')).toBeNull();
    expect(logoLayout('savod', { enabled: true, motion: 'turn', url: picture, ratio: 2 }))
      .toMatchObject({ src: picture, viewport: [0, 0, 100, 100], ratio: 2, motion: 'turn' });
  });
});

describe('localized website copy', () => {
  it('edits only the chosen language and leaves the source unmodified', () => {
    const original = uz.header.portfolio;
    const edits = { header: [{ path: 'portfolio', value: uz.atelier.gallery_title }] };
    expect(dictionaryFor('uz', edits).header.portfolio).toBe(uz.atelier.gallery_title);
    expect(dictionaryFor('uz').header.portfolio).toBe(original);
    expect(dictionaryFor('ru').header.portfolio).toBe('Портфолио');
  });

  it('allows nested arrays while retaining interpolation markers', () => {
    const source = [{ title: '{{years}}' }];
    expect(applyText(source, [{ path: '0.title', value: 'Tajriba {{years}}' }])[0].title).toBe('Tajriba {{years}}');
    expect(applyText(source, [{ path: '0.title', value: '{{clients}}' }])).toBe(source);
    expect(applyText(source, [{ path: '1.title', value: '{{years}}' }])).toBe(source);
    expect(applyText('SAVOD', [{ path: '$', value: 'SAVOD' }])).toBe('SAVOD');
  });

  it('does not publish raw markup, links, contact details, technical settings or unknown keys', () => {
    expect(isEditorialText('cta', '<b>CTA</b>')).toBe(false);
    expect(isEditorialText('cta', picture)).toBe(false);
    expect(isEditorialText('cta', '+998 90')).toBe(false);
    expect([...textFields({ href: '/x', price: '1', slug: 'savod', title: 'SAVOD' }).keys()]).toEqual(['title']);
    const dict = { header: uz.header };
    const changes = [{ path: 'constructor.name', value: 'SAVOD' }, { path: '__proto__.title', value: 'SAVOD' }];
    expect(applySections(dict, { header: changes, unused: changes })).toEqual(dict);
    expect(Object.hasOwn(Object.prototype, 'title')).toBe(false);
  });
});
