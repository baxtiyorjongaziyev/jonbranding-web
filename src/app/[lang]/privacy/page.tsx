import { PHONE_E164, TELEGRAM_CONTACT_HANDLE } from '@/lib/contacts';
import { Metadata } from 'next';
import type { Locale } from '@/lib/dictionaries';
import { getPageAlternates, pageTitle } from '@/lib/seo';

interface PrivacyPageProps {
  params: Promise<{ lang: string }>;
}

export async function generateMetadata(props: PrivacyPageProps): Promise<Metadata> {
  const { lang } = await props.params;
  const safeLang = (['uz', 'ru', 'en', 'zh'].includes(lang) ? lang : 'uz') as Locale;
  const titles: Record<string, string> = {
    uz: 'Maxfiylik Siyosati | Jon.Branding',
    ru: 'Политика Конфиденциальности | Jon.Branding',
    en: 'Privacy Policy | Jon.Branding',
    zh: '隐私政策 | Jon.Branding',
  };
  const descs: Record<string, string> = {
    uz: 'Jon.Branding agentligida shaxsiy ma\'lumotlarni yig\'ish, saqlash va himoya qilish qoidalari.',
    ru: 'Правила сбора, хранения и защиты персональных данных в агентстве Jon.Branding.',
    en: 'Rules for collecting, storing and protecting personal data at Jon.Branding agency.',
    zh: 'Jon.Branding 机构收集、存储和保护个人数据的规则。',
  };
  const alternates = getPageAlternates(safeLang, '/privacy');
  return {
    title: pageTitle(titles[safeLang] || titles.uz),
    description: descs[safeLang] || descs.uz,
    alternates,
    openGraph: { title: titles[safeLang], description: descs[safeLang], url: alternates.canonical, images: [{ url: '/images/cms/og-image.jpeg', width: 1200, height: 630 }] },
    twitter: { card: 'summary_large_image', title: titles[safeLang], description: descs[safeLang], images: ['/images/cms/og-image.jpeg'] },
  };
}

