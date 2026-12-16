import type { Conversion, OrderStatus, Payout, Wallet } from './types';

export function formatRp(n: number | null | undefined): string {
  const v = Number(n ?? 0);
  return 'Rp' + Math.round(v).toLocaleString('id-ID');
}

export function formatTanggal(iso: string | null | undefined): string {
  if (!iso) return '-';
  const d = new Date(iso);
  if (isNaN(d.getTime())) return '-';
  return d.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'Asia/Jakarta',
  });
}

export function formatTanggalJam(iso: string | null | undefined): string {
  if (!iso) return '-';
  const d = new Date(iso);
  if (isNaN(d.getTime())) return '-';
  return (
    d.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      timeZone: 'Asia/Jakarta',
    }) +
    ' ' +
    d.toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'Asia/Jakarta',
    }) +
    ' WIB'
  );
}

export const STATUS_LABEL: Record<OrderStatus, string> = {
  Dipesan: 'Dipesan',
  'Menunggu Validasi': 'Menunggu konfirmasi Shopee',
  Tervalidasi: 'Tervalidasi',
  'Siap Dicairkan': 'Bisa ditarik',
  Gugur: 'Dibatalkan',
};

export function hitungDompet(
  conversions: Conversion[],
  payouts: Payout[],
  userSharePercent = 80,
): Wallet {
  const faktor = Math.min(100, Math.max(0, userSharePercent)) / 100;
  let estimasi = 0;
  let tervalidasi = 0;
  let siap = 0;
  let totalOrder = 0;
  for (const c of conversions) {
    // Jatah user dari komisi Shopee (sisanya fee platform).
    const komisi = Number(c.order_commission ?? 0) * faktor;
    if (c.order_status === 'Dipesan' || c.order_status === 'Menunggu Validasi') {
      estimasi += komisi;
      totalOrder += 1;
    } else if (c.order_status === 'Tervalidasi') {
      tervalidasi += komisi;
      totalOrder += 1;
    } else if (c.order_status === 'Siap Dicairkan') {
      siap += komisi;
      totalOrder += 1;
    }
    // Gugur tidak dihitung
  }
  const terkunci = payouts
    .filter((p) => p.status === 'Diajukan' || p.status === 'Disetujui' || p.status === 'Ditransfer')
    .reduce((s, p) => s + Number(p.amount ?? 0), 0);
  return {
    estimasi,
    tervalidasi,
    siapDicairkan: siap,
    bisaDitarik: Math.max(0, siap - terkunci),
    totalOrder,
  };
}

/**
 * Estimasi tanggal komisi bisa ditarik.
 * Jadwal Shopee: laporan tervalidasi Senin–Rabu dibayar Rabu minggu depan,
 * Kamis–Minggu dibayar Jumat minggu depan.
 * Bila belum tervalidasi: perkiraan validasi = order_time + 14 hari kerja,
 * lalu terapkan jadwal di atas. Hasilnya estimasi, bukan janji.
 */
export function estimasiTanggalCair(c: Conversion): Date | null {
  if (c.order_status === 'Gugur') return null;
  let dasar: Date | null = null;
  if (c.validated_at) {
    dasar = new Date(c.validated_at);
  } else if (c.order_status === 'Tervalidasi' || c.order_status === 'Siap Dicairkan') {
    dasar = new Date(c.updated_at);
  } else if (c.order_time) {
    dasar = tambahHariKerja(new Date(c.order_time), 14);
  }
  if (!dasar || isNaN(dasar.getTime())) return null;
  return jadwalBayar(dasar);
}

function tambahHariKerja(d: Date, hari: number): Date {
  const hasil = new Date(d);
  let sisa = hari;
  while (sisa > 0) {
    hasil.setDate(hasil.getDate() + 1);
    const dow = hasil.getDay();
    if (dow !== 0 && dow !== 6) sisa -= 1;
  }
  return hasil;
}

