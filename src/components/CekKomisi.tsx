import { useEffect, useRef, useState } from 'react';
import { formatRp } from '../utils';

type Badge = 'belum' | 'mall' | 'starplus' | 'star' | 'supermarket' | 'biasa';

const PILIHAN_BADGE: { nilai: Badge; label: string }[] = [
  { nilai: 'mall', label: 'ShopeeMall' },
  { nilai: 'starplus', label: 'Star+' },
  { nilai: 'star', label: 'Star Seller' },
  { nilai: 'supermarket', label: 'Supermarket' },
  { nilai: 'biasa', label: 'Tidak ada badge' },
];

const KATA_ELEKTRONIK =
  /\b(hp|handphone|smartphone|iphone|samsung|xiaomi|redmi|poco|oppo|vivo|iqoo|realme|infinix|tecno|itel|oneplus|huawei|honor|nokia|advan|pixel|airpods|apple watch|macbook|laptop|notebook|komputer|pc|monitor|keyboard|mouse|headset|earphone|earbuds|tws|speaker|kamera|camera|gopro|drone|tablet|ipad|charger|powerbank|smartwatch|tv|televisi|kulkas|mesin cuci|ac|dispenser|microwave|blender|rice cooker|kipas angin|setrika|vacuum|printer|router|modem|ssd|hdd|ram|flashdisk|memory card|microsd|micro sd|kartu memori|tempered|kabel data|adaptor|anker|ugreen|baseus|logitech|asus|acer|lenovo|canon|nikon|sony|dji)\b/i;

function bacaTeksShare(teks: string): { harga: number; nama: string; elektronik: boolean } {
  const cocokHarga = teks.match(/seharga\s*Rp\s?([\d.]+)/i) || teks.match(/Rp\s?([\d]{1,3}(?:\.\d{3})+)/);
  const harga = cocokHarga ? Number(cocokHarga[1].replace(/\./g, '')) : 0;
  const cocokNama = teks.match(/Cek\s+(.+?)\s+seharga/i);
  const nama = cocokNama ? cocokNama[1].trim() : '';
  return { harga, nama, elektronik: KATA_ELEKTRONIK.test(nama || teks) };
}

