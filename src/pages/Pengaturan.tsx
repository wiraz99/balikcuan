import { useState, type FormEvent } from 'react';
import type { Ctx } from '../context';
import { supabase } from '../supabaseClient';
import { samarkanNomor } from '../utils';
import { Card } from '../components/ui';

export default function Pengaturan({ ctx }: { ctx: Ctx }) {
  const { profile } = ctx;
  const [nama, setNama] = useState(profile.display_name ?? '');
  const [whatsapp, setWhatsapp] = useState(profile.whatsapp ?? '');
  const [metode, setMetode] = useState<'ShopeePay' | 'Bank'>(profile.payout_method ?? 'ShopeePay');
  const [nomor, setNomor] = useState(profile.payout_number ?? '');
  const [namaPemilik, setNamaPemilik] = useState(profile.payout_name ?? '');
  const [sibuk, setSibuk] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sukses, setSukses] = useState<string | null>(null);

  async function simpan(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSukses(null);
    setSibuk(true);
    const { data, error } = await supabase
      .from('profiles')
      .update({
        display_name: nama.trim() || null,
        whatsapp: whatsapp.trim() || null,
        payout_method: metode,
        payout_number: nomor.trim() || null,
        payout_name: namaPemilik.trim() || null,
      })
      .eq('id', profile.id)
      .select('*')
      .single();
    setSibuk(false);
    if (error) {
      setError('Gagal menyimpan. Coba lagi ya.');
      return;
    }
    ctx.setProfile(data);
    setSukses('Pengaturan tersimpan.');
  }

  return (
    <>
      <h1>Pengaturan</h1>
      <p className="lembut">Profil dan rekening tujuan pencairan komisi.</p>

      <Card>
        <h2>Profil</h2>
        <p className="caption">
          Email: {profile.email ?? '-'} · ID Affiliate: {profile.sub_id}
        </p>
        <form onSubmit={simpan}>
          <label className="field">
            <span>Nama</span>
            <input type="text" value={nama} onChange={(e) => setNama(e.target.value)} placeholder="Nama kamu" />
          </label>
          <label className="field">
            <span>Nomor WhatsApp</span>
            <input
              type="tel"
              value={whatsapp}
              onChange={(e) => setWhatsapp(e.target.value)}
              placeholder="08xxxxxxxxxx"
              inputMode="tel"
            />
          </label>

          <h2 style={{ marginTop: 22 }}>Rekening tujuan pencairan</h2>
          {profile.payout_number && (
            <p className="caption">
              Tersimpan saat ini: {profile.payout_method} {samarkanNomor(profile.payout_number)}
              {profile.payout_name ? ` a.n. ${profile.payout_name}` : ''}
            </p>
          )}
          <label className="field">
            <span>Metode</span>
            <select value={metode} onChange={(e) => setMetode(e.target.value as 'ShopeePay' | 'Bank')}>
              <option value="ShopeePay">ShopeePay</option>
              <option value="Bank">Bank</option>
            </select>
          </label>
          <label className="field">
            <span>{metode === 'ShopeePay' ? 'Nomor ShopeePay' : 'Nomor rekening'}</span>
            <input
              type="text"
              value={nomor}
              onChange={(e) => setNomor(e.target.value)}
              placeholder={metode === 'ShopeePay' ? '08xxxxxxxxxx' : 'Nomor rekening bank'}
              inputMode="numeric"
            />
          </label>
          <label className="field">
            <span>Nama pemilik</span>
            <input
              type="text"
              value={namaPemilik}
              onChange={(e) => setNamaPemilik(e.target.value)}
              placeholder="Nama sesuai rekening / ShopeePay"
            />
          </label>

          {error && <div className="pesan-error">{error}</div>}
          {sukses && <div className="pesan-sukses">{sukses}</div>}
          <button type="submit" className="btn btn-primary btn-block" disabled={sibuk}>
            {sibuk ? 'Menyimpan…' : 'Simpan Pengaturan'}
          </button>
        </form>
      </Card>

      <Card>
        <button
          type="button"
          className="btn btn-bahaya btn-block"
          onClick={() => void supabase.auth.signOut()}
        >
          Keluar
        </button>
      </Card>
    </>
  );
}
