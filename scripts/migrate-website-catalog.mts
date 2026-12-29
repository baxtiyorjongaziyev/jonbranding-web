// One-time initialization from the approved, already public service pages.
import { createClient } from '@sanity/client';
import {
  approvedRelease, catalogId, copyIds, editorialDocuments, rates, stateId,
} from './lib/website-catalog.mts';

const write = process.argv.includes('--write');
const token = process.env.SANITY_TOKEN;
if (write && (!token || (process.env.GITHUB_ACTIONS && process.env.GITHUB_REF !== 'refs/heads/main'))) {
  throw Error('A reviewed main branch and an authorized token are required');
}

const client = createClient({
  projectId: 'h6ymmj0v', dataset: 'production', apiVersion: '2025-06-15',
  useCdn: false, perspective: 'raw', token,
});
const ids = [stateId, catalogId, ...copyIds];
const existing = await client.fetch('*[_id in $ids]{_id,_type,_rev,homeManaged,copyManaged,catalogManaged}', {
  ids: [...ids, ...ids.map(id => 'drafts.' + id)],
});
const state = existing.find(row => row._id === stateId);
if (!state?.homeManaged || !state.copyManaged || state._type !== stateId) throw Error('Website setup is incomplete');
if (state.catalogManaged) {
  console.info('CMS content transfer already complete. Published prices and all drafts preserved.');
  process.exit(0);
}
if (existing.length !== 1) throw Error('Existing record or draft. No content was changed.');
const groups = editorialDocuments();
const catalog = { _type: 'websiteCatalog', _id: catalogId, rates };
const release = approvedRelease({ managed: true, catalog, groups });
if (Object.keys(release.copy ?? {}).length) throw Error('Unexpected changes in the baseline');
const bytes = Buffer.byteLength(JSON.stringify({ catalog, groups }));
if (bytes > 3500000) throw Error('Catalog is too large to initialize in one transaction');
console.info('CMS content preflight', JSON.stringify({
  mode: write ? 'write' : 'dry-run', rates: rates.length, groups: groups.length,
  entries: groups.reduce((total, doc) => total + doc.entries.length, 0), bytes,
}));
if (!write) process.exit(0);

const transaction = client.transaction().create(catalog);
for (const group of groups) transaction.create(group);
transaction.patch(stateId, patch => patch.ifRevisionId(state._rev).set({ catalogManaged: true }));
await transaction.commit({ visibility: 'sync' });
const live = await client.fetch(`{
  "managed": *[_id==$stateId][0].catalogManaged,
  "catalog": *[_id==$catalogId && _type=="websiteCatalog"][0]{rates[]{id,amount}},
  "groups": *[_id in $copyIds && _type=="websiteText" && catalogContent==true]{_id,section,entries}
}`, { stateId, catalogId, copyIds });
const checked = approvedRelease(live);
if (JSON.stringify(checked) !== JSON.stringify(release)) throw Error('Published catalog did not match checked release');
console.info('Verified documents', JSON.stringify({ rates: live.catalog.rates.length, groups: live.groups.length }));
