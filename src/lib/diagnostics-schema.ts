import { z } from 'zod';
import { intakePhone } from './intake-validation';
import { isAnswerSheetComplete, TOTAL_QUESTIONS, type AnswerSheet } from './diagnostics';

const answerKeySchema = z.enum(['A', 'B', 'C']);

/** Faqat telefon (egasining qarori, 2026-12-25): username bilan kelgan ariza CRM'ga tushmay qolishi mumkin edi. */
const contactSchema = z.string().transform((value, context) => {
  const phone = intakePhone(value);
  if (phone) return phone;
  context.addIssue({ code: 'custom', message: 'Telefon raqami notoʻgʻri' });
  return z.NEVER;
});

export const diagnosticSubmissionSchema = z.object({
  fullName: z.string().trim().min(2, 'Ism juda qisqa').max(100),
  companyName: z.string().trim().max(120).optional().or(z.literal('')),
  industry: z.string().trim().max(120).optional().or(z.literal('')),
  contact: contactSchema,
  consent: z.literal(true, { message: 'Rozilik majburiy' }),
  // Shoxlangan yo'lda ko'rsatilmagan savollar `null` bo'lib qoladi — massiv
  // uzunligi doim bir xil, lekin har bir katak to'ldirilishi shart emas.
  // Ko'rsatilgan savollar to'liq javoblanganini `isAnswerSheetComplete`
  // tekshiradi (superRefine, quyida).
  answers: z
    .array(answerKeySchema.nullable())
    .length(TOTAL_QUESTIONS, 'Javoblar to‘plami to‘g‘ri emas'),
  source: z.string().trim().max(80).optional(),
  pageUrl: z.string().trim().max(500).optional(),
  utmSource: z.string().trim().max(120).optional(),
  utmMedium: z.string().trim().max(120).optional(),
  utmCampaign: z.string().trim().max(120).optional(),
  eventId: z.string().trim().max(120).optional(),
  gaClientId: z.string().trim().max(120).optional(),
  // Bot himoyasi. CRMga yuborilmaydi, faqat tekshiruv uchun.
  companyWebsite: z.string().optional(),
  turnstileToken: z.string().optional(),
}).superRefine((data, context) => {
  // Bosqich tanlanmagan yoki shu bosqichdagi savol javobsiz qolgan bo'lsa
  // natija ishonchsiz bo'ladi, shuning uchun serverda ham tekshiramiz.
  if (!isAnswerSheetComplete(data.answers as AnswerSheet)) {
    context.addIssue({
      code: 'custom',
      message: 'Barcha savollarga javob bering',
      path: ['answers'],
    });
  }
});

export type DiagnosticSubmission = z.infer<typeof diagnosticSubmissionSchema>;
