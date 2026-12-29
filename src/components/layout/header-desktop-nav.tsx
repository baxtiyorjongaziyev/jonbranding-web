'use client';
import { useSiteContacts } from '@/components/site-contact-context';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
} from '@/components/ui/navigation-menu';
import { ArrowUpRight, Phone } from 'lucide-react';
import { cn } from '@/lib/utils';
import { trackContactClick } from '@/lib/analytics';
import LanguageSwitcher from '../language-switcher';
import React from 'react';

type NavItem = { href: string; label: string };
type Service = { title: string; href: string; description: string };

interface DesktopNavProps {
  isShowcase?: boolean;
  pricesHref?: string;
  lang: string;
  navItems: NavItem[];
  services: Service[];
  scrolled: boolean;
  useDarkHeaderText: boolean;
  onContactClick: () => void;
  dictionary: {
    services: string;
    prices: string;
    free_consultation: string;
    contact_by_phone: string;
    contact_by_telegram: string;
  };
}

const ListItem = React.forwardRef<
  React.ElementRef<'a'>,
  React.ComponentPropsWithoutRef<'a'> & { title: string; children: React.ReactNode }
>(({ className, title, children, href, ...props }, ref) => (
  <li>
    <NavigationMenuLink asChild>
      <Link
        href={href!}
        ref={ref}
        className={cn(
          'block select-none space-y-1 rounded-md p-3 leading-none no-underline outline-none transition-colors hover:bg-secondary focus:bg-secondary',
          className
        )}
        {...props}
      >
        <div className="text-base font-semibold leading-none text-foreground">{title}</div>
        <p className="line-clamp-2 text-sm leading-snug text-muted-foreground mt-1">{children}</p>
      </Link>
    </NavigationMenuLink>
  </li>
));
ListItem.displayName = 'ListItem';

const ExpandingButton = ({
  href,
  target,
  rel,
  icon,
  text,
  ariaLabel,
  useDarkHeaderText,
  onClick,
  phoneTracking,
  compact,
}: {
  href: string;
  target?: string;
  rel?: string;
  icon: React.ReactNode;
  text: string;
  ariaLabel: string;
  useDarkHeaderText?: boolean;
  onClick?: () => void;
  /** Oisha call tracking: faqat href almashadi, ikonka/yozuv saqlanadi. */
  phoneTracking?: boolean;
  compact?: boolean;
}) => {
  const [isHovered, setIsHovered] = React.useState(false);

  if (compact) {
    return (
      <a
        href={href}
        aria-label={ariaLabel}
        title={text}
        data-oisha-phone=""
        data-oisha-phone-text="0"
        onClick={onClick}
        className="grid size-11 place-items-center text-[var(--at-ink)] hover:text-[var(--at-accent)]"
      >
        {icon}
      </a>
    );
  }

  return (
    <a
      href={href}
      target={target}
      rel={rel || (target === '_blank' ? 'noopener noreferrer' : undefined)}
      aria-label={ariaLabel}
      data-oisha-phone={phoneTracking ? '' : undefined}
      data-oisha-phone-text={phoneTracking ? '0' : undefined}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocus={() => setIsHovered(true)}
      onBlur={() => setIsHovered(false)}
      onClick={onClick}
      style={{ width: isHovered ? 180 : 44 }}
      className={cn(
        'relative flex h-11 items-center justify-start overflow-hidden rounded-full backdrop-blur-md transition-transform duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue focus-visible:ring-offset-2 group shrink-0',
        useDarkHeaderText ? 'bg-black/5 text-foreground hover:bg-black/10' : 'bg-white/15 text-white hover:bg-white/25',
        "before:absolute before:-inset-2 before:content-['']"
      )}
    >
      <div className="flex items-center px-3 w-full">
        <div className="flex-shrink-0 h-5 w-5 flex items-center justify-center" aria-hidden="true">
          {icon}
        </div>
        <span
          className="whitespace-nowrap text-sm font-medium ml-3 overflow-hidden transition-[opacity,transform] duration-200"
          style={{
            maxWidth: isHovered ? 130 : 0,
            opacity: isHovered ? 1 : 0,
            transform: isHovered ? 'translateX(0)' : 'translateX(-5px)',
          }}
        >
          {text}
        </span>
      </div>
    </a>
  );
};

