'use client';
import { useSiteContacts } from '@/components/site-contact-context';

import dynamic from 'next/dynamic';
import { MessageSquare, Phone, Send } from 'lucide-react';
import { OishaOrb } from '@/components/ui/oisha-orb';
import { cn } from '@/lib/utils';
import { trackContactClick, trackEvent } from '@/lib/analytics';

// Only secondary pages use a draggable bar. Main pages render real contact
// links immediately, even if the gesture code has not loaded.
const DraggablePanel = dynamic(() => import('./draggable-mobile-panel'), { ssr: false });

interface MobileNavBarProps {
  lang: string;
  initiallyVisible?: boolean;
  dictionary?: {
    call?: string;
    telegram?: string;
    consultation?: string;
    contact_by_phone?: string;
    contact_by_telegram?: string;
    free_consultation?: string;
    ai?: string;
    consultation_short?: string;
    mobile_quick_actions?: string;
  };
}

export default function MobileNavBar({ lang, dictionary, initiallyVisible = false }: MobileNavBarProps) {
  const contacts = useSiteContacts();
  const labels = {
    call:
      dictionary?.call || dictionary?.contact_by_phone || (lang === 'en' ? 'Call' : "Qo'ng'iroq"),
    telegram: dictionary?.telegram || dictionary?.contact_by_telegram || 'Telegram',
    consultation: dictionary?.consultation || dictionary?.free_consultation || 'Brand Audit',
    consultationShort: dictionary?.consultation_short || (lang === 'uz' ? 'Audit' : 'Audit'),
    ai: dictionary?.ai || 'Oisha AI',
  };

  const openConsultation = () => {
    const detail = {
      section: 'mobile_quick_actions',
      ctaText: labels.consultation,
      source: 'mobile_nav_bar',
      via: 'oisha',
    };
    // The homepage can hydrate before the layout's lazy widget listeners mount.
    if (initiallyVisible) Object.assign(window, { __pendingContactModal: detail });
    window.dispatchEvent(new CustomEvent('openContactModal', { detail }));
  };

  const toggleOisha = () => {
    trackEvent({
      action: 'assistant_opened',
      category: 'Engagement',
      label: 'mobile_nav_bar',
      section: 'mobile_quick_actions',
    });
    if (initiallyVisible) Object.assign(window, { __pendingOisha: true });
    window.dispatchEvent(new CustomEvent('toggleOisha'));
  };

  const className = "fixed inset-x-0 bottom-0 z-40 px-3 pb-[calc(env(safe-area-inset-bottom)+0.6rem)] md:hidden touch-pan-y select-none";
  const controls = (
    <>
      {/* Native drag indicator pill */}
      <div className="mx-auto mb-1.5 h-1 w-10 rounded-full bg-white/25 active:bg-white/40" aria-hidden="true" />
      <nav
        aria-label={dictionary?.mobile_quick_actions || "Mobile quick actions"}
        className={cn(
          'mx-auto flex max-w-[460px] items-stretch overflow-hidden rounded-[18px]',
          'border shadow-[0_-4px_30px_-8px_rgba(0,0,0,0.4),0_25px_60px_-15px_rgba(0,0,0,0.85)]',
          'border-white/10 bg-[#0A0B0E]'
        )}
      >
        {/* Phone */}
        <a
          data-oisha-phone=""
          data-oisha-phone-text="0"
          href={contacts.phoneHref}
          aria-label={labels.call}
          onClick={() => trackContactClick('phone', 'mobile_nav_bar')}
          className="mobile-press flex flex-1 flex-col items-center justify-center gap-1 py-3 text-slate-300 transition-colors duration-150 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary active:bg-white/5"
        >
          <div className="flex h-6 w-6 items-center justify-center">
            <Phone className="h-[18px] w-[18px]" aria-hidden="true" />
          </div>
          <span className="text-[10px] font-bold leading-none tracking-wide">
            {labels.call}
          </span>
        </a>

        {/* Vertical separator */}
        <div className="my-3 w-px bg-white/8" />

        {/* Telegram */}
        <a
          href={contacts.telegramContactUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={labels.telegram}
          onClick={() => trackContactClick('telegram', 'mobile_nav_bar')}
          className="mobile-press flex flex-1 flex-col items-center justify-center gap-1 py-3 text-slate-300 transition-colors duration-150 hover:text-sky-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary active:bg-white/5"
        >
          <div className="flex h-6 w-6 items-center justify-center">
            <Send className="h-[18px] w-[18px]" aria-hidden="true" />
          </div>
          <span className="text-[10px] font-bold leading-none tracking-wide">
            {labels.telegram}
          </span>
        </a>

        {/* Vertical separator */}
        <div className="my-3 w-px bg-white/8" />

        {/* AI button */}
        <button
          type="button"
          onClick={toggleOisha}
          aria-label={labels.ai}
          className="mobile-press flex flex-1 flex-col items-center justify-center gap-1 py-3 text-slate-300 transition-colors duration-150 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary active:bg-white/5"
        >
          <div className="relative flex h-6 w-6 items-center justify-center">
            <OishaOrb size="sm" decorative />
          </div>
          <span className="text-[10px] font-bold leading-none tracking-wide">{labels.ai}</span>
        </button>

        {/* Vertical separator */}
        <div className="my-2 w-px bg-white/8" />

        {/* Primary CTA */}
        <button
          type="button"
          data-oisha-callback=""
          onClick={openConsultation}
          className={cn(
            'group relative flex flex-[1.9] flex-col items-center justify-center gap-1 overflow-hidden',
            'rounded-[14px] m-1 px-3 py-2.5',
            'bg-[#2554FF] text-white hover:bg-[#1D4ED8] active:scale-[0.97] motion-safe:transition-transform',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50'
          )}
        >
          {/* Shimmer */}
          <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/12 to-transparent transition-transform duration-600 group-hover:translate-x-full" />
          <MessageSquare className="relative h-[18px] w-[18px] shrink-0" aria-hidden="true" />
          <span className="relative text-[10px] font-black leading-none tracking-wide">
            {labels.consultationShort}
          </span>
        </button>
      </nav>
    </>
  );

  if (!initiallyVisible) return <DraggablePanel className={className}>{controls}</DraggablePanel>;
  return (
    <div data-mobile-quick-actions="" data-home-actions="" className={className}>
      {controls}
    </div>
  );
}
