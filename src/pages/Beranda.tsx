import { useState, type FormEvent } from 'react';
import type { Ctx } from '../context';
import type { AffiliateLink } from '../types';
import { buatLinkBaru } from '../buatLink';
import { formatRp, parseUrlShopee } from '../utils';
import { Card, ProgressPenarikan, PromoKomisi, TombolBuka, TombolSalin } from '../components/ui';
import LinkRow from '../components/LinkRow';
import CekKomisi from '../components/CekKomisi';

export default function Beranda({ ctx }: { ctx: Ctx }) {
  const { profile, settings, links, wallet } = ctx;
  const [url, setUrl] = useState('');
  const [sibuk, setSibuk] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasil, setHasil] = useState<AffiliateLink | null>(null);

  const rekeningBelumLengkap = !profile.payout_method || !profile.payout_number;
  const kurang = Math.max(0, settings.payoutThreshold - wallet.bisaDitarik);

  async function kirim(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setHasil(null);
    setSibuk(true);
    try {
      const link = await buatLinkBaru(profile, settings, links, url, '');
      setHasil(link);
      setUrl('');
      await ctx.muatUlang();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal membuat link. Coba lagi ya.');
    } finally {
      setSibuk(false);
    }
  }

  return (
    <>
      <h1>Halo{profile.display_name ? `, ${profile.display_name}` : ''} 👋</h1>
      <p className="lembut">Tempel link Shopee, bagikan, komisinya balik ke kamu.</p>
      <PromoKomisi persen={settings.userSharePercent} />

      {rekeningBelumLengkap && (
        <button type="button" className="banner" onClick={() => ctx.setTab('pengaturan')}>
          Lengkapi rekening agar komisi bisa dicairkan →
        </button>
      )}

      <Card>
        <form onSubmit={kirim}>
          <label className="field">
            <span>Tempel link Shopee di sini</span>
            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="Link, atau teks bagikan dari aplikasi Shopee"
              inputMode="url"
              required
            />
          </label>
          {url.trim() === '' && (
            <p className="caption" style={{ marginTop: -6, marginBottom: 12 }}>
              Tips: tempel teks bagikan dari aplikasi Shopee (Bagikan → Salin tautan), nama
              produk dan harganya terbaca otomatis.
            </p>
          )}
          {url.trim() !== '' && parseUrlShopee(url) && (
            <CekKomisi userSharePercent={settings.userSharePercent} teksAwal={url} />
          )}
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
          </div>
        )}
      </Card>

      <div className="angka-grid">
        <div className="angka-kartu">
          <div className="angka-label">Komisi estimasi</div>
          <div className="angka-nilai">{formatRp(wallet.estimasi)}</div>
        </div>
        <div className="angka-kartu">
          <div className="angka-label">Bisa ditarik</div>
          <div className="angka-nilai oranye">{formatRp(wallet.bisaDitarik)}</div>
        </div>
        <div className="angka-kartu">
          <div className="angka-label">Total order</div>
          <div className="angka-nilai">{wallet.totalOrder}</div>
        </div>
      </div>

      <Card>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
          <span className="tebal">Menuju bisa ditarik</span>
          <span className="lembut">
            {formatRp(wallet.bisaDitarik)} / {formatRp(settings.payoutThreshold)}
          </span>
        </div>
        <ProgressPenarikan sekarang={wallet.bisaDitarik} target={settings.payoutThreshold} />
        <p className="caption" style={{ margin: 0 }}>
          {kurang > 0
            ? `Kurang ${formatRp(kurang)} lagi untuk bisa mengajukan penarikan.`
            : 'Saldo kamu sudah cukup untuk diajukan penarikan di tab Dompet.'}
        </p>
      </Card>

      <Card>
        <h2>Link terakhir</h2>
        {links.length === 0 ? (
          <p className="lembut" style={{ margin: 0 }}>
            Belum ada link. Buat link pertamamu di atas, lalu bagikan ke teman atau media sosial.
          </p>
        ) : (
          links
            .slice(0, 3)
            .map((l) => (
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
