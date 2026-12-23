// Servis hisobi kaliti (SA_JSON) blog muqovalari papkasini o'qiy oladimi — tekshiradi.
// Kalitning o'zi hech qachon chiqarilmaydi, faqat natija.
import { createSign } from 'node:crypto';
import { readFileSync } from 'node:fs';

// Tashqi javobdan kelgan matn logga qator yoki buyruq (`::...::`) qo'sha olmasin.
const clean = (text) => String(text).replace(/[^\w.@ ()'?:,-]/g, '').replaceAll('::', '').slice(0, 200);
const fail = (message) => {
  console.error('::error::' + clean(message));
  process.exit(1);
};

const folderId = JSON.parse(readFileSync('wrangler.jsonc', 'utf8')).vars?.BLOG_COVER_DRIVE_FOLDER_ID;
if (!folderId) fail("wrangler.jsonc da BLOG_COVER_DRIVE_FOLDER_ID yo'q");

let raw = (process.env.SA_JSON || '').trim();
if (!raw) fail("GOOGLE_SERVICE_ACCOUNT_JSON secret'i yo'q");
if (!raw.startsWith('{')) raw = Buffer.from(raw, 'base64').toString('utf8');

let account;
try {
  account = JSON.parse(raw);
} catch {
  // Asl xato matni kalit bo'lagini ko'rsatishi mumkin — chiqarilmaydi.
  fail("Kalit JSON emas");
}
if (!account.client_email || !account.private_key) fail("Kalitda client_email yoki private_key yo'q");

const encode = (value) => Buffer.from(JSON.stringify(value)).toString('base64url');
const now = Math.floor(Date.now() / 1000);
const unsigned = `${encode({ alg: 'RS256', typ: 'JWT' })}.${encode({
  iss: account.client_email,
  scope: 'https://www.googleapis.com/auth/drive.readonly',
  aud: 'https://oauth2.googleapis.com/token',
  iat: now,
  exp: now + 600,
})}`;
const signature = createSign('RSA-SHA256').update(unsigned).sign(account.private_key, 'base64url');

const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
  method: 'POST',
  body: new URLSearchParams({
    grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
    assertion: `${unsigned}.${signature}`,
  }),
});
const token = (await tokenResponse.json().catch(() => ({}))).access_token;
if (!token) fail(`Google kalitni qabul qilmadi (${tokenResponse.status})`);

// Ulashilmagan papkada Drive xato emas, bo'sh ro'yxat qaytaradi — shuning uchun avval papkaning o'zi so'raladi.
const drive = async (path) => {
  const response = await fetch(`https://www.googleapis.com/drive/v3/files${path}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!response.ok) {
    fail(`Drive ${response.status}: papka ${account.client_email} ga ulashilganmi?`);
  }
  return response.json();
};
await drive(`/${folderId}?fields=id&supportsAllDrives=true`);
const query = new URLSearchParams({
  q: `'${folderId}' in parents and trashed = false and mimeType contains 'image/'`,
  fields: 'files(id)',
  pageSize: '200',
  supportsAllDrives: 'true',
  includeItemsFromAllDrives: 'true',
});
const { files = [] } = await drive(`?${query}`);
console.log(`Kalit ishlaydi: papkada ${Number(files.length)} ta rasm ko'rindi.`);
