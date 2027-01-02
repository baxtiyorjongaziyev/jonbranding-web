'use client';

import { currentPrices } from '@/lib/sales-content/published';
import { getLeadAttribution } from '@/lib/lead-attribution';
import { postLead } from '@/lib/lead-request';
import React, { useMemo, useState } from 'react';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import { Download, Loader2, Lock, Minus, Plus, Send } from 'lucide-react';
import { downloadEstimateImage, shareEstimateImage, type EstimateImageData, type EstimateSection } from '@/lib/patent-estimate-image';
import { useToast } from '@/hooks/use-toast';
import { event as gtagEvent } from '@/lib/analytics/gtag';
import { motion, MotionConfig } from 'framer-motion';
import { Slider } from '@/components/ui/slider';
import { HoneypotField } from '@/components/ui/honeypot-field';
import { Checkbox } from '../ui/checkbox';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '../ui/form';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import TrademarkClassAdvisor from './trademark-class-advisor';
import { z } from 'zod';


const BHM = 440000;

// State Fees - Step 1 (Ariza)
const BASE_STEP1_INDIVIDUAL = 4 * BHM;
const BASE_STEP1_LEGAL = 6 * BHM;
const STEP1_EXTRA_INDIVIDUAL = 0.5 * BHM;
const STEP1_EXTRA_LEGAL = 1 * BHM; 

// State Fees - Expedite (Tezkor)
const EXPEDITE_BASE = Math.round(12 * BHM * 1.12);
const EXPEDITE_EXTRA = Math.round(1 * BHM * 1.12);

// State Fees - Step 2 (Certificate) — O'RQ-600 ilovasi, 12-band (lex.uz/docs/4680944).
// b) ro'yxatdan o'tkazish + e'lon + guvohnoma: jismoniy 1,2+0,4+1,2 = 2,8 BHM; yuridik 2,4+0,8+2,4 = 5,6 BHM.
// v) guvohnomani amalda saqlash: jismoniy 4 BHM (+1/sinf), yuridik 6 BHM (+4/sinf). Izohga ko'ra birinchi
//    to'lov b) bilan BIR VAQTDA to'lanadi. Shuning uchun 6,8 va 11,6: faqat 5,6 deb "tuzatmang".
const BASE_STEP2_INDIVIDUAL = 6.8 * BHM;
const BASE_STEP2_LEGAL = 11.6 * BHM;
const STEP2_EXTRA_INDIVIDUAL = 1 * BHM;
const STEP2_EXTRA_LEGAL = 4 * BHM;

// Expert Check (0-bosqich Ekspertiza)
const EXPERT_BASE = currentPrices['trademark-search'];
const EXPERT_EXTRA = currentPrices['extra-class'];

// Agency Service Fees (Flat rate)
const AGENCY_FEE_REGULAR = currentPrices['trademark-standard'];
const AGENCY_FEE_FAST = currentPrices['trademark-express'];

const clampClassCount = (n: number) => {
  const x = Number(n);
  if (!Number.isFinite(x)) return 1;
  return Math.max(1, Math.min(45, Math.trunc(x)));
};

// Forma yuborilmaguncha haqiqiy summa DOM'ga tushmasin (blur faqat vizual).
const MASK = 'X XXX XXX';

const formatPrice = (price: number, currency: string) => {
    return `${price.toLocaleString('fr-FR')} ${currency}`;
};

