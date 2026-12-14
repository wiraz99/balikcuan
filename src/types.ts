export interface Profile {
  id: string;
  sub_id: string;
  email: string | null;
  display_name: string | null;
  is_admin: boolean;
  whatsapp: string | null;
  payout_method: 'ShopeePay' | 'Bank' | null;
  payout_number: string | null;
  payout_name: string | null;
  created_at: string;
}

export interface AffiliateLink {
  id: string;
  user_id: string;
  link_type: 'produk' | 'toko' | 'campaign';
  original_url: string;
  generated_url: string;
  sub_ids: string | null;
  product_name: string | null;
  campaign_code: string | null;
  clicks: number;
  orders: number;
  commission: number;
  created_at: string;
}

export type OrderStatus =
  | 'Dipesan'
  | 'Menunggu Validasi'
  | 'Tervalidasi'
  | 'Siap Dicairkan'
  | 'Gugur';

export interface Conversion {
  order_id: string;
  user_id: string | null;
  link_id: string | null;
  shop_name: string | null;
  product_name: string | null;
  purchase_value: number | null;
  item_commission: number | null;
  order_commission: number;
  order_status: OrderStatus;
  tag_link: string | null;
  order_time: string | null;
  validated_at: string | null;
  status_note: string | null;
  source: string;
  created_at: string;
  updated_at: string;
}

export type PayoutStatus = 'Diajukan' | 'Disetujui' | 'Ditransfer' | 'Ditolak';

export interface Payout {
  id: string;
  user_id: string;
  amount: number;
  status: PayoutStatus;
  method: 'ShopeePay' | 'Bank' | null;
  destination_number: string | null;
  destination_name: string | null;
  admin_note: string | null;
  requested_at: string;
  paid_at: string | null;
}

export interface SyncJob {
  id: string;
  started_at: string;
  finished_at: string | null;
  source: string;
  status: string;
  rows_created: number;
  rows_updated: number;
  note: string | null;
}

export interface AuditLog {
  id: string;
  actor: string;
  action: string;
  object_ref: string | null;
  detail: string | null;
  created_at: string;
}

export interface AppSettings {
  affiliateId: string;
  payoutThreshold: number;
  rateLimitPerHour: number;
  userSharePercent: number;
}

export interface Wallet {
  estimasi: number;
  tervalidasi: number;
  siapDicairkan: number;
  bisaDitarik: number;
  totalOrder: number;
}
