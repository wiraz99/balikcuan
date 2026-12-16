import { supabase } from './supabaseClient';
import { ambilSettings } from './data';
import type { AffiliateLink, AppSettings, Profile } from './types';
import { buatLinkAffiliate, deteksiTipeLink, namaDariTeksShare, namaDariUrl, parseUrlShopee } from './utils';

/**
 * Buat link affiliate dari URL Shopee.
 * Label (opsional) HANYA disimpan di campaign_code — tidak pernah ditempel
 * ke sub_id, supaya atribusi order tetap persis sub_id pemilik.
 */
export async function buatLinkBaru(
  profile: Profile,
  settings: AppSettings,
  links: AffiliateLink[],
  rawUrl: string,
  label: string,
): Promise<AffiliateLink> {
  const u = parseUrlShopee(rawUrl);
  if (!u) {
    throw new Error('Link-nya bukan link Shopee. Tempel link dari aplikasi/web Shopee ya.');
  }
  if (!settings.affiliateId) {
    // Pengaturan mungkin gagal dimuat saat halaman dibuka; ambil ulang
    // sekarang sebelum menyerah.
    try {
      settings = await ambilSettings();
    } catch (e) {
      const detail = e instanceof Error ? e.message : 'kesalahan tidak dikenal';
      throw new Error(
        `Pengaturan affiliate belum lengkap. Hubungi admin dulu ya. (${detail})`,
      );
    }
  }
  if (!settings.affiliateId) {
    throw new Error(
      'Pengaturan affiliate belum lengkap. Hubungi admin dulu ya. (affiliate_id kosong)',
    );
  }
  const sejamLalu = Date.now() - 60 * 60 * 1000;
  const dibuatSejamIni = links.filter(
    (l) => new Date(l.created_at).getTime() >= sejamLalu,
  ).length;
  if (dibuatSejamIni >= settings.rateLimitPerHour) {
    throw new Error(
      `Batas ${settings.rateLimitPerHour} link per jam sudah tercapai. Tunggu sebentar, lalu coba lagi ya.`,
    );
  }

  const originalUrl = u.toString();
  const generatedUrl = buatLinkAffiliate(originalUrl, settings.affiliateId, profile.sub_id);
  const { data, error } = await supabase
    .from('affiliate_links')
    .insert({
      user_id: profile.id,
      link_type: deteksiTipeLink(u),
      original_url: originalUrl,
      generated_url: generatedUrl,
      sub_ids: profile.sub_id,
      product_name: namaDariTeksShare(rawUrl) || namaDariUrl(u),
      campaign_code: label.trim() || null,
    })
    .select('*')
    .single();
  if (error) throw new Error('Gagal menyimpan link. Coba lagi ya.');
  return data as AffiliateLink;
}
