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
import { ArrowRight, ArrowUpRight, Phone } from 'lucide-react';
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

const ListItem = React.forwardRef<
  React.ElementRef<'a'>,
  React.ComponentPropsWithoutRef<'a'> & { title: string; children: React.ReactNode }
>(({ className, title, children, href, ...props }, ref) => (
  <li>
    <NavigationMenuLink asChild>
      <Link
        href={href!}
        prefetch={false}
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

  return (
    <div
      className={cn(
        'hidden lg:flex items-center transition duration-500 flex-1',
        scrolled ? 'lg:ml-3 xl:ml-8' : 'lg:ml-4 xl:ml-8'
      )}
    >
      <div className="flex items-center justify-between w-full">
        <NavigationMenu aria-label={dictionary.navigation} className="shrink-0">
          <NavigationMenuList>
            <NavigationMenuItem>
              <NavigationMenuTrigger
                className={cn(
                  'min-h-11 rounded-md bg-transparent px-2 text-xs font-semibold xl:px-3 xl:text-sm',
                  navTextClass
                )}
              >
                {dictionary.services}
              </NavigationMenuTrigger>
              <NavigationMenuContent>
                <ul data-lenis-prevent="" className="grid max-h-[calc(100dvh-8rem)] w-[600px] grid-cols-2 gap-1 overflow-y-auto p-3">
                  <li className="col-span-2 border-b border-neutral-200">
                    <NavigationMenuLink asChild>
                      <Link href={servicesHref} prefetch={false} className="flex min-h-11 items-center justify-between px-3 text-base font-semibold text-[#2554FF]">
                        {dictionary.allServices} <ArrowRight size={18} aria-hidden="true" />
                      </Link>
                    </NavigationMenuLink>
                  </li>
                  {services.map((component) => (
                    <ListItem key={component.title} title={component.title} href={component.href}>
                      {component.description}
                    </ListItem>
                  ))}
                </ul>
              </NavigationMenuContent>
            </NavigationMenuItem>
            {links.map((item) => (
              <NavigationMenuItem key={item.label}>
                <NavigationMenuLink
                  asChild
                  className={cn(
                    navigationMenuTriggerStyle(),
                    'min-h-11 min-w-11 rounded-md bg-transparent px-2 text-xs font-semibold xl:px-3 xl:text-sm whitespace-nowrap',
                    navTextClass
                  )}
                >
                  <Link
                    href={item.href}
                    prefetch={requestedHref !== item.href ? false : null}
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