const PrivacyPage = async ({ params }: PrivacyPageProps) => {
  const { lang } = await params;

  const content: Record<string, { intro: string; sections: { id?: string; title: string; text: string }[] }> = {
    uz: {
      intro: "Jon.Branding Agency mijozlarimizning maxfiyligi va ma'lumotlari xavfsizligini birinchi o'ringa qo'yadi. Ushbu hujjat biz qanday ma'lumotlarni to'plashimiz va ulardan qanday foydalanishimizni tushuntiradi.",
      sections: [
        { title: "1. Ma'lumotlarni yig'ish", text: "Biz bilan bog'lanish shakli orqali taqdim etilgan ism, telefon raqami, Telegram foydalanuvchi nomi va loyihangiz haqidagi ma'lumotlarni to'playmiz." },
        { title: "2. Ma'lumotlardan foydalanish", text: "Yig'ilgan ma'lumotlar faqatgina siz bilan bog'lanish, xizmat ko'rsatish shartnomalarini rasmiylashtirish va loyiha jarayonini muvofiqlashtirish uchun xizmat qiladi." },
        { title: "3. Maxfiylik kafolati", text: "Sizning shaxsiy ma'lumotlaringiz hech qachon uchinchi shaxslarga sotilmaydi va ijaraga berilmaydi. Ularni faqat bizga xizmat ko'rsatuvchi tizimlar (masalan, CRM) qayta ishlaydi." },
        { title: "4. Texnik xavfsizlik", text: "Ma'lumotlaringizni himoya qilish uchun zamonaviy texnik va tashkiliy choralarni qo'llaymiz." },
        { title: "5. Cookie fayllari", text: "Veb-saytimiz tashrif statistikasini yig'ish va xizmat sifatini yaxshilash uchun cookie fayllaridan foydalanadi. PostHog analitikasi faqat roziligingiz bilan ishlaydi; arizaga yozilgan ism, telefon va matn unga uzatilmaydi." },
        { title: "6. Instagram izohlari va xabarlari", text: "Instagram sahifamizga izoh yoki xabar yozsangiz, foydalanuvchi nomingiz, yozgan matningiz va o'zingiz yuborgan telefon raqamini javob berish va siz bilan bog'lanish uchun saqlaymiz. Javoblarning bir qismi avtomatik tayyorlanadi. Bu ma'lumotlarni Meta, CRM va sun'iy intellekt xizmatlari faqat shu maqsadda qayta ishlaydi." },
        { id: "data-deletion", title: "7. Ma'lumotlarni o'chirish", text: `Ma'lumotlaringizni o'chirish uchun ${PHONE_E164} raqamiga qo'ng'iroq qiling va Instagram foydalanuvchi nomingiz yoki telefon raqamingizni ayting. Qonun bo'yicha saqlanishi shart bo'lmagan ma'lumotlaringizni o'chiramiz va sizga xabar beramiz.` },
        { title: "8. Aloqa", text: `Agar maxfiylik siyosatimiz haqida savollaringiz bo'lsa, ${PHONE_E164} yoki Telegram ${TELEGRAM_CONTACT_HANDLE} orqali bog'lanishingiz mumkin.` }
      ]
    },
    ru: {
      intro: "Jon.Branding Agency ставит конфиденциальность и безопасность данных клиентов на первое место. Этот документ объясняет, какую информацию мы собираем и как используем.",
      sections: [
        { title: "1. Сбор информации", text: "Мы собираем имя, номер телефона, имя пользователя Telegram и информацию о проекте, предоставленные через форму связи." },
        { title: "2. Использование информации", text: "Собранные данные используются только для связи с вами, оформления договоров и координации проекта." },
        { title: "3. Гарантия конфиденциальности", text: "Ваши личные данные никогда не продаются и не сдаются в аренду третьим лицам. Их обрабатывают только сервисы, которые мы используем в работе (например, CRM)." },
        { title: "4. Техническая безопасность", text: "Мы применяем современные технические и организационные меры для защиты ваших данных." },
        { title: "5. Файлы cookie", text: "Наш сайт использует cookie для сбора статистики посещений и улучшения качества обслуживания. Аналитика PostHog работает только с вашего согласия; имя, телефон и текст из форм в неё не передаются." },
        { title: "6. Комментарии и сообщения в Instagram", text: "Если вы пишете комментарий или сообщение на нашей странице в Instagram, мы сохраняем имя пользователя, текст и номер телефона, который вы сами отправили, чтобы ответить и связаться с вами. Часть ответов готовится автоматически. Эти данные обрабатывают Meta, CRM и сервисы искусственного интеллекта только для этой цели." },
        { id: "data-deletion", title: "7. Удаление данных", text: `Чтобы удалить свои данные, позвоните по номеру ${PHONE_E164} и назовите имя пользователя Instagram или номер телефона. Мы удалим данные, которые не обязаны хранить по закону, и сообщим вам об этом.` },
        { title: "8. Контакты", text: `По вопросам политики конфиденциальности: ${PHONE_E164} или Telegram ${TELEGRAM_CONTACT_HANDLE}.` }
      ]
    },
    en: {
      intro: "Jon.Branding Agency prioritises the confidentiality and security of our clients' data. This document explains what information we collect and how we use it.",
      sections: [
        { title: "1. Information Collection", text: "We collect name, phone number, Telegram username and project details provided via our contact form." },
        { title: "2. Use of Information", text: "Collected data is used solely to contact you, formalise agreements and coordinate the project." },
        { title: "3. Confidentiality Guarantee", text: "Your personal data is never sold or rented to third parties. It is processed only by the services we use to work with you (for example, our CRM)." },
        { title: "4. Technical Security", text: "We use modern technical and organisational measures to protect your data." },
        { title: "5. Cookies", text: "Our website uses cookies to collect visit statistics and improve service quality. PostHog analytics is enabled only with your consent and does not receive names, phone numbers or form text." },
        { title: "6. Instagram comments and messages", text: "When you comment on or message our Instagram page, we store your username, the text you write and any phone number you choose to send, in order to reply and contact you. Some replies are prepared automatically. Meta, our CRM and AI service providers process this data for this purpose only." },
        { id: "data-deletion", title: "7. Data deletion", text: `To have your data deleted, call ${PHONE_E164} and give us your Instagram username or phone number. We will delete the data we are not legally required to keep and confirm this to you.` },
        { title: "8. Contact", text: `For privacy policy questions: ${PHONE_E164} or Telegram ${TELEGRAM_CONTACT_HANDLE}.` }
      ]
    },
    zh: {
      intro: "Jon.Branding 机构将客户的隐私和数据安全放在首位。本文档说明我们收集哪些信息以及如何使用。",
      sections: [
        { title: "1. 信息收集", text: "我们通过联系表格收集姓名、电话号码、Telegram 用户名和项目详情。" },
        { title: "2. 信息使用", text: "收集的数据仅用于与您联系、签订协议和协调项目。" },
        { title: "3. 保密保证", text: "您的个人数据绝不会出售或出租给第三方，仅由我们工作中使用的服务（例如 CRM）处理。" },
        { title: "4. 技术安全", text: "我们采用现代技术和管理措施保护您的数据。" },
        { title: "5. Cookie 文件", text: "我们的网站使用 cookie 收集访问统计信息并改善服务质量。PostHog 分析仅在您同意后启用，不接收表单中的姓名、电话号码或文本。" },
        { title: "6. Instagram 评论和消息", text: "当您在我们的 Instagram 页面发表评论或发送消息时，我们会保存您的用户名、所写内容以及您主动提供的电话号码，用于回复和联系您。部分回复由系统自动生成。Meta、我们的 CRM 和人工智能服务商仅为此目的处理这些数据。" },
        { id: "data-deletion", title: "7. 数据删除", text: `如需删除您的数据，请致电 ${PHONE_E164}，并告知您的 Instagram 用户名或电话号码。我们将删除法律未要求保留的数据，并通知您。` },
        { title: "8. 联系方式", text: `如有隐私政策问题：${PHONE_E164} 或 Telegram ${TELEGRAM_CONTACT_HANDLE}。` }
      ]
    }
  };

  const c = content[lang as keyof typeof content] || content.uz;

  return (
    <div className="min-h-screen bg-brand-paper pt-32 pb-24">
      <div className="container mx-auto px-4 max-w-3xl">
        <h1 className="text-4xl font-black tracking-tight mb-6">
          {lang === 'uz' ? 'Maxfiylik Siyosati' : lang === 'ru' ? 'Политика Конфиденциальности' : lang === 'zh' ? '隐私政策' : 'Privacy Policy'}
        </h1>
        <p className="text-muted-foreground mb-12 leading-relaxed">{c.intro}</p>
        <div className="space-y-10">
          {c.sections.map((section, i) => (
            <div key={i} id={section.id} className="scroll-mt-32">
              <h2 className="text-xl font-bold mb-3">{section.title}</h2>
              <p className="text-muted-foreground leading-relaxed">{section.text}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default PrivacyPage;
