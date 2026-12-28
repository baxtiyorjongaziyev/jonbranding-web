export type ServiceLang = 'uz' | 'ru' | 'en' | 'zh';

export type ServiceLeadFormCopy = {
  header: string;
  namePlaceholder: string;
  phonePlaceholder: string;
  companyPlaceholder: string;
  commentPlaceholder: string;
  submit: string;
  sending: string;
  footnote: string;
  nameError: string;
  phoneError: string;
  submitError: string;
  doneTitle: string;
  doneDesc: string;
  summaryService: string;
  summaryCompany: string;
  summaryComment: string;
};

export type ServiceLandingCopy = {
  currency: string;
  worksLabel: string;
  priceLabel: string;
  durationLabel: string;
  formatLabel: string;
  viewContents: string;
  problem: string;
  aboutService: string;
  notIncluded: string;
  whatYouGet: string;
  results: string;
  process: string;
  fit: string;
  notFit: string;
  guarantees: string;
  nextStep: string;
  oftenTogether: string;
  faqEyebrow: string;
  faqTitle: string;
  serviceValue: string;
  lead: ServiceLeadFormCopy;
};

const UZ: ServiceLandingCopy = {
  currency: 'so‘m',
  worksLabel: 'Ishlarimizdan',
  priceLabel: 'Narxi',
  durationLabel: 'Muddat',
  formatLabel: 'Formati',
  viewContents: 'Xizmat tarkibini ko‘rish',
  problem: 'Muammo',
  aboutService: 'Xizmat haqida',
  notIncluded: 'Bu xizmat emas',
  whatYouGet: 'Nimalar olasiz',
  results: 'Natijalar',
  process: 'Jarayon',
  fit: 'Sizga mos, agar',
  notFit: 'Hozircha kerak emas, agar',
  guarantees: 'Kafolatlar',
  nextStep: 'Keyingi qadam',
  oftenTogether: 'Ko‘pincha birga olinadi',
  faqEyebrow: 'FAQ',
  faqTitle: 'Ko‘p beriladigan savollar',
  serviceValue: 'Xizmat qiymati',
  lead: {
    header: 'Bepul maslahatga yoziling',
    namePlaceholder: 'Ismingiz',
    phonePlaceholder: '+998 __ ___ __ __',
    companyPlaceholder: 'Kompaniya yoki brend (ixtiyoriy)',
    commentPlaceholder: 'Qisqacha: nima qilmoqchisiz? (ixtiyoriy)',
    submit: 'Maslahatga yozilish',
    sending: 'Yuborilmoqda.',
    footnote: 'Majburiyatsiz. 20 daqiqalik suhbat.',
    nameError: 'Ismingizni kiriting',
    phoneError: 'Telefon raqamini to‘g‘ri kiriting (+998...)',
    submitError: 'Xatolik yuz berdi. Qayta urinib ko‘ring yoki to‘g‘ridan-to‘g‘ri qo‘ng‘iroq qiling.',
    doneTitle: 'Arizangiz qabul qilindi',
    doneDesc: 'Menejerimiz ish vaqtida tez orada qo‘ng‘iroq qiladi va loyihangizni muhokama qiladi.',
    summaryService: 'Xizmat',
    summaryCompany: 'Kompaniya',
    summaryComment: 'Izoh',
  },
};

const RU: ServiceLandingCopy = {
  currency: 'сум',
  worksLabel: 'Наши работы',
  priceLabel: 'Стоимость',
  durationLabel: 'Срок',
  formatLabel: 'Формат',
  viewContents: 'Посмотреть состав услуги',
  problem: 'Проблема',
  aboutService: 'Об услуге',
  notIncluded: 'Чего нет в услуге',
  whatYouGet: 'Что вы получаете',
  results: 'Результаты',
  process: 'Процесс',
  fit: 'Подходит, если',
  notFit: 'Пока не нужно, если',
  guarantees: 'Гарантии',
  nextStep: 'Следующий шаг',
  oftenTogether: 'Часто выбирают вместе',
  faqEyebrow: 'FAQ',
  faqTitle: 'Частые вопросы',
  serviceValue: 'Стоимость услуги',
  lead: {
    header: 'Запишитесь на бесплатную консультацию',
    namePlaceholder: 'Ваше имя',
    phonePlaceholder: '+998 __ ___ __ __',
    companyPlaceholder: 'Компания или бренд (необязательно)',
    commentPlaceholder: 'Кратко: что хотите сделать? (необязательно)',
    submit: 'Записаться на консультацию',
    sending: 'Отправляем...',
    footnote: 'Без обязательств. Разговор на 20 минут.',
    nameError: 'Введите имя',
    phoneError: 'Введите корректный номер телефона (+998...)',
    submitError: 'Произошла ошибка. Попробуйте ещё раз или позвоните нам напрямую.',
    doneTitle: 'Заявка принята',
    doneDesc: 'Менеджер скоро позвонит в рабочее время и обсудит ваш проект.',
    summaryService: 'Услуга',
    summaryCompany: 'Компания',
    summaryComment: 'Комментарий',
  },
};

