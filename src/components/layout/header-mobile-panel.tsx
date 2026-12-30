'use client';

import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Download, Phone, Send, X } from 'lucide-react';
import { Logo } from '@/components/icons/logo';
import { useSiteContacts } from '@/components/site-contact-context';
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet';
import { trackContactClick } from '@/lib/analytics';
import type { MobileMenuProps } from './header-mobile-menu';
import styles from './header-mobile-panel.module.css';

type PanelProps = MobileMenuProps & { id: string; restoreFocus: () => void };

export default function MobileMenuPanel({
  id,
  restoreFocus,
  navItems,
  services,
  homeHref,
  pricesHref,
  servicesHref,
  onPricesPage,
  isOpen,
  onOpenChange,
  onContactClick,
  onLinkClick,
  dictionary: copy,
}: PanelProps) {
  const contacts = useSiteContacts();
  const primary = navItems.filter((item) => !item.secondary);
  const secondary = navItems.filter((item) => item.secondary);
  const close = () => onOpenChange(false);
  const follow = (label: string) => {
    onLinkClick(label);
    close();
  };

  return (
    <Sheet open={isOpen} onOpenChange={onOpenChange}>
      <SheetContent
        id={id}
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          restoreFocus();
        }}
        side="right"
        showCloseButton={false}
        aria-describedby={undefined}
        data-mobile-menu=""
        className="flex h-dvh w-full max-w-full flex-col gap-0 border-0 bg-white p-0 text-[#0A0B0E] shadow-none data-[state=closed]:duration-150 data-[state=open]:duration-200 motion-reduce:animate-none sm:max-w-[440px]"
      >
        <SheetTitle className="sr-only">Jon.Branding</SheetTitle>
        <div className={styles.top}>
          <Link href={homeHref} aria-label={copy.home} prefetch={false} onClick={() => follow(copy.home)}>
            <Logo />
          </Link>
          <button type="button" onClick={close} aria-label={copy.close_menu}>
            <X size={24} aria-hidden="true" />
          </button>
        </div>

        <nav className={styles.menu} aria-label={copy.navigation} data-lenis-prevent="">
          <div className={styles.primary}>
            <Link href={pricesHref} prefetch={false} onClick={() => follow(copy.prices)}
              aria-current={onPricesPage ? 'page' : undefined}>
              {copy.prices} <ArrowUpRight size={22} aria-hidden="true" />
            </Link>
            {primary.map(({ href, label }) => (
              <Link key={href} href={href} prefetch={false} onClick={() => follow(label)}>
                {label} <ArrowUpRight size={22} aria-hidden="true" />
              </Link>
            ))}
          </div>
          <div className={styles.secondary}>
            {secondary.map(({ href, label }) => (
              <Link key={href} href={href} prefetch={false} onClick={() => follow(label)}>
                {label}
              </Link>
            ))}
          </div>
          <Link href={servicesHref} prefetch={false} className={styles.all} onClick={() => follow(copy.allServices)}>
            {copy.allServices} <ArrowRight size={18} aria-hidden="true" />
          </Link>
          <ul className={styles.services}>
            {services.map(({ href, title }) => (
              <li key={href}>
                <Link href={href} prefetch={false} onClick={() => follow(title)}>{title}</Link>
              </li>
            ))}
          </ul>
          <a data-oisha-phone="" href={contacts.phoneHref} className={styles.number}
            onClick={() => trackContactClick('phone', 'mobile_menu')}>
            {contacts.phoneDisplay}
          </a>
          <button type="button" className={styles.install} onClick={() => {
            close();
            window.dispatchEvent(new CustomEvent('openPwaInstallPrompt'));
          }}>
            <Download size={18} aria-hidden="true" /> {copy.install_app}
          </button>
        </nav>

        <div className={styles.actions}>
          <a data-oisha-phone="" data-oisha-phone-text="0" href={contacts.phoneHref}
            onClick={() => trackContactClick('phone', 'mobile_menu')} aria-label={copy.contact_by_phone}>
            <Phone size={20} aria-hidden="true" />
          </a>
          <a href={contacts.telegramContactUrl} target="_blank" rel="noopener noreferrer"
            onClick={() => trackContactClick('telegram', 'mobile_menu')} aria-label={copy.contact_by_telegram}>
            <Send size={20} aria-hidden="true" />
          </a>
          <button type="button" data-oisha-callback="" onClick={() => {
            close();
            onContactClick();
          }}>
            {copy.consultation_short}
          </button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
