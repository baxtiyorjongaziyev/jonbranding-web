// A single published revision for prices, the proposal builder, SEO, and all four languages.
// No token, drafts or CRM data are needed by the build.
import { mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { createClient } from '@sanity/client';
import { approvedRelease, catalogId, copyIds, stateId } from './lib/website-catalog.mts';
import { checkWebsiteText } from './lib/website-text-check.mts';
import { publicTexts } from './lib/website-text-sources.mts';

const dev = process.argv.includes('--dev');
const target = join(process.cwd(), 'node_modules/.cache/jonbranding/catalog.json');
const client = createClient({
  projectId: 'h6ymmj0v', dataset: 'production', apiVersion: '2025-06-15',
  useCdn: false, perspective: 'published',
});
const query = `{
  "managed": *[_id==$stateId && _type=="websiteState"][0].catalogManaged,
  "catalog": *[_id==$catalogId && _type=="websiteCatalog"][0]{ rates[]{ id, amount } },
  "groups": *[_id in $copyIds && _type=="websiteText" && catalogContent == true]{
    _id, section, entries[]{ path, uz, ru, en, zh, baseline{ uz, ru, en, zh } }
  },
  "texts": *[_type=="websiteText" && catalogContent != true]{
    section, entries[]{ path, uz, ru, en, zh, baseline{ uz, ru, en, zh } }
  }
}`;

const snapshot = await client.fetch(query, { stateId, catalogId, copyIds }, { timeout: 20000 }).catch(error => {
  if (!dev) throw error;
  console.warn('Studio unavailable. Local development uses the bundled catalog.');
  return { groups: [], texts: [] };
});

const { lost, ignored, unlisted } = checkWebsiteText(publicTexts(), snapshot.texts);
if (lost.length) {
  const message = 'Studio’da tahrirlangan matn kodda topilmadi: ' + lost.join(', ')
    + '. Dizayn o‘zgarganda ham kalit nomini saqlang yoki tahrirni yangi kalitli qatorga ko‘chiring.';
  if (!dev) throw Error(message);
  console.warn(message);
}
if (ignored.length) console.warn('Studio tahriri saytda chiqmaydi (belgi yoki uzunlik mos emas):', ignored.join(', '));
if (unlisted.length) console.warn('Saytda bor, Studio’da yo‘q matnlar:', unlisted.join(', '));
const titles = JSON.parse(await readFile(join(process.cwd(), 'scripts/lib/public-copy-groups.json'), 'utf8'));
const absent = Object.keys(titles).filter(section => !snapshot.texts.some(row => row.section === section));
if (absent.length) console.warn('Studio’da e’lon qilinmagan bo‘limlar:', absent.map(section => titles[section]).join(', '));

const release = approvedRelease(snapshot);
const json = JSON.stringify(release);
const temporary = target + '.' + process.pid;
await mkdir(dirname(target), { recursive: true });
try {
  await writeFile(temporary, json, 'utf8');
  await rename(temporary, target);
} finally {
  await rm(temporary, { force: true });
}
console.info('Catalog checked', { rates: Object.keys(release.prices ?? {}).length, bytes: Buffer.byteLength(json) });
