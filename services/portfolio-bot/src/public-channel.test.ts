import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'fs';
import os from 'os';
import path from 'path';
import {
  decodeHtmlEntities,
  downloadPublicAlbum,
  extractMessageText,
  isAllowedTelegramCdnUrl,
  normalizeChannelSlug,
  parsePublicChannelHtml,
  readPublicChannel,
  sendBotApiMessage,
  splitTelegramMessage,
} from './public-channel.js';

const SAMPLE_HTML = `
<section class="tgme_channel_history js-message_history">
  <div class="tgme_widget_message_centered js-messages_more_wrap">
    <a href="/s/JonBranding?before=383" class="tme_messages_more js-messages_more" data-before="383"></a>
  </div>
  <div class="tgme_widget_message_wrap js-widget_message_wrap">
    <div class="tgme_widget_message js-widget_message" data-post="JonBranding/383">
      <div class="tgme_widget_message_user"><i class="tgme_widget_message_user_photo"><img src="https://cdn4.telesco.pe/file/avatar.jpg"></i></div>
      <div class="tgme_widget_message_bubble">
        <div class="tgme_widget_message_grouped_wrap">
          <a class="tgme_widget_message_photo_wrap grouped_media_wrap" style="background-image:url('https://cdn4.telesco.pe/file/photo1.jpg')" href="https://t.me/JonBranding/383?single"></a>
          <a class="tgme_widget_message_photo_wrap grouped_media_wrap" style="background-image:url('https://cdn4.telesco.pe/file/photo2.jpg')" href="https://t.me/JonBranding/384?single"></a>
          <a class="tgme_widget_message_photo_wrap grouped_media_wrap" style="background-image:url('https://evil.example.com/p.jpg')" href="https://t.me/JonBranding/385?single"></a>
        </div>
        <div class="tgme_widget_message_text js-message_text" dir="auto"><div class="tgme_widget_message_text js-message_text" dir="auto">Fadak Market belgisida uchta narsa bor.<br/><br/>G&#39;ildiraklari va brendbuk tayyorladik.<br/>Telegram: <a href="https://t.me/jonbranding">@jonbranding</a></div></div>
        <div class="tgme_widget_message_footer">
          <time datetime="2026-12-25T04:07:12+00:00" class="time">04:07</time>
        </div>
      </div>
    </div>
  </div>
</section>
`;

test('normalizeChannelSlug toza slug qaytaradi va xavfli qiymatni rad etadi', () => {
  assert.equal(normalizeChannelSlug('@JonBranding'), 'JonBranding');
  assert.equal(normalizeChannelSlug('https://t.me/s/JonBranding'), 'JonBranding');
  assert.throws(() => normalizeChannelSlug('../etc/passwd'));
});

test('isAllowedTelegramCdnUrl faqat Telegram CDN HTTPS URL ga ruxsat beradi', () => {
  assert.equal(isAllowedTelegramCdnUrl('https://cdn4.telesco.pe/file/abc.jpg'), true);
  assert.equal(isAllowedTelegramCdnUrl('https://cdn1.telegram-cdn.org/file/abc.jpg'), true);
  assert.equal(isAllowedTelegramCdnUrl('http://cdn4.telesco.pe/file/abc.jpg'), false);
  assert.equal(isAllowedTelegramCdnUrl('https://evil.example.com/file/abc.jpg'), false);
  assert.equal(isAllowedTelegramCdnUrl('http://127.0.0.1/secret'), false);
});

