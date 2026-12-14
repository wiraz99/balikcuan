import { useMemo, useState } from 'react';
import type { Ctx } from '../context';
import type { Conversion, OrderStatus } from '../types';
import {
  estimasiTanggalCair,
  formatRp,
  formatTanggal,
  formatTanggalJam,
  STATUS_LABEL,
} from '../utils';
import { Card, StatusBadge } from '../components/ui';

type Filter = 'semua' | 'menunggu' | 'cair' | 'dibatalkan';

const FILTERS: { key: Filter; label: string }[] = [
  { key: 'semua', label: 'Semua' },
  { key: 'menunggu', label: 'Menunggu' },
  { key: 'cair', label: 'Cair' },
  { key: 'dibatalkan', label: 'Dibatalkan' },
];

function masukFilter(c: Conversion, f: Filter): boolean {
  if (f === 'semua') return true;
  if (f === 'menunggu')
    return ['Dipesan', 'Menunggu Validasi', 'Tervalidasi'].includes(c.order_status);
  if (f === 'cair') return c.order_status === 'Siap Dicairkan';
  return c.order_status === 'Gugur';
}

const TAHAPAN: OrderStatus[] = ['Dipesan', 'Menunggu Validasi', 'Tervalidasi', 'Siap Dicairkan'];

function DetailOrder({ c, userSharePercent }: { c: Conversion; userSharePercent: number }) {
  const estimasi = estimasiTanggalCair(c);
  const posisi = TAHAPAN.indexOf(c.order_status);
  return (
    <div style={{ padding: '6px 0 14px' }}>
      <div className="baris-sub" style={{ whiteSpace: 'normal', marginBottom: 10 }}>
        Order {c.order_id}
        {c.shop_name ? ` · ${c.shop_name}` : ''} · {formatTanggalJam(c.order_time)}
        <br />
        Nilai belanja {formatRp(c.purchase_value)} · Komisi kamu{' '}
        {formatRp(Number(c.order_commission ?? 0) * (userSharePercent / 100))}
      </div>
      {c.order_status === 'Gugur' ? (
        <p className="lembut">
          Order ini dibatalkan, jadi komisinya tidak jadi masuk.
          {c.status_note ? ` (${c.status_note.replace(/^Status Shopee:\s*/, '')})` : ''}
        </p>
      ) : (
        <>
          <ul className="timeline">
            {TAHAPAN.map((t, i) => (
              <li key={t}>
                <span
                  className={`titik ${i < posisi ? 'tercapai' : i === posisi ? 'sekarang' : ''}`}
                />
                <span className={i === posisi ? 'tebal' : 'lembut'}>{STATUS_LABEL[t]}</span>
              </li>
            ))}
          </ul>
          {estimasi && (
            <p className="caption" style={{ marginTop: 8, marginBottom: 0 }}>
              Perkiraan bisa ditarik: <strong>{formatTanggal(estimasi.toISOString())}</strong>.
              Ini estimasi mengikuti jadwal validasi &amp; pembayaran Shopee, bisa berubah.
            </p>
          )}
        </>
      )}
    </div>
  );
}

