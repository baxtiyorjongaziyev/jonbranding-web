'use client';

import { useRef, useState, type FC } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { getLocalizedPath, type Locale } from '@/lib/i18n/locale';
import { getSalesFlow } from '@/lib/sales-flow';
import { trackEvent } from '@/lib/analytics';
import { cn } from '@/lib/utils';

const LeadModal = dynamic(() => import('@/components/sales/lead-modal'));

type Props = { lang: Locale } & (
  | { kind: 'logo' | 'naming' | 'packaging' }
  | { kind: 'diagnostics'; placement: 'narxlar' | 'xizmatlar' | 'bosh_sahifa' | 'blog' | 'blog_royxati' }
);

// A guilloché pattern around the price, like the fine lines on a banknote.
function PricePrint({ price, compact }: { price: string; compact: boolean }) {
  return (
    <div className={cn('relative grid min-h-36 place-items-center overflow-hidden bg-[#2554FF] text-white', !compact && 'md:min-h-80')}>
      <svg
        aria-hidden="true"
        viewBox="-180 -180 360 360"
        fill="none"
        stroke="currentColor"
        className="absolute h-auto w-full max-w-[420px] opacity-[0.65] md:h-[90%] md:w-[90%]"
      >
        {Array.from({ length: 60 }, (_, i) => (
          <ellipse key={i} rx="101" ry="174" strokeWidth=".65" transform={`rotate(${i * 3})`} />
        ))}
      </svg>
      <strong
        className={cn(
          'relative whitespace-nowrap font-semibold leading-none tracking-[-0.04em] tabular-nums',
          compact ? 'text-4xl md:text-[1.75rem]' : 'text-[clamp(2.25rem,4vw,3.125rem)]',
        )}
      >
        {price}
      </strong>
    </div>
  );
}

const FreeOffer: FC<Props> = (props) => {
  const { kind, lang } = props;
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const close = () => {
    setOpen(false);
    // The trigger sits outside the lazy-loaded Radix dialog.
    requestAnimationFrame(() => trigger.current?.focus({ preventScroll: true }));
  };
  // Maqola ustuni tor: katta o'lchamda narx naqshning ustiga chiqib ketadi.
  const compact = props.kind === 'diagnostics' && props.placement === 'blog';
  const offers = getSalesFlow(lang).freeOffers;
  const offer = offers[kind];
  const source =
    props.kind === 'diagnostics' ? `free_diagnostics_${props.placement}` : `free_${kind}_audit`;
  const track = () =>
    trackEvent({ action: 'cta_clicked', category: 'Free offer', label: kind, source });
  const button =
    'group inline-flex min-h-12 w-full items-center justify-center gap-3 rounded-full bg-[#2554FF] px-5 py-3 text-center text-base font-semibold leading-snug text-white transition-colors hover:bg-[#1D4ED8] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2554FF] sm:w-auto sm:px-6';
  const action = (
    <>
      {offer.cta}
      <ArrowUpRight
        aria-hidden="true"
        className="size-5 shrink-0 motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5"
      />
    </>
  );

  return (
    <section
      id="free-offer"
      aria-labelledby="free-offer-heading"
      className="mx-auto grid max-w-6xl scroll-mt-24 overflow-hidden rounded-3xl bg-[#F4F5F7] text-[#0A0B0E] md:grid-cols-[34%_1fr]"
    >
      <PricePrint price={offers.price} compact={compact} />
      <div className={cn('flex min-w-0 flex-col items-start justify-center px-5 py-7 sm:p-9', !compact && 'lg:px-14 lg:py-12')}>
        <p className="mb-3 font-[family-name:var(--font-mono)] text-xs font-medium uppercase tracking-[0.1em] text-[#1D4ED8]">
          {offer.label}
        </p>
        <h2
          id="free-offer-heading"
          className={cn(
            'text-balance font-semibold leading-[1.08] tracking-[-0.04em]',
            compact ? 'text-[1.75rem]' : 'text-[clamp(1.75rem,3.3vw,2.875rem)]',
          )}
        >
          {offer.title}
        </h2>
        <p className={cn('my-5 max-w-[56ch] text-base leading-relaxed text-[#4B5563]', !compact && 'lg:text-lg')}>
          {offer.description}
        </p>
        {kind === 'diagnostics' ? (
          <Link
            aria-describedby="free-offer-note"
            href={getLocalizedPath(lang, `/diagnostika?source=${source}`)}
            onClick={track}
            className={button}
          >
            {action}
          </Link>
        ) : (
          <>
            <button
              ref={trigger}
              type="button"
              aria-haspopup="dialog"
              aria-describedby="free-offer-note"
              onClick={() => {
                track();
                setOpen(true);
              }}
              className={button}
            >
              {action}
            </button>
            {open && (
              <LeadModal
                open
                onClose={close}
                lang={lang}
                source={source}
                presetService={offer.label}
                projectScope={{ title: offer.label, serviceKeys: [kind], audit: kind }}
              />
            )}
          </>
        )}
        <p id="free-offer-note" className="mt-3 text-sm leading-relaxed text-[#4B5563]">
          {offer.note}
        </p>
      </div>
    </section>
  );
};

export default FreeOffer;
