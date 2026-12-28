import Image from 'next/image';
import type { FC } from 'react';
import type { Locale } from '@/lib/i18n/locale';
import { formatCertDate, validUntil, type PatentCertificate } from '@/lib/patent-certificates';

const BLUE = '#1677ff';

type CertificateCardCopy = {
  topLine: string;
  title: string;
  subtitle: string;
  rows: {
    owner: string;
    application: string;
    filed: string;
    validUntil: string;
    classes: string;
  };
  altSuffix: string;
  agency: string;
  stamp: string;
};

const COPY: Record<Locale, CertificateCardCopy> = {
  uz: {
    topLine: 'TOVAR BELGISI VA XIZMAT KO‘RSATISH BELGISIGA DOIR',
    title: 'MA’LUMOTNOMA',
    subtitle: 'Jon Branding patentlash agentligi tomonidan olib berildi',
    rows: {
      owner: 'Guvohnoma egasi',
      application: 'Talabnoma raqami',
      filed: 'Talabnoma kelib tushgan sana',
      validUntil: 'Amal qilish muddati',
      classes: 'Tovarlar va xizmatlar xalqaro tasnifi',
    },
    altSuffix: 'ro‘yxatdan o‘tgan tovar belgisi',
    agency: 'PATENTLASH AGENTLIGI',
    stamp: 'JON BRANDING · PATENTLASH AGENTLIGI ·',
  },
  ru: {
    topLine: 'О ТОВАРНОМ ЗНАКЕ И ЗНАКЕ ОБСЛУЖИВАНИЯ',
    title: 'СПРАВКА',
    subtitle: 'Получено патентным агентством Jon Branding',
    rows: {
      owner: 'Владелец свидетельства',
      application: 'Номер заявки',
      filed: 'Дата подачи заявки',
      validUntil: 'Срок действия',
      classes: 'Международная классификация товаров и услуг',
    },
    altSuffix: 'зарегистрированный товарный знак',
    agency: 'ПАТЕНТНОЕ АГЕНТСТВО',
    stamp: 'JON BRANDING · ПАТЕНТНОЕ АГЕНТСТВО ·',
  },
  en: {
    topLine: 'ON TRADEMARKS AND SERVICE MARKS',
    title: 'REFERENCE',
    subtitle: 'Obtained by Jon Branding patent agency',
    rows: {
      owner: 'Certificate holder',
      application: 'Application number',
      filed: 'Application filing date',
      validUntil: 'Valid until',
      classes: 'International classification of goods and services',
    },
    altSuffix: 'registered trademark',
    agency: 'PATENT AGENCY',
    stamp: 'JON BRANDING · PATENT AGENCY ·',
  },
  zh: {
    topLine: '关于商标与服务商标',
    title: '证明摘要',
    subtitle: '由 Jon Branding 专利代理机构取得',
    rows: {
      owner: '证书持有人',
      application: '申请号',
      filed: '申请提交日期',
      validUntil: '有效期至',
      classes: '商品和服务国际分类',
    },
    altSuffix: '注册商标',
    agency: '专利代理机构',
    stamp: 'JON BRANDING · 专利代理机构 ·',
  },
};

/**
 * Guvohnoma ma'lumotnomasi — rasmiy guvohnomaning tiniq, brendlangan nusxasi.
 * Barcha o'lchamlar `cqw` da: karta qaysi kenglikda turmasin, matn va logo
 * proporsiyasi bir xil qoladi (slayd panjarasida ham, katta ko'rinishda ham).
 */
