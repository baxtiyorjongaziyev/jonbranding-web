// One-time Studio setup using the already published site and approved artwork.
// The workflow does not read chats, customer records, secrets or draft bodies.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename } from 'node:path';
import { createHash } from 'node:crypto';
import { createClient } from '@sanity/client';
import { workLogos, logoSource } from '../src/lib/approved-work-logos.ts';
import { publicTexts, textDocument } from './lib/website-text-sources.mts';

const json = (file: string) => JSON.parse(readFileSync(file, 'utf8'));
const home = json('src/data/home-page.json');
const backgrounds = json('src/data/logo-backgrounds.json');
const projectIds = json('scripts/lib/home-projects.json');
const approved = json('scripts/lib/home-artwork-sha256.json');
const sections = json('scripts/lib/public-copy-groups.json');

const write = process.argv.includes('--write');
const token = process.env.SANITY_TOKEN;
if (write && (!token || (process.env.GITHUB_ACTIONS && process.env.GITHUB_REF !== 'refs/heads/main'))) {
  throw Error('An authorized token and a reviewed main branch are required on GitHub');
}
const client = createClient({
  projectId: 'h6ymmj0v', dataset: 'production', apiVersion: '2025-06-15',
  useCdn: false, perspective: 'raw', token,
});
const stateId = 'websiteState';
const homeId = 'website-home';
const reference = (id: string) => ({ _type: 'reference', _ref: id, _weak: true });

const texts = publicTexts();
const documents = Object.entries(sections).map(([section, title]) => textDocument(texts, section, title));
const bytes = Buffer.byteLength(JSON.stringify(documents));
if (bytes > 3_500_000) throw Error('Public text exceeds the import size budget');
const targets = [stateId, homeId, ...documents.map(d => d._id)];
const existing = await client.fetch('*[_id in $ids]{_id,_type,_rev,homeManaged,copyManaged,reviewsManaged,comparisonsManaged}', {
  ids: [...targets, ...targets.map(id => 'drafts.' + id)],
});
if (process.argv.includes('--missing')) {
  // Sections added after the first import. The file holds drafts only: the owner publishes them in Studio.
  // Without SANITY_TOKEN existing drafts are invisible here; the CLI's --missing flag leaves them as they are.
  const drafts = documents.filter(doc => !existing.some(row => row._id === doc._id || row._id === 'drafts.' + doc._id))
    .map(doc => ({ ...doc, _id: 'drafts.' + doc._id }));
  const file = 'node_modules/.cache/jonbranding/text-drafts.json';
  mkdirSync('node_modules/.cache/jonbranding', { recursive: true });
  writeFileSync(file, JSON.stringify(drafts, null, 1));
  console.info(drafts.map(doc => doc.section + ': ' + doc.entries.length).join('\n') || 'Every section is already in Studio.');
  console.info('Drafts file:', file, '\nnpx sanity documents create ' + file + ' --missing');
  process.exit(0);
}
const status = existing.find(row => row._id === stateId);
if (status?.homeManaged && status?.copyManaged) {
  // The original import predated the separate round video section.
  // Do not regenerate the array: its keys and translated values belong to the editor.
  const id = 'web-text-reviewsPage';
  const doc = existing.find(row => row._id === id && row._type === 'websiteText');
  if (!doc || existing.some(row => row._id === 'drafts.' + id)) {
    throw Error('Review texts are missing or have an open draft. No changes made.');
  }
  const current = await client.fetch('*[_id == $id && section == "reviewsPage"][0].entries[]{_key,path}', { id });
  const entry = documents.find(row => row._id === id)?.entries.find(row => row.path === 'round');
  if (!entry || !Array.isArray(current) || !current.some(row => row.path === 'video')) {
    throw Error('Expected review labels not found');
  }
  if (current.some(row => row.path === entry.path)) {
    console.info('Round video label already exists. Editorial changes preserved.');
    process.exit(0);
  }
  const key = 'roundVideoTitle';
  if (current.some(row => row._key === key)) throw Error('Review label key already in use');
  if (write) {
    await client.patch(id).ifRevisionId(doc._rev).append('entries', [{ ...entry, _key: key }])
      .commit({ visibility: 'sync' });
    const added = await client.fetch('count(*[_id == $id][0].entries[path == "round" && _key == $key])', { id, key });
    if (added !== 1) throw Error('Round video label verification failed');
  }
  console.info(write ? 'Round video label added and verified.' : 'Dry run: one new round video label.');
  process.exit(0);
}
if (!status?.reviewsManaged || !status?.comparisonsManaged || status._type !== stateId) throw Error('Missing website state');
if (status.homeManaged || status.copyManaged || existing.some(row => row._id !== stateId)) {
  throw Error('Public content already exists or has a draft. No changes made.');
}

