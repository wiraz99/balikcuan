import { useEffect, useRef } from 'react';

interface Props {
  onDaftar: () => void;
  onMasuk: () => void;
}

const LANGKAH = [
  {
    ikon: '🔗',
    judul: '1. Tempel link Shopee',
    isi: 'Copy link produk, toko, atau campaign Shopee apa pun, tempel di BalikCuan. Link affiliate-mu jadi dalam hitungan detik.',
  },
  {
    ikon: '📣',
    judul: '2. Bagikan ke mana saja',
    isi: 'WhatsApp, TikTok, Instagram, grup keluarga — sebarkan link-nya. Setiap klik dan order tercatat otomatis atas namamu.',
  },
  {
    ikon: '💸',
    judul: '3. Komisi cair ke rekeningmu',
    isi: '80% komisi Shopee langsung jadi milikmu. Saldo mulai Rp10.000 sudah bisa ditarik ke ShopeePay atau bank.',
  },
];

const BENEFIT = [
  {
    ikon: '🔥',
    judul: '80% komisi buat kamu',
    isi: 'Jatah terbesar di kelasnya. Komisi Shopee Rp10.000, kamu terima Rp8.000 — transparan, tanpa potongan tersembunyi.',
  },
  {
    ikon: '🚫',
    judul: 'Tanpa ribet pajak & NPWP',
    isi: 'Tidak perlu daftar Shopee Affiliate, tidak perlu urus data perpajakan dan rekening ke Shopee. Kami yang urus, kamu tinggal bagikan link.',
  },
  {
    ikon: '⚡',
    judul: 'Daftar 1 menit, langsung jalan',
    isi: 'Cukup email dan kata sandi. ID affiliate pribadimu langsung aktif dan link pertamamu bisa dibuat saat itu juga.',
  },
  {
    ikon: '📊',
    judul: 'Pantau order real-time harian',
    isi: 'Klik, order, dan saldo komisi terpantau rapi di dashboard. Data diperbarui setiap hari pukul 08.00 WIB.',
  },
  {
    ikon: '🏦',
    judul: 'Tarik mulai Rp10.000',
    isi: 'Tidak perlu menunggu saldo besar. Begitu menyentuh Rp10.000, ajukan penarikan ke ShopeePay atau rekening bank.',
  },
  {
    ikon: '🆓',
    judul: '100% gratis, tanpa modal',
    isi: 'Tidak ada biaya daftar, tidak ada biaya bulanan, tidak perlu stok barang. Modalmu cuma link dan kemauan membagikannya.',
  },
];

const FAQ = [
  {
    tanya: 'Apakah BalikCuan gratis?',
    jawab:
      'Gratis sepenuhnya. Kamu menerima 80% dari komisi Shopee, sisanya 20% adalah fee platform untuk operasional dan pengelolaan pajak.',
  },
  {
    tanya: 'Kapan komisi saya bisa ditarik?',
    jawab:
      'Setelah order selesai dan tervalidasi Shopee (umumnya hingga 14 hari kerja), saldo masuk ke dompetmu. Penarikan bisa diajukan mulai Rp10.000.',
  },
  {
    tanya: 'Produk apa saja yang bisa dibuatkan link?',
    jawab:
      'Semua produk, toko, dan campaign di Shopee. Tempel link-nya, sistem kami mengenali jenisnya otomatis.',
  },
  {
    tanya: 'Apakah saya perlu punya NPWP atau rekening khusus?',
    jawab:
      'Tidak. Urusan pajak dan rekening ke Shopee kami yang tangani. Kamu cukup siapkan ShopeePay atau rekening bank untuk menerima penarikan.',
  },
];

