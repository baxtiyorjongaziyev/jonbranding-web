'use client';

import { useState, type FC } from 'react';
import { usePathname } from 'next/navigation';
import { Loader2, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { event as gtagEvent } from '@/lib/analytics/gtag';
import type { ClassRecommendation } from '@/lib/txxt/recommend';

interface Props {
  /** Mijoz yozgan faoliyat matni. */
  activity: string;
  translations: Record<string, string> | undefined;
  /** Namuna bosilganda faoliyat maydonini to'ldiradi. */
  onActivityChange: (activity: string) => void;
  /** Belgilangan sinf raqamlari: tavsiya kelganda (faqat asosiylar) va har bir belgilashda. */
  onSelect: (classNumbers: number[]) => void;
}

const LANGS = ['uz', 'ru', 'en', 'zh'] as const;
const MIN_LENGTH = 3;
const MAX_LENGTH = 300;

type Status = 'idle' | 'loading' | 'error' | 'limited';

const TrademarkClassAdvisor: FC<Props> = ({ activity, translations: t, onActivityChange, onSelect }) => {
  // O'zbekcha sahifada til prefiksi yo'q (/xizmatlar/...): birinchi bo'lak til bo'lmasa — 'uz'.
  const segment = usePathname()?.split('/')[1] ?? '';
  const lang = (LANGS as readonly string[]).includes(segment) ? segment : 'uz';
  const [status, setStatus] = useState<Status>('idle');
  const [result, setResult] = useState<{ activity: string; classes: ClassRecommendation[] } | null>(null);
  const [selected, setSelected] = useState<number[]>([]);

  const text = activity.trim();
  const loading = status === 'loading';
  const classes = result?.classes ?? [];
  const stale = !!result && result.activity !== text;
  const examples = (t?.advisorExamples ?? '').split('|').filter(Boolean);

  const select = (numbers: number[]) => {
    setSelected(numbers);
    onSelect(numbers);
  };

  const suggest = async () => {
    setStatus('loading');
    try {
      const res = await fetch('/api/trademark-classes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ industry: text.slice(0, MAX_LENGTH), lang }),
      });
      if (!res.ok) {
        setStatus(res.status === 429 ? 'limited' : 'error');
        return;
      }
      const next = ((await res.json()) as { classes: ClassRecommendation[] }).classes;
      setResult({ activity: text, classes: next });
      // Shartli sinflar narxga o'zi qo'shilmaydi — mijoz shartni o'qib, o'zi belgilaydi.
      // Hech narsa topilmasa, mijoz qo'lda kiritgan son o'zgarmaydi.
      if (next.length || selected.length) select(next.filter((c) => c.role === 'asosiy').map((c) => c.number));
      setStatus('idle');
      gtagEvent('class_advisor', { event_category: 'Calculator', value: next.length });
    } catch {
      setStatus('error');
    }
  };

  const toggle = (number: number, checked: boolean) =>
    select(checked ? [...selected, number].sort((a, b) => a - b) : selected.filter((n) => n !== number));

  const renderClass = (c: ClassRecommendation) => {
    const id = `tm-class-${c.number}`;
    const reason = c.reason || t?.[`advisorLocalReason_${c.role}`];
    return (
      <li key={c.number} className="flex items-start gap-3 rounded-lg border border-border bg-background p-3 text-sm">
        <Checkbox
          id={id}
          className="mt-0.5 h-5 min-h-0 w-5"
          checked={selected.includes(c.number)}
          onCheckedChange={(checked) => toggle(c.number, checked === true)}
        />
        <label htmlFor={id} className="min-w-0 flex-1 cursor-pointer space-y-1">
          <span className="block font-medium text-foreground">
            {(t?.advisorClassName ?? '{{number}}-sinf').replace('{{number}}', String(c.number))}: {c.title}
          </span>
          {c.condition ? (
            <span className="block text-foreground">
              <span className="font-medium">{t?.advisorCondition ?? 'Faqat quyidagi holatda:'}</span> {c.condition}
            </span>
          ) : (
            reason && <span className="block text-muted-foreground">{reason}</span>
          )}
          {c.items.length > 0 && (
            <span className="block text-xs text-muted-foreground">{c.items.slice(0, 3).map((item) => item.name).join(' · ')}</span>
          )}
        </label>
      </li>
    );
  };

  const groups = [
    { title: t?.advisorRole_asosiy ?? 'Sizga kerak', hint: '', list: classes.filter((c) => c.role === 'asosiy') },
    {
      title: t?.advisorConditionalTitle ?? 'Sizga mos kelsa, belgilang',
      hint: t?.advisorOptional ?? "Bular narxga qo'shilmagan.",
      list: classes.filter((c) => c.role !== 'asosiy'),
    },
  ].filter((group) => group.list.length > 0);

  return (
    <div className="space-y-3">
      {!text && examples.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-muted-foreground">{t?.advisorExamplesLabel ?? 'Namuna:'}</span>
          {examples.map((example) => (
            <button
              key={example}
              type="button"
              onClick={() => onActivityChange(example)}
              className="min-h-9 rounded-full border border-border bg-background px-3 text-xs font-medium text-foreground transition-colors hover:border-primary hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              {example}
            </button>
          ))}
        </div>
      )}

      <Button
        type="button"
        variant={classes.length > 0 && !stale ? 'outline' : 'default'}
        className="w-full"
        disabled={text.length < MIN_LENGTH || loading}
        onClick={suggest}
      >
        {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
        {loading ? (t?.advisorLoading ?? 'Sinflar tanlanmoqda...') : (t?.advisorButton ?? 'AI mos sinflarni topsin')}
      </Button>

      <div aria-live="polite" className="space-y-3">
        {loading && <p className="text-xs text-muted-foreground">{t?.advisorLoadingHint ?? 'Odatda 5–10 soniya ketadi.'}</p>}
        {status === 'error' && (
          <p className="text-sm text-destructive">
            {t?.advisorError ?? "Tavsiya hozir ishlamadi. Yana bir bor bosing yoki sonini qo'lda kiriting — mutaxassisimiz aniqlab beradi."}
          </p>
        )}
        {status === 'limited' && (
          <p className="text-sm text-destructive">{t?.advisorLimited ?? "Juda ko'p so'rov yuborildi. Bir daqiqadan keyin qayta bosing."}</p>
        )}
        {status === 'idle' && stale && classes.length > 0 && (
          <p className="text-sm text-foreground">{t?.advisorStale ?? "Matn o'zgardi. Tavsiyani yangilash uchun tugmani qayta bosing."}</p>
        )}
        {status === 'idle' && result && !stale && classes.length === 0 && (
          <p className="text-sm text-muted-foreground">{t?.advisorEmpty ?? "Mos sinf topilmadi. Faoliyatni aniqroq yozib ko'ring."}</p>
        )}
      </div>

      {groups.length > 0 && (
        <div className={`space-y-4 rounded-xl border border-border bg-secondary/40 p-4 ${loading || stale ? 'opacity-60' : ''}`}>
          {groups.map((group) => (
            <div key={group.title} role="group" aria-label={group.title}>
              <p className="text-sm font-semibold text-foreground">{group.title}</p>
              {group.hint && <p className="mt-0.5 text-xs text-muted-foreground">{group.hint}</p>}
              <ul className="mt-2 space-y-2">{group.list.map(renderClass)}</ul>
            </div>
          ))}
          <p className="text-sm font-medium text-primary" aria-live="polite">
            {selected.length > 0
              ? (t?.advisorSelected ?? 'Hisobga qo‘shildi: {{count}} ta sinf').replace('{{count}}', String(selected.length))
              : (t?.advisorNoneSelected ?? 'Sinf belgilanmagan: hisob 1 ta sinf bilan.')}
          </p>
          <p className="text-xs text-muted-foreground">
            {t?.advisorDisclaimer ?? 'Bu dastlabki tavsiya, yuridik xulosa emas. Yakuniy sinflarni patent mutaxassisimiz tasdiqlaydi.'}
          </p>
        </div>
      )}
    </div>
  );
};

export default TrademarkClassAdvisor;