function jadwalBayar(validasi: Date): Date {
  // Pakai tanggal kalender WIB
  const wib = new Date(validasi.toLocaleString('en-US', { timeZone: 'Asia/Jakarta' }));
  const dow = wib.getDay(); // 0 Minggu ... 6 Sabtu
  const hasil = new Date(wib.getFullYear(), wib.getMonth(), wib.getDate());
  if (dow >= 1 && dow <= 3) {
    // Senin–Rabu -> Rabu minggu depan
    hasil.setDate(hasil.getDate() + (3 - dow) + 7);
  } else {
    // Kamis–Minggu -> Jumat minggu depan
    const keJumat = (5 - dow + 7) % 7;
    hasil.setDate(hasil.getDate() + keJumat + 7);
  }
  return hasil;
}

// ---------- Link Shopee ----------

const SHOPEE_HOSTS = [
  'shopee.co.id',
  'www.shopee.co.id',
  's.shopee.co.id',
  'shope.ee',
  'id.shp.ee',
  'shopee.com',
  'www.shopee.com',
];

export function parseUrlShopee(raw: string): URL | null {
  const cocok = raw.match(/https?:\/\/[^\s]+/);
  const teks = (cocok ? cocok[0] : raw).trim().replace(/[),.]+$/, '');
  if (!teks) return null;
  try {
    const u = new URL(teks.startsWith('http') ? teks : 'https://' + teks);
    if (!SHOPEE_HOSTS.includes(u.hostname.toLowerCase())) return null;
    return u;
  } catch {
    return null;
  }
}

export type LinkType = 'produk' | 'toko' | 'campaign';

export function deteksiTipeLink(u: URL): LinkType {
  const path = u.pathname.toLowerCase();
  // Produk: /product/<shop>/<item> atau slug-i.<shop>.<item>
  if (/^\/product\/\d+\/\d+/.test(path) || /-i\.\d+\.\d+/.test(path)) return 'produk';
  // Campaign / promo
  if (
    /^\/(m|campaign|flash-sale|promo|events|mall|search|daily-discover|category)\b/.test(path) ||
    path.includes('campaign') ||
    path.includes('flash-sale')
  ) {
    return 'campaign';
  }
  // Toko: /shop/<id> atau satu segmen nama toko
  if (/^\/shop\/\d+/.test(path)) return 'toko';
  const segmen = path.split('/').filter(Boolean);
  if (segmen.length === 1) return 'toko';
  return 'produk';
}

export const LINK_TYPE_LABEL: Record<LinkType, string> = {
  produk: 'Produk',
  toko: 'Toko',
  campaign: 'Campaign',
};

export function buatLinkAffiliate(originalUrl: string, affiliateId: string, subId: string): string {
  return (
    'https://s.shopee.co.id/an_redir?origin_link=' +
    encodeURIComponent(originalUrl) +
    '&affiliate_id=' +
    encodeURIComponent(affiliateId) +
    '&sub_id=' +
    encodeURIComponent(subId)
  );
}

export function namaDariTeksShare(teks: string): string | null {
  const cocok = teks.match(/Cek\s+(.+?)\s+seharga/i);
  return cocok ? cocok[1].trim().slice(0, 120) : null;
}

export function namaDariUrl(u: URL): string | null {
  const segmen = u.pathname.split('/').filter(Boolean);
  if (segmen.length === 0) return null;
  if (['product', 'shop', 'm', 'search'].includes(segmen[0].toLowerCase())) return null;
  let slug = decodeURIComponent(segmen[0]);
  slug = slug.replace(/-i\.\d+\.\d+.*$/, '').replace(/[-_]+/g, ' ').trim();
  if (!slug || /^\d+$/.test(slug)) return null;
  return slug.length > 80 ? slug.slice(0, 80) + '…' : slug;
}

export function samarkanNomor(nomor: string | null | undefined): string {
  if (!nomor) return '-';
  const bersih = nomor.replace(/\s+/g, '');
  if (bersih.length <= 4) return '••••';
  return '••••' + bersih.slice(-4);
}

export function deviceRingkas(): string {
  const ua = navigator.userAgent;
  if (/Android/i.test(ua)) return 'Android';
  if (/iPhone|iPad|iOS/i.test(ua)) return 'iOS';
  if (/Windows/i.test(ua)) return 'Windows';
  if (/Macintosh/i.test(ua)) return 'Mac';
  if (/Linux/i.test(ua)) return 'Linux';
  return 'Web';
}