export default function Landing({ onDaftar, onMasuk }: Props) {
  const akar = useRef<HTMLDivElement>(null);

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
          Balik<span>Cuan</span>
        </div>
        <div className="landing-nav-aksi">
          <button type="button" className="btn btn-outline" onClick={onMasuk}>
            Masuk
          </button>
          <button type="button" className="btn btn-primary" onClick={onDaftar}>
            Daftar Gratis
          </button>
        </div>
      </header>

      <section className="landing-hero">
        <div className="koin koin-1" aria-hidden="true">🪙</div>
        <div className="koin koin-2" aria-hidden="true">💰</div>
        <div className="koin koin-3" aria-hidden="true">🪙</div>
        <div className="koin koin-4" aria-hidden="true">✨</div>
        <p className="landing-badge">🔥 80% komisi Shopee langsung jadi milikmu</p>
        <h1>
          Bagikan Link Shopee,
          <br />
          <span className="landing-sorot">Komisinya Balik ke Kamu</span>
        </h1>
        <p className="landing-sub">
          Tanpa daftar Shopee Affiliate. Tanpa ribet pajak &amp; NPWP. Tempel link, bagikan,
          dan terima 80% komisinya — tarik mulai <strong>Rp10.000</strong> saja.
        </p>
        <div className="landing-cta">
          <button type="button" className="btn btn-primary btn-besar denyut" onClick={onDaftar}>
            🚀 Daftar Gratis Sekarang
          </button>
          <p className="landing-cta-catatan">Gratis selamanya · Tanpa modal · 1 menit jadi</p>
        </div>
        <div className="landing-statistik">
          <div>
            <strong>80%</strong>
            <span>jatah komisi kamu</span>
          </div>
          <div>
            <strong>Rp10rb</strong>
            <span>minimal penarikan</span>
          </div>
          <div>
            <strong>Rp0</strong>
            <span>biaya daftar</span>
          </div>
        </div>
      </section>

      <section className="landing-seksi">
        <h2 className="muncul">Semudah 1-2-3, Langsung Cuan</h2>
        <div className="landing-grid-3">
          {LANGKAH.map((l) => (
            <article key={l.judul} className="landing-kartu muncul">
              <div className="landing-ikon">{l.ikon}</div>
              <h3>{l.judul}</h3>
              <p>{l.isi}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="landing-seksi landing-hitung muncul">
        <h2>Contoh Hitungannya</h2>
        <div className="landing-hitung-baris">
          <span>Temanmu belanja lewat link-mu</span>
          <strong>Rp200.000</strong>
        </div>
        <div className="landing-hitung-baris">
          <span>Komisi dari Shopee (mis. 5% + Komisi XTRA)</span>
          <strong>Rp10.000</strong>
        </div>
        <div className="landing-hitung-baris landing-hitung-hasil">
          <span>💸 Masuk dompetmu (80%)</span>
          <strong>Rp8.000</strong>
        </div>
        <p className="landing-hitung-catatan">
          Dua order seperti itu saja saldomu sudah melewati batas penarikan Rp10.000.
          Persentase komisi Shopee bervariasi per produk dan campaign.
        </p>
      </section>

      <section className="landing-seksi">
        <h2 className="muncul">Kenapa Harus BalikCuan?</h2>
        <div className="landing-grid-3">
          {BENEFIT.map((b) => (
            <article key={b.judul} className="landing-kartu muncul">
              <div className="landing-ikon">{b.ikon}</div>
              <h3>{b.judul}</h3>
              <p>{b.isi}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="landing-seksi">
        <h2 className="muncul">Sering Ditanyakan</h2>
        <div className="landing-faq">
          {FAQ.map((f) => (
            <details key={f.tanya} className="muncul">
              <summary>{f.tanya}</summary>
              <p>{f.jawab}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="landing-penutup muncul">
        <h2>Link Pertamamu Menunggu Dibagikan</h2>
        <p>
          Setiap hari orang belanja di Shopee lewat link orang lain. Mulai hari ini,
          biar link itu punyamu — dan 80% komisinya balik ke kamu.
        </p>
        <button type="button" className="btn btn-putih btn-besar denyut" onClick={onDaftar}>
          🚀 Buat Akun Gratis
        </button>
      </section>

      <footer className="landing-footer">
        <div className="logo">
          Balik<span>Cuan</span>
        </div>
        <p>
          BalikCuan adalah platform berbagi komisi affiliate. Komisi final mengikuti
          validasi Shopee; data diperbarui 1x sehari pukul 08.00 WIB.
        </p>
      </footer>
    </div>
  );
}