const CertificateCard: FC<{ cert: PatentCertificate; lang?: Locale }> = ({ cert, lang = 'uz' }) => {
  const copy = COPY[lang] ?? COPY.uz;
  const rows: [string, string][] = [
    [copy.rows.owner, cert.owner],
    [copy.rows.application, cert.application],
    [copy.rows.filed, formatCertDate(cert.filed)],
    [copy.rows.validUntil, validUntil(cert)],
    [copy.rows.classes, cert.classes.join(', ')],
  ];

  return (
    <div className="w-full" style={{ containerType: 'inline-size' }}>
      <article
        className="relative flex aspect-[1/1.414] w-full flex-col items-center overflow-hidden bg-white text-center"
        style={{
          borderRadius: '5cqw',
          padding: '7cqw 7cqw 5cqw',
          color: '#1d1d1f',
          boxShadow: `inset 0.6cqw 0.6cqw 0 -0.1cqw ${BLUE}55, 0 1px 2px rgba(0,0,0,.06), 0 12px 32px -12px rgba(0,0,0,.18)`,
          fontFamily: 'var(--font-sans), Inter, system-ui, sans-serif',
        }}
      >
        <p style={{ fontSize: '2.6cqw', fontWeight: 700, letterSpacing: '0.01em' }}>
          {copy.topLine}
        </p>
        <p style={{ fontSize: '7.6cqw', fontWeight: 800, color: BLUE, lineHeight: 1.1, marginTop: '1.4cqw' }}>
          {copy.title}
        </p>
        <p style={{ fontSize: '2cqw', fontWeight: 600, marginTop: '2.4cqw', opacity: 0.8 }}>
          {copy.subtitle}
        </p>
        <p style={{ fontSize: '2.2cqw', fontWeight: 700, marginTop: '2.6cqw' }}>№ {cert.number}</p>

        <div className="relative flex w-full flex-1 items-center justify-center" style={{ margin: '2.5cqw 0' }}>
          {cert.logo ? (
            <div className="relative" style={{ width: '74%', height: '36cqw' }}>
              <Image
                src={cert.logo}
                alt={`${cert.brand} — ${copy.altSuffix}`}
                fill
                unoptimized
                priority
                sizes="(max-width: 640px) 60vw, 400px"
                className="object-contain"
                style={{ borderRadius: '2cqw' }}
              />
            </div>
          ) : (
            <div className="flex items-center justify-center text-neutral-400 font-mono" style={{ height: '36cqw', fontSize: '2.5cqw' }}>
              {cert.brand}
            </div>
          )}
        </div>

        <dl className="grid w-full text-left" style={{ gridTemplateColumns: '1fr 1.15fr', rowGap: '2.2cqw', columnGap: '3cqw', fontSize: '2.1cqw' }}>
          {rows.map(([label, value]) => (
            <div key={label} className="contents">
              <dt style={{ opacity: 0.75 }}>{label}:</dt>
              <dd style={{ fontWeight: 700, textTransform: 'uppercase' }}>{value}</dd>
            </div>
          ))}
        </dl>

        <div className="flex w-full items-end justify-between" style={{ marginTop: '5cqw' }}>
          <div className="text-left leading-none">
            <img src="/assets/logos/logo-black.svg" alt="Jon Branding" style={{ height: '4.4cqw', width: 'auto' }} />
            <p style={{ fontSize: '1.5cqw', letterSpacing: '0.32em', marginTop: '1cqw', opacity: 0.7 }}>
              {copy.agency}
            </p>
          </div>
          <Stamp label={copy.stamp} />
        </div>
      </article>
    </div>
  );
};

/** Dumaloq muhr — SVG, shuning uchun har qanday o'lchamda tiniq. */
const Stamp: FC<{ label: string }> = ({ label }) => (
  <svg viewBox="0 0 100 100" style={{ width: '20cqw', height: '20cqw', transform: 'rotate(-12deg)' }} aria-hidden>
    <defs>
      <path id="cert-stamp-ring" d="M50,50 m-36,0 a36,36 0 1,1 72,0 a36,36 0 1,1 -72,0" />
    </defs>
    <circle cx="50" cy="50" r="47" fill="none" stroke={BLUE} strokeWidth="2" />
    <circle cx="50" cy="50" r="27" fill="none" stroke={BLUE} strokeWidth="1" strokeDasharray="2 2" />
    <text fill={BLUE} fontSize="8.2" fontWeight="700" letterSpacing="1.6">
      <textPath href="#cert-stamp-ring">{label}</textPath>
    </text>
    <image href="/assets/logos/logo-black.svg" x="27" y="46.4" width="46" height="7.4" preserveAspectRatio="xMidYMid meet" />
  </svg>
);

export default CertificateCard;
