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
  const [persenXtra, setPersenXtra] = useState(0);
  const [elektronik, setElektronik] = useState(false);
  const [badge, setBadge] = useState<'belum' | 'mall' | 'starplus' | 'star' | 'supermarket' | 'biasa'>('belum');
  const [adaXtra, setAdaXtra] = useState<'belum' | 'ya' | 'tidak'>('belum');
  const layakKomisi = badge !== 'belum' && badge !== 'biasa';
  const hargaNum = Number(harga.replace(/[^\d]/g, ''));
  const komisiDasar = Math.min(hargaNum * (elektronik ? 0.5 : 1.5) / 100, 10000);
  const estimasiTotal = komisiDasar + hargaNum * persenXtra / 100;
  const setelahBiaya = (n: number) => n - Math.min(n * 0.005, 20000);
  const jatahDasar = setelahBiaya(komisiDasar) * settings.userSharePercent / 100;
  const jatahTotal = setelahBiaya(estimasiTotal) * settings.userSharePercent / 100;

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
              <p className="tebal" style={{ margin: '0 0 4px' }}>💰 Cek komisi link ini</p>
              <p className="caption" style={{ margin: '0 0 12px' }}>Jawab 3 hal yang terlihat di halaman produk Shopee-nya:</p>
              <label className="field" style={{ marginBottom: 10 }}>
                <span>1. Badge toko di halaman produk</span>
                <select value={badge} onChange={(e) => setBadge(e.target.value as typeof badge)}>
                  <option value="belum">— Pilih badge toko —</option>
                  <option value="mall">ShopeeMall</option>
                  <option value="starplus">Star+</option>
                  <option value="star">Star Seller</option>
                  <option value="supermarket">Shopee Supermarket</option>
                  <option value="biasa">Tidak ada badge / toko biasa</option>
                </select>
              </label>
              {badge === 'biasa' && (
                <p className="verdict-tidak">❌ Kemungkinan besar link ini <strong>TIDAK memberi komisi</strong>. Menurut aturan Shopee, komisi hanya untuk produk non-digital dari toko Mall, Star+, Star, atau Supermarket. Link-nya tetap bisa dibuat, tapi jangan berharap kembalian dari produk ini.</p>
              )}
              {layakKomisi && (
                <>
                  <p className="verdict-ya">✅ Link ini <strong>berpotensi memberi komisi</strong> — tokonya memenuhi syarat Shopee.</p>
                  <label className="field" style={{ marginBottom: 10 }}>
                    <span>2. Ada tanda Komisi XTRA di produknya?</span>
                    <select value={adaXtra} onChange={(e) => setAdaXtra(e.target.value as typeof adaXtra)}>
                      <option value="belum">— Pilih —</option>
                      <option value="ya">Ya, ada tanda Komisi XTRA</option>
                      <option value="tidak">Tidak ada</option>
                    </select>
                  </label>
                  <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                    <label className="field" style={{ flex: '1 1 160px', marginBottom: 8 }}>
                      <span>3. Harga produk (Rp)</span>
                      <input type="text" inputMode="numeric" value={harga}
                        onChange={(e) => setHarga(e.target.value)} placeholder="Contoh: 150000" />
                    </label>
                    <label className="field" style={{ flex: '1 1 140px', marginBottom: 8 }}>
                      <span>Kategori produk</span>
                      <select value={elektronik ? 'elektronik' : 'umum'} onChange={(e) => setElektronik(e.target.value === 'elektronik')}>
                        <option value="umum">Umum (dasar 1,5%)</option>
                        <option value="elektronik">Elektronik/HP/fotografi (0,5%)</option>
                      </select>
                    </label>
                    {adaXtra === 'ya' && (
                      <label className="field" style={{ flex: '1 1 140px', marginBottom: 8 }}>
                        <span>Persen XTRA (dari Rincian Komisi)</span>
                        <input type="number" min={0} max={50} step={0.5} value={persenXtra}
                          onChange={(e) => setPersenXtra(Math.max(0, Number(e.target.value) || 0))}
                          placeholder="Contoh: 8" />
                      </label>
                    )}
                  </div>
                  {hargaNum > 0 ? (
                    <p style={{ margin: 0 }}>
                      Perkiraan jatah kamu ({settings.userSharePercent}%) per penjualan:{' '}
                      <strong className="oranye">{formatRp(jatahDasar)}</strong>
                      {adaXtra === 'ya' && persenXtra > 0 && <> sampai <strong className="oranye">{formatRp(jatahTotal)}</strong> (termasuk XTRA {persenXtra}%)</>}
                      {adaXtra === 'belum' && <> — bisa lebih besar kalau produknya ada Komisi XTRA</>}.
                    </p>
                  ) : (
                    <p className="caption" style={{ margin: 0 }}>Isi harga produknya, perkiraan jatahmu langsung muncul di sini.</p>
                  )}
                </>
              )}
              <p className="caption" style={{ margin: '8px 0 0' }}>
                Disclaimer: ini perkiraan berdasarkan skema resmi Shopee (komisi dasar 1,5%, elektronik 0,5%, maks. Rp10.000/pesanan, dikurangi biaya layanan 0,5%). Persen XTRA ditetapkan penjual dan bisa berubah. Angka final mengikuti validasi Shopee setelah pesanan selesai.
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
