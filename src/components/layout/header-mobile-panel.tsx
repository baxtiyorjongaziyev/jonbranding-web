'use client';

import { useSiteContacts } from '@/components/site-contact-context';

import Link from 'next/link';
import { useSalesFlow } from '@/components/website-text';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Phone, X, ChevronRight, ArrowUpRight, Download } from 'lucide-react';
import { cn } from '@/lib/utils';
import { trackContactClick } from '@/lib/analytics';
import { motion, type Variants } from 'framer-motion';
import type { MobileMenuProps } from './header-mobile-menu';

const stagger: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.06 } },
};

const slideIn: Variants = {
  hidden: { opacity: 0, x: -16 },
  visible: { opacity: 1, x: 0, transition: { type: 'spring', stiffness: 260, damping: 28 } },
};

type PanelProps = MobileMenuProps & { id: string; restoreFocus: () => void };

export default function MobileMenuPanel({
  id,
  restoreFocus,
  lang,
  navItems,
  services,
  isOpen,
  onOpenChange,
  onContactClick,
  onLinkClick,
  dictionary,
}: PanelProps) {
  const contacts = useSiteContacts();
  const flow = useSalesFlow(lang);
  return (
    <Sheet open={isOpen} onOpenChange={onOpenChange}>
      {/* Full-screen mobile drawer */}
      <SheetContent
        id={id}
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          restoreFocus();
        }}
        side="right"
        showCloseButton={false}
        aria-describedby={undefined}
        className={cn(
          'w-full max-w-full border-0 p-0 sm:max-w-[420px]',
          'bg-[#FFFFFF] text-[#0E1015] border-l border-[#DDE0E6]'
        )}
      >
        {/* Header */}
        <SheetHeader className="flex flex-row items-center justify-between border-b border-[#DDE0E6] bg-[#F4F5F7] px-5 py-4">
          <SheetTitle className="text-base font-bold tracking-wide text-[#0E1015]">
            <span className="font-serif italic text-primary">Jon</span>
            <span className="ml-1 text-[#0E1015]/90">.Branding</span>
          </SheetTitle>
          <button
            onClick={() => onOpenChange(false)}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#DDE0E6] bg-[#FFFFFF] text-[#4A4845] transition duration-200 hover:bg-[#EAECF0] hover:text-[#0E1015] active:scale-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            aria-label={dictionary.close_menu}
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </SheetHeader>

        {/* Scrollable content */}
        <div className="flex h-[calc(100dvh-64px)] flex-col overflow-y-auto pb-safe-4">
          <motion.nav
            variants={stagger}
            initial="hidden"
            animate="visible"
            className="flex flex-col gap-0 px-4 pt-4"
          >
            {/* Services section */}
            <motion.div variants={slideIn} className="mb-2">
              <div className="mb-3 px-2 text-[11px] font-mono font-bold uppercase tracking-[0.12em] text-[#6B7280]">
                {dictionary.services}
              </div>
              <div className="flex flex-col gap-1.5">
                {services.map((service) => (
                  <Link
                    key={service.title}
                    href={service.href}
                    onClick={() => {
                      onLinkClick(service.title);
                      onOpenChange(false);
                    }}
                    className="group flex items-center justify-between rounded-2xl border border-[#DDE0E6] bg-[#F4F5F7] px-4 py-3.5 transition duration-200 hover:border-[#0E1015]/30 hover:bg-[#EAECF0] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    <span className="text-[15px] font-medium text-[#0E1015]">
                      {service.title}
                    </span>
                    <ChevronRight className="h-4 w-4 text-[#6B7280] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-[#0E1015]" />
                  </Link>
                ))}
              </div>
            </motion.div>

            {/* Divider */}
            <motion.div variants={slideIn} className="my-2 h-px bg-[#DDE0E6]" />

            {/* Main nav items */}
            <motion.div variants={slideIn} className="flex flex-col gap-1">
              {navItems.map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={() => {
                    onLinkClick(item.label);
                    onOpenChange(false);
                  }}
                  className="flex h-12 items-center rounded-2xl px-4 text-[17px] font-semibold text-[#0E1015]/85 transition duration-200 hover:bg-[#EAECF0] hover:text-[#0E1015] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  {item.label}
                </Link>
              ))}
            </motion.div>

            {/* Divider */}
            <motion.div variants={slideIn} className="my-3 h-px bg-[#DDE0E6]" />

            {/* Contact links */}
            <motion.div variants={slideIn} className="flex flex-col gap-2">
              <div className="mb-1 px-2 text-[11px] font-mono font-bold uppercase tracking-[0.12em] text-[#6B7280]">
                {dictionary.contacts}
              </div>
              <a
                data-oisha-phone=""
                data-oisha-phone-text="0"
                href={contacts.phoneHref}
                onClick={() => trackContactClick('phone', 'mobile_menu')}
                className="flex h-14 items-center gap-4 rounded-2xl border border-[#DDE0E6] bg-[#F4F5F7] px-4 transition duration-200 hover:bg-[#EAECF0] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-green-600/10 text-green-700">
                  <Phone className="h-4 w-4" />
                </div>
                <div>
                  <div className="text-[13px] font-bold text-[#0E1015]">{contacts.phoneDisplay}</div>
                  <div className="text-[11px] text-[#6B7280]">{dictionary.contact_by_phone}</div>
                </div>
              </a>
              <button
                type="button"
                onClick={() => {
                  onOpenChange(false);
                  window.dispatchEvent(new CustomEvent('openPwaInstallPrompt'));
                }}
                className="flex h-14 items-center gap-4 rounded-2xl border border-[#DDE0E6] bg-[#F4F5F7] px-4 transition duration-200 hover:bg-[#EAECF0] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#2554FF]/10 text-[#2554FF]">
                  <Download className="h-4 w-4" />
                </div>
                <div className="text-left">
                  <div className="text-[13px] font-bold text-[#0A0B0E]">
                    {dictionary.install_app}
                  </div>
                  <div className="text-[11px] text-[#6B7280]">
                    {dictionary.install_app_hint}
                  </div>
                </div>
              </button>
            </motion.div>
          </motion.nav>

          {/* Sticky CTA at bottom */}
          <div className="mt-auto p-4 border-t border-[#E5E7EB] bg-[#F8FAFC]">
            <button
              data-oisha-callback=""
              onClick={() => {
                onContactClick();
                onOpenChange(false);
              }}
              className="group relative flex w-full items-center justify-between overflow-hidden rounded-2xl bg-[#2554FF] px-5 py-4 text-white shadow-lg shadow-[#2554FF]/25 transition duration-300 hover:bg-[#1D4ED8] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2554FF]"
            >
              <div className="flex flex-col">
                <span className="text-[15px] font-bold">{dictionary.free_consultation}</span>
                <span className="mt-0.5 text-[12px] font-medium text-white/80">
                  {flow.consultation}
                </span>
              </div>
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/20 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                <ArrowUpRight className="h-4 w-4" />
              </span>
            </button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
