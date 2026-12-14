import type { User } from '@supabase/supabase-js';
import { supabase } from './supabaseClient';
import type {
  AffiliateLink,
  AppSettings,
  Conversion,
  Payout,
  Profile,
} from './types';
import { deviceRingkas } from './utils';

export async function ambilAtauBuatProfil(user: User): Promise<Profile> {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .maybeSingle();
  if (error) throw error;
  if (data) return data as Profile;

  const nama =
    (user.user_metadata?.display_name as string) ||
    (user.user_metadata?.name as string) ||
    null;
  const { data: baru, error: errInsert } = await supabase
    .from('profiles')
    .insert({ id: user.id, email: user.email ?? null, display_name: nama })
    .select('*')
    .single();
  if (errInsert) {
    // Mungkin sudah dibuat di tab lain / konflik unik: ambil lagi.
    const { data: lagi, error: errLagi } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .maybeSingle();
    if (errLagi) throw errLagi;
    if (lagi) return lagi as Profile;
    throw errInsert;
  }
  return baru as Profile;
}

export async function ambilSettings(): Promise<AppSettings> {
  // Hanya tiga key ini yang dibaca frontend. Key lain (mis. rahasia
  // sinkronisasi worker) tidak pernah diminta dari sini.
  const { data, error } = await supabase
    .from('settings')
    .select('key, value')
    .in('key', ['affiliate_id', 'payout_threshold', 'rate_limit_per_hour', 'user_share_percent']);
  if (error) throw error;
  const map = new Map<string, unknown>();
  for (const row of data ?? []) map.set(row.key, row.value);
  const keAngka = (v: unknown, bawaan: number) => {
    const n = Number(v);
    return isNaN(n) ? bawaan : n;
  };
  return {
    affiliateId: String(map.get('affiliate_id') ?? ''),
    payoutThreshold: keAngka(map.get('payout_threshold'), 50000),
    rateLimitPerHour: keAngka(map.get('rate_limit_per_hour'), 20),
    userSharePercent: Math.min(100, Math.max(0, keAngka(map.get('user_share_percent'), 80))),
  };
}

export async function ambilLinks(userId: string): Promise<AffiliateLink[]> {
  const { data, error } = await supabase
    .from('affiliate_links')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as AffiliateLink[];
}

export async function ambilConversions(userId: string): Promise<Conversion[]> {
  const { data, error } = await supabase
    .from('conversions')
    .select('*')
    .eq('user_id', userId)
    .order('order_time', { ascending: false, nullsFirst: false });
  if (error) throw error;
  return (data ?? []) as Conversion[];
}

export async function ambilPayouts(userId: string): Promise<Payout[]> {
  const { data, error } = await supabase
    .from('payouts')
    .select('*')
    .eq('user_id', userId)
    .order('requested_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as Payout[];
}

export async function catatKlik(link: AffiliateLink): Promise<void> {
  // Policy publik: anon/user boleh insert link_clicks.
  await supabase.from('link_clicks').insert({
    link_id: link.id,
    device: deviceRingkas(),
  });
  // Counter di affiliate_links hanya bisa diubah pemilik; abaikan bila gagal.
  await supabase
    .from('affiliate_links')
    .update({ clicks: (link.clicks ?? 0) + 1 })
    .eq('id', link.id);
}

export async function tulisAudit(
  actor: string,
  action: string,
  objectRef: string | null,
  detail: string | null,
): Promise<void> {
  // Hanya admin yang lolos policy audit_logs; kegagalan diabaikan diam-diam.
  try {
    await supabase.from('audit_logs').insert({
      actor,
      action,
      object_ref: objectRef,
      detail,
    });
  } catch {
    /* abaikan */
  }
}