// ---------- CSV (impor admin) ----------

export function parseCsv(teks: string): string[][] {
  const bersih = teks.replace(/^\uFEFF/, '');
  const baris: string[][] = [];
  let kolom: string[] = [];
  let sel = '';
  let dalamKutip = false;
  for (let i = 0; i < bersih.length; i++) {
    const ch = bersih[i];
    if (dalamKutip) {
      if (ch === '"') {
        if (bersih[i + 1] === '"') {
          sel += '"';
          i++;
        } else {
          dalamKutip = false;
        }
      } else {
        sel += ch;
      }
    } else if (ch === '"') {
      dalamKutip = true;
    } else if (ch === ',') {
      kolom.push(sel);
      sel = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && bersih[i + 1] === '\n') i++;
      kolom.push(sel);
      sel = '';
      if (kolom.some((k) => k.trim() !== '')) baris.push(kolom);
      kolom = [];
    } else {
      sel += ch;
    }
  }
  kolom.push(sel);
  if (kolom.some((k) => k.trim() !== '')) baris.push(kolom);
  return baris;
}

export function normalisasiHeader(h: string): string {
  return h.replace(/^\uFEFF/, '').trim().toLowerCase().replace(/[\s_-]+/g, '');
}

export function parseAngka(raw: string | undefined): number | null {
  if (raw === undefined) return null;
  let s = raw.trim().replace(/rp/i, '').replace(/\s+/g, '');
  if (!s || s === '-' || s === '----') return null;
  if (s.includes('.') && s.includes(',')) {
    // 1.234.567,89
    s = s.replace(/\./g, '').replace(',', '.');
  } else if (s.includes(',') && !s.includes('.')) {
    // 1234,56 atau 1,234 (ribuan gaya EN bila 3 digit di belakang)
    const bagian = s.split(',');
    if (bagian.length === 2 && bagian[1].length === 3 && bagian[0].length <= 3) {
      s = s.replace(',', '');
    } else {
      s = s.replace(',', '.');
    }
  } else if (s.includes('.')) {
    const bagian = s.split('.');
    // 1.234.567 (ribuan) vs 1234.56 (desimal)
    if (bagian.length > 2 || (bagian.length === 2 && bagian[1].length === 3)) {
      s = s.replace(/\./g, '');
    }
  }
  const n = Number(s);
  return isNaN(n) ? null : n;
}

/** Parse waktu laporan Shopee; waktu naif dianggap WIB (Asia/Jakarta). */
export function parseWaktu(raw: string | undefined): string | null {
  if (!raw) return null;
  const s = raw.trim();
  if (!s || s === '----') return null;
  // Format dd-mm-yyyy [hh:mm:ss] atau dd/mm/yyyy
  const m = s.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})(?:[ T](\d{1,2}):(\d{2})(?::(\d{2}))?)?/);
  if (m) {
    const [, dd, mm, yyyy, hh = '0', mi = '0', ss = '0'] = m;
    const iso = `${yyyy}-${mm.padStart(2, '0')}-${dd.padStart(2, '0')}T${hh.padStart(2, '0')}:${mi}:${ss}+07:00`;
    const d = new Date(iso);
    return isNaN(d.getTime()) ? null : d.toISOString();
  }
  // ISO / yyyy-mm-dd hh:mm:ss
  const m2 = s.match(/^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{1,2}):(\d{2})(?::(\d{2}))?)?$/);
  if (m2) {
    const [, yyyy, mm, dd, hh = '0', mi = '0', ss = '0'] = m2;
    const iso = `${yyyy}-${mm}-${dd}T${hh.padStart(2, '0')}:${mi}:${ss}+07:00`;
    const d = new Date(iso);
    return isNaN(d.getTime()) ? null : d.toISOString();
  }
  const d = new Date(s);
  return isNaN(d.getTime()) ? null : d.toISOString();
}

export function mapStatusShopee(raw: string): OrderStatus {
  const s = raw.trim().toLowerCase();
  if (['completed', 'complete', 'validated'].includes(s)) return 'Tervalidasi';
  if (['cancelled', 'canceled', 'returned', 'refunded'].includes(s)) return 'Gugur';
  return 'Dipesan';
}
