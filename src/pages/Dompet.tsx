import { useState, type FormEvent } from 'react';
import type { Ctx } from '../context';
import { supabase } from '../supabaseClient';
import { formatRp, formatTanggal, samarkanNomor } from '../utils';
import { Card, PayoutBadge, ProgressPenarikan } from '../components/ui';

export default function Dompet({ ctx }: { ctx: Ctx }) {
  const { profile, settings, wallet, payouts } = ctx;
  const [jumlah, setJumlah] = useState('');
  const [sibuk, setSibuk] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sukses, setSukses] = useState<string | null>(null);

  const rekeningLengkap = Boolean(profile.payout_method && profile.payout_number);
  const kurang = Math.max(0, settings.payoutThreshold - wallet.bisaDitarik);

  async function ajukan(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSukses(null);
    const nilai = Number(jumlah.replace(/[^\d]/g, ''));
    if (!rekeningLengkap) {
      setError('Lengkapi dulu rekening tujuan di tab Pengaturan ya.');
      return;
    }
    if (!nilai || nilai < settings.payoutThreshold) {
      setError(`Minimal penarikan ${formatRp(settings.payoutThreshold)}.`);
      return;
    }
    if (nilai > wallet.bisaDitarik) {
      setError(`Saldo yang bisa ditarik hanya ${formatRp(wallet.bisaDitarik)}.`);
      return;
    }
    setSibuk(true);
    const { error } = await supabase.from('payouts').insert({
      user_id: profile.id,
      amount: nilai,
      method: profile.payout_method,
      destination_number: profile.payout_number,
      destination_name: profile.payout_name,
    });
    setSibuk(false);
    if (error) {
      setError('Pengajuan gagal terkirim. Coba lagi ya.');
      return;
    }
    setJumlah('');
    setSukses('Pengajuan penarikan terkirim. Admin akan memproses dan mentransfernya manual.');
    await ctx.muatUlang();
  }

  return (
    <>
      <h1>Dompet</h1>
      <p className="lembut">
        Komisi kamu, dari estimasi sampai bisa ditarik. Kamu menerima{' '}
        {settings.userSharePercent}% dari komisi Shopee, sisanya fee platform.
      </p>

      <div className="angka-grid">
        <div className="angka-kartu">
          <div className="angka-label">Komisi estimasi</div>
          <div className="angka-nilai">{formatRp(wallet.estimasi)}</div>
        </div>
        <div className="angka-kartu">
          <div className="angka-label">Tervalidasi</div>
          <div className="angka-nilai">{formatRp(wallet.tervalidasi)}</div>
        </div>
        <div className="angka-kartu">
          <div className="angka-label">Bisa ditarik</div>
          <div className="angka-nilai oranye">{formatRp(wallet.bisaDitarik)}</div>
        </div>
      </div>

      <Card>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
          <span className="tebal">Minimal penarikan</span>
          <span className="lembut">
            {formatRp(wallet.bisaDitarik)} / {formatRp(settings.payoutThreshold)}
          </span>
        </div>
        <ProgressPenarikan sekarang={wallet.bisaDitarik} target={settings.payoutThreshold} />
        <p className="caption" style={{ margin: 0 }}>
          {kurang > 0
            ? `Kurang ${formatRp(kurang)} lagi. Komisi estimasi baru bisa ditarik setelah dikonfirmasi Shopee.`
            : 'Saldo cukup. Ajukan penarikan di bawah ini.'}
        </p>
      </Card>

      <Card>
        <h2>Ajukan penarikan</h2>
        {!rekeningLengkap ? (
          <>
            <p className="lembut">
              Rekening tujuan belum diisi. Isi dulu supaya komisi bisa ditransfer ke kamu.
            </p>
            <button
              type="button"
              className="btn btn-primary btn-block"
              onClick={() => ctx.setTab('pengaturan')}
            >
              Lengkapi Rekening
            </button>
          </>
        ) : (
          <form onSubmit={ajukan}>
            <p className="caption">
              Tujuan: {profile.payout_method} {samarkanNomor(profile.payout_number)}
              {profile.payout_name ? ` a.n. ${profile.payout_name}` : ''}
            </p>
            <label className="field">
              <span>Jumlah penarikan (Rp)</span>
              <input
                type="text"
                inputMode="numeric"
                value={jumlah}
                onChange={(e) => setJumlah(e.target.value)}
                placeholder={String(settings.payoutThreshold)}
                required
              />
            </label>
            {error && <div className="pesan-error">{error}</div>}
            {sukses && <div className="pesan-sukses">{sukses}</div>}
            <button type="submit" className="btn btn-primary btn-block" disabled={sibuk}>
              {sibuk ? 'Mengirim…' : 'Ajukan Penarikan'}
            </button>
          </form>
        )}
      </Card>

      <Card>
        <h2>Riwayat penarikan</h2>
        {payouts.length === 0 ? (
          <p className="lembut" style={{ margin: 0 }}>
            Belum pernah mengajukan penarikan.
          </p>
        ) : (
          payouts.map((p) => (
            <div className="baris" key={p.id}>
              <div className="baris-utama">
                <div className="baris-judul">{formatRp(p.amount)}</div>
                <div className="baris-sub">
                  {formatTanggal(p.requested_at)}
                  {p.method ? ` · ${p.method} ${samarkanNomor(p.destination_number)}` : ''}
                  {p.status === 'Ditransfer' && p.paid_at
                    ? ` · ditransfer ${formatTanggal(p.paid_at)}`
                    : ''}
                  {p.admin_note ? ` · ${p.admin_note}` : ''}
                </div>
              </div>
              <PayoutBadge status={p.status} />
            </div>
          ))
        )}
      </Card>
    </>
  );
}