export default function Pesanan({ ctx }: { ctx: Ctx }) {
  const [filter, setFilter] = useState<Filter>('semua');
  const [tampilFilterTanggal, setTampilFilterTanggal] = useState(false);
  const [dari, setDari] = useState('');
  const [sampai, setSampai] = useState('');
  const [terbuka, setTerbuka] = useState<string | null>(null);

  const daftar = useMemo(() => {
    return ctx.conversions.filter((c) => {
      if (!masukFilter(c, filter)) return false;
      if (dari || sampai) {
        if (!c.order_time) return false;
        const t = new Date(c.order_time).getTime();
        if (dari && t < new Date(dari + 'T00:00:00+07:00').getTime()) return false;
        if (sampai && t > new Date(sampai + 'T23:59:59+07:00').getTime()) return false;
      }
      return true;
    });
  }, [ctx.conversions, filter, dari, sampai]);

  return (
    <>
      <h1>Pesanan &amp; Komisi</h1>
      <p className="caption">Data diperbarui 1x sehari pukul 08.00 WIB.</p>

      <div className="chip-row" role="tablist" aria-label="Filter pesanan">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            type="button"
            className={`chip ${filter === f.key ? 'aktif' : ''}`}
            onClick={() => setFilter(f.key)}
          >
            {f.label}
          </button>
        ))}
        <button
          type="button"
          className="chip"
          onClick={() => setTampilFilterTanggal((v) => !v)}
          aria-expanded={tampilFilterTanggal}
        >
          Filter tanggal
        </button>
      </div>

      {tampilFilterTanggal && (
        <Card>
          <div className="form-grid">
            <label className="field">
              <span>Dari tanggal</span>
              <input type="date" value={dari} onChange={(e) => setDari(e.target.value)} />
            </label>
            <label className="field">
              <span>Sampai tanggal</span>
              <input type="date" value={sampai} onChange={(e) => setSampai(e.target.value)} />
            </label>
          </div>
          {(dari || sampai) && (
            <button
              type="button"
              className="btn btn-outline btn-small"
              onClick={() => {
                setDari('');
                setSampai('');
              }}
            >
              Hapus filter tanggal
            </button>
          )}
        </Card>
      )}

      <Card>
        {ctx.conversions.length === 0 ? (
          <div className="kosong">
            <p className="tebal" style={{ fontSize: 17 }}>
              Belum ada pesanan
            </p>
            <div className="langkah">
              <div className="langkah-item">
                <span className="langkah-nomor">1</span>
                <span>
                  <strong>Buat link</strong> dari produk Shopee yang mau kamu rekomendasikan.
                </span>
              </div>
              <div className="langkah-item">
                <span className="langkah-nomor">2</span>
                <span>
                  <strong>Bagikan</strong> link-nya ke teman, grup, atau media sosial.
                </span>
              </div>
              <div className="langkah-item">
                <span className="langkah-nomor">3</span>
                <span>
                  <strong>Komisi muncul</strong> di sini setelah ada yang order lewat link kamu.
                </span>
              </div>
            </div>
            <button
              type="button"
              className="btn btn-primary"
              style={{ marginTop: 16 }}
              onClick={() => ctx.setTab('buat')}
            >
              Buat Link Pertamamu
            </button>
          </div>
        ) : daftar.length === 0 ? (
          <p className="lembut" style={{ margin: 0 }}>
            Tidak ada pesanan di filter ini.
          </p>
        ) : (
          daftar.map((c) => (
            <div key={c.order_id}>
              <button
                type="button"
                className="baris"
                style={{
                  width: '100%',
                  background: 'none',
                  border: 'none',
                  borderBottom: '1px solid var(--garis)',
                  cursor: 'pointer',
                  textAlign: 'left',
                  padding: '14px 0',
                }}
                onClick={() => setTerbuka(terbuka === c.order_id ? null : c.order_id)}
                aria-expanded={terbuka === c.order_id}
              >
                <span className="baris-utama">
                  <span className="baris-judul" style={{ display: 'block' }}>
                    {c.product_name || 'Pesanan Shopee'}
                  </span>
                  <span className="baris-sub" style={{ display: 'block' }}>
                    {formatTanggal(c.order_time)} · Komisi kamu{' '}
                    {formatRp(Number(c.order_commission ?? 0) * (ctx.settings.userSharePercent / 100))}
                  </span>
                </span>
                <StatusBadge status={c.order_status} />
              </button>
              {terbuka === c.order_id && (
                  <DetailOrder c={c} userSharePercent={ctx.settings.userSharePercent} />
                )}
            </div>
          ))
        )}
      </Card>
    </>
  );
}
