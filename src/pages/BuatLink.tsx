import { useState, type FormEvent } from 'react';
import type { Ctx } from '../context';
import type { AffiliateLink } from '../types';
import { buatLinkBaru } from '../buatLink';
import { LINK_TYPE_LABEL, parseUrlShopee, deteksiTipeLink, formatRp } from '../utils';
import { Card, PromoKomisi, TombolBuka, TombolSalin } from '../components/ui';
import LinkRow from '../components/LinkRow';

export default function BuatLink({ ctx }: { ctx: Ctx }) {
  const { profile, settings, links } = ctx;
  const [url, setUrl] = useState('');
  const [label, setLabel] = useState('');
  const [sibuk, setSibuk] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasil, setHasil] = useState<AffiliateLink | null>(null);
  const [harga, setHarga] = useState('');
  const [persenKomisi, setPersenKomisi] = useState(4);
  const hargaNum = Number(harga.replace(/[^\d]/g, ''));
  const estimasiTotal = hargaNum * persenKomisi / 100;
  const estimasiKamu = estimasiTotal * settings.userSharePercent / 100;

  const terdeteksi = url.trim() ? parseUrlShopee(url) : null;

  async function kirim(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setHasil(null);
    setSibuk(true);
    try {
      const link = await buatLinkBaru(profile, settings, links, url, label);
      setHasil(link);
      setUrl('');
      setLabel('');
      await ctx.muatUlang();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal membuat link. Coba lagi ya.');
    } finally {
      setSibuk(false);
    }
  }

  return (
    <>
      <h1>Buat Link</h1>
      <p className="lembut">
        Tempel link produk, toko, atau campaign Shopee. Jenisnya kami kenali otomatis.
      </p>
      <PromoKomisi persen={settings.userSharePercent} />

      <Card>
        <form onSubmit={kirim}>
          <label className="field">
            <span>Link Shopee</span>
            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://shopee.co.id/…"
              inputMode="url"
              required
            />
          </label>
          {url.trim() !== '' && (
            <p className="caption" style={{ marginTop: -6, marginBottom: 12 }}>
              {terdeteksi
                ? `Terdeteksi: link ${LINK_TYPE_LABEL[deteksiTipeLink(terdeteksi)]}`
                : 'Link ini sepertinya bukan link Shopee.'}
            </p>
          )}

          {terdeteksi && (
            <div className="cek-komisi">
              <p className="tebal" style={{ margin: '0 0 8px' }}>💰 Cek estimasi komisi</p>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <label className="field" style={{ flex: '1 1 160px', marginBottom: 8 }}>
                  <span>Harga produk (Rp)</span>
                  <input type="text" inputMode="numeric" value={harga}
                    onChange={(e) => setHarga(e.target.value)} placeholder="Contoh: 150000" />
                </label>
                <label className="field" style={{ flex: '1 1 140px', marginBottom: 8 }}>
                  <span>Komisi Shopee</span>
                  <select value={persenKomisi} onChange={(e) => setPersenKomisi(Number(e.target.value))}>
                    <option value={2}>2% (umum)</option>
                    <option value={3}>3%</option>
                    <option value={4}>4% (maks. reguler)</option>
                    <option value={5}>5% (+ XTRA)</option>
                    <option value={8}>8% (+ XTRA)</option>
                    <option value={10}>10% (+ XTRA besar)</option>
                  </select>
                </label>
              </div>
              {hargaNum > 0 ? (
                <p style={{ margin: 0 }}>
                  Estimasi komisi Shopee <strong>{formatRp(estimasiTotal)}</strong> → jatah kamu ({settings.userSharePercent}%) sekitar{' '}
                  <strong className="oranye">{formatRp(estimasiKamu)}</strong> per penjualan.
                </p>
              ) : (
                <p className="caption" style={{ margin: 0 }}>Isi harga produknya, estimasi komisimu langsung muncul di sini.</p>
              )}
              <p className="caption" style={{ margin: '6px 0 0' }}>
                Estimasi saja ya — persen komisi tiap produk/toko berbeda (ada Komisi XTRA dari penjual), angka final mengikuti validasi Shopee.
              </p>
            </div>
          )}
          <details className="lanjutan">
            <summary>Opsi lanjutan ▾</summary>
            <label className="field">
              <span>Label link (opsional)</span>
              <input
                type="text"
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                placeholder="Contoh: Instagram, WA grup"
                maxLength={60}
              />
              <small>Label cuma buat penanda di riwayatmu, tidak mengubah link-nya.</small>
            </label>
          </details>
          {error && <div className="pesan-error">{error}</div>}
          <button type="submit" className="btn btn-primary btn-block" disabled={sibuk}>
            {sibuk ? 'Membuat link…' : 'Buat Link'}
          </button>
        </form>

        {hasil && (
          <div style={{ marginTop: 16 }}>
            <p className="tebal">Link kamu jadi 🎉</p>
            <div className="hasil-link">{hasil.generated_url}</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <TombolBuka url={hasil.generated_url} label="Buka Link" />
              <TombolSalin teks={hasil.generated_url} label="Salin Link" besar toast={ctx.toast} />
            </div>
            <p className="caption" style={{ marginTop: 10, marginBottom: 0 }}>
              Bagikan link ini. Kalau ada yang belanja lewat link ini, komisinya tercatat atas
              namamu.
            </p>
          </div>
        )}
      </Card>

      <Card>
        <h2>Riwayat link</h2>
        {links.length === 0 ? (
          <p className="lembut" style={{ margin: 0 }}>
            Belum ada link. Link yang kamu buat akan muncul di sini.
          </p>
        ) : (
          links.map((l) => (
            <LinkRow
              key={l.id}
              link={l}
              toast={ctx.toast}
              userSharePercent={settings.userSharePercent}
            />
          ))
        )}
      </Card>
    </>
  );
}
