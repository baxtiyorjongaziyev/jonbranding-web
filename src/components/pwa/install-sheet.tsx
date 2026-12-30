'use client';

import Image from 'next/image';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { Download, X, Share2, PlusSquare, MoreVertical } from 'lucide-react';
import uz from '@/locales/uz.json?client-pwa.json';
import ru from '@/locales/ru.json?client-pwa.json';
import en from '@/locales/en.json?client-pwa.json';
import zh from '@/locales/zh.json?client-pwa.json';

import type { PwaInstallerProps } from './pwa-installer';

const guides = { uz: uz.pwa, ru: ru.pwa, en: en.pwa, zh: zh.pwa };

type Props = Pick<PwaInstallerProps, 'dictionary'> & {
  lang: string;
  showManualGuide: boolean;
  isIos: boolean;
  handleDismiss: () => void;
  handleInstallClick: () => void;
};

export default function InstallSheet({ lang, dictionary, showManualGuide, isIos, handleDismiss, handleInstallClick }: Props) {
  const guideCopy = Object.hasOwn(guides, lang) ? guides[lang as keyof typeof guides] : guides.uz;
  const reduceMotion = useReducedMotion();
  const t = {
    title: dictionary?.title || guideCopy.title,
    description: dictionary?.description || guideCopy.description,
    install: dictionary?.install || guideCopy.install,
    iosInstruction: dictionary?.ios_instruction || guideCopy.ios_instruction,
    dismiss: dictionary?.dismiss || guideCopy.dismiss,
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={reduceMotion ? false : { opacity: 0, y: 50, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 30, scale: 0.95 }}
        transition={{ duration: reduceMotion ? 0 : 0.2, ease: 'easeOut' }}
        drag="y"
        dragConstraints={{ top: 0, bottom: 0 }}
        dragElastic={{ top: 0.05, bottom: 0.6 }}
        onDragEnd={(_, info) => {
          if (info.offset.y > 40 || info.velocity.y > 250) {
            handleDismiss();
          }
        }}
        data-pwa-install=""
        className="fixed bottom-[calc(76px+env(safe-area-inset-bottom,0px))] md:bottom-[calc(16px+env(safe-area-inset-bottom,0px))] left-3 right-3 z-50 mx-auto max-w-sm touch-pan-y"
      >
        <div className="relative overflow-hidden rounded-2xl border border-white/12 bg-[#0A0B0E]/95 p-4 pt-3 shadow-[0_20px_50px_rgba(0,0,0,0.6)] backdrop-blur-2xl">
          {/* Subtle swipe down pill */}
          <div className="mx-auto mb-2 h-1 w-8 rounded-full bg-white/20 sm:hidden" aria-hidden="true" />
          {/* Subtle accent glow */}
          <div className="pointer-events-none absolute -left-10 -top-10 h-32 w-32 rounded-full bg-primary/20 blur-2xl" />

          {/* Close button */}
          <button
            type="button"
            onClick={handleDismiss}
            aria-label={t.dismiss}
            className="absolute right-1 top-1 flex h-11 w-11 items-center justify-center rounded-full text-white/70 transition-colors hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>

          <div className="flex items-start gap-3.5 pr-6">
            {/* Logo / App Icon */}
            <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-white/10 bg-[#0A0B0E]/40 shadow-inner">
              <Image
                src="/icon-192-v2.png"
                unoptimized
                alt="Jon.Branding"
                width={48}
                height={48}
                className="h-full w-full object-cover"
              />
            </div>

            {/* Info */}
            <div className="flex-1">
              <div className="text-[14px] font-bold tracking-tight text-white">{t.title}</div>
              <p className="mt-0.5 text-[12px] leading-relaxed text-white/70">
                {showManualGuide
                  ? (isIos ? t.iosInstruction : dictionary?.android_instruction || guideCopy.android_instruction)
                  : t.description}
              </p>
            </div>
          </div>

          {/* Action Row */}
          <div className="mt-3.5 flex items-center justify-end gap-2">
            {showManualGuide ? (
              <div className="flex w-full items-center justify-between rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-[11px] text-white/80">
                <span className="flex items-center gap-1.5 font-medium">
                  {isIos ? <Share2 className="h-3.5 w-3.5 text-primary" /> : <MoreVertical className="h-3.5 w-3.5 text-primary" />}
                  1. {isIos ? dictionary?.share || guideCopy.share : dictionary?.browser_menu || guideCopy.browser_menu}
                </span>
                <span className="text-white/30">→</span>
                <span className="flex items-center gap-1.5 font-medium">
                  <PlusSquare className="h-3.5 w-3.5 text-emerald-400" />
                  2. {dictionary?.add_to_home || guideCopy.add_to_home}
                </span>
              </div>
            ) : (
              <>
                <button
                  type="button"
                  onClick={handleDismiss}
                  className="min-h-11 rounded-xl px-3 py-1.5 text-xs font-medium text-white/70 transition-colors hover:text-white"
                >
                  {t.dismiss}
                </button>
                <button
                  type="button"
                  onClick={handleInstallClick}
                  className="flex min-h-11 items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-primary/90"
                >
                  <Download className="h-3.5 w-3.5" />
                  {t.install}
                </button>
              </>
            )}
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