test('parsePublicChannelHtml ichki nested div matn, albom rasmlari va sanani oladi', () => {
  const parsed = parsePublicChannelHtml(SAMPLE_HTML, 'JonBranding');
  assert.equal(parsed.beforeId, 383);
  assert.equal(parsed.posts.length, 1);
  const post = parsed.posts[0];
  assert.equal(post.id, 383);
  assert.deepEqual(post.messageIds, [383, 384, 385]);
  assert.equal(post.mediaCount, 2);
  assert.deepEqual(post.photoUrls, [
    'https://cdn4.telesco.pe/file/photo1.jpg',
    'https://cdn4.telesco.pe/file/photo2.jpg',
  ]);
  assert.equal(post.date, '2026-12-25T04:07:12.000Z');
  assert.equal(
    post.text,
    "Fadak Market belgisida uchta narsa bor.\n\nG'ildiraklari va brendbuk tayyorladik.\nTelegram: @jonbranding"
  );
});

test('decodeHtmlEntities va extractMessageText murakkab entitilarni toza ochadi', () => {
  assert.equal(decodeHtmlEntities('A &amp; B &quot;C&quot; &#x27;D&#x27;'), `A & B "C" 'D'`);
  assert.equal(extractMessageText('<div>hech narsa</div>'), '');
});

test('readPublicChannel sahifalab oqiydi va dublikatlarni birlashtiradi', async () => {
  const page1 = SAMPLE_HTML;
  const page2 = `
    <div class="tgme_widget_message_wrap">
      <div class="tgme_widget_message" data-post="JonBranding/380">
        <div class="tgme_widget_message_text">Oldingi post matni</div>
        <time datetime="2026-12-20T05:00:00+00:00"></time>
      </div>
    </div>
  `;
  const calls: string[] = [];
  const fakeFetch = (async (input: string | URL | Request) => {
    const url = String(input);
    calls.push(url);
    return new Response(url.includes('before=383') ? page2 : page1, { status: 200 });
  }) as typeof fetch;

  const posts = await readPublicChannel('@JonBranding', 10, fakeFetch);
  assert.deepEqual(calls, ['https://t.me/s/JonBranding', 'https://t.me/s/JonBranding?before=383']);
  assert.deepEqual(
    posts.map((p) => p.id),
    [380, 383]
  );
});

test('readPublicChannel oxirgi limit ta xabar bilan cheklaydi va to‘liq albomni saqlaydi', async () => {
  const pageWithThree = `
    <div class="tgme_widget_message_wrap"><div class="tgme_widget_message" data-post="JonBranding/100"><div class="tgme_widget_message_text">Post 100</div></div></div>
    <div class="tgme_widget_message_wrap"><div class="tgme_widget_message" data-post="JonBranding/101"><div class="tgme_widget_message_text">Post 101</div></div></div>
    <div class="tgme_widget_message_wrap"><div class="tgme_widget_message" data-post="JonBranding/102"><div class="tgme_widget_message_text">Post 102</div></div></div>
  `;
  const fakeFetch = (async () => new Response(pageWithThree, { status: 200 })) as typeof fetch;

  const onlyLatest = await readPublicChannel('@JonBranding', 1, fakeFetch);
  assert.deepEqual(
    onlyLatest.map((p) => p.id),
    [102]
  );

  const latestTwo = await readPublicChannel('@JonBranding', 2, fakeFetch);
  assert.deepEqual(
    latestTwo.map((p) => p.id),
    [101, 102]
  );

  const zero = await readPublicChannel('@JonBranding', 0, fakeFetch);
  assert.deepEqual(zero, []);
});