const EN: ServiceLandingCopy = {
  currency: 'UZS',
  worksLabel: 'Our work',
  priceLabel: 'Price',
  durationLabel: 'Timeline',
  formatLabel: 'Format',
  viewContents: "View what's included",
  problem: 'The problem',
  aboutService: 'About the service',
  notIncluded: 'What this is not',
  whatYouGet: 'What you get',
  results: 'Results',
  process: 'Process',
  fit: 'A good fit if',
  notFit: 'Not needed yet if',
  guarantees: 'Guarantees',
  nextStep: 'Next step',
  oftenTogether: 'Often chosen together',
  faqEyebrow: 'FAQ',
  faqTitle: 'Frequently asked questions',
  serviceValue: 'Service price',
  lead: {
    header: 'Book a free consultation',
    namePlaceholder: 'Your name',
    phonePlaceholder: '+998 __ ___ __ __',
    companyPlaceholder: 'Company or brand (optional)',
    commentPlaceholder: 'Briefly: what would you like to do? (optional)',
    submit: 'Book a consultation',
    sending: 'Sending...',
    footnote: 'No obligation. A 20-minute conversation.',
    nameError: 'Enter your name',
    phoneError: 'Enter a valid phone number (+998...)',
    submitError: 'Something went wrong. Please try again or call us directly.',
    doneTitle: 'Request received',
    doneDesc: 'Our manager will call you shortly during business hours to discuss your project.',
    summaryService: 'Service',
    summaryCompany: 'Company',
    summaryComment: 'Comment',
  },
};

const ZH: ServiceLandingCopy = {
  currency: '苏姆',
  worksLabel: '我们的作品',
  priceLabel: '价格',
  durationLabel: '周期',
  formatLabel: '形式',
  viewContents: '查看服务内容',
  problem: '问题',
  aboutService: '关于服务',
  notIncluded: '这不包含什么',
  whatYouGet: '您将获得什么',
  results: '成果',
  process: '流程',
  fit: '适合您，如果',
  notFit: '暂时不需要，如果',
  guarantees: '保障',
  nextStep: '下一步',
  oftenTogether: '常一起选择',
  faqEyebrow: 'FAQ',
  faqTitle: '常见问题',
  serviceValue: '服务价格',
  lead: {
    header: '预约免费咨询',
    namePlaceholder: '您的姓名',
    phonePlaceholder: '+998 __ ___ __ __',
    companyPlaceholder: '公司或品牌（可选）',
    commentPlaceholder: '简述：您想做什么？（可选）',
    submit: '预约咨询',
    sending: '发送中...',
    footnote: '无义务。20 分钟沟通。',
    nameError: '请输入姓名',
    phoneError: '请输入正确的电话号码（+998...）',
    submitError: '发生错误。请重试或直接致电我们。',
    doneTitle: '申请已收到',
    doneDesc: '我们的经理会在工作时间内尽快致电并与您讨论项目。',
    summaryService: '服务',
    summaryCompany: '公司',
    summaryComment: '备注',
  },
};

const COPY: Record<ServiceLang, ServiceLandingCopy> = { uz: UZ, ru: RU, en: EN, zh: ZH };

export function getServiceLandingCopy(lang?: string): ServiceLandingCopy {
  return COPY[(lang as ServiceLang) in COPY ? (lang as ServiceLang) : 'uz'] ?? UZ;
}

export function formatServicePrice(price: string, priceFrom: boolean | undefined, lang?: string): string {
  const locale: ServiceLang = (lang as ServiceLang) in COPY ? (lang as ServiceLang) : 'uz';
  if (locale === 'ru') return `${priceFrom ? 'от ' : ''}${price.trim()} ${COPY.ru.currency}`;
  if (locale === 'en') return `${priceFrom ? 'from ' : ''}${price.trim()} ${COPY.en.currency}`;
  if (locale === 'zh') return `${price.trim()} ${COPY.zh.currency}${priceFrom ? '起' : ''}`;
  return `${price.trim()} ${COPY.uz.currency}${priceFrom ? 'dan' : ''}`;
}