export function calculateFees({
  isYuridik = false,
  classCount = 1,
  speed = 'oddiy',
  hasEkspert = false,
}: {
    isYuridik?: boolean;
    classCount?: number;
    speed?: 'oddiy' | 'tez';
    hasEkspert?: boolean;
}) {
  const cc = clampClassCount(classCount);

  // 0. Expert Check
  const ekspertBase = hasEkspert ? EXPERT_BASE : 0;
  const ekspertExtra = hasEkspert ? (cc - 1) * EXPERT_EXTRA : 0;
  const ekspertTotal = ekspertBase + ekspertExtra;

  // 1. State Fee Step 1
  const step1StateBase = isYuridik ? BASE_STEP1_LEGAL : BASE_STEP1_INDIVIDUAL;
  const step1StateExtra = (cc - 1) * (isYuridik ? STEP1_EXTRA_LEGAL : STEP1_EXTRA_INDIVIDUAL);
  const step1StateTotal = step1StateBase + step1StateExtra;

  // 1.5 Expedite State Fee
  const expediteBase = speed === 'tez' ? EXPEDITE_BASE : 0;
  const expediteExtra = speed === 'tez' ? (cc - 1) * EXPEDITE_EXTRA : 0; 
  const expediteTotal = expediteBase + expediteExtra;

  // 2. State Fee Step 2
  const step2Base = isYuridik ? BASE_STEP2_LEGAL : BASE_STEP2_INDIVIDUAL;
  const step2Extra = (cc - 1) * (isYuridik ? STEP2_EXTRA_LEGAL : STEP2_EXTRA_INDIVIDUAL); 
  const step2Total = step2Base + step2Extra;

  // Agent Service Fee - Fixed flat rate as per latest request
  const agentTotal = speed === 'tez' ? AGENCY_FEE_FAST : AGENCY_FEE_REGULAR;
  const agentBase = agentTotal; // For compatibility
  const agentExtra = 0;
  const agentSpeedPrem = 0;

  const total = ekspertTotal + agentTotal + step1StateTotal + expediteTotal + step2Total;

  return {
    ekspertBase, ekspertExtra, ekspertTotal,
    agentBase, agentExtra, agentSpeedPrem, agentTotal,
    step1StateBase, step1StateExtra, step1StateTotal,
    expediteBase, expediteExtra, expediteTotal,
    step2Base, step2Extra, step2Total,
    total,
    classCount: cc,
  };
}

const DynamicToggle = ({ id, options, selected, onSelect }: {
    id: string;
    options: { value: string, label: string }[];
    selected: string;
    onSelect: (value: string) => void;
}) => {
    return (
        <div className="relative flex w-full rounded-full bg-secondary p-1">
            {Array.isArray(options) && options.length > 0 ? options.map(option => (
                <div key={option.value} className="relative flex-1">
                    {selected === option.value && (
                        <motion.div
                            layoutId={`calculator-toggle-bg-${id}`}
                            className="absolute inset-0 rounded-full bg-primary shadow-md"
                            transition={{ type: "spring", stiffness: 300, damping: 30 }}
                        />
                    )}
                    <button
                        type="button"
                        onClick={() => onSelect(option.value)}
                        aria-pressed={selected === option.value}
                        className={cn(
                            "relative w-full rounded-full py-2 px-4 text-center text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1",
                            selected === option.value ? "text-primary-foreground" : "text-muted-foreground hover:text-foreground"
                        )}
                    >
                        {option.label}
                    </button>
                </div>
            )) : null}
        </div>
    );
};

