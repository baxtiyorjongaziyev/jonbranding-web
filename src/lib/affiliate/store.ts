import 'server-only';
import { randomUUID } from 'node:crypto';
import { getServiceClient } from '@/lib/supabase/service';
import { websiteStorage, isWebsiteStorageConfigured } from '@/lib/website-storage';
import { logger } from '@/lib/logger';
import { payoutAmount, type PayoutService } from '@/lib/affiliate/payouts';

export type Affiliate = {
  id: string;
  fullName: string;
  phone: string;
  telegramUsername: string | null;
  promoCode: string;
  accessToken: string;
  createdAt: string;
};

export type Referral = {
  id: string;
  affiliateId: string;
  amocrmLeadId: number | null;
  leadName: string;
  leadPhone: string;
  serviceHint: string | null;
  status: 'new' | 'won' | 'lost';
  createdAt: string;
  wonAt: string | null;
};

export type Payout = {
  id: string;
  referralId: string;
  affiliateId: string;
  service: string;
  amount: number;
  paid: boolean;
  paidAt: string | null;
  createdAt: string;
};

export type DashboardStats = {
  totalReferrals: number;
  wonReferrals: number;
  totalBonus: number;
  paidBonus: number;
  pendingBonus: number;
};

export type AffiliateSafe = {
  id: string;
  fullName: string;
  phone: string;
  promoCode: string;
  createdAt: string;
};

export type AffiliateWithStats = AffiliateSafe & {
  referralCount: number;
  totalBonus: number;
};

export type PayoutRow = Payout & {
  affiliatePromoCode: string;
  affiliateName: string;
  leadName: string;
};

function mapAffiliate(r: any): Affiliate {
  return {
    id: String(r.id),
    fullName: String(r.full_name),
    phone: String(r.phone),
    telegramUsername: r.telegram_username ? String(r.telegram_username) : null,
    promoCode: String(r.promo_code),
    accessToken: String(r.access_token),
    createdAt: String(r.created_at),
  };
}

function mapAffiliateSafe(r: any): AffiliateSafe {
  return {
    id: String(r.id),
    fullName: String(r.full_name),
    phone: String(r.phone),
    promoCode: String(r.promo_code),
    createdAt: String(r.created_at),
  };
}

function mapReferral(r: any): Referral {
  return {
    id: String(r.id),
    affiliateId: String(r.affiliate_id),
    amocrmLeadId: r.amocrm_lead_id !== null && r.amocrm_lead_id !== undefined ? Number(r.amocrm_lead_id) : null,
    leadName: String(r.lead_name),
    leadPhone: String(r.lead_phone),
    serviceHint: r.service_hint ? String(r.service_hint) : null,
    status: (r.status as 'new' | 'won' | 'lost') || 'new',
    createdAt: String(r.created_at),
    wonAt: r.won_at ? String(r.won_at) : null,
  };
}

function mapPayout(r: any): Payout {
  return {
    id: String(r.id),
    referralId: String(r.referral_id),
    affiliateId: String(r.affiliate_id),
    service: String(r.service),
    amount: Number(r.amount),
    paid: Boolean(r.paid),
    paidAt: r.paid_at ? String(r.paid_at) : null,
    createdAt: String(r.created_at),
  };
}

export async function findAffiliateByPromoCode(code: string): Promise<Affiliate | null> {
  const cleanCode = code.trim().toUpperCase();
  if (isWebsiteStorageConfigured()) {
    const res = await websiteStorage('affiliate.byPromo', [cleanCode]);
    if (!res.rows.length) return null;
    return mapAffiliate(res.rows[0]);
  }

  const db = getServiceClient();
  if (!db) return null;
  const { data, error } = await db
    .from('affiliates')
    .select('*')
    .eq('promo_code', cleanCode)
    .maybeSingle();
  if (error || !data) return null;
  return mapAffiliate(data);
}

export async function findAffiliateByToken(token: string): Promise<Affiliate | null> {
  const cleanToken = token.trim();
  if (isWebsiteStorageConfigured()) {
    const res = await websiteStorage('affiliate.byToken', [cleanToken]);
    if (!res.rows.length) return null;
    return mapAffiliate(res.rows[0]);
  }

  const db = getServiceClient();
  if (!db) return null;
  const { data, error } = await db.from('affiliates').select('*').eq('access_token', cleanToken).maybeSingle();
  if (error || !data) return null;
  return mapAffiliate(data);
}

