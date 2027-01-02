
'use client';

import * as React from 'react';
import { useState, useEffect, useCallback } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { locales, localeNames, setLocaleCookie, switchLocalePath } from '@/lib/i18n/locale';
import type { Locale } from '@/lib/i18n/locale';
import { UzFlagIcon } from './icons/uz-flag';
import { RuFlagIcon } from './icons/ru-flag';
import { GbFlagIcon } from './icons/gb-flag';
import { CnFlagIcon } from './icons/cn-flag';
import { ChevronsUpDown } from 'lucide-react';

const loadMenu = () => import('@/components/ui/dropdown-menu');
const warmMenu = () => { void loadMenu().catch(() => {}); };

const useHover = () => {
  const [open, setOpen] = useState(false);
  const timeoutRef = React.useRef<NodeJS.Timeout | null>(null);
  useEffect(() => () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
  }, []);

  const handleOpen = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    setOpen(true);
  }, []);

  const handleClose = useCallback(() => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => {
      setOpen(false);
    }, 100);
  }, []);

  const handleContentMouseEnter = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  };

  return { open, handleOpen, handleClose, handleContentMouseEnter, setOpen };
};

const languageLabels: Record<Locale, string> = {
  uz: 'Tilni o‘zgartirish', ru: 'Сменить язык', en: 'Change language', zh: '更改语言',
};

const localeIcons: Record<Locale, React.FC<{ className?: string }>> = {
  uz: UzFlagIcon,
  ru: RuFlagIcon,
  en: GbFlagIcon,
  zh: CnFlagIcon,
};

interface LanguageSwitcherProps {
  lang: Locale;
  isInverted?: boolean;
}

const LanguageSwitcher: React.FC<LanguageSwitcherProps> = ({ lang, isInverted = false }) => {
  const { open, handleOpen, handleClose, handleContentMouseEnter, setOpen } = useHover();
  const pathname = usePathname();
  const router = useRouter();
  const [menu, setMenu] = useState<Awaited<ReturnType<typeof loadMenu>> | null>(null);

  // Preserve the server button and its focus until an actual open request.
  // Discard a pending open if focus leaves or Escape wins the network race.
  useEffect(() => {
    if (!open || menu) return;
    let active = true;
    loadMenu().then(
      controls => { if (active) setMenu(controls); },
      () => { if (active) setOpen(false); },
    );
    return () => { active = false; };
  }, [open, menu, setOpen]);

  const handleLanguageChange = (newLocale: Locale) => {
    setLocaleCookie(newLocale);
    const { search, hash } = window.location;
    router.push(switchLocalePath(newLocale, pathname, search, hash));
    setOpen(false);
  };
  
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    if (!isInverted || typeof window === 'undefined') {
      setScrolled(false);
      return;
    }
    let rafId = 0;
    const update = () => {
      rafId = 0;
      setScrolled(window.scrollY > 20);
    };
    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [isInverted]);

  const CurrentLangIcon = localeIcons[lang];
  const triggerTone = isInverted
    ? scrolled
      ? "bg-white/15 text-white hover:bg-white/25"
      : "bg-white/10 text-white hover:bg-white/15"
    : "bg-[#0A0B0E]/5 text-foreground hover:bg-[#0A0B0E]/10";

  const trigger = (
    <Button
      type="button"
      variant="ghost"
      aria-haspopup="menu"
      aria-expanded={!!menu && open}
      aria-busy={!menu && open || undefined}
      aria-label={languageLabels[lang]}
      className={cn(
        "h-11 min-w-11 px-2 sm:px-4 lg:max-[1120px]:px-2 w-auto justify-start gap-1 sm:gap-2 font-semibold !shadow-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 rounded-full",
        triggerTone
      )}
      style={{ border: 'none', boxShadow: 'none' }}
      onPointerEnter={event => { if (event.pointerType === 'mouse') handleOpen(); }}
      onPointerLeave={event => { if (event.pointerType === 'mouse') handleClose(); }}
      onPointerDown={menu ? undefined : warmMenu}
      onFocus={menu ? undefined : warmMenu}
      onClick={menu ? undefined : handleOpen}
      onBlur={menu ? undefined : () => setOpen(false)}
      onKeyDown={menu ? undefined : event => {
        if (event.key === 'Escape') setOpen(false);
        if (event.key === 'ArrowDown') {
          event.preventDefault();
          handleOpen();
        }
      }}
    >
      <CurrentLangIcon />
      <span className="hidden sm:inline lg:max-[1120px]:hidden">{localeNames[lang]}</span>
      <span className="hidden uppercase lg:max-[1120px]:inline">{lang}</span>
      <ChevronsUpDown className="ml-1 h-4 w-4 shrink-0 opacity-50" />
    </Button>
  );
  if (!menu) return trigger;
  const { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } = menu;

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>{trigger}</DropdownMenuTrigger>
      <DropdownMenuContent 
        className="w-auto p-1 border-border/20 bg-background/80 backdrop-blur-md"
        onMouseEnter={handleContentMouseEnter}
        onMouseLeave={handleClose}
        align="end"
      >
          {locales
            .filter((locale) => locale !== lang)
            .map((locale) => {
            const Icon = localeIcons[locale];
            return (
              <DropdownMenuItem
                  key={locale}
                  className={cn(
                    "justify-start gap-2 font-normal cursor-pointer",
                    "hover:bg-secondary"
                  )}
                  onClick={() => handleLanguageChange(locale)}
              >
                  <Icon />
                  {localeNames[locale]}
              </DropdownMenuItem>
            );
          })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default LanguageSwitcher;
