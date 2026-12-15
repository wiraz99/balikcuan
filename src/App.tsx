import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { LOGO_BALIKCUAN } from './logo';
import type { Session } from '@supabase/supabase-js';
import { supabase } from './supabaseClient';
import type { Ctx, Tab } from './context';
import type { AffiliateLink, AppSettings, Conversion, Payout, Profile } from './types';
import { ambilAtauBuatProfil, ambilConversions, ambilLinks, ambilPayouts, ambilSettings } from './data';
import { hitungDompet } from './utils';
import Auth from './pages/Auth';
import Beranda from './pages/Beranda';
import BuatLink from './pages/BuatLink';
import Pesanan from './pages/Pesanan';
import Dompet from './pages/Dompet';
import Pengaturan from './pages/Pengaturan';
import Admin from './pages/Admin';
import Landing from './pages/Landing';
import { Syarat, Privasi } from './pages/Legal';

type Layar =
  | 'memuat'
  | 'landing'
  | 'auth'
  | 'app'
  | 'callback-proses'
  | 'callback-sukses'
  | 'callback-gagal'
  | 'recovery';

const TABS: { key: Tab; label: string; ikon: string }[] = [
  { key: 'beranda', label: 'Beranda', ikon: '⌂' },
  { key: 'buat', label: 'Buat Link', ikon: '🔗' },
  { key: 'pesanan', label: 'Pesanan', ikon: '🧾' },
  { key: 'dompet', label: 'Dompet', ikon: '👛' },
  { key: 'pengaturan', label: 'Pengaturan', ikon: '⚙' },
];

function bersihkanUrl() {
  window.history.replaceState(null, '', window.location.pathname);
}

