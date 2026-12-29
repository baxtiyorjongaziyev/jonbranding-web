// One-time transfer of reviewed, already public media into editable Studio
// records. No chat/client imports, no deletes, no updates to existing values.
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { basename } from 'node:path';
import { createClient } from '@sanity/client';
import { DEFAULT_CONTACTS } from '../src/lib/contacts.ts';
import { reportUsage } from './lib/sanity-usage.mts';

const json = (path: string) => JSON.parse(readFileSync(path, 'utf8'));
const media = json('src/data/review-media.json');
const pairs = json('src/data/comparisons.json');
const approved = json('scripts/lib/reviewed-media-sha256.json');
function approvedBytes(path: string) {
  if (!Object.hasOwn(approved, path)) throw Error('Unapproved asset path');
  const bytes = readFileSync('public' + path);
  if (!bytes.length || createHash('sha256').update(bytes).digest('hex') !== approved[path]) {
    throw Error('Approved media changed');
  }
  return bytes;
}
const languages = ['uz', 'ru', 'en', 'zh'];
const dict = Object.fromEntries(languages.map(lang => [lang, json('src/locales/' + lang + '.json')]));
const translations = (get: (dictionary: any) => string) =>
  Object.fromEntries(languages.map(lang => [lang, get(dict[lang])]));

const token = process.env.SANITY_TOKEN;
const write = process.argv.includes('--write');
if (write && (!token || (process.env.GITHUB_ACTIONS && process.env.GITHUB_REF !== 'refs/heads/main'))) {
  throw Error('Writing requires an authorized token and the reviewed main branch on GitHub');
}
const client = createClient({
  projectId: 'h6ymmj0v', dataset: 'production', apiVersion: '2025-06-15',
  perspective: 'raw', useCdn: false, token,
});
await reportUsage(token);

const settingsId = 'siteSettings';
const ids = [settingsId, ...media.map(m => m.id), ...pairs.flatMap(p => [p._id, p.projectId])];
const existing = await client.fetch(`*[_id in $ids] {
  _id, _type, _rev, "slug":slug.current, reviewsManaged, comparisonsManaged,
  "oldId":coalesce(oldImg.asset._ref,beforeImage.asset._ref),
  "newId":coalesce(newImg.asset._ref,afterImage.asset._ref),
  "fileId":coalesce(videoFile.asset._ref,audioFile.asset._ref),
  "hasCover":defined(coverImage.asset), "hasDraft":_id in path("drafts.**")
}`, { ids: [...ids, ...ids.map(id => 'drafts.' + id)] });
const records = new Map(existing.map(row => [row._id, row]));
const settings = records.get(settingsId);
if (settings?.reviewsManaged && settings?.comparisonsManaged) {
  console.info('CMS transfer already complete. Edits and removals preserved.');
  process.exit(0);
}
// Referenced projects are read-only. Never promote unpublished content or
// modify a record being edited. Existing published rows have local defaults.
const drafts = new Set(existing.filter(r => r.hasDraft).map(row => row._id.slice('drafts.'.length)));
const targets = [settingsId, ...media.map(m => m.id), ...pairs.map(p => p._id)];
const editing = targets.filter(id => drafts.has(id));
console.info('Draft preflight', {
  readOnly: drafts.size - editing.length, protected: editing.length,
  settings: drafts.has(settingsId), unpublished: editing.filter(id => !records.has(id)).length,
});
if (drafts.has(settingsId) || editing.some(id => !records.has(id))) {
  throw Error('Draft present for an unpublished record or settings. No changes made.');
}
if (settings?.comparisonsManaged || settings?.reviewsManaged) throw Error('Partial migration detected');
if (settings && settings._type !== settingsId) throw Error('Unexpected settings type');
const added = new Map([
  ['sherbek-muborak-davra', ['sherbek', 'projects', -3]],
  ['qadoq-patent', ['packaging', 'packageService', -2]],
  ['mohim-pardalari', ['curtains', '', -1]],
]);

for (const item of media) {
  const record = records.get(item.id);
  if (added.has(item.id) ? record : record?._type !== 'testimonial') throw Error('Unexpected testimonial set');
  if (item.originalFile && record?.fileId !== item.originalFile) throw Error('Testimonial media changed');
  for (const path of [item.video, item.audio].filter(Boolean)) {
    approvedBytes(path);
  }
}
for (const pair of pairs) {
  const project = records.get(pair.projectId);
  if (project?._type !== 'portfolio' || project.slug !== pair.slug) throw Error('Portfolio link needs review');
  const doc = records.get(pair._id);
  if (pair.assets[0].startsWith('image-')) {
    if (doc?._type !== 'comparison' || doc.oldId !== pair.assets[0] || doc.newId !== pair.assets[1]) {
      throw Error('Comparison changed');
    }
  } else if (doc) throw Error('Comparison ID already in use');
}

