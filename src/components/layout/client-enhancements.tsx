'use client';

import { Suspense, useCallback, useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { usePathname, useSearchParams } from 'next/navigation';
import { Toaster } from '@/components/ui/toaster';
import { trackCtaClick, trackEvent, trackMetaPageView } from '@/lib/analytics';

const LeadModal = dynamic(() => import('@/components/sales/lead-modal'), { ssr: false });

const OishaWidget = dynamic(() => import('@/components/oisha-widget'), {
  ssr: false,
});

const CookieConsentBanner = dynamic(() => import('@/components/cookie-consent-banner'), {
  ssr: false,
});

const ProactiveTrigger = dynamic(() => import('@/components/proactive-trigger'), {
  ssr: false,
});

const MobileNavBar = dynamic(() => import('@/components/layout/mobile-nav-bar'), {
  loading: () => null,
  ssr: false,
});

const TabNotification = dynamic(() => import('@/components/layout/tab-notification'), {
  loading: () => null,
  ssr: false,
});

const PwaInstaller = dynamic(() => import('@/components/pwa/pwa-installer'), {
  loading: () => null,
  ssr: false,
});




function AnalyticsTracker() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    // GA4 Enhanced Measurement handles browser history after the loader's one config.
    // Do not send a second page_view on client-side navigations.
    trackMetaPageView();
    const run = () => {
      trackEvent({
        action: 'page_viewed',
        category: 'Page',
        label: pathname,
        page_path: pathname,
      });
    };

    if ('requestIdleCallback' in window) {
      const id = window.requestIdleCallback(run, { timeout: 2500 });
      return () => window.cancelIdleCallback(id);
    }

    const id = globalThis.setTimeout(run, 1500);
    return () => globalThis.clearTimeout(id);
  }, [pathname, searchParams]);

  return null;
}

type ClientEnhancementsProps = {
  headerDictionary?: any;
  pwaDictionary?: any;
  lang?: string;
  stickyCtaLabel?: string;
  tabNotificationMessage?: string;
};

