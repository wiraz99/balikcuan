import React, { useEffect, useRef, useState } from 'react';
import { LOGO_BALIKCUAN } from '../logo';

interface Props {
  onDaftar: () => void;
  onMasuk: () => void;
}

const rp = (n: number) => 'Rp' + Math.round(n).toLocaleString('id-ID');

export default function Landing({ onDaftar, onMasuk }: Props) {
  const akar = useRef<HTMLDivElement>(null);
  const [belanja, setBelanja] = useState(200000);
  const komisi = belanja * 0.05;
  const hasil = komisi * 0.8;
  const jumlahOrder = Math.ceil(10000 / hasil);

  useEffect(() => {
    const elemen = akar.current?.querySelectorAll('.muncul');
    if (!elemen) return;
    const pengamat = new IntersectionObserver(
      (entri) => {
        for (const e of entri) {
          if (e.isIntersecting) {
            e.target.classList.add('terlihat');
            pengamat.unobserve(e.target);
          }
        }
      },
      { threshold: 0.15 },
    );
    elemen.forEach((el) => pengamat.observe(el));
    return () => pengamat.disconnect();
  }, []);

  return (
<div className="landing" ref={akar}>
  <header className="landing-nav">
    <div className="logo">
      <img src={LOGO_BALIKCUAN} alt="Logo BalikCuan" className="logo-img" />
      <div>Balik<span>Cuan</span></div>
    </div>
    <div className="landing-nav-aksi">
      <button type="button" className="btn btn-outline" onClick={onMasuk}>Masuk</button>
      <button type="button" className="btn btn-primary" onClick={onDaftar}>Daftar Gratis</button>
    </div>
  </header>

  <section className="landing-hero">
    <div className="hero-grid">
      <div>
        <p className="landing-badge masuk" style={{ '--i': 0 } as React.CSSProperties}><i></i>80% komisi Shopee jadi milikmu</p>
        <h1 className="masuk" style={{ '--i': 1 } as React.CSSProperties}>Belanja Sendiri Dapat <span className="landing-sorot">Kembalian</span>, Dibagiin Dapat <span className="landing-sorot">Keuntungan</span></h1>
        <p className="landing-sub masuk" style={{ '--i': 2 } as React.CSSProperties}>Belanja pakai link dari BalikCuan, kamu dapat <strong>cashback yang bisa ditabung</strong>. Mau keuntungan lebih? Share saja link-nya ke temanmu. Tanpa ribet daftar affiliate, pajak &amp; NPWP — cukup belanja, terima komisi <strong>80%</strong>, bisa ditarik mulai <strong>Rp10 ribuan</strong> saja.</p>
        <div className="masuk" style={{ '--i': 3 } as React.CSSProperties}>
          <button type="button" className="btn btn-primary btn-besar denyut" onClick={onDaftar}>🚀 Daftar Gratis Sekarang</button>
          <p className="landing-cta-catatan">Gratis selamanya · Tanpa modal · 1 menit jadi</p>
        </div>
      </div>

      <div className="hero-ilustrasi masuk" style={{ '--i': 2 } as React.CSSProperties} aria-hidden="true">
        <svg viewBox="0 0 400 440">
          {/* koin jatuh */}
          <g fill="#ffd166" stroke="#f4a100" strokeWidth="3">
            <circle className="koin-jatuh" cx="70" cy="60" r="16"/><circle className="koin-jatuh" style={{ animationDelay: '1s' } as React.CSSProperties} cx="340" cy="90" r="14"/><circle className="koin-jatuh" style={{ animationDelay: '2s' } as React.CSSProperties} cx="360" cy="230" r="12"/>
          </g>
          {/* ponsel */}
          <g className="melayang">
            <rect x="92" y="30" width="216" height="380" rx="34" fill="#1b2330"/>
            <rect x="102" y="42" width="196" height="356" rx="26" fill="#fff"/>
            <rect x="170" y="48" width="60" height="8" rx="4" fill="#1b2330"/>
            <rect x="102" y="62" width="196" height="46" fill="#ee4d2d"/>
            <text x="118" y="91" fontFamily="Plus Jakarta Sans, sans-serif" fontWeight="800" fontSize="17" fill="#fff">Balik</text><text x="160" y="91" fontFamily="Plus Jakarta Sans, sans-serif" fontWeight="800" fontSize="17" fill="#ffe3d9">Cuan</text>
            {/* produk */}
            <rect x="118" y="124" width="164" height="112" rx="16" fill="#fff1ea"/>
            <path d="M170 160h60l8 54a8 8 0 0 1-8 9h-60a8 8 0 0 1-8-9z" fill="#ee4d2d"/>
            <path d="M182 160v-8a18 18 0 0 1 36 0v8" fill="none" stroke="#b92f14" strokeWidth="5" strokeLinecap="round"/>
            <circle cx="190" cy="184" r="4" fill="#fff"/><circle cx="210" cy="184" r="4" fill="#fff"/>
            <path d="M192 198q8 8 16 0" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round"/>
            {/* link */}
            <rect x="118" y="250" width="164" height="38" rx="19" fill="#e7f8ef" stroke="#12b76a" strokeWidth="2"/>
            <rect x="130" y="260" width="18" height="18" rx="9" fill="#12b76a"/><path d="M135 269h8M139 265v8" stroke="#fff" strokeWidth="0" /><path d="M134 269l3 3 6-6" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"/>
            <text x="156" y="274" fontFamily="Plus Jakarta Sans, sans-serif" fontWeight="700" fontSize="13" fill="#067647">shp.ee/kamu123</text>
            {/* tombol */}
            <rect x="118" y="304" width="164" height="42" rx="21" fill="#12b76a"/>
            <text x="200" y="330" textAnchor="middle" fontFamily="Plus Jakarta Sans, sans-serif" fontWeight="800" fontSize="15" fill="#fff">Bagikan link</text>
            <rect x="118" y="358" width="100" height="8" rx="4" fill="#e5ece8"/><rect x="118" y="374" width="64" height="8" rx="4" fill="#e5ece8"/>
          </g>
          {/* notifikasi komisi */}
          <g className="toast">
            <g className="melayang-2">
              <rect x="190" y="112" width="190" height="60" rx="18" fill="#fff"/>
              <circle cx="220" cy="142" r="16" fill="#12b76a"/><path d="M212 142l6 6 11-12" fill="none" stroke="#fff" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"/>
              <text x="246" y="138" fontFamily="Plus Jakarta Sans, sans-serif" fontWeight="700" fontSize="11.5" fill="#4b5563">Komisi masuk!</text>
              <text x="246" y="158" fontFamily="Plus Jakarta Sans, sans-serif" fontWeight="800" fontSize="17" fill="#067647">+Rp8.000</text>
            </g>
          </g>
          {/* koin dan hati */}
          <g className="melayang-3">
            <circle cx="46" cy="250" r="26" fill="#ffd166" stroke="#f4a100" strokeWidth="4"/><text x="46" y="258" textAnchor="middle" fontFamily="Plus Jakarta Sans, sans-serif" fontWeight="800" fontSize="20" fill="#b36b00">Rp</text>
          </g>
          <g className="melayang-2">
            <circle cx="352" cy="340" r="20" fill="#ffd166" stroke="#f4a100" strokeWidth="4"/><text x="352" y="347" textAnchor="middle" fontFamily="Plus Jakarta Sans, sans-serif" fontWeight="800" fontSize="15" fill="#b36b00">Rp</text>
            <path d="M60 350c-8-8 4-20 12-10 8-10 20 2 12 10l-12 12z" fill="#e5383b"/>
            <path d="M326 60l5 10 11 1-8 8 2 11-10-6-10 6 2-11-8-8 11-1z" fill="#fff"/>
          </g>
        </svg>
      </div>
    </div>
    <div className="landing-statistik masuk" style={{ '--i': 5 } as React.CSSProperties}>
      <div><strong data-hitung="80" data-akhiran="%">80%</strong><span>jatah komisi kamu</span></div>
      <div><strong>Rp10rb</strong><span>minimal penarikan</span></div>
      <div><strong data-hitung="0" data-awalan="Rp">Rp0</strong><span>biaya daftar</span></div>
    </div>
  </section>

  <section className="landing-duo">
    <article className="landing-duo-kartu muncul">
      <div className="ikon">🛒</div>
      <h3>Belanja Sendiri, Dapat Kembalian</h3>
      <p>
        Mau belanja di Shopee? Buat link-nya dulu di BalikCuan, lalu checkout lewat link itu.
        Komisi referral yang masuk kami bagi: <strong>80% balik ke dompetmu</strong> sebagai
        kembalian belanja.
      </p>
    </article>
    <article className="landing-duo-kartu muncul">
      <div className="ikon o">📣</div>
      <h3>Dibagikan, Dapat Keuntungan</h3>
      <p>
        Sebarkan link-mu ke teman, keluarga, dan followers. Setiap belanjaan mereka tercatat
        atas ID-mu, dan <strong>80% komisinya jadi keuntunganmu</strong> — makin luas
        dibagikan, makin besar yang balik.
      </p>
    </article>
  </section>

  <section className="landing-seksi">
    <div className="judul muncul"><h2>Semudah 1-2-3-4, Langsung Cuan</h2><span className="garis-hijau"></span></div>
    <div className="landing-grid-4">
      <article className="landing-kartu langkah muncul" style={{ '--d': '0ms' } as React.CSSProperties}>
        <div className="nomor">1</div>
        <div className="ilus" aria-hidden="true">
          <svg viewBox="0 0 200 112">
            <rect x="20" y="14" width="160" height="84" rx="14" fill="#fff" stroke="#bfe9d2" strokeWidth="3"/>
            <circle cx="36" cy="28" r="4" fill="#e5383b"/><circle cx="48" cy="28" r="4" fill="#ffb347"/><circle cx="60" cy="28" r="4" fill="#12b76a"/>
            <rect x="34" y="42" width="132" height="22" rx="11" fill="#e7f8ef"/>
            <rect x="44" y="49" width="60" height="8" rx="4" fill="#12b76a" opacity=".6"/>
            <g transform="translate(138 53)" fill="none" stroke="#067647" strokeWidth="4" strokeLinecap="round"><rect x="-14" y="-6" width="16" height="12" rx="6" transform="rotate(-20)"/><rect x="-2" y="-6" width="16" height="12" rx="6" transform="rotate(-20)"/></g>
            <rect x="34" y="74" width="50" height="14" rx="7" fill="#ee4d2d"/>
          </svg>
        </div>
        <h3>Tempel link Shopee</h3><p>Copy link produk, toko, atau campaign Shopee apa pun, tempel di BalikCuan. Link affiliate-mu jadi dalam hitungan detik.</p>
      </article>
      <article className="landing-kartu langkah muncul" style={{ '--d': '120ms' } as React.CSSProperties}>
        <div className="nomor">2</div>
        <div className="ilus" aria-hidden="true">
          <svg viewBox="0 0 200 112">
            <path d="M62 34h76l-8 58a10 10 0 0 1-10 9H80a10 10 0 0 1-10-9z" fill="#ee4d2d"/>
            <path d="M82 34v-6a18 18 0 0 1 36 0v6" fill="none" stroke="#067647" strokeWidth="6" strokeLinecap="round"/>
            <circle cx="86" cy="58" r="5" fill="#fff"/><circle cx="114" cy="58" r="5" fill="#fff"/>
            <path d="M86 58v14a14 14 0 0 0 28 0V58" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round"/>
            <g className="melayang"><circle cx="152" cy="30" r="15" fill="#ffd166" stroke="#f4a100" strokeWidth="3"/><text x="152" y="36" textAnchor="middle" fontSize="13" fontWeight="800" fill="#b97a00">Rp</text></g>
          </svg>
        </div>
        <h3>Gunakan link untuk belanja</h3><p>Buka link-nya, lalu belanja seperti biasa. Cek balikcuan.my.id secara berkala — data cashback/kembalianmu akan tertera di akun kamu.</p>
      </article>
      <article className="landing-kartu langkah muncul" style={{ '--d': '240ms' } as React.CSSProperties}>
        <div className="nomor">3</div>
        <div className="ilus" aria-hidden="true">
          <svg viewBox="0 0 200 112">
            <rect x="16" y="22" width="92" height="30" rx="15" fill="#25d366"/><path d="M30 52l-4 12 12-6z" fill="#25d366"/>
            <rect x="30" y="33" width="44" height="7" rx="3.5" fill="#fff"/><rect x="30" y="43" width="28" height="5" rx="2.5" fill="#fff" opacity=".7"/>
            <rect x="92" y="64" width="92" height="30" rx="15" fill="#ee4d2d"/><path d="M170 94l4 12-12-6z" fill="#ee4d2d"/>
            <rect x="106" y="75" width="44" height="7" rx="3.5" fill="#fff"/><rect x="106" y="85" width="28" height="5" rx="2.5" fill="#fff" opacity=".7"/>
            <g className="melayang"><path d="M150 14l30 10-30 10 6-10z" fill="#e5383b"/><path d="M156 24l24 0" stroke="#fff" strokeWidth="2"/></g>
          </svg>
        </div>
        <h3>Pengen lebih untung?</h3><p>Sebarkan link yang sudah kamu buat, share ke teman-teman di media sosial kamu. Dapatkan keuntungan lebih besar setiap kali orang belanja dari link buatanmu!</p>
      </article>
      <article className="landing-kartu langkah muncul" style={{ '--d': '360ms' } as React.CSSProperties}>
        <div className="nomor">4</div>
        <div className="ilus" aria-hidden="true">
          <svg viewBox="0 0 200 112">
            <rect x="34" y="34" width="132" height="68" rx="16" fill="#e5383b"/>
            <rect x="34" y="34" width="132" height="22" rx="11" fill="#c42a2d"/>
            <rect x="124" y="58" width="50" height="28" rx="14" fill="#fff"/><circle cx="140" cy="72" r="6" fill="#12b76a"/>
            <g className="koin-jatuh"><circle cx="90" cy="14" r="12" fill="#ffd166" stroke="#f4a100" strokeWidth="3"/></g>
            <g className="koin-jatuh" style={{ animationDelay: '1.2s' } as React.CSSProperties}><circle cx="64" cy="14" r="10" fill="#ffd166" stroke="#f4a100" strokeWidth="3"/></g>
            <g className="koin-jatuh" style={{ animationDelay: '2s' } as React.CSSProperties}><circle cx="114" cy="14" r="9" fill="#ffd166" stroke="#f4a100" strokeWidth="3"/></g>
          </svg>
        </div>
        <h3>Komisi cair ke rekeningmu</h3><p>80% komisi Shopee langsung jadi milikmu. Saldo mulai Rp10.000 sudah bisa ditarik ke ShopeePay atau bank.</p>
      </article>
    </div>
  </section>

  <section className="landing-hitung muncul">
    <div className="stiker">Coba geser!</div>
    <h2>Contoh Hitungannya</h2>
    <p className="geser-info">Geser untuk lihat berapa komisi yang balik ke kamu</p>
    <label htmlFor="belanja" style={{ display: 'flex', justifyContent: 'space-between', fontWeight: '700', fontSize: '15px' } as React.CSSProperties}><span>Temanmu belanja lewat link-mu</span><strong>{rp(belanja)}</strong></label>
    <input
      className="geser"
      id="belanja"
      type="range"
      min={50000}
      max={2000000}
      step={10000}
      value={belanja}
      onChange={(e) => setBelanja(Number(e.target.value))}
      style={{ '--isi': `${((belanja - 50000) / 1950000) * 100}%` } as React.CSSProperties}
    />
    <div className="landing-hitung-baris"><span>Komisi dari Shopee (mis. 5% + Komisi XTRA)</span><strong>{rp(komisi)}</strong></div>
    <div className="landing-hitung-baris landing-hitung-hasil"><span>💸 Masuk dompetmu (80%)</span><strong>{rp(hasil)}</strong></div>
    <div className="progres" aria-hidden="true"><i style={{ width: `${Math.min(100, (hasil / 10000) * 100)}%` }}></i></div>
    <p className="landing-hitung-catatan">
      {jumlahOrder <= 1
        ? 'Satu order seperti ini saja'
        : `${jumlahOrder} order seperti ini saja`}{' '}
      saldomu sudah melewati batas penarikan Rp10.000. Persentase komisi Shopee bervariasi
      per produk dan campaign.
    </p>
  </section>

  <section className="landing-seksi">
    <div className="judul muncul"><h2>Kenapa Harus BalikCuan?</h2><span className="garis-hijau"></span></div>
    <div className="landing-grid-3">
      <article className="landing-kartu muncul" style={{ '--d': '0ms' } as React.CSSProperties}><div className="ikon o">🔥</div><h3>80% komisi buat kamu</h3><p>Jatah terbesar di kelasnya. Komisi Shopee Rp10.000, kamu terima Rp8.000. Transparan, tanpa potongan tersembunyi.</p></article>
      <article className="landing-kartu muncul" style={{ '--d': '100ms' } as React.CSSProperties}><div className="ikon m">🚫</div><h3>Tanpa ribet pajak &amp; NPWP</h3><p>Tidak perlu daftar Shopee Affiliate, tidak perlu urus data perpajakan dan rekening ke Shopee. Kami yang urus, kamu tinggal bagikan link.</p></article>
      <article className="landing-kartu muncul" style={{ '--d': '200ms' } as React.CSSProperties}><div className="ikon">⚡</div><h3>Daftar 1 menit, langsung jalan</h3><p>Cukup email dan kata sandi. ID affiliate pribadimu langsung aktif dan link pertamamu bisa dibuat saat itu juga.</p></article>
      <article className="landing-kartu muncul" style={{ '--d': '0ms' } as React.CSSProperties}><div className="ikon">📊</div><h3>Pantau order harian</h3><p>Klik, order, dan saldo komisi terpantau rapi di dashboard. Data diperbarui setiap hari pukul 08.00 WIB.</p></article>
      <article className="landing-kartu muncul" style={{ '--d': '100ms' } as React.CSSProperties}><div className="ikon o">🏦</div><h3>Tarik mulai Rp10.000</h3><p>Tidak perlu menunggu saldo besar. Begitu menyentuh Rp10.000, ajukan penarikan ke ShopeePay atau rekening bank.</p></article>
      <article className="landing-kartu muncul" style={{ '--d': '200ms' } as React.CSSProperties}><div className="ikon m">🆓</div><h3>100% gratis, tanpa modal</h3><p>Tidak ada biaya daftar, tidak ada biaya bulanan, tidak perlu stok barang. Modalmu cuma link dan kemauan membagikannya.</p></article>
    </div>
  </section>

  <section className="landing-seksi">
    <div className="judul muncul"><h2>Sering Ditanyakan</h2><span className="garis-hijau"></span></div>
    <div className="landing-faq">
      <details className="muncul"><summary>Apakah BalikCuan gratis?</summary><p>Gratis sepenuhnya. Kamu menerima 80% dari komisi Shopee, sisanya 20% adalah fee platform untuk operasional dan pengelolaan pajak.</p></details>
      <details className="muncul"><summary>Kapan komisi saya bisa ditarik?</summary><p>Setelah order selesai dan tervalidasi Shopee (umumnya hingga 14 hari kerja), saldo masuk ke dompetmu. Penarikan bisa diajukan mulai Rp10.000.</p></details>
      <details className="muncul"><summary>Produk apa saja yang bisa dibuatkan link?</summary><p>Semua produk, toko, dan campaign di Shopee. Tempel link-nya, sistem kami mengenali jenisnya otomatis.</p></details>
      <details className="muncul"><summary>Apakah saya perlu punya NPWP atau rekening khusus?</summary><p>Tidak. Urusan pajak dan rekening ke Shopee kami yang tangani. Kamu cukup siapkan ShopeePay atau rekening bank untuk menerima penarikan.</p></details>
    </div>
  </section>

  <section className="landing-penutup muncul">
    <span className="konfeti" style={{ width: '14px', height: '14px', background: '#ffd166', top: '18%', left: '8%' } as React.CSSProperties}></span>
    <span className="konfeti" style={{ width: '10px', height: '22px', background: '#ee4d2d', top: '60%', left: '14%', animationDelay: '.7s' } as React.CSSProperties}></span>
    <span className="konfeti" style={{ width: '16px', height: '16px', background: '#fff', borderRadius: '50%', top: '20%', right: '10%', animationDelay: '1.2s', opacity: '.5' } as React.CSSProperties}></span>
    <span className="konfeti" style={{ width: '12px', height: '12px', background: '#e5383b', top: '68%', right: '12%', animationDelay: '.3s' } as React.CSSProperties}></span>
    <h2>Link Pertamamu Menunggu Dibagikan</h2>
    <p>Setiap hari orang belanja di Shopee lewat link orang lain. Mulai hari ini, biar link itu punyamu, dan 80% komisinya balik ke kamu.</p>
    <button type="button" className="btn btn-primary btn-besar denyut" onClick={onDaftar}>🚀 Buat Akun Gratis</button>
  </section>

  <footer className="landing-footer">
    <div className="logo"><img src={LOGO_BALIKCUAN} alt="" className="logo-img" />Balik<span>Cuan</span></div>
    <p>BalikCuan adalah platform berbagi komisi affiliate independen, bukan bagian dari Shopee. Komisi final mengikuti validasi Shopee; data diperbarui 1x sehari pukul 08.00 WIB.</p>
    <p><a href="/syarat">Syarat &amp; Ketentuan</a> · <a href="/privasi">Kebijakan Privasi</a></p>
  </footer>
</div>
  );
}
