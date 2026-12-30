'use client';

import { useState, useEffect, useCallback } from 'react';
import dynamic from 'next/dynamic';
import { trackEvent } from '@/lib/analytics';

const InstallSheet = dynamic(() => import('./install-sheet'), { ssr: false });

export interface PwaInstallerProps {
  installRequest?: number;
  lang?: string;
  dictionary?: {
    title?: string;
    description?: string;
    install?: string;
    ios_instruction?: string;
    android_instruction?: string;
    browser_menu?: string;
    dismiss?: string;
    share?: string;
    add_to_home?: string;
  };
}

export default function PwaInstaller({ lang = 'uz', dictionary, installRequest }: PwaInstallerProps) {
  const externallyTriggered = installRequest !== undefined;
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isIos, setIsIos] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);
  const [showPrompt, setShowPrompt] = useState(false);
  const [showManualGuide, setShowManualGuide] = useState(false);

  useEffect(() => {
    if (!('serviceWorker' in navigator)) return;
    const isLocalhost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
    if (isLocalhost && process.env.NODE_ENV !== 'production') return;
    let registration: ServiceWorkerRegistration | undefined;
    let active = true;
    const checkForUpdate = () => {
      if (document.visibilityState === 'visible' && navigator.onLine) {
        void registration?.update().catch(() => {});
      }
    };
    void navigator.serviceWorker.register('/sw.js', { updateViaCache: 'none' })
      .then((result) => { if (active) registration = result; })
      .catch((err) => console.warn('[PWA] Service Worker ro\'yxatdan o\'tmadi:', err));
    document.addEventListener('visibilitychange', checkForUpdate);
    return () => {
      active = false;
      document.removeEventListener('visibilitychange', checkForUpdate);
    };
  }, []);

  useEffect(() => {
    // 2. Check if already installed / standalone
    const isStandaloneMode =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as any).standalone === true ||
      document.referrer.includes('android-app://');

    setIsStandalone(isStandaloneMode);
    if (isStandaloneMode) return;

    // Check iOS
    const ua = window.navigator.userAgent.toLowerCase();
    const isIosDevice = /iphone|ipad|ipod/.test(ua) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const isMobileDevice = isIosDevice || /android/.test(ua);
    // A narrow desktop window is still a desktop: install offers are mobile-only.
    if (!isMobileDevice) return;
    setIsIos(isIosDevice);

    // Taklif avtomatik chiqmaydi: agentlik saytini "ilova qilib o'rnatish" birinchi
    // soniyalarda asosiy CTA'ni yopib qo'yardi (docs/audits/2026-11-07-konversiya-audit.md, K-1).
    // Faqat menyudagi "Ilovani o'rnatish" orqali ochiladi.

    // 3. Listen for Android / Chrome beforeinstallprompt
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    // 4. Listen for app installed
    const handleAppInstalled = () => {
      setShowPrompt(false);
      setDeferredPrompt(null);
      setIsStandalone(true);
      trackEvent({
        action: 'pwa_installed_success',
        category: 'PWA',
        label: 'installed',
      });
    };
    window.addEventListener('appinstalled', handleAppInstalled);

    // 5. Custom trigger from menu or buttons
    const handleCustomTrigger = () => {
      setShowPrompt(true);
      if (isIosDevice && !isStandaloneMode) {
        setShowManualGuide(true);
      }
    };
    if (!externallyTriggered) window.addEventListener('openPwaInstallPrompt', handleCustomTrigger);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
      window.removeEventListener('openPwaInstallPrompt', handleCustomTrigger);
    };
  }, [externallyTriggered]);

  useEffect(() => {
    if (!installRequest || isStandalone) return;
    const ua = navigator.userAgent.toLowerCase();
    const ios = /iphone|ipad|ipod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    if (!ios && !/android/.test(ua)) return;
    if (window.matchMedia('(display-mode: standalone)').matches || (navigator as any).standalone === true || document.referrer.includes('android-app://')) return;
    setShowPrompt(true);
    setShowManualGuide(ios);
  }, [installRequest, isStandalone]);

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      try {
        await deferredPrompt.prompt();
        const choiceResult = await deferredPrompt.userChoice;
        if (choiceResult.outcome === 'accepted') {
          trackEvent({
            action: 'pwa_install_accepted',
            category: 'PWA',
            label: 'accepted',
          });
        } else {
          trackEvent({
            action: 'pwa_install_dismissed',
            category: 'PWA',
            label: 'user_dismissed',
          });
        }
        setDeferredPrompt(null);
        setShowPrompt(false);
      } catch (err) {
        console.error('[PWA] Prompt xatosi:', err);
      }
    } else {
      setShowManualGuide(true);
    }
  };

  const handleDismiss = useCallback(() => {
    setShowPrompt(false);
    setShowManualGuide(false);
    try {
      localStorage.setItem('jb_pwa_dismissed', Date.now().toString());
    } catch {}
    trackEvent({
      action: 'pwa_prompt_closed',
      category: 'PWA',
      label: 'closed_by_user',
    });
  }, []);

  if (isStandalone || (!showPrompt && !showManualGuide)) {
    return null;
  }

  return (
    <InstallSheet
      lang={lang}
      dictionary={dictionary}
      showManualGuide={showManualGuide}
      isIos={isIos}
      handleDismiss={handleDismiss}
      handleInstallClick={handleInstallClick}
    />
  );
}
