'use client';
import { useSiteContacts } from '@/components/site-contact-context';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowRight, ArrowUpRight, ChevronDown, Phone } from 'lucide-react';
import { cn } from '@/lib/utils';
import { trackContactClick } from '@/lib/analytics';
import LanguageSwitcher from '../language-switcher';
import React from 'react';

type NavItem = { href: string; label: string };
type Service = { title: string; href: string; description: string };

interface DesktopNavProps {
  isShowcase?: boolean;
  pricesHref: string;
  servicesHref: string;
  lang: string;
  navItems: NavItem[];
  services: Service[];
  scrolled: boolean;
  useDarkHeaderText: boolean;
  onContactClick: () => void;
  dictionary: {
    services: string;
    prices: string;
    navigation: string;
    allServices: string;
    consultation_short: string;
    free_consultation: string;
    contact_by_phone: string;
    contact_by_telegram: string;
  };
}

// A native disclosure keeps all destinations usable before hydration and
// avoids shipping a desktop-only navigation library to phones.
function ServicesMenu({ services, servicesHref, dictionary, className }: Pick<DesktopNavProps, 'services' | 'servicesHref' | 'dictionary'> & { className: string }) {
  const menu = React.useRef<HTMLDetailsElement>(null);
  const hover = React.useRef<number | undefined>(undefined);
  const cancelHover = () => window.clearTimeout(hover.current);
  const [open, setOpen] = React.useState(false);

  React.useEffect(() => cancelHover, []);
  React.useEffect(() => {
    const panel = menu.current;
    if (!panel || !open) return;
    const closeOutside = (event: Event) => {
      if (!panel.contains(event.target as Node)) panel.open = false;
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || !panel.open) return;
      if (panel.contains(document.activeElement)) panel.querySelector('summary')?.focus();
      panel.open = false;
    };
    document.addEventListener('pointerdown', closeOutside);
    document.addEventListener('focusin', closeOutside);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', closeOutside);
      document.removeEventListener('focusin', closeOutside);
      document.removeEventListener('keydown', escape);
    };
  }, [open]);

  return (
    <details
      ref={menu}
      className="group relative"
      onToggle={event => setOpen(event.currentTarget.open)}
      onPointerEnter={event => {
        if (event.pointerType !== 'mouse' || event.currentTarget.open) return;
        const panel = event.currentTarget;
        hover.current = window.setTimeout(() => { panel.open = true; }, 160);
      }}
      onPointerLeave={event => {
        cancelHover();
        const panel = event.currentTarget;
        if (event.pointerType === 'mouse' && !panel.querySelector('a:focus-visible')) panel.open = false;
      }}
      onKeyDown={event => {
        cancelHover();
        if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
        event.preventDefault();
        const panel = event.currentTarget;
        panel.open = true;
        const links = Array.from(panel.querySelectorAll('a'));
        const index = links.findIndex(link => link === event.target);
        const next = event.key === 'ArrowDown' ? index + 1 : (index < 0 ? links.length - 1 : index - 1);
        (links[next] ?? panel.querySelector('summary'))?.focus();
      }}
    >
      <summary
        className={cn(className, 'cursor-pointer list-none [&::-webkit-details-marker]:hidden')}
        onPointerDown={cancelHover}
      >
        {dictionary.services}
        <ChevronDown className="ml-1 size-4 motion-safe:transition-transform group-open:rotate-180" aria-hidden />
      </summary>
      <div className="absolute left-0 top-full z-50 pt-3">
        <ul
          data-lenis-prevent=""
          className="grid max-h-[calc(100dvh-8rem)] w-[600px] grid-cols-2 gap-1 overflow-y-auto rounded-2xl border border-black/5 bg-white p-4 shadow-xl"
          onClick={event => {
            if ((event.target as Element).closest('a') && menu.current) menu.current.open = false;
          }}
        >
          <li className="col-span-2 border-b border-neutral-200">
            <Link href={servicesHref} prefetch={false} className="flex min-h-11 items-center justify-between px-3 text-base font-semibold text-[#2554FF]">
              {dictionary.allServices} <ArrowRight size={18} aria-hidden />
            </Link>
          </li>
          {services.map(service => (
            <li key={service.href}>
              <Link
                href={service.href}
                prefetch={false}
                className="block rounded-md p-3 hover:bg-secondary focus-visible:bg-secondary"
              >
                <div className="text-base font-semibold leading-none text-foreground">{service.title}</div>
                <p className="mt-1 line-clamp-2 text-sm leading-snug text-muted-foreground">{service.description}</p>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </details>
  );
}

export function DesktopNav({
  isShowcase = false,
  pricesHref,
  servicesHref,
  lang,
  navItems,
  services,
  scrolled,
  useDarkHeaderText,
  onContactClick,
  dictionary,
}: DesktopNavProps) {
  const contacts = useSiteContacts();
  const links = isShowcase ? navItems : [{ href: pricesHref, label: dictionary.prices }, ...navItems];
  // Keep the first view free of background requests for unrelated pages.
  const [requestedHref, setRequestedHref] = React.useState<string>();
  const navTextClass = isShowcase ? 'min-h-11 rounded-md font-medium text-[var(--at-ink)] hover:text-[var(--at-accent)] hover:bg-transparent' : useDarkHeaderText
    ? 'text-foreground hover:bg-secondary hover:text-foreground'
    : 'text-white/88 hover:bg-white/10 hover:text-white';

  const linkClass = cn(
    'inline-flex min-h-11 min-w-11 items-center justify-center whitespace-nowrap rounded-md px-2 py-2 text-xs font-semibold xl:px-3 xl:text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2',
    navTextClass
  );
  return (
    <div
      className={cn(
        'hidden lg:flex items-center transition duration-500 flex-1',
        scrolled ? 'lg:ml-3 xl:ml-8' : 'lg:ml-4 xl:ml-8'
      )}
    >
      <div className="flex items-center justify-between w-full">
        <nav aria-label={dictionary.navigation} className="relative z-10 flex shrink-0 items-center gap-1">
          <ServicesMenu services={services} servicesHref={servicesHref} dictionary={dictionary} className={linkClass} />
          {links.map(item => (
            <Link
              key={item.href}
              href={item.href}
              className={linkClass}
              prefetch={requestedHref !== item.href ? false : null}
              onPointerEnter={() => setRequestedHref(item.href)}
              onFocus={() => setRequestedHref(item.href)}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center space-x-1.5 xl:space-x-2 h-11 shrink-0">
          <LanguageSwitcher lang={lang as any} isInverted={!useDarkHeaderText} />
          <a
            href={contacts.phoneHref}
            aria-label={dictionary.contact_by_phone}
            title={contacts.phoneDisplay}
            data-oisha-phone=""
            data-oisha-phone-text="0"
            onClick={() => trackContactClick('phone', 'header')}
            className={cn('grid size-11 place-items-center', navTextClass)}
          >
            <Phone size={18} aria-hidden="true" />
          </a>
          {isShowcase ? (
            <Link
              href={pricesHref}
              prefetch={false}
              className="inline-flex min-h-11 items-center gap-2 rounded-md bg-[var(--at-ink)] px-5 text-sm font-semibold text-white hover:bg-[var(--at-accent)]"
            >
              {dictionary.prices} <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          ) : (
            <div className="rounded-full bg-transparent shrink-0">
              <Button
                data-oisha-callback=""
                onClick={onContactClick}
                className="h-11 shrink-0 whitespace-nowrap rounded-md bg-[#2554FF] px-3 text-xs font-semibold text-white hover:bg-[#1D4ED8] xl:px-4 xl:text-sm"
                aria-label={dictionary.consultation_short || dictionary.free_consultation}
              >
                {dictionary.consultation_short || dictionary.free_consultation}
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
