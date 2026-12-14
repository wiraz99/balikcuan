import { useState, type ReactNode } from 'react';
import type { OrderStatus, PayoutStatus } from '../types';
import { STATUS_LABEL } from '../utils';

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <section className={`card ${className}`}>{children}</section>;
}

export async function salinTeks(teks: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(teks);
    return true;
  } catch {
    const ta = document.createElement('textarea');
    ta.value = teks;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {
      ok = false;
    }
    document.body.removeChild(ta);
    return ok;
  }
}

export function TombolSalin({
  teks,
  label = 'Salin',
  besar = false,
  toast,
}: {
  teks: string;
  label?: string;
  besar?: boolean;
  toast?: (msg: string) => void;
}) {
  const [tersalin, setTersalin] = useState(false);
  return (
    <button
      type="button"
      className={besar ? 'btn btn-outline btn-block' : 'btn btn-outline btn-small'}
      onClick={async () => {
        const ok = await salinTeks(teks);
        if (ok) {
          setTersalin(true);
          toast?.('Link tersalin. Tinggal tempel dan bagikan.');
          setTimeout(() => setTersalin(false), 2000);
        } else {
          toast?.('Gagal menyalin. Salin manual ya.');
        }
      }}
    >
      {tersalin ? 'Tersalin ✓' : label}
    </button>
  );
}

export function TombolBuka({ url, label = 'Buka Link' }: { url: string; label?: string }) {
  return (
    <a
      className="btn btn-hijau btn-block"
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      style={{ textDecoration: 'none' }}
    >
      {label}
    </a>
  );
}

const STATUS_CLASS: Record<OrderStatus, string> = {
  Dipesan: 'badge badge-abu',
  'Menunggu Validasi': 'badge badge-kuning',
  Tervalidasi: 'badge badge-biru',
  'Siap Dicairkan': 'badge badge-hijau',
  Gugur: 'badge badge-merah',
};

export function StatusBadge({ status }: { status: OrderStatus }) {
  return <span className={STATUS_CLASS[status]}>{STATUS_LABEL[status]}</span>;
}

const PAYOUT_CLASS: Record<PayoutStatus, string> = {
  Diajukan: 'badge badge-kuning',
  Disetujui: 'badge badge-biru',
  Ditransfer: 'badge badge-hijau',
  Ditolak: 'badge badge-merah',
};

export function PayoutBadge({ status }: { status: PayoutStatus }) {
  return <span className={PAYOUT_CLASS[status]}>{status}</span>;
}

export function ProgressPenarikan({ sekarang, target }: { sekarang: number; target: number }) {
  const persen = target > 0 ? Math.min(100, (sekarang / target) * 100) : 100;
  return (
    <div className="progress" role="progressbar" aria-valuenow={Math.round(persen)} aria-valuemin={0} aria-valuemax={100}>
      <div className="progress-isi" style={{ width: `${persen}%` }} />
    </div>
  );
}

export function PromoKomisi({ persen }: { persen: number }) {
  return (
    <div className="promo-komisi">
      🔥 {persen}% komisi Shopee langsung jadi milikmu — tanpa ribet urus pajak &amp; rekening!
    </div>
  );
}