// Only transfer reviewed image files from this commit. The full-size videos
// stay on the website origin. New media uploaded by an editor wins at runtime.
const pending = new Map<string, string>();
const reused = new Set<string>();
for (const [file, expected] of [
  ...media.filter(row => !row.vimeo).map(row => [row.cover, row.assetHash]),
  ...pairs.flatMap(row => [[row.oldImg, row.assets[0]], [row.newImg, row.assets[1]]]),
]) {
  if (!file) continue;
  if (file.startsWith('https://cdn.sanity.io/images/h6ymmj0v/production/')) {
    reused.add('image-' + basename(file).replace('.', '-'));
  } else if (expected?.startsWith('image-')) {
    reused.add(expected);
  } else {
    if (!/^\/images\/[a-z0-9/-]+\.(?:jpg|webp)$/.test(file)) throw Error('Invalid approved asset path');
    approvedBytes(file);
    pending.set(file, expected);
  }
}
const assets = await client.fetch('*[_type == "sanity.imageAsset" && (_id in $ids || sha1hash in $hashes)]{_id,sha1hash}', {
  ids: [...reused], hashes: [...pending.values()],
});
const byHash = new Map(assets.map(a => [a.sha1hash, a._id]));
if ([...reused].some(id => !assets.some(a => a._id === id))) throw Error('Missing Sanity image');
const uploads = [...pending].filter(([, hash]) => !byHash.has(hash));
console.info('Reviewed media', { mode: write ? 'write' : 'dry-run', newReviews: added.size, existingReviews: media.length - added.size,
  comparisons: pairs.length, newImages: uploads.length, reusedImages: reused.size });
if (!write) process.exit(0);

for (const [path, hash] of uploads) {
  const asset = await client.assets.upload('image', approvedBytes(path), {
    filename: basename(path), extract: ['lqip'],
  });
  if (asset.sha1hash !== hash) throw Error('Uploaded asset integrity failure');
  byHash.set(hash, asset._id);
}

function image(file: string, expected?: string) {
  const id = expected?.startsWith('image-') ? expected : file.startsWith('https://')
    ? 'image-' + basename(file).replace('.', '-') : byHash.get(expected);
  if (!id) throw Error('Missing approved asset');
  return { _type: 'image', asset: { _type: 'reference', _ref: id } };
}

const tx = client.transaction();
function save(id: string, type: string, fields: Record<string, unknown>) {
  if (drafts.has(id)) return;
  const old = records.get(id);
  if (old) {
    tx.patch(id, patch => patch.ifRevisionId(old._rev).setIfMissing(fields));
  } else {
    tx.create({ _id: id, _type: type, ...fields });
  }
}

for (const item of media) {
  const fields: Record<string, unknown> = {};
  // Existing approved portraits are left untouched.
  if (!item.vimeo) fields.coverImage = image(item.cover, item.assetHash);
  if (item.video) {
    fields.videoShape = item.round ? 'round' : 'portrait';
    fields.durationSeconds = item.seconds;
  }
  const channel = added.get(item.id);
  if (channel) {
    const [who, business, order] = channel;
    fields.name = dict.uz.channelReviews[who];
    fields.localizedName = Object.fromEntries(languages.slice(1).map(lang => [lang, dict[lang].channelReviews[who]]));
    fields.company = translations(t => business ? t.channelReviews[business] : 'Melamus');
    fields.order = order;
    if (item.video) fields.videoUrl = item.video;
    else fields.quote = translations(t => t.channelReviews.quote);
  }
  save(item.id, 'testimonial', fields);
}

for (const pair of pairs) {
  const { _id, id, brand, order, kind, oldName, projectId } = pair;
  save(_id, 'comparison', {
    brand, order, kind,
    project: { _type: 'reference', _ref: projectId, _weak: true },
    ...(oldName ? { oldName } : { oldImg: image(pair.oldImg, pair.assets[0]) }),
    newImg: image(pair.newImg, pair.assets[1]),
    label: translations(t => t.beforeAfter.labels[id] || brand),
    caption: translations(t => t.beforeAfter.cases[id]),
  });
}

save(settingsId, settingsId, {
  phone: DEFAULT_CONTACTS.phoneE164,
  telegramPersonal: DEFAULT_CONTACTS.telegramContactUrl,
  telegramChannel: DEFAULT_CONTACTS.telegramChannelUrl,
  instagram: DEFAULT_CONTACTS.instagramUrl,
  comparisonsManaged: true, reviewsManaged: true,
});
await tx.commit({ visibility: 'sync' });
const check = await client.fetch(`{
  "comparisons": count(*[_type == 'comparison' && _id in $pairs && defined(newImg.asset) && (defined(oldImg.asset) || defined(oldName))]),
  "reviews": count(*[_type == 'testimonial' && _id in $reviews]),
  "managed": defined(*[_id == 'siteSettings' && reviewsManaged && comparisonsManaged][0])
}`, { pairs: pairs.map(row => row._id), reviews: media.map(row => row.id) });
console.info('Read-back', check);
if (!check.managed || check.reviews !== media.length || check.comparisons !== pairs.length) throw Error('Read-back failed');
