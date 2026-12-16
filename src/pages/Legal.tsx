import { LOGO_BALIKCUAN } from '../logo';
import { VERSI_LEGAL } from '../legalVersion';

const TANGGAL = '15 Desember 2026';

function Kerangka({ judul, children }: { judul: string; children: React.ReactNode }) {
  return (
    <div className="auth-wrap">
      <div className="auth-kartu" style={{ maxWidth: 760, textAlign: 'left' }}>
        <div className="auth-logo">
          <div className="logo"><img src={LOGO_BALIKCUAN} alt="" className="logo-img" />Balik<span>Cuan</span></div>
        </div>
        <h2 style={{ marginBottom: 4 }}>{judul}</h2>
        <p className="lembut" style={{ marginBottom: 18 }}>Berlaku sejak {TANGGAL} (versi {VERSI_LEGAL}) · balikcuan.my.id</p>
        <div className="legal-isi">{children}</div>
        <p style={{ marginTop: 24 }}>
          <a href="/">← Kembali ke Beranda</a>
          {' · '}
          <a href="/syarat">Syarat &amp; Ketentuan</a>
          {' · '}
          <a href="/privasi">Kebijakan Privasi</a>
        </p>
      </div>
    </div>
  );
}

export function Syarat() {
  return (
    <Kerangka judul="Syarat & Ketentuan">
      <h3>1. Tentang BalikCuan</h3>
      <p>BalikCuan adalah platform berbagi komisi affiliate yang dioperasikan secara independen. BalikCuan <strong>bukan</strong> bagian dari, tidak berafiliasi dengan, dan tidak didukung oleh Shopee atau PT Shopee International Indonesia. Nama dan merek Shopee adalah milik pemiliknya masing-masing.</p>
      <p>Melalui BalikCuan, pengguna dapat membuat link belanja Shopee yang terhubung ke ID pengguna. Apabila terjadi pembelian yang tercatat melalui link tersebut dan komisi affiliate diterima oleh BalikCuan dari Shopee, pengguna menerima bagian sebesar <strong>80%</strong> dari komisi tersebut, dan 20% sisanya adalah fee platform untuk operasional, pengelolaan, dan kewajiban perpajakan BalikCuan.</p>

      <h3>2. Akun pengguna</h3>
      <p>Pengguna wajib mendaftar dengan alamat email yang valid dan menjaga kerahasiaan kata sandinya. Satu orang hanya boleh memiliki satu akun. Pengguna bertanggung jawab atas seluruh aktivitas yang terjadi melalui akunnya. BalikCuan dapat menangguhkan atau menutup akun yang terbukti melanggar syarat ini.</p>

      <h3>3. Komisi dan penarikan</h3>
      <p>Angka komisi yang ditampilkan di dashboard bersifat <strong>estimasi</strong> sampai order selesai dan tervalidasi oleh Shopee (umumnya hingga 14 hari kerja setelah order selesai). Komisi hanya menjadi saldo yang dapat ditarik setelah BalikCuan benar-benar menerimanya dari Shopee. Order yang dibatalkan, dikembalikan, atau dinyatakan tidak valid oleh Shopee tidak menghasilkan komisi.</p>
      <p>Data klik dan order diperbarui 1 (satu) kali sehari. Penarikan saldo dapat diajukan mulai <strong>Rp10.000</strong> ke ShopeePay atau rekening bank atas nama pengguna, dan diproses secara manual oleh admin pada hari kerja. BalikCuan dapat meminta verifikasi tambahan sebelum memproses penarikan untuk mencegah penipuan.</p>

      <h3>4. Larangan</h3>
      <p>Pengguna dilarang: (a) membuat order fiktif atau memanipulasi transaksi untuk memperoleh komisi; (b) menggunakan bot, klik otomatis, atau cara curang lain untuk menggelembungkan klik/order; (c) menyebarkan link dengan cara spam atau menyesatkan; (d) mengatasnamakan Shopee atau BalikCuan secara palsu; (e) melanggar syarat layanan Shopee. Pelanggaran dapat berakibat pembatalan komisi terkait dan penutupan akun.</p>

      <h3>5. Batasan tanggung jawab</h3>
      <p>BalikCuan tidak menjamin jumlah komisi tertentu. Besaran komisi sepenuhnya ditentukan oleh kebijakan Shopee dan dapat berubah sewaktu-waktu mengikuti kebijakan Shopee. BalikCuan tidak bertanggung jawab atas perubahan, penundaan, atau pembatalan komisi oleh Shopee, maupun atas gangguan layanan pihak ketiga.</p>

      <h3>6. Perubahan syarat</h3>
      <p>BalikCuan dapat memperbarui syarat ini sewaktu-waktu. Perubahan berlaku sejak ditampilkan di halaman ini. Pengguna yang tetap menggunakan layanan setelah perubahan dianggap menyetujui syarat yang baru.</p>

      <h3>7. Kontak</h3>
      <p>Pertanyaan mengenai syarat ini dapat disampaikan melalui email <a href="mailto:noreply@azzantech.my.id">noreply@azzantech.my.id</a> atau kanal resmi BalikCuan di balikcuan.my.id.</p>
    </Kerangka>
  );
}

