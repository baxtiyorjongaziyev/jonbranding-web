import { describe, it, expect } from 'vitest';
import { sanitizePublicText, sanitizePortfolioProject } from './sanitize-portfolio-content';

describe('sanitizePublicText', () => {
  it('strips AmoCRM lead URLs and markdown links', () => {
    const raw = '👤 Lid: [AmoCRM Lead #45365927](https://jonbranding.amocrm.ru/leads/detail/45365927)';
    expect(sanitizePublicText(raw)).toBe('');
  });

  // Botlar lid raqamini belgisiz ham yozadi: qo'ng'iroq kartasi, vazifalar hisoboti, webhook xabari.
  it.each([
    'Lid: #45365927',
    'lid: #123',
    'Lid #45365927',
    'Lead: 45365927',
    'Lead ID: 45365927',
    'AmoCRM Lead ID: 45365927',
    'Sdelka: #45365927',
    'Лид: #45365927',
    'Lid: [AmoCRM Lead #45365927](https://jonbranding.amocrm.ru/leads/detail/45365927)',
    '[AmoCRM Lead #45365927](https://jonbranding.amocrm.ru/leads/detail/45365927)',
    '👤 Lid: 12',
  ])('strips a lead number with or without the emoji: %s', (lead) => {
    expect(sanitizePublicText(lead)).toBe('');
    expect(sanitizePublicText(`Yangi logotip. ${lead}`)).toBe('Yangi logotip.');
  });

  it.each(["AI Qo'ng'iroq Tahlili: yaxshi", 'AI Qo‘ng‘iroq Tahlili', 'AI Qoʻngʻiroq tahlili', '🎙️ AI Qo\'ng\'iroq Tahlili'])(
    'strips the call-analysis heading with or without the emoji: %s',
    (heading) => expect(sanitizePublicText(`Matn\n${heading}`)).toBe('Matn'),
  );

  it.each([
    'Reklama natijasi: Lead: 120 ta, sotuv 14 ta.',
    'Lidlar: 45 ta yangi mijoz',
    'Solid: 100000 dona qadoq',
    'Lead magnet uchun 3 ta banner',
    'Leadership #100 reytingi',
  ])('keeps ordinary text that only looks like a lead: %s', (text) => {
    expect(sanitizePublicText(text)).toBe(text);
  });

  it('strips raw amocrm and kommo domains', () => {
    const raw = 'Batafsil https://jonbranding.amocrm.ru/leads/detail/123456 ko\'ring';
    expect(sanitizePublicText(raw)).toBe("Batafsil  ko'ring");
  });

  it('strips call intelligence and phone numbers', () => {
    const raw = `
🎙 AI Qo'ng'iroq Tahlili (Call Intelligence)
━━━━━━━━━━━━━━━━━━━━
👤 Lid: [AmoCRM Lead #45365927](https://jonbranding.amocrm.ru/leads/detail/45365927)
📞 Telefon: 909166355
🧑‍💼 Menejer: @jonbranding_assistant
⏱ Davomiyligi: 0m 55s
🎭 Kayfiyat: Ijobiy | Toifa: Mijoz
⭐️ Sifat Bahosi: 81/100
    `.trim();

    expect(sanitizePublicText(raw)).toBe('');
  });

  it('preserves clean public brand storytelling text', () => {
    const clean = 'Premium parfyumeriya brendi uchun to\'liq vizual aydentika — atir flakonidan do\'kon vitrinasigacha yagona oltin uslub.';
    expect(sanitizePublicText(clean)).toBe(clean);
  });

  it('strips phones and calls to action whatever the spacing around the colon', () => {
    for (const phone of ['📞+998901234567', '📞 Tel : +998 90 123 45 67', '📞  Telefon  +998901234567', '📞 : 998901234567', "📞 Bog'lanish: +998901234567", '📞 Bog‘lanish: +998901234567', '📞 Bogʻlanish: +998901234567']) {
      expect(sanitizePublicText(`Matn ${phone}`), phone).toBe('Matn');
    }
    for (const cta of ['Yozing : @jon', 'Yozing @jon', 'Yozing:@jon']) expect(sanitizePublicText(`Matn ${cta}`), cta).toBe('Matn');
  });

  it('stays fast on long runs of spaces', () => {
    const spaces = ' '.repeat(3000);
    const started = performance.now();
    expect(sanitizePublicText(`📞${spaces}x`)).toBe(`📞${spaces}x`);
    expect(performance.now() - started).toBeLessThan(1000);
  });
});

describe('sanitizePortfolioProject', () => {
  it('cleans description and body if containing CRM leaks', () => {
    const project = {
      title: 'Arfadel',
      description: '👤 Lid: [AmoCRM Lead #45365927](https://jonbranding.amocrm.ru/leads/detail/45365927)',
      body: [
        {
          _type: 'block',
          children: [{ _type: 'span', text: '🎙 AI Qo\'ng\'iroq Tahlili\n👤 Lid: #45365927' }]
        },
        {
          heading: 'Vazifa',
          paragraph: 'Bozorga chiqish'
        }
      ]
    };

    const sanitized = sanitizePortfolioProject(project);
    expect(sanitized.description).toBe('');
    expect(sanitized.body).toHaveLength(1);
    expect(sanitized.body?.[0].heading).toBe('Vazifa');
  });
});