export default function CekKomisi({
  userSharePercent,
  teksAwal,
}: {
  userSharePercent: number;
  teksAwal: string;
}) {
  const [harga, setHarga] = useState('');
  const [persenXtra, setPersenXtra] = useState(0);
  const [elektronik, setElektronik] = useState(false);
  const [badge, setBadge] = useState<Badge>('belum');
  const [adaXtra, setAdaXtra] = useState<'belum' | 'ya' | 'tidak'>('belum');
  const [namaProduk, setNamaProduk] = useState('');
  const [hargaOtomatis, setHargaOtomatis] = useState(false);
  const teksTerakhir = useRef('');
  const urlTerakhir = useRef('');

  useEffect(() => {
    if (teksAwal === teksTerakhir.current) return;
    teksTerakhir.current = teksAwal;
    // Produk berganti (URL Shopee-nya beda dari sebelumnya): badge, XTRA,
    // dan nama/harga produk lama tidak boleh ikut terbawa ke produk baru.
    const urlBaru = teksAwal.match(/https?:\/\/[^\s]+/)?.[0] ?? '';
    const gantiProduk =
      urlBaru !== '' &&
      urlTerakhir.current !== '' &&
      urlBaru !== urlTerakhir.current &&
      !urlBaru.startsWith(urlTerakhir.current) &&
      !urlTerakhir.current.startsWith(urlBaru);
    if (urlBaru) urlTerakhir.current = urlBaru;
    if (gantiProduk) {
      setBadge('belum');
      setAdaXtra('belum');
      setPersenXtra(0);
    }
    const hasil = bacaTeksShare(teksAwal);
    if (hasil.harga > 0) {
      setHarga(String(hasil.harga));
      setHargaOtomatis(true);
    } else if (gantiProduk) {
      setHarga('');
      setHargaOtomatis(false);
    }
    if (hasil.nama) {
      setNamaProduk(hasil.nama);
      setElektronik(hasil.elektronik);
    } else if (gantiProduk) {
      setNamaProduk('');
      setElektronik(hasil.elektronik);
    }
  }, [teksAwal]);

  const layakKomisi = badge !== 'belum' && badge !== 'biasa';
  const hargaNum = Number(harga.replace(/[^\d]/g, ''));
  const komisiDasar = Math.min((hargaNum * (elektronik ? 0.5 : 1.5)) / 100, 10000);
  const estimasiTotal = komisiDasar + (hargaNum * persenXtra) / 100;
  const setelahBiaya = (n: number) => n - Math.min(n * 0.005, 20000);
  const jatahDasar = (setelahBiaya(komisiDasar) * userSharePercent) / 100;
  const jatahTotal = (setelahBiaya(estimasiTotal) * userSharePercent) / 100;

  return (
    <div className="cek-komisi">
      <p className="tebal" style={{ margin: '0 0 4px' }}>💰 Cek komisi link ini</p>
      {namaProduk && (
        <p className="caption" style={{ margin: '0 0 8px' }}>
          Produk terbaca: <strong>{namaProduk}</strong>
          {hargaOtomatis && hargaNum > 0 ? ` — ${formatRp(hargaNum)}` : ''}
        </p>
      )}
      <p className="caption" style={{ margin: '0 0 8px' }}>
        1. Ketuk badge toko yang terlihat di halaman produk:
      </p>
      <div className="chip-row" style={{ marginBottom: 10 }}>
        {PILIHAN_BADGE.map((p) => (
          <button
            key={p.nilai}
            type="button"
            className={`chip${badge === p.nilai ? ' aktif' : ''}`}
            onClick={() => setBadge(p.nilai)}
          >
            {p.label}
          </button>
        ))}
      </div>
      {badge === 'biasa' && (
        <p className="verdict-tidak">
          ❌ Kemungkinan besar link ini <strong>TIDAK memberi komisi</strong>. Menurut aturan
          Shopee, komisi hanya untuk produk non-digital dari toko Mall, Star+, Star, atau
          Supermarket. Link-nya tetap bisa dibuat, tapi jangan berharap kembalian dari produk ini.
        </p>
      )}
      {layakKomisi && (
        <>
          <p className="verdict-ya">
            ✅ Link ini <strong>berpotensi memberi komisi</strong> — tokonya memenuhi syarat Shopee.
          </p>
          <p className="caption" style={{ margin: '0 0 8px' }}>
            2. Ada tanda Komisi XTRA di produknya?
          </p>
          <div className="chip-row" style={{ marginBottom: 10 }}>
            <button
              type="button"
              className={`chip${adaXtra === 'ya' ? ' aktif' : ''}`}
              onClick={() => setAdaXtra('ya')}
            >
              Ada XTRA
            </button>
            <button
              type="button"
              className={`chip${adaXtra === 'tidak' ? ' aktif' : ''}`}
              onClick={() => setAdaXtra('tidak')}
            >
              Tidak ada
            </button>
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <label className="field" style={{ flex: '1 1 150px', marginBottom: 8 }}>
              <span>3. Harga produk (Rp){hargaOtomatis ? ' — terisi otomatis' : ''}</span>
              <input
                type="text"
                inputMode="numeric"
                value={harga}
                onChange={(e) => {
                  setHarga(e.target.value);
                  setHargaOtomatis(false);
                }}
                placeholder="Contoh: 150000"
              />
            </label>
            <label className="field" style={{ flex: '1 1 140px', marginBottom: 8 }}>
              <span>Kategori</span>
              <select
                value={elektronik ? 'elektronik' : 'umum'}
                onChange={(e) => setElektronik(e.target.value === 'elektronik')}
              >
                <option value="umum">Umum (dasar 1,5%)</option>
                <option value="elektronik">Elektronik/HP/fotografi (0,5%)</option>
              </select>
            </label>
            {adaXtra === 'ya' && (
              <label className="field" style={{ flex: '1 1 130px', marginBottom: 8 }}>
                <span>Persen XTRA (opsional)</span>
                <input
                  type="number"
                  min={0}
                  max={50}
                  step={0.5}
                  value={persenXtra || ''}
                  onChange={(e) => setPersenXtra(Math.max(0, Number(e.target.value) || 0))}
                  placeholder="dari Rincian Komisi"
                />
              </label>
            )}
          </div>
          {hargaNum > 0 ? (
            <p style={{ margin: 0 }}>
              Perkiraan jatah kamu ({userSharePercent}%) per penjualan:{' '}
              <strong className="oranye">{formatRp(jatahDasar)}</strong>
              {adaXtra === 'ya' && persenXtra > 0 && (
                <>
                  {' '}
                  sampai <strong className="oranye">{formatRp(jatahTotal)}</strong> (termasuk XTRA{' '}
                  {persenXtra}%)
                </>
              )}
              {adaXtra === 'ya' && persenXtra === 0 && (
                <> — bisa lebih besar, tergantung persen XTRA tokonya</>
              )}
              {adaXtra === 'belum' && <> — bisa lebih besar kalau ada Komisi XTRA</>}.
            </p>
          ) : (
            <p className="caption" style={{ margin: 0 }}>
              Isi harga produknya, perkiraan jatahmu langsung muncul. Tips: tempel teks bagikan
              dari aplikasi Shopee, harganya terisi otomatis.
            </p>
          )}
        </>
      )}
      <p className="caption" style={{ margin: '8px 0 0' }}>
        Disclaimer: ini perkiraan berdasarkan skema resmi Shopee (komisi dasar 1,5%, elektronik
        0,5%, maks. Rp10.000/pesanan, dikurangi biaya layanan 0,5%). Persen XTRA ditetapkan
        penjual dan bisa berubah. Angka final mengikuti validasi Shopee setelah pesanan selesai.
      </p>
    </div>
  );
}
