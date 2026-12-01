import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { groupPosts, isCaseCandidate, matchExistingCase, postKey } from './case-filter.js';
import { isDone, loadState, saveState } from './state.js';
import { blogSnippet, stripContacts } from './drafts.js';
const CASE = `Bir xil mahsulot. Ammo qadoq boshqacha bo'lsa, taassurot ham boshqacha bo'ladi.
RASH MILK kompaniyasining MIRO siroklari uchun ishlab chiqqan qadoq dizaynimizda asosiy maqsad edi.
@jonbranding`;
const PROMO = `BIZNESINGIZGA NOM TOPOLMAYAPSIZMI?
Yaxshi nom — biznesingizning birinchi taassuroti! JON BRANDING agentligi sizga quyidagilarni taklif qiladi: naming, logo, loyiha`;
test('albom bitta postga birlashadi, matn birinchi matnli xabardan', () => {
    const posts = groupPosts([
        { id: 12, text: '', hasMedia: true, groupedId: 'a' },
        { id: 11, text: CASE, hasMedia: true, groupedId: 'a' },
        { id: 13, text: 'yakka', hasMedia: false },
    ]);
    assert.equal(posts.length, 2);
    assert.deepEqual(posts[0].messageIds, [11, 12]);
    assert.equal(posts[0].id, 11);
    assert.equal(posts[0].mediaCount, 2);
    assert.equal(posts[0].text, CASE);
});
test('keys posti o‘tadi, xizmat reklamasi o‘tmaydi', () => {
    assert.equal(isCaseCandidate({ text: CASE, mediaCount: 4 }), true);
    assert.equal(isCaseCandidate({ text: PROMO, mediaCount: 1 }), false);
    assert.equal(isCaseCandidate({ text: 'qisqa', mediaCount: 1 }), false);
});
test('postKey barqaror va registrga bog‘liq emas', () => {
    assert.equal(postKey('@JonBranding', 247), 'jonbranding:247');
});
test('holat: published qayta ishlanmaydi, failed qayta uriniladi', () => {
    const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'st-')), 's.json');
    assert.deepEqual(loadState(file), { processed: {} });
    saveState(file, { processed: { 'a:1': { status: 'published', at: 'x' }, 'a:2': { status: 'failed', at: 'x' } } });
    const s = loadState(file);
    assert.equal(isDone(s, 'a:1'), true);
    assert.equal(isDone(s, 'a:2'), false);
    assert.equal(isDone(s, 'a:3'), false);
});
test('qoralamalar kontaktlarsiz va "yaratamiz"siz', () => {
    assert.ok(!stripContacts(CASE).includes('@jonbranding'));
    const s = blogSnippet('X', 'Biz yangi brend yaratdik va uni bozorga olib chiqdik, natija juda yaxshi bo‘ldi va mijoz mamnun.', 'u');
    assert.ok(!/yarat/i.test(s));
});
test('saytdagi mavjud keys brend nomi bo‘yicha topiladi', () => {
    const known = [
        { _id: 'z', client: 'Zayyan (sobiq Bekmarket)' },
        { _id: 'r', client: 'Rashmilk' },
        { _id: 'e', client: '' },
    ];
    assert.equal(matchExistingCase('Bekmarket endi — boshqa nom', known)?._id, 'z');
    assert.equal(matchExistingCase('RASH MILK kompaniyasining MIRO siroklari', known)?._id, 'r');
    assert.equal(matchExistingCase('PARFINO loyihasida', known), null);
});
test('brend nomi so‘z ichida emas, butun so‘z sifatida; client bo‘sh bo‘lsa sarlavha', () => {
    const known = [{ _id: 'v', client: 'Revo' }, { _id: 'g', client: '', title: 'Geonest — logotip' }];
    assert.equal(matchExistingCase('Brendga revolyutsiya kerak', known), null);
    assert.equal(matchExistingCase('REVO uchun rebrending', known)?._id, 'v');
    assert.equal(matchExistingCase('Geonest loyihasi', known)?._id, 'g');
});
