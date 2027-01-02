import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { RAW_HTML } from '@/lib/blog-inline';
import { renderBlogMarkdown } from '@/lib/blog-posts';
import { FABRICATED_CLIENTS } from '@/lib/fabricated-clients';
import { getPortfolioFallback, type PortfolioProject } from '@/lib/portfolio-fallbacks';
import { staticTestimonials, staticTestimonialsEn, staticTestimonialsRu, staticTestimonialsZh } from '@/lib/static-data';
import uz from '@/locales/uz.json';
import ru from '@/locales/ru.json';
import en from '@/locales/en.json';
import zh from '@/locales/zh.json';

// To'qima mijozlar ro'yxati: src/lib/fabricated-clients.ts (o'zi tekshiruvdan chetda).

const SRC_DIR = path.resolve(process.cwd(), 'src');
const SELF = [
  path.resolve(process.cwd(), 'src/lib/content-integrity.test.ts'),
  path.resolve(process.cwd(), 'src/lib/fabricated-clients.ts'),
];

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) return sourceFiles(full);
    return /\.(tsx?|json|md)$/.test(name) && !SELF.includes(full) ? [full] : [];
  });
}

describe('content integrity', () => {
  it('does not show fabricated clients or results anywhere in the site source', () => {
    const hits = sourceFiles(SRC_DIR).flatMap((file) => {
      const text = readFileSync(file, 'utf8').toLowerCase();
      return FABRICATED_CLIENTS.filter((name) => text.includes(name.toLowerCase())).map(
        (name) => `${path.relative(SRC_DIR, file)}: ${name}`,
      );
    });
    expect(hits).toEqual([]);
  }, 30_000);

  // Manbasi topilmagan reyting va foizlar — egasi olib tashlashni so'radi (2026-12-23).
  it('does not bring back rankings and statistics that have no source', () => {
    const RETIRED = ['Runet Rating', 'Jon Top 100', 'UZ Branding Top', '87% mijoz', 'sotuvlarining 80%', '90% bizneslar', 'xaridorlarning 70%'];
    const hits = sourceFiles(SRC_DIR).flatMap((file) => {
      const text = readFileSync(file, 'utf8');
      return RETIRED.filter((claim) => text.includes(claim)).map((claim) => `${path.relative(SRC_DIR, file)}: ${claim}`);
    });
    expect(hits).toEqual([]);
  }, 30_000);

  // 2026-12-24 tekshiruvi: noto'g'ri patent muddati, to'qilgan keys natijalari va pul qaytarish va'dasi.
  it('does not bring back the wrong timelines and invented results removed on 2026-12-24', () => {
    const RETIRED: RegExp[] = [
      /\b10\s*[-–—]\s*20\s*(?:kun|дн|day|天)/i,
      /\b7\s*[-–—]\s*9\s*(?:oy|месяц|month|个月)/i,
      /9\+? yillik tajriba|500\+ mijoz|1000\+ loyiha/i,
      /premiumligini yo['‘’]qot|deyarli o['‘’]zgartirmadi/i,
      /3 yil o['‘’]z logotipi ostida/i,
      /o['‘’]rtacha chek[^.\n]{0,40}(?:\d|oshdi|oshirdi)/i,
      /doimiy mehmon[^.\n]{0,30}\d/i,
      /1 oyda marginani|Natija vizualizatsiyasi|销售成果|赢得了客户的高度信赖/,
      /"(?:impact|recommend_val|roiNote)":/,
      /100% (?:pul(?:ni)? qayt|возврат|money-back)|0 ta kechikish/i,
      /bozorning 80%|90% mijozlar/i,
    ];
    const hits = sourceFiles(SRC_DIR).filter((file) => !/\.test\.tsx?$/.test(file)).flatMap((file) => {
      const text = readFileSync(file, 'utf8');
      return RETIRED.flatMap((claim) => text.match(claim)?.[0] ?? []).map((claim) => `${path.relative(SRC_DIR, file)}: ${claim}`);
    });
    expect(hits).toEqual([]);
  }, 30_000);

  // Portable Text HTML'ni bilmaydi: maqoladagi teg o'quvchiga kod bo'lib ko'rinadi (Den Aroma keysi).
  // Faqat qo'llab-quvvatlanadigan editorial callout bloklari ([!TIP|EXAMPLE|TAKEAWAY|CHECKLIST|NOTE|IMPORTANT|WARNING|CAUTION])
  // ruxsat etiladi va ular HTML'da xom "[!" ko'rinishida chiqmasligi tekshiriladi.
  it('blog posts contain no raw HTML, code ticks or unsupported alert marks', async () => {
    const unsupportedAlert = /^\s*>\s*\[!(?!(?:TIP|EXAMPLE|TAKEAWAY|CHECKLIST|NOTE|IMPORTANT|WARNING|CAUTION)\b)/im;
    const files = sourceFiles(path.join(SRC_DIR, 'posts'));
    const hits = files.flatMap((file) => {
      const body = readFileSync(file, 'utf8').replace(/^---[\s\S]*?\n---/, '');
      return [RAW_HTML, /`/, unsupportedAlert, /\{\{|\bundefined\b/].flatMap((mark) => body.match(mark)?.[0] ?? []).map((mark) => `${path.relative(SRC_DIR, file)}: ${mark}`);
    });
    expect(hits).toEqual([]);

    for (const file of files) {
      const body = readFileSync(file, 'utf8').replace(/^---[\s\S]*?\n---/, '');
      if (!/^\s*>\s*\[!/m.test(body)) continue;
      const html = await renderBlogMarkdown(body, 'uz');
      expect(html, path.relative(SRC_DIR, file)).not.toContain('[!');
    }
  });

  // Mijoz gapi bitta tilda bor, o'zbekchasida yo'q bo'lsa — u tarjima emas, to'qima.
  it('no testimonial has a quote that is missing in Uzbek', () => {
    const uzQuotes = new Map(staticTestimonials.map((item) => [item.image ?? item.name, item.quote]));
    for (const [lang, items] of Object.entries({ ru: staticTestimonialsRu, en: staticTestimonialsEn, zh: staticTestimonialsZh })) {
      const invented = items.filter((item) => item.quote && uzQuotes.get(item.image ?? item.name) === '');
      expect(invented.map((item) => `${lang}: ${item.name}`)).toEqual([]);
    }
  });

  // Oldin/Keyin keyslaridagi raqamlar (+178%, 4.2x ROAS, Top-3 ...) tasdiqlanmagan edi —
  // egasi olib tashlashni so'radi. Keys natijasi faqat haqiqiy ma'lumot bilan qaytadi.
  const NUMERIC_CLAIM = /\d+(?:[.,]\d+)?\s*(?:%|x\b|barobar|раз|倍)|ROAS|\bTop-?3\b|Топ-3|前3/i;

  it.each(['uz', 'ru', 'en', 'zh'])('portfolio fallback cases carry no unverified numbers (%s)', (lang) => {
    const projects = getPortfolioFallback(lang) as PortfolioProject[];
    const hits = projects.flatMap((project) => [
      ...(project.results ?? []).map((r) => `${project.slug} results: ${r.metric} ${r.value}`),
      ...project.body
        .filter((b) => NUMERIC_CLAIM.test(b.paragraph))
        .map((b) => `${project.slug} body: ${b.heading}`),
    ]);
    expect(hits).toEqual([]);
  });

  // Beyaz: saytdagi sher belgisi eski variant edi, mijoz tasdiqlagan yakuniy logo emas —
  // egasi olib tashlatdi (2026-12-15). Tasdiqlangan versiya faqat Sanity orqali qaytadi.
  it.each(['uz', 'ru', 'en', 'zh'])('the retired Beyaz case is not in the fallback list (%s)', (lang) => {
    expect(getPortfolioFallback(lang, 'beyaz')).toBeNull();
  });

  // Bir tugmada "20 daqiqalik bepul maslahat", ochilgan oynada "15 daqiqa" turgan edi.
  it('the free consultation has one length in every language', () => {
    const lengths = [uz, ru, en, zh].map((dict) => [
      ...new Set([...JSON.stringify(dict).matchAll(/(\d+)[ -]?(?:daqiqa(?:lik|da)?|минут\w*|minutes?|分钟)[^"]{0,60}/gi)]
        .filter((hit) => ['15', '20'].includes(hit[1]))
        .map((hit) => hit[1])),
    ]);
    expect(lengths).toEqual([['20'], ['20'], ['20'], ['20']]);
  });

  it('the before/after block shows no metric cards in any language', () => {
    for (const dict of [uz, ru, en, zh]) {
      expect(dict.beforeAfter).not.toHaveProperty('proofCards');
    }
    const block = readFileSync(path.join(SRC_DIR, 'components/sections/before-after.tsx'), 'utf8');
    expect(block).not.toMatch(/['"]\+?\d+(?:\.\d+)?(?:%|x)['"]/);
  });
});
