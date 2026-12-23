import caseBodies from '@/data/case-bodies.json';
import type { CaseLang } from '@/lib/case-naming';
import type { PortfolioProject } from '@/lib/portfolio-fallbacks';

/** Keys matnidagi bo'lim sarlavhalari: `case-bodies.json` da faqat kaliti yoziladi. */
export const CASE_SECTIONS: Readonly<Record<string, Record<CaseLang, string>>> = {
  task: { uz: 'Vazifa', ru: 'Задача', en: 'Challenge', zh: '任务' },
  solution: { uz: 'Yechim', ru: 'Решение', en: 'Solution', zh: '方案' },
  result: { uz: 'Natija', ru: 'Результат', en: 'Result', zh: '成果' },
  name: { uz: 'Nom', ru: 'Название', en: 'Name', zh: '命名' },
  logo: { uz: 'Logotip', ru: 'Логотип', en: 'Logo', zh: '标志' },
  identity: { uz: 'Firma uslubi', ru: 'Фирменный стиль', en: 'Identity', zh: '企业形象' },
  packaging: { uz: 'Qadoq', ru: 'Упаковка', en: 'Packaging', zh: '包装' },
  brandbook: { uz: 'Brendbuk', ru: 'Брендбук', en: 'Brandbook', zh: '品牌手册' },
  guide: { uz: "Qo'llanma", ru: 'Руководство', en: 'Guidelines', zh: '使用规范' },
  patent: { uz: 'Patent', ru: 'Патент', en: 'Trademark', zh: '商标' },
  delivered: { uz: 'Nima topshirdik', ru: 'Что мы передали', en: 'What we delivered', zh: '交付内容' },
  changed: { uz: "Nima o'zgardi", ru: 'Что изменилось', en: 'What changed', zh: '带来的变化' },
  team: { uz: 'Jamoa', ru: 'Команда', en: 'Team', zh: '团队' },
};

type CaseBody = Partial<Record<CaseLang, string[][]>> & {
  /** CMS matnida shu parcha turgandagina o'zbekchasi almashtiriladi: CMS tuzatilsa, CMS matni ustun. */
  from?: string;
};

export const CASE_BODIES: Readonly<Record<string, CaseBody>> = caseBodies;

/**
 * Keys sahifasidagi batafsil matn. ru/en/zh'da — tarjima; o'zbekchada — CMS matni, faqat
 * shablon yoki reklama matni turgan eski keyslarda tozalangani. `cmsBody` — CMS'dan kelgan
 * xom matn: `presentPortfolioProject` ayrim keyslarda uni bo'shatadi.
 */
export function withCaseBody<T extends PortfolioProject>(project: T, lang: string, cmsBody: unknown): T {
  const entry = CASE_BODIES[project.slug];
  const target: CaseLang = lang === 'ru' || lang === 'en' || lang === 'zh' ? lang : 'uz';
  const sections = entry?.[target];
  if (!sections) return project;
  if (target === 'uz' && !(entry.from && JSON.stringify(cmsBody ?? '').includes(entry.from))) return project;
  return {
    ...project,
    body: sections.map(([section, paragraph]) => ({ heading: CASE_SECTIONS[section]?.[target] ?? '', paragraph })),
  };
}