export function Privasi() {
  return (
    <Kerangka judul="Kebijakan Privasi">
      <h3>1. Data yang kami kumpulkan</h3>
      <p>Saat mendaftar dan menggunakan BalikCuan, kami mengumpulkan: alamat email, nama tampilan, nomor WhatsApp (bila diisi), serta data penarikan berupa metode pembayaran (ShopeePay/rekening bank), nomor tujuan, dan nama pemilik. Kami juga mencatat link yang kamu buat, serta data klik dan order yang terhubung ke ID pengguna kamu sebagaimana dilaporkan oleh Shopee (tanpa identitas pembeli). Kami juga mencatat waktu dan versi Syarat &amp; Ketentuan serta Kebijakan Privasi yang kamu setujui saat mendaftar, sebagai bukti persetujuan.</p>
      <p>Kami <strong>tidak</strong> mengumpulkan kata sandi Shopee kamu, dan kami tidak pernah meminta KTP, NPWP, atau dokumen identitas melalui BalikCuan.</p>

      <h3>2. Penggunaan data</h3>
      <p>Data digunakan untuk: menjalankan akun dan dashboard kamu; menghitung dan membayarkan komisi; memproses penarikan; mengirim email terkait akun (konfirmasi pendaftaran, reset kata sandi, pemberitahuan penting); serta mencegah penipuan dan penyalahgunaan.</p>

      <h3>3. Pembagian data</h3>
      <p>Kami tidak menjual data pribadi kamu. Data hanya dibagikan kepada penyedia layanan yang membantu operasional BalikCuan (penyimpanan database dan pengiriman email), sebatas yang diperlukan, dan apabila diwajibkan oleh hukum yang berlaku di Indonesia.</p>

      <h3>4. Penyimpanan dan keamanan</h3>
      <p>Data disimpan pada infrastruktur cloud dengan akses terbatas dan kontrol keamanan berlapis, termasuk enkripsi saat transit (HTTPS) dan pembatasan akses per pengguna. Kata sandi akun disimpan dalam bentuk terenkripsi (hash) dan tidak dapat dibaca oleh kami.</p>

      <h3>5. Cookie dan penyimpanan lokal</h3>
      <p>BalikCuan menggunakan penyimpanan lokal di browser hanya untuk menjaga sesi login kamu. Kami tidak menggunakan cookie pelacak iklan pihak ketiga.</p>

      <h3>6. Hak kamu</h3>
      <p>Kamu berhak mengakses, memperbarui, atau meminta penghapusan data pribadi kamu, serta menutup akun kapan saja, dengan menghubungi kami. Saldo yang belum ditarik pada akun yang ditutup mengikuti Syarat &amp; Ketentuan.</p>

      <h3>7. Perubahan kebijakan</h3>
      <p>Kebijakan ini dapat diperbarui sewaktu-waktu dan berlaku sejak ditampilkan di halaman ini.</p>

      <h3>8. Kontak</h3>
      <p>Pertanyaan mengenai privasi dapat disampaikan melalui email <a href="mailto:noreply@azzantech.my.id">noreply@azzantech.my.id</a>.</p>
    </Kerangka>
  );
}
