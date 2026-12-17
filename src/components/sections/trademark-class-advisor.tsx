'use client';

import { useCallback, useEffect, useState, type FC } from 'react';
import { usePathname } from 'next/navigation';
import { Loader2, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { ClassRecommendation, ClassRole } from '@/lib/txxt/recommend';

interface Props {
  /** Mijoz yozgan faoliyat matni. */
  activity: string;
  autoStart?: boolean;
  translations: Record<string, string> | undefined;
  /** Tavsiya etilgan asosiy + yordamchi sinflar sonini kalkulyatorga qo'llaydi. */
  onApply: (classCount: number) => void;
}

const ROLES: ClassRole[] = ['asosiy', 'yordamchi', 'qoshimcha'];
const LANGS = ['uz', 'ru', 'en', 'zh'] as const;

const TrademarkClassAdvisor: FC<Props> = ({ activity, autoStart = false, translations: t, onApply }) => {
  // O'zbekcha sahifada til prefiksi yo'q (/xizmatlar/...): birinchi bo'lak til bo'lmasa — 'uz'.
  const segment = usePathname()?.split('/')[1] ?? '';
  const lang = (LANGS as readonly string[]).includes(segment) ? segment : 'uz';
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [classes, setClasses] = useState<ClassRecommendation[] | null>(null);
  const ready = activity.trim().length >= 3;

  const suggest = useCallback(async (signal?: AbortSignal) => {
    setLoading(true);
    setError(false);
    setClasses(null);
    try {
      const res = await fetch('/api/trademark-classes', {
        method: 'POST',
        signal,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ industry: activity.trim().slice(0, 300), lang }),
      });
      if (!res.ok) throw new Error(String(res.status));
      const data = (await res.json()) as { classes: ClassRecommendation[] };
      if (!signal?.aborted) setClasses(data.classes);
    } catch {
      if (!signal?.aborted) setError(true);
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, [activity, lang]);

  useEffect(() => {
    if (!autoStart || !ready) return;
    const controller = new AbortController();
    void suggest(controller.signal);
    return () => controller.abort();
  }, [autoStart, ready, suggest]);

  const core = classes?.filter((c) => c.role === 'asosiy').length ?? 0;

  return (
    <div className="space-y-3">
      <Button type="button" variant="outline" className="w-full" disabled={!ready || loading} onClick={() => void suggest()}>
        {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
        {loading ? (t?.advisorLoading ?? 'Sinflar tanlanmoqda...') : (t?.advisorButton ?? 'Mos sinflarni tavsiya qilish')}
      </Button>
      {error && <p className="text-sm text-destructive">{t?.advisorError ?? "Tavsiya hozir ishlamadi. Sinflar sonini qo'lda kiriting — mutaxassisimiz aniqlab beradi."}</p>}
      {classes && classes.length === 0 && (
        <p className="text-sm text-muted-foreground">{t?.advisorEmpty ?? "Mos sinf topilmadi. Faoliyatni aniqroq yozib ko'ring."}</p>
      )}
      {classes && classes.length > 0 && (
        <div className="space-y-4 rounded-xl border border-border bg-secondary/40 p-4" aria-live="polite">
          {ROLES.map((role) => {
            const group = classes.filter((c) => c.role === role);
            if (!group.length) return null;
            return (
              <div key={role}>
                <p className="text-xs font-semibold uppercase tracking-wide text-primary">
                  {t?.[`advisorRole_${role}`] ?? role}
                </p>
                <ul className="mt-2 space-y-3">
                  {group.map((c) => (
                    <li key={c.number} className="text-sm">
                      <p className="font-medium text-foreground">
                        {c.number}-{t?.advisorClassWord ?? 'sinf'}: {c.title}
                      </p>
                      {(c.reason || t?.[`advisorLocalReason_${c.role}`]) && (
                        <p className="mt-0.5 text-muted-foreground">{c.reason || t?.[`advisorLocalReason_${c.role}`]}</p>
                      )}
                      {c.condition && <p className="mt-0.5 text-xs text-muted-foreground">{t?.advisorCondition ?? 'Faqat ushbu holatda:'} {c.condition}</p>}
                      {c.items.length > 0 && (
                        <p className="mt-0.5 text-xs text-muted-foreground">{c.items.map((item) => item.name).join(' · ')}</p>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
          {core > 0 && <Button type="button" size="sm" className="w-full" onClick={() => onApply(core)}>
            {(t?.advisorApply ?? 'Faqat asosiy sinflarni hisobga qo\'shish ({{count}} ta)').replace('{{count}}', String(core))}
          </Button>}
          {classes.some((c) => c.role !== 'asosiy') && (
            <p className="text-xs text-muted-foreground">{t?.advisorOptional ?? 'Shartli sinflar hisobga kirmaydi.'}</p>
          )}
          <p className="text-xs text-muted-foreground">
            {t?.advisorDisclaimer ?? "Bu dastlabki tavsiya, yuridik xulosa emas. Yakuniy sinflarni patent mutaxassisimiz tasdiqlaydi."}
          </p>
        </div>
      )}
    </div>
  );
};

export default TrademarkClassAdvisor;
