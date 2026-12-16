import { useState, type FormEvent } from 'react';
import type { Ctx } from '../context';
import type { AffiliateLink } from '../types';
import { buatLinkBaru } from '../buatLink';
import { LINK_TYPE_LABEL, parseUrlShopee, deteksiTipeLink, formatRp } from '../utils';
import { Card, PromoKomisi, TombolBuka, TombolSalin } from '../components/ui';
import LinkRow from '../components/LinkRow';
import CekKomisi from '../components/CekKomisi';

export default function BuatLink({ ctx }: { ctx: Ctx }) {
  const { profile, settings, links } = ctx;
  const [url, setUrl] = useState('');
  const [label, setLabel] = useState('');
  const [sibuk, setSibuk] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasil, setHasil] = useState<AffiliateLink | null>(null);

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
              placeholder="Link, atau teks bagikan dari aplikasi Shopee"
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
            <CekKomisi userSharePercent={settings.userSharePercent} teksAwal={url} />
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
