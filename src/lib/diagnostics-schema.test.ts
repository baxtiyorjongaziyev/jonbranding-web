import { describe, expect, it } from 'vitest';
import { diagnosticSubmissionSchema } from './diagnostics-schema';

// Segment B = tarqoq: barcha 8 savol ko'rinadi, hammasi to'ldirilgan.
const validPayload = {
  fullName: 'Aziz Karimov',
  companyName: 'Oq Yoʻl MChJ',
  industry: 'Logistika',
  contact: '+998901234567',
  consent: true,
  answers: ['B', 'A', 'B', 'C', 'A', 'C', 'C', 'B'],
  source: 'tez-natija-6',
};

// Segment A = yangi: brendbuk (5-savol) ko'rinmaydi, shu katak null qoladi.
const yangiPayload = {
  ...validPayload,
  answers: ['A', 'A', 'B', 'C', null, 'C', 'C', 'B'],
};

describe('diagnosticSubmissionSchema', () => {
  it('to\'g\'ri payloadni qabul qiladi', () => {
    expect(diagnosticSubmissionSchema.safeParse(validPayload).success).toBe(true);
  });

  it('roziliksiz payloadni rad etadi', () => {
    const result = diagnosticSubmissionSchema.safeParse({ ...validPayload, consent: false });
    expect(result.success).toBe(false);
  });

  it('rozilik maydoni yo\'q bo\'lsa rad etadi', () => {
    const { consent, ...withoutConsent } = validPayload;
    expect(diagnosticSubmissionSchema.safeParse(withoutConsent).success).toBe(false);
  });

  it('ismsiz yoki juda qisqa ism bilan rad etadi', () => {
    expect(diagnosticSubmissionSchema.safeParse({ ...validPayload, fullName: 'A' }).success).toBe(false);
    expect(diagnosticSubmissionSchema.safeParse({ ...validPayload, fullName: '   ' }).success).toBe(false);
  });

  // Egasining qarori (2026-12-25): username bilan kelgan ariza CRM'ga tushmay qolishi mumkin edi.
  it.each(['@azizkarimov', 'azizkarimov', 'https://t.me/azizkarimov'])('Telegram username telefon o\'rniga o\'tmaydi: %s', (contact) => {
    expect(diagnosticSubmissionSchema.safeParse({ ...validPayload, contact }).success).toBe(false);
  });

  it.each(['901234567', '+998 (90) 123-45-67', '00998901234567'])('telefonni bitta ko\'rinishga keltiradi: %s', (contact) => {
    expect(diagnosticSubmissionSchema.parse({ ...validPayload, contact }).contact).toBe('+998901234567');
  });

  it('noto\'g\'ri aloqa ma\'lumotini rad etadi', () => {
    expect(diagnosticSubmissionSchema.safeParse({ ...validPayload, contact: 'ism familiya' }).success).toBe(false);
    expect(diagnosticSubmissionSchema.safeParse({ ...validPayload, contact: '123' }).success).toBe(false);
    expect(diagnosticSubmissionSchema.safeParse({ ...validPayload, contact: '' }).success).toBe(false);
    expect(diagnosticSubmissionSchema.safeParse({ ...validPayload, contact: 'ali' }).success).toBe(false);
  });

  it('kompaniya va soha ixtiyoriy', () => {
    const { companyName, industry, ...rest } = validPayload;
    expect(diagnosticSubmissionSchema.safeParse(rest).success).toBe(true);
    expect(diagnosticSubmissionSchema.safeParse({ ...rest, companyName: '', industry: '' }).success).toBe(true);
  });

  it('shoxlangan yo\'l: ko\'rinmaydigan savol null bo\'lsa ham qabul qilinadi', () => {
    expect(diagnosticSubmissionSchema.safeParse(yangiPayload).success).toBe(true);
  });

  it('segment tanlanmagan bo\'lsa rad etadi', () => {
    const answers = [null, null, null, null, null, null, null, null];
    expect(diagnosticSubmissionSchema.safeParse({ ...validPayload, answers }).success).toBe(false);
  });

  it('ko\'rinadigan savol javobsiz bo\'lsa rad etadi', () => {
    // tarqoq bosqichda brendbuk (5-savol) ko'rinadi — null bo'lsa to'liq emas.
    const answers = ['B', 'A', 'B', 'C', null, 'C', 'C', 'B'];
    expect(diagnosticSubmissionSchema.safeParse({ ...validPayload, answers }).success).toBe(false);
  });

  it('javoblar soni 8 bo\'lishi shart', () => {
    expect(diagnosticSubmissionSchema.safeParse({ ...validPayload, answers: ['A', 'B', 'C'] }).success).toBe(false);
    expect(
      diagnosticSubmissionSchema.safeParse({ ...validPayload, answers: [...validPayload.answers, 'A'] }).success
    ).toBe(false);
  });

  it('noto\'g\'ri javob kaliti rad etiladi', () => {
    expect(
      diagnosticSubmissionSchema.safeParse({ ...validPayload, answers: ['B', 'A', 'D', 'C', 'A', 'C', 'C', 'B'] })
        .success
    ).toBe(false);
  });

  it('source ixtiyoriy — bo\'lmasa ham qabul qilinadi', () => {
    const { source, ...rest } = validPayload;
    expect(diagnosticSubmissionSchema.safeParse(rest).success).toBe(true);
  });
});
