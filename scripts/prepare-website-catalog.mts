// A single published revision for prices, the proposal builder, SEO, and all four languages.
// No token, drafts or CRM data are needed by the build.
import { mkdir, rename, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { createClient } from '@sanity/client';
import { approvedRelease, catalogId, copyIds, stateId } from './lib/website-catalog.mts';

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
  }
}`;

const snapshot = await client.fetch(query, { stateId, catalogId, copyIds }, { timeout: 20000 }).catch(error => {
  if (!process.argv.includes('--dev')) throw error;
  console.warn('Studio unavailable. Local development uses the bundled catalog.');
  return { groups: [] };
});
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
