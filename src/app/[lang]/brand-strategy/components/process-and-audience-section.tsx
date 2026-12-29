import { useBrandStrategyLocale } from '../brand-strategy-locale';
import { FC } from 'react';
import Image from 'next/image';
import { h2Style, mono } from '../data';
import { Eyebrow, Section } from './ui';

export const ProcessAndAudienceSection: FC = () => {
  const { t, PRICE, PROCESS_STEPS } = useBrandStrategyLocale();
  return (
    <>
      {/* 11. JARAYON (7 bosqich) */}
      <Section labelledBy="bs-process-heading" className="bg-neutral-50 border-t border-neutral-200/80">
        <div className="max-w-2xl">
          <Eyebrow>{t('Qadamlar')}</Eyebrow>
          <h2 id="bs-process-heading" className="font-bold tracking-tight text-neutral-950" style={h2Style}>
            {t('Ish jarayoni')}
          </h2>
          <p className="mt-4 text-neutral-600" style={{ fontSize: 16, lineHeight: 1.6 }}>
            {t('Strategiya taxminlarga emas, aniq ketma-ketlik va tadqiqotga asoslanadi.')}
          </p>
        </div>

        {/* Workshop Collaboration Visual */}
        <div className="mt-10 overflow-hidden rounded-3xl border border-neutral-200 bg-white p-3 sm:p-4 shadow-sm">
          <div className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl bg-neutral-100 sm:aspect-[21/9]">
            <Image
              src="/images/brand-strategy/workshop.jpg"
              alt={t('Jon Branding B2B Brand Strategy Workshop with Business Leadership')}
              fill
              sizes="(max-width: 1200px) 100vw, 1000px"
              className="object-cover object-center"
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 px-3 pt-3 text-xs text-neutral-500">
            <span className="font-semibold text-neutral-800">{t('Strategik sessiya: Positioning, JTBD va Messaging ustunlari ustida jonli tahlil')}</span>
            <span className="font-mono text-[11px] text-neutral-400">{t('Jon Branding · Strategic Workshop')}</span>
          </div>
        </div>

        <div className="mt-12 space-y-4">
          {PROCESS_STEPS.map((step) => (
            <div
              key={step.num}
              className="flex flex-col gap-4 rounded-2xl border border-neutral-200 bg-white p-6 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-start gap-4">
                <span className="font-mono text-base font-bold text-blue-700">{step.num}</span>
                <div>
                  <h3 className="text-base font-bold text-neutral-900">{step.title}</h3>
                  <p className="mt-1 text-sm text-neutral-600 leading-relaxed">{step.desc}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Section>

      {/* 12. KIMLAR UCHUN? */}
      <Section labelledBy="bs-who-heading">
        <div className="max-w-2xl">
          <Eyebrow>{t('Auditoriya')}</Eyebrow>
          <h2 id="bs-who-heading" className="font-bold tracking-tight text-neutral-950" style={h2Style}>
            {t('Bu xizmat kimlar uchun?')}
          </h2>
          <p className="mt-4 text-neutral-600" style={{ fontSize: 16, lineHeight: 1.6 }}>
            {t('Brand Strategy bozorga jiddiy qaraydigan va o‘sishni rejalashtirayotgan kompaniyalar uchun mo‘ljallangan:')}
          </p>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[
            {
              title: t('Yangi brend'),
              desc: t('Bozorga chiqishdan oldin yo‘nalish va joylashuvni xatosiz aniqlash uchun.'),
            },
            {
              title: t('Rebranding'),
              desc: t('Faqat tashqi ko‘rinishni emas, kompaniyaning positioning’ini ham qayta ko‘rib chiqish uchun.'),
            },
            {
              title: t('O‘sayotgan biznes'),
              desc: t('Marketing, sotuv va rahbariyatni bitta umumiy tushuncha va yo‘nalishga keltirish uchun.'),
            },
            {
              title: t('Yangi bozor'),
              desc: t('Yangi iste’molchi segmenti, yangi hudud yoki eksportga chiqishdan oldin.'),
            },
            {
              title: t('Bir nechta yo‘nalish'),
              desc: t('Mahsulotlar, xizmatlar yoki sub-brandlar o‘rtasidagi tizimli munosabatni qurish uchun.'),
            },
            {
              title: t('Premium segment'),
              desc: t('Yuqoriroq narx va qiymatni bozorda asoslash va arzon raqobatdan chiqish uchun.'),
            },
          ].map((item) => (
            <div key={item.title} className="rounded-3xl border border-neutral-200 bg-white p-7 shadow-sm">
              <h3 className="text-lg font-bold text-neutral-900">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-neutral-600">{item.desc}</p>
            </div>
          ))}
        </div>
      </Section>

      {/* 13. KIMGA HOZIR KERAK EMAS? (Ishonch bo'limi) */}
      <Section labelledBy="bs-not-for-heading" className="bg-neutral-50 border-y border-neutral-200/80">
        <div className="max-w-2xl">
          <Eyebrow>{t('Ochiq munosabat')}</Eyebrow>
          <h2 id="bs-not-for-heading" className="font-bold tracking-tight text-neutral-950" style={h2Style}>
            {t('Kimga hozir Brand Strategy kerak emas?')}
          </h2>
          <p className="mt-4 text-neutral-600" style={{ fontSize: 16, lineHeight: 1.6 }}>
            {t('Brand Strategy har bir biznesga shu zahoti kerak emas. Biz hamma loyihani ham bu xizmatga olmaymiz:')}
          </p>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2">
          {[
            t('Faqat tezkor logo kerak bo‘lgan mikro loyiha'),
            t('Hali mahsuloti yoki biznes modeli aniqlanmagan boshlang‘ich g‘oya'),
            t('Strategik qaror qabul qiladigan rahbar jarayonda qatnashmaydigan loyiha'),
            t('Faqat qisqa muddatli reklama kampaniyasi kerak bo‘lgan biznes'),
          ].map((text) => (
            <div key={text} className="flex items-start gap-3 rounded-2xl border border-neutral-200 bg-white p-5 text-sm text-neutral-700">
              <span className="text-neutral-400">✕</span>
              <span>{text}</span>
            </div>
          ))}
        </div>

        <div className="mt-8 rounded-2xl bg-neutral-900 p-6 text-white text-center">
          <p className="text-base font-semibold sm:text-lg">
            {t('Brand Strategy — qaror qabul qilishga tayyor biznes uchun.')}
          </p>
        </div>
      </Section>

      {/* 14. 48 MILLION NIMAGA? (Objection handling) */}
      <Section labelledBy="bs-price-reason-heading">
        <div className="max-w-3xl">
          <Eyebrow>{t('Biznes qiymati')}</Eyebrow>
          <h2 id="bs-price-reason-heading" className="font-bold tracking-tight text-neutral-950" style={h2Style}>
            {PRICE} {t('nimaga to‘lanadi?')}
          </h2>
          <p className="mt-4 text-neutral-600" style={{ fontSize: 17, lineHeight: 1.6 }}>
            {t('Bu xizmatga qanday qarash kerak?')}
          </p>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2">
          <div className="rounded-3xl border border-neutral-200 bg-neutral-50 p-7">
            <span className="text-xs font-semibold uppercase text-red-600" style={mono}>
              {t('Noto‘g‘ri framing')}
            </span>
            <p className="mt-3 text-lg font-bold text-neutral-900">
              {t('«Prezentatsiya uchun {strategyShort} million»')}
            </p>
            <p className="mt-2 text-sm text-neutral-600 leading-relaxed">
              {t('Agar qog‘oz yoki slaydlar soniga qaralsa, bu qimmat ko‘rinishi mumkin.')}
            </p>
          </div>

          <div className="rounded-3xl border-2 border-blue-600 bg-blue-50/50 p-7">
            <span className="text-xs font-semibold uppercase text-blue-700" style={mono}>
              {t('To‘g‘ri framing')}
            </span>
            <p className="mt-3 text-lg font-bold text-blue-950">
              {t('«Kompaniyaning keyingi yillardagi brend qarorlariga asos bo‘ladigan strategik tizim uchun»')}
            </p>
            <p className="mt-2 text-sm text-blue-900/80 leading-relaxed">
              {t('Bu marketing byudjetini behuda sochmaslik, raqobatchi bilan narx urushiga kirmaslik va yagona yo‘nalishda rivojlanish vositasi.')}
            </p>
          </div>
        </div>

        {/* Value stack */}
        <div className="mt-10 rounded-3xl border border-neutral-200 bg-white p-7 sm:p-9 shadow-sm">
          <p className="mb-4 text-xs font-semibold uppercase text-neutral-400" style={mono}>
            {t('Value Stack — xizmat ichidagi strategik qatlamlar:')}
          </p>
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
            {[
              t('Business diagnosis'),
              '+',
              t('Market research'),
              '+',
              t('Competitor analysis'),
              '+',
              t('Audience JTBD'),
              '+',
              t('Positioning'),
              '+',
              t('Value Proposition'),
              '+',
              t('Differentiation'),
              '+',
              t('Brand Platform'),
              '+',
              t('Messaging Pillars'),
              '+',
              t('Strategy Map'),
              '+',
              t('Creative Brief'),
            ].map((item, i) => (
              <span
                key={i}
                className={
                  item === '+'
                    ? 'text-neutral-400 font-bold'
                    : 'rounded-lg bg-neutral-100 px-3 py-1.5 text-neutral-800'
                }
              >
                {item}
              </span>
            ))}
          </div>
          <p className="mt-6 border-t border-neutral-100 pt-4 text-sm font-medium text-neutral-700">
            {t('Narx sahifalar soniga emas, biznes uchun qabul qilinadigan strategik qarorlar hajmiga bog‘liq.')}
          </p>
        </div>
      </Section>

      {/* 15. JTBD SECTION (Qora fon) */}
      <section aria-labelledby="bs-jtbd-heading" className="bg-black px-5 py-24 text-white sm:px-8 md:py-32">
        <div className="mx-auto max-w-4xl text-center">
          <Eyebrow light>{t('Mijozning ichki maqsadi')}</Eyebrow>
          <blockquote
            id="bs-jtbd-heading"
            className="font-bold tracking-tight text-white leading-tight"
            style={{ fontSize: 'clamp(26px, 4.2vw, 50px)', letterSpacing: '-0.03em' }}
          >
            {t('«Biznesim o‘sayotganida, brendim kim uchun va nimasi bilan boshqalardan farq qilishini aniqlamoqchiman — shunda marketing, sotuv va dizayn bir xil yo‘nalishda ishlaydi.»')}
          </blockquote>
          <p className="mt-8 text-neutral-400" style={{ fontSize: 18, lineHeight: 1.6 }}>
            {t('Brand Strategy’ning vazifasi — “chiroyli brend” emas,')} <span className="text-white font-semibold">{t('aniq brend')}</span> {t('qurishga yordam berish.')}
          </p>
        </div>
      </section>
    </>
  );
};