export default function TrademarkCalculator({
  translations,
  alwaysUnlocked = false,
  lang = 'uz',
}: {
  translations: any;
  alwaysUnlocked?: boolean;
  lang?: 'uz' | 'ru' | 'en' | 'zh';
}) {
  const { toast } = useToast();

  const formSchema = z.object({
    brand: z.string().min(1, { message: translations?.error_brand }),
    name: z.string().min(2, { message: translations?.error_name }),
    phone: z.string().refine(phone => phone.startsWith('+998') && phone.length === 13, {
      message: translations?.error_phone,
    }),
    activity: z.string().optional(),
    classCount: z.number().min(1).max(45),
    isYuridik: z.boolean(),
    speed: z.enum(['oddiy', 'tez']),
    hasEkspert: z.boolean(),
    privacyPolicy: z.boolean().refine(val => val === true, {
        message: translations?.error_privacy,
    }),
  });

  type FormData = z.infer<typeof formSchema>;
  
  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
        brand: '',
        name: '',
        phone: '+998',
        activity: '',
        classCount: 1,
        isYuridik: false,
        speed: 'oddiy',
        hasEkspert: true,
        privacyPolicy: false
    }
  });
  
  const [loading, setLoading] = useState(false);
  const [classNumbers, setClassNumbers] = useState<number[]>([]);
  const [advisorKey, setAdvisorKey] = useState(0);
  const [success, setSuccess] = useState(false);
  const [honeypot, setHoneypot] = useState('');

  // alwaysUnlocked = menejer rejimi: lead formasi yo'q, hisobni rasm qilib mijozga yuboradi.
  const isManager = alwaysUnlocked;
  const isUnlocked = alwaysUnlocked || success;

  const watchFields = useWatch({ control: form.control });
  const fees = useMemo(
    () => calculateFees({ 
      isYuridik: !!watchFields.isYuridik, 
      classCount: watchFields.classCount || 1, 
      speed: watchFields.speed || 'oddiy', 
      hasEkspert: !!watchFields.hasEkspert 
    }),
    [watchFields.isYuridik, watchFields.classCount, watchFields.speed, watchFields.hasEkspert]
  );
  

  const onSubmit = async (data: FormData) => {
    setLoading(true);

    const telegramMessage = [
      `🧾 ${translations?.telegramTitle ?? 'Patent Kalkulyatori'}`,
      `Brend: ${data.brand}`,
      `${translations?.activityLabel ?? 'Faoliyat'}: ${data.activity || (translations?.notSpecified ?? '-')}`,
      '---',
      `${translations?.personTypeLabel ?? 'Shaxs'}: ${data.isYuridik ? ((translations?.personTypeOptions && translations.personTypeOptions[1]?.label) || 'Yuridik') : ((translations?.personTypeOptions && translations.personTypeOptions[0]?.label) || 'Jismoniy')}`,
      `${translations?.classCountLabel ?? 'Klasslar'}: ${fees?.classCount ?? 1}`,
      ...(classNumbers.length ? [`${translations?.advisorLeadLabel ?? 'Tanlangan sinflar (AI tavsiya)'}: ${classNumbers.join(', ')}`] : []),
      `${translations?.speedLabel ?? 'Speed'}: ${data.speed === 'tez' ? ((translations?.speedOptions && translations.speedOptions[1]?.label) || 'Tez') : ((translations?.speedOptions && translations.speedOptions[0]?.label) || 'Oddiy')}`,
      `${translations?.expertCheckLabel ?? 'Ekspert'}: ${data.hasEkspert ? ((translations?.expertCheckOptions && translations.expertCheckOptions[0]?.label) || 'Ha') : ((translations?.expertCheckOptions && translations.expertCheckOptions[1]?.label) || 'Yoq')}`,
      '---',
      `${(translations?.totalCostTitle ?? 'Jami').toUpperCase()}: ${formatPrice(fees?.total ?? 0, translations?.currency ?? 'UZS')}`,
    ].join('\n');

    try {
      const response = await postLead('/api/submit-form', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...getLeadAttribution(),
            ...(lang === 'ru' ? { lang } : {}),
            fullName: data.name,
            phone: data.phone,
            packageSummary: telegramMessage,
            totalPrice: fees.total,
            companyWebsite: honeypot
        }),
      });

      const result = await response.json().catch(() => null);

      if (!response.ok) {
          throw new Error(result?.error || translations?.error_server || "Serverda xatolik yuz berdi");
      }

      gtagEvent('form_submit', {
        'event_category': 'Calculator',
        'event_label': 'Trademark Calculator',
        'value': fees.total
      });

      toast({
        title: translations?.success_toast_title,
        description: translations?.success_toast_desc,
        variant: 'default',
      });
      setSuccess(true);
    } catch (e: any) {
       toast({
        title: translations?.error_toast_title,
        description: e.message || translations?.error_server,
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const buildEstimate = (): EstimateImageData => {
    const t = translations ?? {};
    const cur = t.currency ?? 'UZS';
    const opt = (list: any[] | undefined, i: number, fb: string) => list?.[i]?.label || fb;
    const extra = (fees.classCount ?? 1) - 1;
    const sections: EstimateSection[] = [];
    if (watchFields.hasEkspert) {
      sections.push({ title: t.step0Title ?? '0-bosqich', rows: [
        [t.expertBaseFee ?? '', fees.ekspertBase],
        ...(extra > 0 ? [[getExtraClassesFeeLabel(), fees.ekspertExtra] as [string, number]] : []),
      ], total: [t.step0Total ?? '', fees.ekspertTotal] });
    }
    sections.push({ title: t.step1Title ?? '1-bosqich', rows: [
      [t.ourServiceFee ?? '', fees.agentTotal],
      [t.applicationFee ?? '', fees.step1StateTotal],
    ], total: [t.step1Total ?? '', fees.agentTotal + fees.step1StateTotal] });
    if (watchFields.speed === 'tez') {
      sections.push({ title: t.expediteTitle ?? '', rows: [
        [t.expediteBaseFee ?? '', fees.expediteBase],
        ...(fees.expediteExtra > 0 ? [[`${t.extraClassesFeeLabel ?? ''} (${extra})`, fees.expediteExtra] as [string, number]] : []),
      ], total: [t.expediteTotal ?? '', fees.expediteTotal] });
    }
    sections.push({ title: t.step2Title ?? '2-bosqich', rows: [
      [t.stateFeeBase ?? '', fees.step2Base],
      ...(fees.step2Extra > 0 ? [[`${t.extraClassesFeeLabel ?? ''} (${extra})`, fees.step2Extra] as [string, number]] : []),
    ], total: [t.step2Total ?? '', fees.step2Total] });

    const meta = [
      // Son keyin qo'lda o'zgartirilgan bo'lsa, raqamlar unga mos kelmaydi — ko'rsatilmaydi.
      `${fees.classCount} ${t.classLabel ?? ''}${classNumbers.length === fees.classCount ? ` (${classNumbers.join(', ')})` : ''}`,
      watchFields.isYuridik ? opt(t.personTypeOptions, 1, 'Yuridik') : opt(t.personTypeOptions, 0, 'Jismoniy'),
      watchFields.speed === 'tez' ? opt(t.speedOptions, 1, 'Tez') : opt(t.speedOptions, 0, 'Oddiy'),
    ];
    return {
      title: t.imageTitle ?? 'Patent hisob-kitobi',
      client: watchFields.name ? `${t.imageClientLabel ?? 'Mijoz'}: ${watchFields.name}` : '',
      brand: watchFields.brand ? `${t.imageBrandLabel ?? 'Brend'}: ${watchFields.brand}` : '',
      meta: meta.join(' · '),
      totalTitle: t.totalCostTitle ?? '',
      total: formatPrice(fees.total, cur),
      currency: cur,
      sections,
      footer: `${t.imageFooter ?? ''} ${t.importantNoteBHM?.replace('{bhm}', BHM.toLocaleString('fr-FR')) ?? ''}`.trim(),
      fileName: `patent-${(watchFields.brand || 'hisob').replace(/[\s/\\:*?"<>|]+/g, '-').toLowerCase()}.png`,
    };
  };

  const handleDownload = () => downloadEstimateImage(buildEstimate());
  const handleShare = () => shareEstimateImage(buildEstimate());

  const resetForm = () => {
    setSuccess(false);
    setClassNumbers([]);
    setAdvisorKey((key) => key + 1);
    form.reset();
  };
  
  const getExtraClassesFeeLabel = () => {
    const count = (fees?.classCount ?? 1) - 1;
    return translations?.extraClassesFee?.replace('{count}', count.toString()) ?? `Extra classes (${count})`;
  };

  if (!translations) return null;

  return (
    <MotionConfig reducedMotion="user">
    <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
      <Card className="p-6">
        <h3 className="text-xl font-bold text-foreground mb-4">{translations?.formTitle}</h3>
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <HoneypotField value={honeypot} onChange={setHoneypot} />
                <FormField control={form.control} name="activity" render={({ field, fieldState }) => (
                    <FormItem>
                        <FormLabel className="font-medium">{translations.activityLabel}</FormLabel>
                        <FormControl>
                            <Textarea className="mt-1" rows={3} placeholder={translations.activityPlaceholder} {...field} />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                )} />
                <TrademarkClassAdvisor
                  key={advisorKey}
                  activity={watchFields.activity ?? ''}
                  translations={translations}
                  onActivityChange={(activity) => form.setValue('activity', activity)}
                  onSelect={(numbers) => {
                    setClassNumbers(numbers);
                    form.setValue('classCount', clampClassCount(numbers.length));
                  }}
                />

                <FormField control={form.control} name="classCount" render={({ field }) => (
                    <FormItem>
                         <div className="flex items-center justify-between mb-2">
                            <FormLabel className="font-medium">{translations?.classCountLabel ?? 'Klasslar'}</FormLabel>
                            <span className="text-xs text-slate-500">{translations?.classCountMax ?? 'Maks. 45'}</span>
                        </div>
                        {translations?.classCountHint && (
                            <p className="-mt-1 mb-2 text-xs text-muted-foreground">{translations.classCountHint}</p>
                        )}
                        <div className="flex items-center gap-2">
                            <IconButton onClick={() => form.setValue('classCount', clampClassCount(field.value - 1))} disabled={field.value <= 1} aria-label={translations?.decreaseClassCount || 'Klasslar sonini kamaytirish'}>
                                <Minus className="h-4 w-4"/>
                            </IconButton>
                            <Slider
                                value={[field.value || 1]}
                                onValueChange={(value) => field.onChange(value && value.length > 0 ? value[0] : 1)}
                                min={1} max={45} step={1} className="flex-1"
                                aria-label={translations?.classCountLabel}
                            />
                            <IconButton onClick={() => form.setValue('classCount', clampClassCount(field.value + 1))} disabled={field.value >= 45} aria-label={translations?.increaseClassCount || "Klasslar sonini ko'paytirish"}>
                                <Plus className="h-4 w-4"/>
                            </IconButton>
                            <div className="flex items-center justify-center w-16 h-10 rounded-md border bg-secondary font-bold text-primary text-lg">
                                {field.value}
                            </div>
                        </div>
                    </FormItem>
                )}/>

                <FormField control={form.control} name="isYuridik" render={({ field }) => (
                    <FormItem>
                        <FormLabel className="font-medium mb-2 block">{translations?.personTypeLabel ?? 'Shaxs turi'}</FormLabel>
                        <FormControl>
                            <DynamicToggle id="person-type" options={translations?.personTypeOptions ?? []} selected={field.value ? 'yuridik' : 'jismoniy'} onSelect={(value) => field.onChange(value === 'yuridik')} />
                        </FormControl>
                    </FormItem>
                )} />
                
                <FormField control={form.control} name="speed" render={({ field }) => (
                     <FormItem>
                        <FormLabel className="font-medium mb-2 block">{translations?.speedLabel ?? 'Tezlik'}</FormLabel>
                        <FormControl>
                             <DynamicToggle id="speed" options={translations?.speedOptions ?? []} selected={field.value} onSelect={(value) => field.onChange(value as 'oddiy' | 'tez')} />
                        </FormControl>
                    </FormItem>
                )} />

                <FormField control={form.control} name="hasEkspert" render={({ field }) => (
                     <FormItem>
                        <FormLabel className="font-medium mb-2 block">{translations?.expertCheckLabel ?? 'Ekspert'}</FormLabel>
                        <FormControl>
                             <DynamicToggle id="expert-check" options={translations?.expertCheckOptions ?? []} selected={field.value ? 'ha' : 'yoq'} onSelect={(value) => field.onChange(value === 'ha')} />
                        </FormControl>
                        {translations?.expertCheckHint && (
                            <p className="mt-2 text-xs text-muted-foreground">{translations.expertCheckHint}</p>
                        )}
                    </FormItem>
                )} />

                {isManager ? (
                  <>
                    <FormField control={form.control} name="brand" render={({ field }) => ( <FormItem><FormLabel>{translations?.managerBrandLabel ?? 'Brend nomi'}</FormLabel><FormControl><Input placeholder={translations?.brandNamePlaceholder ?? ''} {...field} /></FormControl></FormItem> )} />
                    <FormField control={form.control} name="name" render={({ field }) => ( <FormItem><FormLabel>{translations?.managerClientLabel ?? 'Mijoz ismi'}</FormLabel><FormControl><Input {...field} /></FormControl></FormItem> )} />
                    <Button type="button" className="w-full text-base py-6" onClick={handleShare}>
                      <Send className="mr-2 h-4 w-4" /> {translations?.shareImageButton ?? 'Mijozga yuborish'}
                    </Button>
                    <Button type="button" variant="outline" className="w-full" onClick={handleDownload}>
                      <Download className="mr-2 h-4 w-4" /> {translations?.downloadImageButton ?? 'Rasm qilib yuklab olish'}
                    </Button>
                  </>
                ) : (
                <>
                <div className="border-t pt-6">
                  <h4 className="font-semibold text-foreground">{translations?.contactStepTitle ?? "Natijani qayerga yuboramiz?"}</h4>
                </div>
                <FormField control={form.control} name="brand" render={({ field }) => ( <FormItem><FormLabel>{translations?.brandNameLabel ?? 'Brend nomi'}</FormLabel><FormControl><Input placeholder={translations?.brandNamePlaceholder ?? 'Masalan: MyBrand'} {...field} /></FormControl><FormMessage /></FormItem> )} />
                <FormField control={form.control} name="name" render={({ field }) => ( <FormItem><FormLabel>{translations?.yourNameLabel ?? 'Ismingiz'}</FormLabel><FormControl><Input placeholder={translations?.yourNamePlaceholder ?? ''} {...field} /></FormControl><FormMessage /></FormItem> )} />
                <FormField control={form.control} name="phone" render={({ field }) => ( <FormItem><FormLabel>{translations?.phoneLabel ?? 'Telefon'}</FormLabel><FormControl><Input placeholder={translations?.phonePlaceholder ?? ''} {...field} /></FormControl><FormMessage /></FormItem> )} />
                 <FormField
                    control={form.control}
                    name="privacyPolicy"
                    render={({ field }) => (
                        <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4 mt-6">
                            <FormControl>
                                <Checkbox
                                checked={field.value}
                                onCheckedChange={field.onChange}
                                />
                            </FormControl>
                            <div className="space-y-1 leading-none">
                                <FormLabel className="text-xs">
                                     {translations?.privacyPolicyText}
                                </FormLabel>
                                <FormMessage className="text-xs" />
                            </div>
                        </FormItem>
                    )}
                />
        
                {!success ? (
                    <Button type="submit" className="w-full text-base py-6 shadow-ocean animate-breathing" disabled={loading}>
                        {loading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> {translations.submittingButton}</> : translations.submitButton}
                    </Button>
                ) : (
                    <div className="text-center text-green-700 bg-green-50 border border-green-200 p-3 rounded-xl flex items-center justify-center gap-4">
                        <span>{translations.successMessage}</span>
                        <Button variant="outline" size="sm" onClick={resetForm}>{translations.tryAgainButton}</Button>
                    </div>
                )}
                </>
                )}
            </form>
        </Form>
      </Card>

      <aside className="order-first lg:order-none lg:sticky lg:top-24 h-fit space-y-4">
        <Card className="relative overflow-hidden p-6 bg-gradient-to-br from-primary to-blue-900 text-white shadow-xl rounded-2xl">
          <div className="text-sm leading-5 opacity-90">{translations?.totalCostTitle}</div>
          <div className={cn("mt-2 text-4xl sm:text-5xl font-extrabold tracking-tight flex items-baseline", !isUnlocked && "blur-md select-none")}>
            {isUnlocked ? formatPrice(fees?.total ?? 0, translations?.currency ?? 'UZS') : `${MASK} ${translations?.currency ?? 'UZS'}`}
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <Pill>{fees?.classCount ?? 1} {translations?.classLabel}</Pill>
            <Pill>
                {watchFields.isYuridik
                    ? ((translations?.personTypeOptions && translations.personTypeOptions[1]?.label) || 'Yuridik')
                    : ((translations?.personTypeOptions && translations.personTypeOptions[0]?.label) || 'Jismoniy')}
            </Pill>
            <Pill>
                {watchFields.speed === 'tez'
                    ? ((translations?.speedOptions && translations.speedOptions[1]?.labelShort) || 'Tez')
                    : ((translations?.speedOptions && translations.speedOptions[0]?.labelShort) || 'Oddiy')}
            </Pill>
            {watchFields.hasEkspert && (
                <Pill>{translations?.expertCheckLabelShort || 'Ekspert+'}</Pill>
            )}
          </div>
          <div className="mt-1 text-xs leading-5 opacity-90">{translations?.totalCostNote}</div>
          {!isUnlocked && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-primary/40 backdrop-blur-[1px] text-center px-6">
              <Lock className="h-6 w-6" />
              <p className="text-sm font-semibold">{translations?.gateTitle ?? "Aniq narxni ko'rish uchun formani to'ldiring"}</p>
            </div>
          )}
        </Card>

        <Card className={cn("relative overflow-hidden p-5", !isUnlocked && "hidden lg:block")}>
          <h3 className="font-bold text-foreground mb-3">{translations?.summaryTitle}</h3>
          <div className={cn("space-y-4", !isUnlocked && "blur-md select-none pointer-events-none")}>
            {watchFields.hasEkspert && (
              <div className="rounded-xl border border-purple-500/20 bg-purple-500/5 p-4">
                <div className="font-semibold text-purple-700">{translations?.step0Title ?? '0-bosqich (Ekspertiza)'}</div>
                <Row label={translations?.expertBaseFee ?? 'Dastlabki tekshiruv (1 klass)'} value={fees?.ekspertBase ?? 0} currency={translations?.currency ?? 'UZS'} masked={!isUnlocked} />
                {(fees?.classCount ?? 1)>1 && (
                  <Row label={getExtraClassesFeeLabel()} value={fees?.ekspertExtra ?? 0} currency={translations?.currency ?? 'UZS'} masked={!isUnlocked} />
                )}
                <Divider />
                <Row label={translations?.step0Total ?? '0-bosqich jami'} value={fees?.ekspertTotal ?? 0} bold currency={translations?.currency ?? 'UZS'} masked={!isUnlocked} />
              </div>
            )}

            <div className="rounded-xl border border-primary/20 bg-primary/5 p-4">
              <div className="font-semibold text-primary">{translations?.step1Title ?? '1-bosqich'}</div>
              <Row
                label={translations?.ourServiceFee ?? 'Agentlik xizmati'}
                value={fees?.agentTotal ?? 0} currency={translations?.currency ?? 'UZS'} masked={!isUnlocked}
              />
              <Row
                label={translations?.applicationFee ?? 'Davlat boji (Ariza)'}
                value={fees?.step1StateTotal ?? 0} currency={translations?.currency ?? 'UZS'} masked={!isUnlocked}
              />
              <Divider />
              <Row label={translations?.step1Total ?? '1-bosqich jami'} value={(fees?.agentTotal ?? 0) + (fees?.step1StateTotal ?? 0)} bold currency={translations?.currency ?? 'UZS'} masked={!isUnlocked} />
            </div>

            {watchFields.speed==='tez' && (
              <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-4">
                <div className="font-semibold text-amber-700">{translations?.expediteTitle ?? 'Tezlashtirilgan ko\'rib chiqish'}</div>
                <Row label={translations?.expediteBaseFee ?? 'Tezlashtirish boji'} value={fees?.expediteBase ?? 0} currency={translations?.currency ?? 'UZS'} masked={!isUnlocked} />
                {fees.expediteExtra > 0 && (
                   <Row
                    label={`${translations?.extraClassesFeeLabel ?? 'Qo\'shimcha klasslar'} (${fees.classCount - 1}${lang === 'ru' ? '' : ' ta'})`}
                    value={fees.expediteExtra} currency={translations?.currency ?? 'UZS'} masked={!isUnlocked}
                  />
                )}
                <Divider />
                <Row label={translations?.expediteTotal ?? 'Tezlashtirish jami'} value={fees?.expediteTotal ?? 0} bold currency={translations?.currency ?? 'UZS'} masked={!isUnlocked} />
              </div>
            )}

            <div className="rounded-xl border border-green-500/20 bg-green-500/5 p-4">
              <div className="font-semibold text-green-700">{translations?.step2Title ?? '2-bosqich (Guvohnoma olish)'}</div>
              <Row
                label={`${translations?.stateFeeBase ?? 'Davlat boji (Guvohnoma)'}`}
                value={fees?.step2Base ?? 0} currency={translations?.currency ?? 'UZS'} masked={!isUnlocked}
              />
              {fees?.step2Extra > 0 && (
                <Row
                  label={`${translations?.extraClassesFeeLabel ?? 'Qo\'shimcha klasslar'} (${fees.classCount - 1}${lang === 'ru' ? '' : ' ta'})`}
                  value={fees?.step2Extra ?? 0} currency={translations?.currency ?? 'UZS'} masked={!isUnlocked}
                />
              )}
              <Divider />
              <Row label={translations?.step2Total ?? '2-bosqich jami'} value={fees?.step2Total ?? 0} bold currency={translations?.currency ?? 'UZS'} masked={!isUnlocked} />
            </div>

            <div className="rounded-xl border border-amber-300 bg-amber-100/50 p-4 text-amber-900 text-xs">
              <div className="font-semibold mb-1">{translations?.importantNoteTitle}</div>
              <p>{translations?.importantNoteText}</p>
              <p>{translations?.importantNoteBHM?.replace("{bhm}", BHM.toLocaleString('fr-FR'))}</p>
            </div>
          </div>
          {!isUnlocked && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-white/60 backdrop-blur-[1px] text-center px-6">
              <Lock className="h-6 w-6 text-primary" />
              <p className="text-sm font-semibold text-foreground">{translations?.gateSubtitle ?? "Tafsilotlar forma to'ldirilgach ochiladi"}</p>
            </div>
          )}
        </Card>
      </aside>
    </div>
    </MotionConfig>
  );
}

function IconButton({ children, ...props }: { children: React.ReactNode, [key: string]: any }) {
  return (
    <Button type="button" variant="outline" size="icon" className="h-10 w-10 text-lg rounded-md" {...props}>
      {children}
    </Button>
  );
}

function Pill({ children }: { children: React.ReactNode }) {
  return <span className="px-2.5 py-1 rounded-full text-xs bg-white/15 ring-1 ring-white/25">{children}</span>;
}

function Row({ label, value, bold=false, currency, masked=false }: { label: string, value: number, bold?: boolean, currency: string, masked?: boolean }) {
  return (
    <div className="mt-2 flex items-center justify-between text-sm">
      <span className="text-muted-foreground">{label}</span>
      <span className={cn("font-semibold text-foreground", bold && 'font-bold')}>{masked ? MASK : Number(value).toLocaleString('fr-FR')} {currency}</span>
    </div>
  );
}

function Divider() {
  return <div className="mt-2 pt-2 border-t" />;
}
