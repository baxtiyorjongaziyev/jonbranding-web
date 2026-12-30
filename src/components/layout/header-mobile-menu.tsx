'use client';

import { useEffect, useId, useRef, useState } from 'react';
import Link from 'next/link';
import { LoaderCircle, Menu, RotateCw } from 'lucide-react';
import type { Locale } from '@/lib/i18n/locale';
import { cn } from '@/lib/utils';
import LanguageSwitcher from '../language-switcher';

type NavItem = { href: string; label: string; secondary?: boolean };
type Service = { title: string; href: string; description: string };

export interface MobileMenuProps {
  lang: string;
  homeHref: string;
  servicesHref: string;
  pricesHref: string;
  onPricesPage: boolean;
  navItems: NavItem[];
  services: Service[];
  isOpen: boolean;
  useDarkHeaderText: boolean;
  onOpenChange: (open: boolean) => void;
  onContactClick: () => void;
  onLinkClick: (label: string) => void;
  dictionary: {
    home: string;
    navigation: string;
    prices: string;
    allServices: string;
    consultation_short: string;
    services: string;
    free_consultation: string;
    open_menu: string;
    close_menu: string;
    contacts: string;
    contact_by_phone: string;
    install_app: string;
    install_app_hint: string;
    contact_by_telegram: string;
  };
}

const loadPanel = () => import('./header-mobile-panel').catch(() => null);

export function MobileMenu(props: MobileMenuProps) {
  const { lang, isOpen, useDarkHeaderText, onOpenChange, dictionary } = props;
  const id = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const [Panel, setPanel] = useState<typeof import('./header-mobile-panel').default>();
  const [failed, setFailed] = useState(false);
  const pending = isOpen && !Panel;

  useEffect(() => {
    if (!pending) return;
    let active = true;
    // loadPanel resolves to null on failure and leaves the trigger available for retry.
    void loadPanel().then((module) => {
      if (!active) return;
      if (module) setPanel(() => module.default);
      else {
        setFailed(true);
        onOpenChange(false);
      }
    });

    // The user may leave before the first download finishes.
    const cancel = (event: KeyboardEvent | PointerEvent) => {
      if ('key' in event ? event.key === 'Escape' : !trigger.current?.contains(event.target as Node)) {
        onOpenChange(false);
      }
    };
    document.addEventListener('keydown', cancel);
    document.addEventListener('pointerdown', cancel);
    return () => {
      active = false;
      document.removeEventListener('keydown', cancel);
      document.removeEventListener('pointerdown', cancel);
    };
  }, [pending, onOpenChange]);

  const Icon = pending ? LoaderCircle : failed ? RotateCw : Menu;
  return (
    <div className="flex shrink-0 items-center gap-0.5 min-[375px]:gap-2 lg:hidden">
      {!props.onPricesPage && (
        <Link
          href={props.pricesHref}
          prefetch={false}
          data-mobile-prices=""
          onClick={() => props.onLinkClick(dictionary.prices)}
          className={cn(
            'mr-1 inline-flex min-h-11 min-w-11 items-center justify-center text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 sm:mr-3 sm:text-base',
            useDarkHeaderText ? 'text-[#2554FF]' : 'text-white',
          )}
        >
          {dictionary.prices}
        </Link>
      )}
      <LanguageSwitcher lang={lang as Locale} isInverted={!useDarkHeaderText} />
      <button
        ref={trigger}
        type="button"
        aria-label={dictionary.open_menu}
        aria-haspopup="dialog"
        aria-controls={isOpen && Panel ? id : undefined}
        aria-expanded={isOpen && !!Panel}
        aria-busy={pending || undefined}
        onPointerEnter={loadPanel}
        onPointerDown={loadPanel}
        onFocus={loadPanel}
        onBlur={() => { if (pending) onOpenChange(false); }}
        onClick={() => {
          setFailed(false);
          onOpenChange(true);
        }}
        className={cn(
          'flex h-11 w-11 items-center justify-center rounded-full border transition duration-200 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2',
          useDarkHeaderText
            ? 'border-[#0A0B0E]/15 bg-white/60 text-foreground hover:bg-[#0A0B0E]/5 backdrop-blur-sm focus-visible:ring-primary focus-visible:ring-offset-white'
            : 'border-white/20 bg-white/10 text-white hover:bg-white/18 backdrop-blur-sm focus-visible:ring-primary focus-visible:ring-offset-[#0a0d14]'
        )}
      >
        <Icon className={cn('h-5 w-5', pending && 'motion-safe:animate-spin')} aria-hidden="true" />
      </button>
      {Panel && (
        <Panel {...props} id={id} restoreFocus={() => trigger.current?.focus({ preventScroll: true })} />
      )}
    </div>
  );
}