export async function findAffiliateByPhone(phone: string): Promise<Affiliate | null> {
  const cleanPhone = phone.trim();
  if (isWebsiteStorageConfigured()) {
    const res = await websiteStorage('affiliate.byPhone', [cleanPhone]);
    if (!res.rows.length) return null;
    return mapAffiliate(res.rows[0]);
  }

  const db = getServiceClient();
  if (!db) return null;
  const { data, error } = await db.from('affiliates').select('*').eq('phone', cleanPhone).maybeSingle();
  if (error || !data) return null;
  return mapAffiliate(data);
}

export async function isPromoCodeTaken(code: string): Promise<boolean> {
  const cleanCode = code.trim().toUpperCase();
  if (isWebsiteStorageConfigured()) {
    const res = await websiteStorage('affiliate.promoExists', [cleanCode]);
    return res.rows.length > 0;
  }

  const db = getServiceClient();
  if (!db) return false;
  const { data } = await db
    .from('affiliates')
    .select('id')
    .eq('promo_code', cleanCode)
    .maybeSingle();
  return Boolean(data);
}

export async function createAffiliate(input: {
  fullName: string;
  phone: string;
  telegramUsername?: string;
  promoCode: string;
  accessToken: string;
}): Promise<Affiliate | null> {
  if (isWebsiteStorageConfigured()) {
    const id = randomUUID();
    const now = new Date().toISOString();
    try {
      await websiteStorage('affiliate.create', [
        id,
        input.fullName,
        input.phone,
        input.telegramUsername ?? null,
        input.promoCode,
        input.accessToken,
        now,
      ]);
      return {
        id,
        fullName: input.fullName,
        phone: input.phone,
        telegramUsername: input.telegramUsername ?? null,
        promoCode: input.promoCode,
        accessToken: input.accessToken,
        createdAt: now,
      };
    } catch {
      logger.error('Affiliate insert failed');
      return null;
    }
  }

  const db = getServiceClient();
  if (!db) return null;
  const { data, error } = await db
    .from('affiliates')
    .insert({
      full_name: input.fullName,
      phone: input.phone,
      telegram_username: input.telegramUsername ?? null,
      promo_code: input.promoCode,
      access_token: input.accessToken,
    })
    .select('*')
    .single();
  if (error) {
    if (error.code !== '23505') {
      logger.error('Affiliate insert failed', { code: error.code, message: error.message });
    }
    return null;
  }
  if (!data) return null;
  return mapAffiliate(data);
}

export async function createReferral(input: {
  affiliateId: string;
  amocrmLeadId: number | null;
  leadName: string;
  leadPhone: string;
  serviceHint: string | null;
}): Promise<Referral | null> {
  if (isWebsiteStorageConfigured()) {
    const id = randomUUID();
    const now = new Date().toISOString();
    try {
      await websiteStorage('referral.create', [
        id,
        input.affiliateId,
        input.amocrmLeadId,
        input.leadName,
        input.leadPhone,
        input.serviceHint,
        now,
      ]);
      return {
        id,
        affiliateId: input.affiliateId,
        amocrmLeadId: input.amocrmLeadId,
        leadName: input.leadName,
        leadPhone: input.leadPhone,
        serviceHint: input.serviceHint,
        status: 'new',
        createdAt: now,
        wonAt: null,
      };
    } catch {
      logger.error('Referral insert failed');
      return null;
    }
  }

  const db = getServiceClient();
  if (!db) return null;
  const { data, error } = await db
    .from('referrals')
    .insert({
      affiliate_id: input.affiliateId,
      amocrm_lead_id: input.amocrmLeadId,
      lead_name: input.leadName,
      lead_phone: input.leadPhone,
      service_hint: input.serviceHint,
    })
    .select('*')
    .single();
  if (error || !data) return null;
  return mapReferral(data);
}

