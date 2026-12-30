// Optional check for the two approved homepage slides. Existing local files
// are the release inputs. A new Studio asset goes straight to the CDN.
import { readFile } from 'node:fs/promises';

const variants = JSON.parse(await readFile('src/lib/hero-cdn-images.json', 'utf8'));
const sourcePattern = /^https:\/\/cdn\.sanity\.io\/images\/h6ymmj0v\/production\/[a-f0-9]{40}-\d+x\d+\.jpg$/;
const filePattern = /^\/images\/home-slides\/(?:shirona|rashmilk)-(?:src|detail)-(\d+)\.[a-f0-9]{10}\.webp$/;

async function checkFile(source, width, path) {
  if (filePattern.exec(path)?.[1] !== width) throw new Error('Unexpected local image or width');
  const original = await readFile('public' + path);
  const response = await fetch(source + '?auto=format&fit=max&w=' + width + '&q=75', {
    headers: { Accept: 'image/webp' }, redirect: 'error', signal: AbortSignal.timeout(30000),
  });
  if (!response.ok) throw new Error('Sanity response ' + response.status);
  if (!original.equals(Buffer.from(await response.arrayBuffer()))) {
    throw new Error('Published image differs from the approved file ' + path);
  }
  return original.byteLength;
}

let count = 0;
let total = 0;
for (const [source, sizes] of Object.entries(variants)) {
  if (!sourcePattern.test(source)) throw new Error('Unexpected source');
  for (const [width, path] of Object.entries(sizes)) {
    total += await checkFile(source, width, path);
    count++;
  }
}
if (!count) throw new Error('No approved images to check');
console.info('Checked published WebP files without changing local copies', { count, bytes: total });