const slugs = [...new Set([...Object.keys(workLogos), ...[...home.slides, ...home.gallery].map(p => p.slug)])];
const published = await client.fetch('*[_type=="portfolio" && _id in $ids]{_id,_rev,"slug":slug.current,"configured":defined(logoAnimation)}', { ids: Object.values(projectIds) });
const projects = new Map(published.map(row => [row.slug, row]));
if (projects.size !== slugs.length || published.length !== projects.size ||
  slugs.some(slug => !Object.hasOwn(projectIds, slug) || projects.get(slug)?._id !== projectIds[slug])) {
  throw Error('Project identities changed');
}
const links = [...home.slides, ...home.gallery];
if (links.some(p => projects.get(p.slug)?._id !== p.projectId)) throw Error('Project reference changed');
const editing = await client.fetch('*[_id in $ids]._id', { ids: published.map(p => 'drafts.' + p._id) });
const motions = Object.entries(workLogos).filter(([slug]) => {
  const project = projects.get(slug);
  return !project.configured && !editing.includes('drafts.' + project._id);
});
const brands = await client.fetch('*[_type == "brand" && name in $brands && !(_id in path("drafts.**")) && !(_id in path("versions.**"))]{_id,name}', {
  brands: home.featuredBrands,
});
const featuredBrands = home.featuredBrands.map((name: string, index: number) => {
  const matches = brands.filter(row => row.name === name);
  if (matches.length !== 1) throw Error('Review client identities');
  return { ...reference(matches[0]._id), _key: 'brand' + index };
});

function reviewedFile(file: string) {
  if (!Object.hasOwn(approved, file) || !/^\/(?:images|videos)\/[a-zA-Z0-9_/-]+\.(?:png|svg|webp|jpe?g|mp4)$/.test(file)) {
    throw Error('Unapproved file path');
  }
  let data = readFileSync('public' + file);
  if (file.endsWith('.svg')) data = Buffer.from(data.toString().replaceAll('\r\n', '\n'));
  if (createHash('sha256').update(data).digest('hex') !== approved[file]) throw Error('Approved artwork changed');
  return data;
}
const films = [home.agencyWide, home.agencyPhone, home.founder];
films.forEach(clip => reviewedFile(clip.file));
const originalImages = new Map<string, string>();
const local = new Set<string>();
for (const file of [
  ...links.flatMap(row => [row.image, row.src, row.mobileSrc, row.detail]),
  ...films.map(clip => clip.poster),
  ...motions.map(([, art]) => logoSource(art[0])),
].filter(Boolean)) {
  if (file.startsWith('https://cdn.sanity.io/images/h6ymmj0v/production/')) {
    originalImages.set(file, 'image-' + basename(file).replace('.', '-'));
  } else {
    reviewedFile(file);
    local.add(file);
  }
}
const available = await client.fetch('count(*[_type=="sanity.imageAsset" && _id in $ids])', { ids: [...originalImages.values()] });
if (available !== originalImages.size) throw Error('Original image is missing in Sanity');

console.info('CMS content preflight', JSON.stringify({
  mode: write ? 'write' : 'dry-run', groups: documents.length,
  entries: documents.reduce((n, row) => n + row.entries.length, 0), bytes,
  gallery: home.gallery.length, slides: home.slides.length, films: films.length,
  animations: motions.length, preserved: Object.keys(workLogos).length - motions.length,
  artwork: local.size, original: available,
}));
if (!write) process.exit(0);

for (const path of local) {
  const data = reviewedFile(path);
  const asset = await client.assets.upload('image', data, { filename: basename(path), extract: ['lqip'] });
  if (asset.size !== data.length || !asset._id.startsWith('image-')) throw Error('Artwork transfer failed');
  originalImages.set(path, asset._id);
}

function image(path: string) {
  const id = originalImages.get(path);
  if (!id) throw Error('Missing reference');
  return { _type: 'image', asset: { _type: 'reference', _ref: id }, originalAsset: id };
}
function film(clip: { file: string; poster: string; seconds: number }) {
  return { file: clip.file, seconds: clip.seconds, posterImage: image(clip.poster) };
}

const transaction = client.transaction();
transaction.create({
  _type: 'homePage', _id: homeId, sections: home.sections, featuredBrands,
  slides: home.slides.map((item, index) => ({
    _key: 'slide' + index, _type: 'heroSlide', project: reference(item.projectId), image: image(item.src),
    ...(item.mobileSrc ? { mobileImage: image(item.mobileSrc) } : {}),
    ...(item.detail ? { detailImage: image(item.detail) } : {}),
  })),
  gallery: home.gallery.map((item, index) => ({
    _key: 'item' + index, _type: 'galleryItem', project: reference(item.projectId), image: image(item.image),
  })),
  agencyWide: film(home.agencyWide), agencyPhone: film(home.agencyPhone), founder: film(home.founder),
});
for (const doc of documents) transaction.create(doc);
for (const [slug, [filename, , , motion, division]] of motions) {
  const project = projects.get(slug);
  transaction.patch(project._id, patch => patch.ifRevisionId(project._rev).setIfMissing({
    logoAnimation: {
      enabled: true, motion, division, background: backgrounds[filename],
      image: image(logoSource(filename)),
    },
  }));
}
transaction.patch(stateId, patch => patch.ifRevisionId(status._rev).set({ homeManaged: true, copyManaged: true }));
await transaction.commit({ visibility: 'sync' });
const verified = await client.fetch('{"sections":count(*[_id==$home][0].sections),"groups":count(*[_id in $ids && _type=="websiteText"]),"logos":count(*[_id in $projects && defined(logoAnimation.image.asset)])}', {
  home: homeId, ids: documents.map(doc => doc._id), projects: motions.map(([slug]) => projects.get(slug)._id),
});
console.info('Verified documents', JSON.stringify(verified));
if (verified.sections !== home.sections.length || verified.groups !== documents.length || verified.logos !== motions.length) {
  throw Error('Read-back verification failed');
}