export default function ClientEnhancements({
  headerDictionary,
  pwaDictionary,
  lang: langProp,
  tabNotificationMessage,
}: ClientEnhancementsProps) {
  const [enhancementsReady, setEnhancementsReady] = useState(false);
  const [quickActionsReady, setQuickActionsReady] = useState(false);
  const [installRequest, setInstallRequest] = useState(0);
  const [chatRequest, setChatRequest] = useState(0);
  const [desktopChat, setDesktopChat] = useState(false);
  const [greeting, setGreeting] = useState<string | null>(null);

  // On phones the separate action bar already owns the launcher. Download the
  // conversation only on demand, and keep it mounted across rotations.
  useEffect(() => {
    const desktop = window.matchMedia?.('(min-width: 768px)');
    const enableDesktop = () => {
      if (desktop?.matches) setDesktopChat(true);
    };
    const greet = (event: Event) => {
      const message = (event as CustomEvent).detail?.message;
      if (typeof message === 'string' && message) setGreeting(message);
    };
    enableDesktop();
    desktop?.addEventListener?.('change', enableDesktop);
    window.addEventListener('oishaProactive', greet);
    return () => {
      desktop?.removeEventListener?.('change', enableDesktop);
      window.removeEventListener('oishaProactive', greet);
    };
  }, []);
  const [leadRequest, setLeadRequest] = useState<{ service?: string; source: string; intent: 'consultation' | 'project' } | null>(null);

  // Capture clicks before the lazy widgets have downloaded and mounted.
  useEffect(() => {
    const install = () => { delete (window as any).__pendingPwaInstall; setQuickActionsReady(true); setInstallRequest(count => count + 1); };
    const chat = () => { delete (window as any).__pendingOisha; setEnhancementsReady(true); setChatRequest(count => count + 1); };
    window.addEventListener('openPwaInstallPrompt', install);
    window.addEventListener('toggleOisha', chat);
    if ((window as any).__pendingPwaInstall) install();
    if ((window as any).__pendingOisha) chat();
    return () => {
      window.removeEventListener('openPwaInstallPrompt', install);
      window.removeEventListener('toggleOisha', chat);
    };
  }, []);

  const pathname = usePathname();
  const lang = (langProp || pathname.split('/')[1] || 'uz') as any;
  const pathnameWithoutLocale = pathname.replace(/^\/(uz|ru|en|zh)(?=\/|$)/, '') || '/';
  // The homepage already renders these controls with its initial content.
  const isHome = pathnameWithoutLocale === '/';
  const compactActions = /^\/(?:otzivlar|portfolio(?:\/[^/]+)?|xizmatlar(?:\/[^/]+)?|brand-strategy|aloqa|haqimizda)\/?$/.test(pathnameWithoutLocale);
  // Taqdimot sahifasi: chat widget, popup va mobil nav slaydlar ustiga
  // tushib, ekran ulashuvda ko'rinib qoladi.
  const isDeck = pathnameWithoutLocale === '/credentials' || pathnameWithoutLocale.startsWith('/credentials/');
  const isPricing = /^\/narxlar\/?$/.test(pathnameWithoutLocale);
  const isTeamBook = /^\/(?:mahsulot-kitobi|sotuv-texnikalari)\/?$/.test(pathnameWithoutLocale);

  // One contextual form owns website CTAs; the external widget keeps call tracking.
  const trackCtaRequest = useCallback((detail?: { section?: string; ctaText?: string; source?: string }) => {
    trackCtaClick({
      ctaText: detail?.ctaText || 'Bepul konsultatsiya',
      section: detail?.section || 'unknown',
      source: detail?.source || 'open_contact_modal',
    });
    trackEvent({
      action: 'lead_form_requested',
      category: 'Lead Form',
      label: 'Website lead form',
      lang,
      section: detail?.section || 'unknown',
    });
  }, [lang]);

  const reportError = useCallback((error: ErrorEvent) => {
    const { message, filename, lineno, colno, error: errorObj } = error;
    if (!message || message === 'Script error.') return;
    if (message.startsWith('ResizeObserver loop')) return;
    if (message.startsWith('Non-Error promise rejection captured')) return;
    if (!errorObj && !lineno && !colno) return;
    if (message.includes('Telegram API Error') || (filename && !filename.includes(window.location.origin))) return;

    fetch('/api/report-error', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message,
        stack: errorObj ? errorObj.stack : `${filename}:${lineno}:${colno}`,
        pathname: window.location.pathname,
        userInfo: navigator.userAgent,
      }),
    }).catch((e) => console.error('Failed to report error:', e));
  }, []);

  useEffect(() => {
    const handleRequest = (detail: any) => {
      trackCtaRequest(detail);
      // `data-oisha-callback` tugmalar formani Oisha vidjeti orqali ochadi. Vidjet
      // yuklanmagan bo'lsa (bloklangan/o'chirilgan) tugma "o'lik" qolmasin —
      // o'rniga sayt formasi ochiladi. Ikkala forma bir vaqtda ochilmaydi.
      if (detail.via === 'oisha' && window.OishaCallback) return;
      setLeadRequest({ service: detail.service || undefined, source: detail.source || detail.section || 'website', intent: detail.intent === 'project' ? 'project' : 'consultation' });
    };
    const listener = (event: Event) => {
      delete (window as any).__pendingContactModal;
      handleRequest((event as CustomEvent).detail || {});
    };
    window.addEventListener('openContactModal', listener);
    window.addEventListener('error', reportError);

    const pendingContactModal = (window as any).__pendingContactModal;
    if (pendingContactModal) {
      delete (window as any).__pendingContactModal;
      handleRequest(pendingContactModal);
    }

    return () => {
      window.removeEventListener('openContactModal', listener);
      window.removeEventListener('error', reportError);
    };
  }, [trackCtaRequest, reportError]);

  useEffect(() => {
    const quickActions = window.setTimeout(() => setQuickActionsReady(true), 100);
    const fallback = window.setTimeout(() => setEnhancementsReady(true), 3000);
    return () => {
      window.clearTimeout(quickActions);
      window.clearTimeout(fallback);
    };
  }, []);

  return (
    <>
      <Suspense fallback={null}>
        <AnalyticsTracker />
      </Suspense>
      <Toaster />
      {leadRequest && <LeadModal open onClose={() => setLeadRequest(null)} presetService={leadRequest.service} source={leadRequest.source} intent={leadRequest.intent} lang={lang} />}
      {quickActionsReady && tabNotificationMessage && <TabNotification message={tabNotificationMessage} />}
      {quickActionsReady && !isHome && !isDeck && !isPricing && !isTeamBook && headerDictionary && <MobileNavBar lang={lang} dictionary={headerDictionary} initiallyVisible={compactActions} />}
      {quickActionsReady && !isDeck && <PwaInstaller lang={lang} dictionary={pwaDictionary} installRequest={installRequest} />}
      {enhancementsReady && !isHome && !isDeck && <CookieConsentBanner />}
      {enhancementsReady && !isDeck && (desktopChat || chatRequest > 0 || greeting) && (
        <OishaWidget lang={lang} chatRequest={chatRequest} greeting={greeting} />
      )}
      {enhancementsReady && !isDeck && !isPricing && !isTeamBook && <ProactiveTrigger lang={lang} />}

    </>
  );
}