export function DesktopNav({
  isShowcase = false,
  pricesHref,
  lang,
  navItems,
  services,
  scrolled,
  useDarkHeaderText,
  onContactClick,
  dictionary,
}: DesktopNavProps) {
  const contacts = useSiteContacts();
  // Keep the first view free of background requests for unrelated pages.
  const [requestedHref, setRequestedHref] = React.useState<string>();
  const navTextClass = isShowcase ? 'min-h-11 rounded-md font-medium text-[var(--at-ink)] hover:text-[var(--at-accent)] hover:bg-transparent' : useDarkHeaderText
    ? 'text-foreground hover:bg-secondary hover:text-foreground'
    : 'text-white/88 hover:bg-white/10 hover:text-white';

  return (
    <div
      className={cn(
        'hidden lg:flex items-center transition duration-500 flex-1',
        scrolled ? 'lg:ml-4 lg:mr-2 xl:ml-12 xl:mr-8' : 'lg:ml-8'
      )}
    >
      <div className="flex items-center justify-between w-full">
        <NavigationMenu aria-label="Asosiy navigatsiya" className="shrink-0">
          <NavigationMenuList>
            <NavigationMenuItem>
              <NavigationMenuTrigger
                className={cn(
                  'rounded-full bg-transparent px-2.5 text-xs font-bold xl:px-4 xl:text-sm',
                  navTextClass
                )}
              >
                {dictionary.services}
              </NavigationMenuTrigger>
              <NavigationMenuContent>
                <ul className="grid w-[400px] gap-3 p-4 md:w-[500px] md:grid-cols-2 lg:w-[600px]">
                  {services.map((component) => (
                    <ListItem key={component.title} title={component.title} href={component.href}>
                      {component.description}
                    </ListItem>
                  ))}
                </ul>
              </NavigationMenuContent>
            </NavigationMenuItem>
            {navItems.map((item) => (
              <NavigationMenuItem key={item.label}>
                <NavigationMenuLink
                  asChild
                  className={cn(
                    navigationMenuTriggerStyle(),
                    'rounded-full bg-transparent px-2.5 text-xs font-bold xl:px-4 xl:text-sm whitespace-nowrap',
                    navTextClass
                  )}
                >
                  <Link
                    href={item.href}
                    prefetch={isShowcase && requestedHref !== item.href ? false : null}
                    onPointerEnter={() => setRequestedHref(item.href)}
                    onFocus={() => setRequestedHref(item.href)}
                  >
                    {item.label}
                  </Link>
                </NavigationMenuLink>
              </NavigationMenuItem>
            ))}
          </NavigationMenuList>
        </NavigationMenu>

        <div className="flex items-center space-x-1.5 xl:space-x-2 h-11 shrink-0">
          <LanguageSwitcher lang={lang as any} isInverted={!useDarkHeaderText} />
          <div className="flex items-center gap-1 xl:gap-1.5 shrink-0">
            <ExpandingButton
              href={contacts.phoneHref}
              phoneTracking
              compact={isShowcase}
              ariaLabel={dictionary.contact_by_phone}
              icon={<Phone className="h-4.5 w-4.5" />}
              text={dictionary.contact_by_phone}
              useDarkHeaderText={useDarkHeaderText}
              onClick={() => trackContactClick('phone', 'header')}
            />
          </div>
          {pricesHref ? (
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
                className={cn(
                  'h-11 rounded-full bg-[#2554FF] px-3 text-xs font-extrabold tracking-[0.02em] text-white shadow-[0_14px_30px_-14px_rgba(37,84,255,0.65)] transition-[background-color,color,box-shadow,transform] duration-300 hover:-translate-y-0.5 hover:bg-[#1D4ED8] hover:shadow-[0_18px_36px_-14px_rgba(37,84,255,0.75)] active:scale-[0.98] xl:px-6 xl:text-sm shrink-0 whitespace-nowrap'
                )}
                aria-label={dictionary.free_consultation}
              >
                {dictionary.free_consultation}
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
