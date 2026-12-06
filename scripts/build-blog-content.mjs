// src/posts/{lang}/*.md fayllarini src/lib/blog-markdown-content.json ga yig'adi.
// Cloudflare Workers'da fayl tizimi yo'q — blog maqolalari shu JSON'dan o'qiladi.
// Ishga tushirish: node scripts/build-blog-content.mjs  (test sinxronlikni tekshiradi)
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve('src/posts');
const out = path.resolve('src/lib/blog-markdown-content.json');
const content = {};
for (const lang of ['uz', 'ru', 'en', 'zh']) {
  const dir = path.join(root, lang);
  content[lang] = {};
  if (!fs.existsSync(dir)) continue;
  for (const file of fs.readdirSync(dir).filter((f) => f.endsWith('.md')).sort()) {
    content[lang][file.slice(0, -3)] = fs.readFileSync(path.join(dir, file), 'utf8').replace(/\r\n/g, '\n');
  }
}
fs.writeFileSync(out, JSON.stringify(content) + '\n');
console.log(`blog-markdown-content.json: ${Object.values(content).reduce((n, l) => n + Object.keys(l).length, 0)} maqola`);
