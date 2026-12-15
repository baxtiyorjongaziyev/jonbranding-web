'use client';

import { useState, type FC } from 'react';
import { usePathname } from 'next/navigation';
import { defaultLocale, locales, type Locale } from '@/lib/i18n/locale';
import { Loader2, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { ClassRecommendation, ClassRole } from '@/lib/txxt/recommend';

interface Props {
  /** Mijoz yozgan faoliyat matni. */
  activity: string;
  translations: Record<string, string> | undefined;
  /** Faqat tavsiya etilgan asosiy sinflar sonini kalkulyatorga qo'llaydi. */
  onApply: (classCount: number) => void;
}

const ROLES: ClassRole[] = ['asosiy', 'yordamchi', 'qoshimcha'];

const TrademarkClassAdvisor: FC<Props> = ({ activity, translations: t, onApply }) => {
  const segment = usePathname()?.split('/')[1] as Locale;
  const lang = locales.includes(segment) ? segment : defaultLocale;
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [classes, setClasses] = useState<ClassRecommendation[] | null>(null);
  const ready = activity.trim().length >= 3;

  const suggest = async () => {
    setLoading(true);
    setError(false);
    setClasses(null);
    try {
      const res = await fetch('/api/trademark-classes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ industry: activity.trim().slice(0, 300), lang }),
      });
      if (!res.ok) throw new Error(String(res.status));
      setClasses(((await res.json()) as { classes: ClassRecommendation[] }).classes);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  const core = classes?.filter((c) => c.role === 'asosiy').length ?? 0;

  return (
    <div className="space-y-3">
      <Button type="button" variant="outline" className="w-full" disabled={!ready || loading} onClick={suggest}>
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
                      {c.reason && <p className="mt-0.5 text-muted-foreground">{c.reason}</p>}
                      {c.condition && <p className="mt-0.5 text-xs text-muted-foreground">{t?.advisorCondition ?? "Faqat quyidagi holatda:"} {c.condition}</p>}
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
          {classes.some((c) => c.role !== 'asosiy') && <p className="text-xs text-muted-foreground">{t?.advisorOptional ?? "Shartli sinflar hisobga kirmaydi. Shart sizga mos bo‘lsa, sonini qo‘lda oshiring."}</p>}
          <p className="text-xs text-muted-foreground">
            {t?.advisorDisclaimer ?? "Bu dastlabki tavsiya, yuridik xulosa emas. Yakuniy sinflarni patent mutaxassisimiz tasdiqlaydi."}
          </p>
        </div>
      )}
    </div>
  );
};

export default TrademarkClassAdvisor;
