import { useState, type FormEvent } from 'react';
import { LOGO_BALIKCUAN } from '../logo';
import { VERSI_LEGAL } from '../legalVersion';
import { supabase } from '../supabaseClient';
import { PromoKomisi } from '../components/ui';

type Mode = 'masuk' | 'daftar' | 'lupa';

function pesanRamah(err: unknown): string {
  const msg = err instanceof Error ? err.message : String(err);
  const m = msg.toLowerCase();
  if (m.includes('invalid login credentials')) {
    return 'Email atau kata sandi salah. Periksa lagi ya.';
  }
  if (m.includes('already registered') || m.includes('already been registered')) {
    return 'Email ini sudah terdaftar. Coba masuk saja.';
  }
  if (m.includes('email not confirmed')) {
    return 'Email belum dikonfirmasi. Buka email dari BalikCuan lalu klik link konfirmasinya.';
  }
  if (m.includes('password') && (m.includes('6') || m.includes('short') || m.includes('weak'))) {
    return 'Kata sandi minimal 6 karakter.';
  }
  if (m.includes('rate limit') || m.includes('too many')) {
    return 'Terlalu sering mencoba. Tunggu beberapa menit, lalu coba lagi.';
  }
  if (m.includes('failed to fetch') || m.includes('network')) {
    return 'Koneksi bermasalah. Periksa internet kamu, lalu coba lagi.';
  }
  return 'Ada yang salah. Coba lagi sebentar lagi ya.';
}

function alamatHalamanIni(): string {
  return window.location.origin + window.location.pathname;
}

export default function Auth({ modeAwal = 'masuk' }: { modeAwal?: Mode }) {
  const [mode, setMode] = useState<Mode>(modeAwal);
  const [nama, setNama] = useState('');
  const [email, setEmail] = useState('');
  const [sandi, setSandi] = useState('');
  const [sibuk, setSibuk] = useState(false);
  const [setuju, setSetuju] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sukses, setSukses] = useState<string | null>(null);

  function gantiMode(m: Mode) {
    setMode(m);
    setError(null);
    setSukses(null);
  }

  async function kirim(e: FormEvent) {
    e.preventDefault();
    if (mode === 'daftar' && !setuju) { setError('Centang dulu persetujuan Syarat & Ketentuan dan Kebijakan Privasi ya.'); return; }
    setError(null);
    setSukses(null);
    setSibuk(true);
    try {
      if (mode === 'masuk') {
        const { error } = await supabase.auth.signInWithPassword({ email, password: sandi });
        if (error) throw error;
      } else if (mode === 'daftar') {
        const { data, error } = await supabase.auth.signUp({
          email,
          password: sandi,
          options: {
            emailRedirectTo: alamatHalamanIni(),
            data: {
              display_name: nama.trim(),
              // Bukti persetujuan legal: kapan dicentang + versi dokumennya.
              terms_accepted_at: new Date().toISOString(),
              terms_version: VERSI_LEGAL,
            },
          },
        });
        if (error) throw error;
        if (!data.session) {
          setSukses(
            'Pendaftaran diterima. Buka email kamu dan klik link konfirmasi dari BalikCuan, lalu masuk di sini.',
          );
          setMode('masuk');
        }
      } else {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: alamatHalamanIni(),
        });
        if (error) throw error;
        setSukses('Link reset kata sandi sudah dikirim ke email kamu. Buka emailnya ya.');
      }
    } catch (err) {
      setError(pesanRamah(err));
    } finally {
      setSibuk(false);
    }
  }

  return (
    <div className="auth-wrap">
      <div className="auth-kartu">
        <div className="auth-logo">
          <div className="logo">
            <img src={LOGO_BALIKCUAN} alt="" className="logo-img" />Balik<span>Cuan</span>
          </div>
          <p className="lembut">Buat link Shopee, bagikan, komisinya balik ke kamu.</p>
          <PromoKomisi persen={80} />
        </div>
        <section className="card">
          <h2>
            {mode === 'masuk' && 'Masuk'}
            {mode === 'daftar' && 'Daftar'}
            {mode === 'lupa' && 'Lupa kata sandi'}
          </h2>
          {error && <div className="pesan-error">{error}</div>}
          {sukses && <div className="pesan-sukses">{sukses}</div>}
          <form onSubmit={kirim}>
            {mode === 'daftar' && (
              <label className="field">
                <span>Nama</span>
                <input
                  type="text"
                  value={nama}
                  onChange={(e) => setNama(e.target.value)}
                  placeholder="Nama kamu"
                  autoComplete="name"
                  required
                />
              </label>
            )}
            <label className="field">
              <span>Email</span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="email@contoh.com"
                autoComplete="email"
                required
              />
            </label>
            {mode !== 'lupa' && (
              <label className="field">
                <span>Kata sandi</span>
                <input
                  type="password"
                  value={sandi}
                  onChange={(e) => setSandi(e.target.value)}
                  placeholder="Minimal 10 karakter"
                  autoComplete={mode === 'daftar' ? 'new-password' : 'current-password'}
                  required
                  minLength={10}
                />
              </label>
            )}
            {mode === 'daftar' && (
              <label style={{ display: 'flex', gap: 10, alignItems: 'flex-start', margin: '4px 0 14px', fontSize: 14, lineHeight: 1.5, cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={setuju}
                  onChange={(e) => setSetuju(e.target.checked)}
                  style={{ width: 20, height: 20, marginTop: 1, accentColor: '#ee4d2d', flexShrink: 0 }}
                />
                <span>Saya menyetujui <a href="/syarat" target="_blank" rel="noreferrer">Syarat &amp; Ketentuan</a> dan <a href="/privasi" target="_blank" rel="noreferrer">Kebijakan Privasi</a> BalikCuan.</span>
              </label>
            )}
            <button type="submit" className="btn btn-primary btn-block" disabled={sibuk || (mode === 'daftar' && !setuju)}>
              {sibuk
                ? 'Memproses…'
                : mode === 'masuk'
                  ? 'Masuk'
                  : mode === 'daftar'
                    ? 'Daftar'
                    : 'Kirim link reset'}
            </button>
          </form>
          <div className="tengah" style={{ marginTop: 10 }}>
            {mode === 'masuk' && (
              <>
                <button type="button" className="link-btn" onClick={() => gantiMode('daftar')}>
                  Belum punya akun? Daftar
                </button>
                <br />
                <button type="button" className="link-btn" onClick={() => gantiMode('lupa')}>
                  Lupa kata sandi?
                </button>
              </>
            )}
            {mode !== 'masuk' && (
              <button type="button" className="link-btn" onClick={() => gantiMode('masuk')}>
                Sudah punya akun? Masuk
              </button>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