export async function findReferralByLeadId(amocrmLeadId: number): Promise<Referral | null> {
  if (isWebsiteStorageConfigured()) {
    const res = await websiteStorage('referral.byLead', [amocrmLeadId]);
    if (!res.rows.length) return null;
    return mapReferral(res.rows[0]);
  }

  const db = getServiceClient();
  if (!db) return null;
  const { data, error } = await db
    .from('referrals')
    .select('*')
    .eq('amocrm_lead_id', amocrmLeadId)
    .maybeSingle();
  if (error || !data) return null;
  return mapReferral(data);
}

export async function markReferralWon(referralId: string): Promise<void> {
  const wonAt = new Date().toISOString();
  if (isWebsiteStorageConfigured()) {
    await websiteStorage('referral.won', [wonAt, referralId]);
    return;
  }

  const db = getServiceClient();
  if (!db) return;
  await db
    .from('referrals')
    .update({ status: 'won', won_at: wonAt })
    .eq('id', referralId);
}

export async function markReferralLost(referralId: string): Promise<void> {
  if (isWebsiteStorageConfigured()) {
    await websiteStorage('referral.lost', [referralId]);
    return;
  }

  const db = getServiceClient();
  if (!db) return;
  await db.from('referrals').update({ status: 'lost' }).eq('id', referralId);
}

export async function createPayoutIfAbsent(input: {
  referralId: string;
  affiliateId: string;
  service: PayoutService;
}): Promise<Payout | null> {
  const amount = payoutAmount(input.service);

  if (isWebsiteStorageConfigured()) {
    const existing = await websiteStorage('payout.byReferral', [input.referralId]);
    if (existing.rows.length) return null;

    const id = randomUUID();
    const now = new Date().toISOString();
    try {
      await websiteStorage('payout.create', [id, input.referralId, input.affiliateId, input.service, amount, now]);
      return {
        id,
        referralId: input.referralId,
        affiliateId: input.affiliateId,
        service: input.service,
        amount,
        paid: false,
        paidAt: null,
        createdAt: now,
      };
    } catch {
      logger.error('Payout insert failed');
      return null;
    }
  }

  const db = getServiceClient();
  if (!db) return null;
  const { data, error } = await db
    .from('payouts')
    .insert({
      referral_id: input.referralId,
      affiliate_id: input.affiliateId,
      service: input.service,
      amount,
      paid: false,
    })
    .select('*')
    .single();
  if (error) {
    if (error.code !== '23505') {
      logger.error('Payout insert failed', {
        referralId: input.referralId,
        code: error.code,
        message: error.message,
      });
    }
    return null;
  }
  return data ? mapPayout(data) : null;
}

function computeStats(referrals: Referral[], payouts: Payout[]): DashboardStats {
  const totalBonus = payouts.reduce((sum, p) => sum + p.amount, 0);
  const paidBonus = payouts.filter((p) => p.paid).reduce((sum, p) => sum + p.amount, 0);
  return {
    totalReferrals: referrals.length,
    wonReferrals: referrals.filter((r) => r.status === 'won').length,
    totalBonus,
    paidBonus,
    pendingBonus: totalBonus - paidBonus,
  };
}

export async function getAffiliateDashboard(affiliateId: string): Promise<{
  referrals: Referral[];
  payouts: Payout[];
  stats: DashboardStats;
}> {
  if (isWebsiteStorageConfigured()) {

    const [refRes, payRes] = await Promise.all([
      websiteStorage('referral.byAffiliate', [affiliateId]),
      websiteStorage('payout.byAffiliate', [affiliateId]),
    ]);
    const referrals = refRes.rows.map(mapReferral);
    const payouts = payRes.rows.map(mapPayout);
    return { referrals, payouts, stats: computeStats(referrals, payouts) };
  }

  const db = getServiceClient();
  if (!db) return { referrals: [], payouts: [], stats: computeStats([], []) };

  const [refRes, payRes] = await Promise.all([
    db.from('referrals').select('*').eq('affiliate_id', affiliateId).order('created_at', { ascending: false }),
    db.from('payouts').select('*').eq('affiliate_id', affiliateId),
  ]);

  const referrals = (refRes.data ?? []).map(mapReferral);
  const payouts = (payRes.data ?? []).map(mapPayout);
  return { referrals, payouts, stats: computeStats(referrals, payouts) };
}