test('downloadPublicAlbum faqat ruxsat etilgan rasm URL larini yuklaydi', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pub-alb-'));
  try {
    const fakeFetch = (async () =>
      new Response(Uint8Array.from([0xff, 0xd8, 0xff, 0xd9]), {
        status: 200,
        headers: { 'content-type': 'image/jpeg' },
      })) as typeof fetch;

    const files = await downloadPublicAlbum(
      {
        id: 383,
        messageIds: [383],
        text: 'test',
        mediaCount: 2,
        photoUrls: ['https://cdn4.telesco.pe/file/ok.jpg', 'https://evil.example.com/no.jpg'],
      },
      dir,
      fakeFetch,
      { retryDelayMs: 0 }
    );
    assert.equal(files.length, 1);
    assert.equal(files[0].mime, 'image/jpeg');
    assert.equal(fs.existsSync(files[0].path), true);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('downloadPublicAlbum vaqtinchalik 503 da qayta urinadi va tugallanmagan albomda xato qaytaradi', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pub-alb-retry-'));
  try {
    let secondPhotoAttempts = 0;
    const retryOkFetch = (async (input: string | URL | Request) => {
      const url = String(input);
      if (url.includes('photo2.jpg')) {
        secondPhotoAttempts += 1;
        if (secondPhotoAttempts === 1) {
          return new Response('Service Unavailable', { status: 503 });
        }
      }
      return new Response(Uint8Array.from([0xff, 0xd8, 0xff, 0xd9]), {
        status: 200,
        headers: { 'content-type': 'image/jpeg' },
      });
    }) as typeof fetch;

    const recovered = await downloadPublicAlbum(
      {
        id: 400,
        messageIds: [400, 401],
        text: 'albom',
        mediaCount: 2,
        photoUrls: [
          'https://cdn4.telesco.pe/file/photo1.jpg',
          'https://cdn4.telesco.pe/file/photo2.jpg',
        ],
      },
      dir,
      retryOkFetch,
      { maxAttempts: 3, retryDelayMs: 0 }
    );
    assert.equal(recovered.length, 2);
    assert.equal(secondPhotoAttempts, 2);

    const partialDir = fs.mkdtempSync(path.join(os.tmpdir(), 'pub-alb-fail-'));
    try {
      const partialFailFetch = (async (input: string | URL | Request) => {
        if (String(input).includes('photo2.jpg')) {
          return new Response('Service Unavailable', { status: 503 });
        }
        return new Response(Uint8Array.from([0xff, 0xd8, 0xff, 0xd9]), {
          status: 200,
          headers: { 'content-type': 'image/jpeg' },
        });
      }) as typeof fetch;

      await assert.rejects(
        () =>
          downloadPublicAlbum(
            {
              id: 402,
              messageIds: [402, 403],
              text: 'albom',
              mediaCount: 2,
              photoUrls: [
                'https://cdn4.telesco.pe/file/photo1.jpg',
                'https://cdn4.telesco.pe/file/photo2.jpg',
              ],
            },
            partialDir,
            partialFailFetch,
            { maxAttempts: 2, retryDelayMs: 0 }
          ),
        /503/
      );
      assert.deepEqual(fs.readdirSync(partialDir), []);
    } finally {
      fs.rmSync(partialDir, { recursive: true, force: true });
    }
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('sendBotApiMessage uzun xabarni bo‘ladi va xatoda tokenni oshkor qilmaydi', async () => {
  const chunks = splitTelegramMessage(`${'a'.repeat(30)}\n${'b'.repeat(30)}`, 40);
  assert.equal(chunks.length, 2);

  const sent: Array<{ url: string; body: { chat_id?: string; text?: string; disable_web_page_preview?: boolean } }> = [];
  const okFetch = (async (input: string | URL | Request, init?: RequestInit) => {
    sent.push({ url: String(input), body: JSON.parse(String(init?.body || '{}')) });
    return new Response(JSON.stringify({ ok: true }), { status: 200 });
  }) as typeof fetch;

  await sendBotApiMessage('secret-token-123', '150074828', 'Salom', okFetch);
  assert.equal(sent.length, 1);
  assert.equal(sent[0].body.chat_id, '150074828');
  assert.equal(sent[0].body.disable_web_page_preview, true);

  const errFetch = (async () =>
    new Response(JSON.stringify({ ok: false, description: 'Forbidden' }), { status: 403 })) as typeof fetch;
  await assert.rejects(
    () => sendBotApiMessage('secret-token-123', '150074828', 'Salom', errFetch),
    (err: Error) => {
      assert.ok(err.message.includes('403'));
      assert.ok(!err.message.includes('secret-token-123'));
      return true;
    }
  );
});
