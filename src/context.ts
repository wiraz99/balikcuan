import type {
  AffiliateLink,
  AppSettings,
  Conversion,
  Payout,
  Profile,
  Wallet,
} from './types';

export type Tab = 'beranda' | 'buat' | 'pesanan' | 'dompet' | 'pengaturan';

export interface Ctx {
  profile: Profile;
  settings: AppSettings;
  links: AffiliateLink[];
  conversions: Conversion[];
  payouts: Payout[];
  wallet: Wallet;
  muatUlang: () => Promise<void>;
  setTab: (t: Tab) => void;
  toast: (msg: string) => void;
  setProfile: (p: Profile) => void;
}