export default function App() {
  if (window.location.pathname === '/syarat') return <Syarat />;
  if (window.location.pathname === '/privasi') return <Privasi />;
  const [layar, setLayar] = useState<Layar>('memuat');
  const [pesanCallback, setPesanCallback] = useState('');
  const [session, setSession] = useState<Session | null>(null);
  const [modeAuth, setModeAuth] = useState<'masuk' | 'daftar'>('daftar');
  const [profile, setProfile] = useState<Profile | null>(null);
  const [settings, setSettings] = useState<AppSettings>({
    affiliateId: '',
    userSharePercent: 80,
    payoutThreshold: 10000,
    rateLimitPerHour: 20,
  });
  const [links, setLinks] = useState<AffiliateLink[]>([]);
  const [conversions, setConversions] = useState<Conversion[]>([]);
  const [payouts, setPayouts] = useState<Payout[]>([]);
  const [tab, setTab] = useState<Tab>('beranda');
  const [modeAdmin, setModeAdmin] = useState(false);
  const [menuTerbuka, setMenuTerbuka] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [errorMuat, setErrorMuat] = useState<string | null>(null);
  const callbackDitangani = useRef(false);
  const toastTimer = useRef<number | undefined>(undefined);

  const toast = useCallback((msg: string) => {
    setToastMsg(msg);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToastMsg(null), 3200);
  }, []);

  // ---------- Callback email (konfirmasi / reset) ----------
  useEffect(() => {
    if (callbackDitangani.current) return;
    callbackDitangani.current = true;

    const hash = new URLSearchParams(window.location.hash.replace(/^#/, ''));
    const query = new URLSearchParams(window.location.search);
    const errorCode = hash.get('error_code') || query.get('error_code') || '';
    const errorDesc =
      hash.get('error_description') || query.get('error_description') || hash.get('error') || query.get('error') || '';

    if (errorCode || errorDesc) {
      bersihkanUrl();
      setPesanCallback(
        errorCode === 'otp_expired' || /expired/i.test(errorDesc)
          ? 'Link-nya sudah kedaluwarsa. Minta link baru dari halaman masuk (daftar ulang atau lupa kata sandi).'
          : 'Link-nya tidak valid atau sudah pernah dipakai. Coba masuk, atau minta link baru.',
      );
      setLayar('callback-gagal');
      return;
    }

    const code = query.get('code');
    if (code) {
      setLayar('callback-proses');
      supabase.auth
        .exchangeCodeForSession(code)
        .then(({ error }) => {
          bersihkanUrl();
          if (error) {
            setPesanCallback('Link-nya tidak valid atau sudah kedaluwarsa. Coba masuk, atau minta link baru.');
            setLayar('callback-gagal');
          } else {
            setLayar('callback-sukses');
          }
        })
        .catch(() => {
          bersihkanUrl();
          setPesanCallback('Link-nya tidak valid atau sudah kedaluwarsa. Coba masuk, atau minta link baru.');
          setLayar('callback-gagal');
        });
      return;
    }

    const accessToken = hash.get('access_token');
    const type = hash.get('type');
    if (accessToken) {
      setLayar('callback-proses');
      // supabase-js memproses token di hash secara otomatis; tunggu sesinya.
      let selesai = false;
      const { data: sub } = supabase.auth.onAuthStateChange((event, sess) => {
        if (selesai) return;
        if (event === 'PASSWORD_RECOVERY' || (sess && type === 'recovery')) {
          selesai = true;
          bersihkanUrl();
          setLayar('recovery');
          sub.subscription.unsubscribe();
        } else if (sess) {
          selesai = true;
          bersihkanUrl();
          setLayar('callback-sukses');
          sub.subscription.unsubscribe();
        }
      });
      window.setTimeout(() => {
        if (selesai) return;
        selesai = true;
        sub.subscription.unsubscribe();
        bersihkanUrl();
        setPesanCallback('Link-nya tidak valid atau sudah kedaluwarsa. Coba masuk, atau minta link baru.');
        setLayar('callback-gagal');
      }, 5000);
    }
  }, []);

  // ---------- Sesi ----------
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setLayar((prev) =>
        prev === 'memuat' ? (data.session ? 'app' : 'landing') : prev,
      );
    });
    const { data: sub } = supabase.auth.onAuthStateChange((event, sess) => {
      setSession(sess);
      if (event === 'PASSWORD_RECOVERY') {
        setLayar('recovery');
      } else if (event === 'SIGNED_OUT') {
        setProfile(null);
        setModeAdmin(false);
        setLayar('landing');
      } else if (event === 'SIGNED_IN') {
        setLayar((prev) =>
          prev === 'auth' || prev === 'landing' || prev === 'memuat' ? 'app' : prev,
        );
      }
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  // ---------- Muat data ----------
  const muatSemua = useCallback(async (sess: Session) => {
    const profil = await ambilAtauBuatProfil(sess.user);
    setProfile(profil);
    // allSettled: satu request yang tersendat tidak menggagalkan semuanya.
    const [st, lk, cv, py] = await Promise.allSettled([
      ambilSettings(),
      ambilLinks(profil.id),
      ambilConversions(profil.id),
      ambilPayouts(profil.id),
    ]);
    if (st.status === 'fulfilled') setSettings(st.value);
    if (lk.status === 'fulfilled') setLinks(lk.value);
    if (cv.status === 'fulfilled') setConversions(cv.value);
    if (py.status === 'fulfilled') setPayouts(py.value);
    const gagal = [st, lk, cv, py].filter((r) => r.status === 'rejected');
    if (gagal.length === 4) {
      throw (gagal[0] as PromiseRejectedResult).reason;
    }
    if (gagal.length > 0) {
      console.warn('Sebagian data gagal dimuat:', gagal);
    }
  }, []);

  useEffect(() => {
    if (layar !== 'app' || !session) return;
    setErrorMuat(null);
    let batal = false;
    (async () => {
      try {
        await muatSemua(session);
      } catch {
        // Satu kali coba lagi: kegagalan sesaat (token refresh / jaringan)
        // tidak perlu langsung jadi alert merah.
        await new Promise((r) => setTimeout(r, 1500));
        if (batal) return;
        try {
          await muatSemua(session);
        } catch (e) {
          if (batal) return;
          const detail =
            e instanceof Error ? e.message : 'kesalahan tidak dikenal';
          setErrorMuat(
            `Gagal memuat data. Periksa koneksi, lalu muat ulang halaman. (${detail})`,
          );
        }
      }
    })();
    return () => {
      batal = true;
    };
  }, [layar, session?.user?.id, muatSemua]); // eslint-disable-line react-hooks/exhaustive-deps

  const muatUlang = useCallback(async () => {
    if (!session) return;
    await muatSemua(session);
  }, [session, muatSemua]);

  const wallet = useMemo(
    () => hitungDompet(conversions, payouts, settings.userSharePercent),
    [conversions, payouts, settings.userSharePercent],
  );

  // ---------- Layar khusus ----------
  if (layar === 'callback-proses') {
    return (
      <div className="auth-wrap">
        <div className="auth-kartu tengah">
          <div className="logo" style={{ fontSize: 30, marginBottom: 14 }}>
            <img src={LOGO_BALIKCUAN} alt="" className="logo-img" />Balik<span>Cuan</span>
          </div>
          <p className="tebal" style={{ fontSize: 17 }}>Memproses konfirmasi email…</p>
          <p className="lembut">Sebentar ya, jangan tutup halaman ini.</p>
        </div>
      </div>
    );
  }

  if (layar === 'callback-sukses') {
    return (
      <div className="auth-wrap">
        <div className="auth-kartu">
          <section className="card tengah">
            <p style={{ fontSize: 40, margin: '6px 0' }}>🎉</p>
            <h1>Email berhasil dikonfirmasi</h1>
            <p className="lembut">Akun kamu sudah aktif. Yuk mulai buat link pertamamu.</p>
            <button
              type="button"
              className="btn btn-primary btn-block"
              onClick={() => setLayar(session ? 'app' : 'auth')}
            >
              Masuk
            </button>
          </section>
        </div>
      </div>
    );
  }

  if (layar === 'callback-gagal') {
    return (
      <div className="auth-wrap">
        <div className="auth-kartu">
          <section className="card tengah">
            <p style={{ fontSize: 40, margin: '6px 0' }}>😕</p>
            <h1>Konfirmasi gagal</h1>
            <p className="lembut">{pesanCallback}</p>
            <button
              type="button"
              className="btn btn-primary btn-block"
              onClick={() => setLayar(session ? 'app' : 'auth')}
            >
              Ke Halaman Masuk
            </button>
          </section>
        </div>
      </div>
    );
  }

  if (layar === 'recovery') {
    return <FormKataSandiBaru selesai={() => setLayar(session ? 'app' : 'auth')} />;
  }

  if (layar === 'memuat') {
    return (
      <div className="auth-wrap">
        <div className="auth-kartu tengah">
          <div className="logo" style={{ fontSize: 30, marginBottom: 10 }}>
            <img src={LOGO_BALIKCUAN} alt="" className="logo-img" />Balik<span>Cuan</span>
          </div>
          <p className="lembut">Memuat…</p>
        </div>
      </div>
    );
  }

  if (layar === 'landing' && !session) {
    return (
      <Landing
        onDaftar={() => {
          setModeAuth('daftar');
          setLayar('auth');
        }}
        onMasuk={() => {
          setModeAuth('masuk');
          setLayar('auth');
        }}
      />
    );
  }

  if (layar === 'auth' || !session) {
    return <Auth modeAwal={modeAuth} />;
  }

  if (!profile) {
    return (
      <div className="auth-wrap">
        <div className="auth-kartu tengah">
          <div className="logo" style={{ fontSize: 30, marginBottom: 10 }}>
            <img src={LOGO_BALIKCUAN} alt="" className="logo-img" />Balik<span>Cuan</span>
          </div>
          {errorMuat ? (
            <>
              <div className="pesan-error">{errorMuat}</div>
              <button type="button" className="btn btn-primary btn-block" onClick={() => window.location.reload()}>
                Muat Ulang
              </button>
            </>
          ) : (
            <p className="lembut">Menyiapkan akun kamu…</p>
          )}
        </div>
      </div>
    );
  }

  const ctx: Ctx = {
    profile,
    settings,
    links,
    conversions,
    payouts,
    wallet,
    muatUlang,
    setTab,
    toast,
    setProfile,
  };

  return (
    <div className="shell">
      <header className="topbar">
        <div className="topbar-isi">
          <div className="logo">
            <img src={LOGO_BALIKCUAN} alt="" className="logo-img" />Balik<span>Cuan</span>
          </div>
          <div className="profil-menu">
            <button
              type="button"
              className="profil-btn"
              onClick={() => setMenuTerbuka((v) => !v)}
              aria-expanded={menuTerbuka}
            >
              {profile.display_name || profile.email || 'Akun'} ▾
            </button>
            {menuTerbuka && (
              <div className="profil-dropdown">
                <div className="kepala">
                  <div className="tebal">{profile.display_name || '-'}</div>
                  <small>
                    {profile.email} · ID Affiliate: {profile.sub_id}
                  </small>
                </div>
                {profile.is_admin && (
                  <button
                    type="button"
                    onClick={() => {
                      setModeAdmin((v) => !v);
                      setMenuTerbuka(false);
                    }}
                  >
                    {modeAdmin ? '← Kembali ke halaman user' : 'Halaman Admin'}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setMenuTerbuka(false);
                    void supabase.auth.signOut();
                  }}
                >
                  Keluar
                </button>
              </div>
            )}
          </div>
        </div>
        {!modeAdmin && (
          <nav className="tab-atas" aria-label="Navigasi utama">
            {TABS.map((t) => (
              <button
                key={t.key}
                type="button"
                className={tab === t.key ? 'aktif' : ''}
                onClick={() => setTab(t.key)}
              >
                {t.label}
              </button>
            ))}
          </nav>
        )}
      </header>

      <main className="konten">
        {errorMuat && <div className="pesan-error">{errorMuat}</div>}
        {modeAdmin && profile.is_admin ? (
          <Admin ctx={ctx} />
        ) : (
          <>
            {tab === 'beranda' && <Beranda ctx={ctx} />}
            {tab === 'buat' && <BuatLink ctx={ctx} />}
            {tab === 'pesanan' && <Pesanan ctx={ctx} />}
            {tab === 'dompet' && <Dompet ctx={ctx} />}
            {tab === 'pengaturan' && <Pengaturan ctx={ctx} />}
          </>
        )}
      </main>

      {!modeAdmin && (
        <nav className="nav-bawah" aria-label="Navigasi utama">
          {TABS.map((t) => (
            <button
              key={t.key}
              type="button"
              className={tab === t.key ? 'aktif' : ''}
              onClick={() => setTab(t.key)}
            >
              <span className="nav-ikon" aria-hidden="true">{t.ikon}</span>
              {t.label}
            </button>
          ))}
        </nav>
      )}

      {toastMsg && <div className="toast">{toastMsg}</div>}
    </div>
  );
}

function FormKataSandiBaru({ selesai }: { selesai: () => void }) {
  const [sandi, setSandi] = useState('');
  const [ulang, setUlang] = useState('');
  const [sibuk, setSibuk] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function kirim(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (sandi.length < 6) {
      setError('Kata sandi minimal 6 karakter.');
      return;
    }
    if (sandi !== ulang) {
      setError('Kata sandi tidak sama. Periksa lagi ya.');
      return;
    }
    setSibuk(true);
    const { error } = await supabase.auth.updateUser({ password: sandi });
    setSibuk(false);
    if (error) {
      setError('Gagal mengganti kata sandi. Link reset mungkin sudah kedaluwarsa.');
      return;
    }
    selesai();
  }

  return (
    <div className="auth-wrap">
      <div className="auth-kartu">
        <div className="auth-logo">
          <div className="logo">
            <img src={LOGO_BALIKCUAN} alt="" className="logo-img" />Balik<span>Cuan</span>
          </div>
        </div>
        <section className="card">
          <h2>Buat kata sandi baru</h2>
          {error && <div className="pesan-error">{error}</div>}
          <form onSubmit={kirim}>
            <label className="field">
              <span>Kata sandi baru</span>
              <input
                type="password"
                value={sandi}
                onChange={(e) => setSandi(e.target.value)}
                autoComplete="new-password"
                required
                minLength={6}
              />
            </label>
            <label className="field">
              <span>Ulangi kata sandi</span>
              <input
                type="password"
                value={ulang}
                onChange={(e) => setUlang(e.target.value)}
                autoComplete="new-password"
                required
                minLength={6}
              />
            </label>
            <button type="submit" className="btn btn-primary btn-block" disabled={sibuk}>
              {sibuk ? 'Menyimpan…' : 'Simpan Kata Sandi Baru'}
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
