// Manual transfer of already published articles. Run through the existing
// Sanity workflow, or preview locally with node --import tsx scripts/migrate-blog-to-sanity.mts.
import assert from 'node:assert/strict';
import { createClient } from '@sanity/client';
import { imageUrls, missingPosts, publishedArticles } from './lib/published-blog.mts';

const write = process.argv.includes('--write');
const token = process.env.SANITY_TOKEN;
if (write && (!token || (process.env.GITHUB_ACTIONS && process.env.GITHUB_REF !== 'refs/heads/main'))) {
  throw Error('A reviewed main branch and an authorized token are required');
}
const client = createClient({
  projectId: process.env.SANITY_PROJECT_ID || 'h6ymmj0v',
  dataset: process.env.SANITY_DATASET || 'production',
  apiVersion: '2025-06-15', useCdn: false, perspective: 'raw', token,
});
const snapshot = await client.fetch(`{
  "posts": *[_type == "post"]{_id, language, "slug": slug.current},
  "covers": *[_type == "blogCover" && !(_id in path("drafts.**")) && defined(coverImage.asset)]{
    "slug": slug.current, "asset": coverImage.asset._ref
  },
  "images": *[_type == "sanity.imageAsset" && url in $imageUrls]{_id, url}
}`, { imageUrls });
const pending = missingPosts(snapshot);
const bytes = Buffer.byteLength(JSON.stringify(pending));
console.info('CMS content preflight', JSON.stringify({
  mode: write ? 'write' : 'dry-run', source: publishedArticles.length, pending: pending.length,
  preserved: publishedArticles.length - pending.length,
  images: pending.filter(p => p.coverImage || p.image).length, bytes,
}));
for (const post of pending) console.info('Published source', post.language, post.slug.current);
if (!write || !pending.length) process.exit(0);

if (bytes > 3500000) throw Error('Transfer exceeds the single transaction limit');
const tx = client.transaction();
for (const post of pending) tx.create(post);
await tx.commit({ visibility: 'sync' });

const rows = await client.fetch(`*[_type == "post" && _id in $ids]`, { ids: pending.map(p => p._id) });
for (const post of pending) {
  const found = rows.find((row: { _id: string }) => row._id === post._id);
  assert.ok(found, 'Missing article ' + post._id);
  for (const [key, value] of Object.entries(post)) {
    assert.deepEqual(found[key], value, 'Published field mismatch ' + post._id + '/' + key);
  }
}
console.info('Verified documents', JSON.stringify({ articles: rows.length }));
