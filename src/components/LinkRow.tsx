import type { AffiliateLink } from '../types';
import { catatKlik } from '../data';
import { formatRp, formatTanggal, LINK_TYPE_LABEL } from '../utils';
import { TombolSalin } from './ui';

export default function LinkRow({
  link,
  toast,
  userSharePercent = 80,
}: {
  link: AffiliateLink;
  toast: (msg: string) => void;
  userSharePercent?: number;
}) {
  const judul = link.campaign_code || link.product_name || 'Link Shopee';
  // link.commission tersimpan bruto (100% dari Shopee); yang ditampilkan ke
  // user adalah jatahnya, sama seperti di Pesanan dan Dompet.
  const komisiUser =
    Number(link.commission ?? 0) * (Math.min(100, Math.max(0, userSharePercent)) / 100);
  return (
    <div className="baris">
      <div className="baris-utama">
        <div className="baris-judul">{judul}</div>
        <div className="baris-sub">
          {LINK_TYPE_LABEL[link.link_type]} · {formatTanggal(link.created_at)} ·{' '}
          {link.clicks} klik · {link.orders} order · komisi kamu {formatRp(komisiUser)}
        </div>
      </div>
      <div className="baris-aksi">
        <TombolSalin teks={link.generated_url} toast={toast} />
        <button
          type="button"
          className="btn btn-outline btn-small"
          onClick={() => {
            void catatKlik(link);
            window.open(link.generated_url, '_blank', 'noopener');
          }}
        >
          Buka
        </button>
      </div>
    </div>
  );
}
