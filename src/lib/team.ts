/**
 * Jamoa a'zolari — `/haqimizda` va `/credentials`. Manba: Sanity `teamMember`
 * (`lib/data/team.ts`); bu ro'yxat zaxira.
 * Ism, lavozim va tajriba egasi tomonidan berilgan (2026-12-23). Taxmin qo'shilmaydi.
 */
export type TeamLocale = 'uz' | 'ru' | 'en' | 'zh';

export type TeamMember = {
  id: string;
  name: string;
  years: number;
  role: Record<TeamLocale, string>;
  /** Sanity'dagi portret. Bo'sh bo'lsa `teamPortrait(id)`. */
  photo?: string;
};

export const FOUNDER: TeamMember = {
  id: 'baxtiyorjon',
  name: 'Baxtiyorjon.G',
  years: 8,
  role: { uz: 'Asoschi · Art-direktor', ru: 'Основатель · Арт-директор', en: 'Founder · Art Director', zh: '创始人 · 艺术总监' },
};

/** Asoschidan tashqari jamoa: avval ishni bajaradiganlar, keyin loyiha va sotuv. */
export const TEAM: readonly TeamMember[] = [
  { id: 'hasan', name: 'Hasan.Y', years: 7, role: { uz: 'Neyming va patent eksperti', ru: 'Эксперт по неймингу и патентам', en: 'Naming & Trademark Expert', zh: '命名与商标专家' } },
  { id: 'odil', name: 'Odil.N', years: 8, role: { uz: 'Brend dizayner', ru: 'Бренд-дизайнер', en: 'Brand Designer', zh: '品牌设计师' } },
  { id: 'isroil', name: 'Isroil.I', years: 6, role: { uz: 'Grafik dizayner', ru: 'Графический дизайнер', en: 'Graphic Designer', zh: '平面设计师' } },
  { id: 'asliddin', name: 'Asliddin.R', years: 5, role: { uz: 'Grafik dizayner', ru: 'Графический дизайнер', en: 'Graphic Designer', zh: '平面设计师' } },
  { id: 'ahror', name: 'Ahror.A', years: 4, role: { uz: 'Marketolog', ru: 'Маркетолог', en: 'Marketer', zh: '营销专员' } },
  { id: 'ifora', name: 'Ifora.M', years: 2, role: { uz: 'Loyiha koordinatori', ru: 'Координатор проектов', en: 'Project Coordinator', zh: '项目协调员' } },
  { id: 'dilbar', name: 'Dilbar.A', years: 1, role: { uz: 'Loyiha menejeri', ru: 'Менеджер проектов', en: 'Project Manager', zh: '项目经理' } },
  { id: 'shahnoza', name: 'Shahnoza.A', years: 2, role: { uz: 'Biznes assistenti · Sotuvchi', ru: 'Бизнес-ассистент · Продажи', en: 'Business Assistant · Sales', zh: '商务助理 · 销售' } },
  { id: 'rayxon', name: 'Rayxon.R', years: 2, role: { uz: 'Sotuv menejeri', ru: 'Менеджер по продажам', en: 'Sales Manager', zh: '销售经理' } },
  { id: 'mumtozmaxal', name: 'Mumtozmaxal.N', years: 2, role: { uz: 'Mijozlarni saralash menejeri', ru: 'Менеджер по квалификации клиентов', en: 'Lead Qualification Manager', zh: '客户筛选经理' } },
];

export const TEAM_COPY: Record<TeamLocale, { title: string; tagline: string }> = {
  uz: { title: 'Jamoamiz', tagline: 'Nomdan qadoqqacha yagona tizim.' },
  ru: { title: 'Наша команда', tagline: 'Единая система: от названия до упаковки.' },
  en: { title: 'Our team', tagline: 'One system, from naming to packaging.' },
  zh: { title: '我们的团队', tagline: '从命名到包装的一体化体系。' },
};

export function teamLocale(lang: string): TeamLocale {
  return lang === 'ru' || lang === 'en' || lang === 'zh' ? lang : 'uz';
}

export function teamPortrait(id: string): string {
  return `/images/team/${id}.webp`;
}

export function experienceLabel(years: number, locale: TeamLocale): string {
  switch (locale) {
    case 'ru': {
      const form = new Intl.PluralRules('ru').select(years);
      return `${years}+ ${form === 'one' ? 'год' : form === 'few' ? 'года' : 'лет'} опыта`;
    }
    case 'en':
      return `${years}+ ${years === 1 ? 'year' : 'years'} of experience`;
    case 'zh':
      return `${years}年以上经验`;
    default:
      return `${years}+ yil tajriba`;
  }
}