export async function listAffiliatesWithStats(): Promise<AffiliateWithStats[]> {
  if (isWebsiteStorageConfigured()) {

    const [affRes, refRes, payRes] = await Promise.all([
      websiteStorage('admin.affiliates'),
      websiteStorage('admin.referrals'),
      websiteStorage('admin.payouts'),
    ]);

    const affiliates = affRes.rows.map(mapAffiliateSafe);
    const refCounts = new Map<string, number>();
    for (const r of refRes.rows) {
      const affId = String(r.affiliate_id);
      refCounts.set(affId, (refCounts.get(affId) ?? 0) + 1);
    }
    const bonusSums = new Map<string, number>();
    for (const p of payRes.rows) {
      const affId = String(p.affiliate_id);
      bonusSums.set(affId, (bonusSums.get(affId) ?? 0) + Number(p.amount));
    }
    return affiliates.map((a) => ({
      ...a,
      referralCount: refCounts.get(a.id) ?? 0,
      totalBonus: bonusSums.get(a.id) ?? 0,
    }));
  }

  const db = getServiceClient();
  if (!db) return [];
  const [affRes, refRes, payRes] = await Promise.all([
    db
      .from('affiliates')
      .select('id, full_name, phone, promo_code, created_at')
      .order('created_at', { ascending: false }),
    db.from('referrals').select('affiliate_id'),
    db.from('payouts').select('affiliate_id, amount'),
  ]);
  const affiliates = (affRes.data ?? []).map(mapAffiliateSafe);
  const refCounts = new Map<string, number>();
  for (const r of refRes.data ?? []) refCounts.set(r.affiliate_id, (refCounts.get(r.affiliate_id) ?? 0) + 1);
  const bonusSums = new Map<string, number>();
  for (const p of payRes.data ?? []) bonusSums.set(p.affiliate_id, (bonusSums.get(p.affiliate_id) ?? 0) + p.amount);
  return affiliates.map((a) => ({
    ...a,
    referralCount: refCounts.get(a.id) ?? 0,
    totalBonus: bonusSums.get(a.id) ?? 0,
  }));
}

export async function listPayouts(filter: 'all' | 'unpaid' | 'paid'): Promise<PayoutRow[]> {
  if (isWebsiteStorageConfigured()) {

    const res = await websiteStorage('payout.list', [filter]);
    return res.rows.map((r: any) => ({
      id: String(r.id),
      referralId: String(r.referral_id),
      affiliateId: String(r.affiliate_id),
      service: String(r.service),
      amount: Number(r.amount),
      paid: Boolean(r.paid),
      paidAt: r.paid_at ? String(r.paid_at) : null,
      createdAt: String(r.created_at),
      affiliatePromoCode: String(r.affiliate_promo_code ?? ''),
      affiliateName: String(r.affiliate_name ?? ''),
      leadName: String(r.lead_name ?? ''),
    }));
  }

  const db = getServiceClient();
  if (!db) return [];
  let query = db
    .from('payouts')
    .select(
      'id, referral_id, affiliate_id, service, amount, paid, paid_at, created_at, affiliates(promo_code, full_name), referrals(lead_name)',
    )
    .order('created_at', { ascending: false });
  if (filter === 'unpaid') query = query.eq('paid', false);
  if (filter === 'paid') query = query.eq('paid', true);
  const { data, error } = await query;
  if (error || !data) return [];
  return data.map((r: any) => ({
    ...mapPayout(r),
    affiliatePromoCode: r.affiliates?.promo_code ?? '',
    affiliateName: r.affiliates?.full_name ?? '',
    leadName: r.referrals?.lead_name ?? '',
  }));
}

export async function markPayoutPaid(payoutId: string): Promise<void> {
  const paidAt = new Date().toISOString();
  if (isWebsiteStorageConfigured()) {
    await websiteStorage('payout.markPaid', [paidAt, payoutId]);
    return;
  }

  const db = getServiceClient();
  if (!db) return;
  await db.from('payouts').update({ paid: true, paid_at: paidAt }).eq('id', payoutId);
}
