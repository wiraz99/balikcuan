import { useCallback, useEffect, useRef, useState } from 'react';
import type { Ctx } from '../context';
import { supabase } from '../supabaseClient';
import { tulisAudit } from '../data';
import type { AuditLog, Conversion, Payout, Profile, SyncJob } from '../types';
import {
  formatRp,
  formatTanggal,
  formatTanggalJam,
  mapStatusShopee,
  normalisasiHeader,
  parseAngka,
  parseCsv,
  parseWaktu,
  samarkanNomor,
} from '../utils';
import { Card, PayoutBadge, StatusBadge } from '../components/ui';

interface Statistik {
  user: number;
  link: number;
  order: number;
  komisi: number;
  payoutMenunggu: number;
  payoutMenungguRp: number;
}

export default function Admin({ ctx }: { ctx: Ctx }) {
  const [stat, setStat] = useState<Statistik | null>(null);
  const [users, setUsers] = useState<Profile[]>([]);
  const [takTeratribusi, setTakTeratribusi] = useState<Conversion[]>([]);
  const [payouts, setPayouts] = useState<Payout[]>([]);
  const [syncJobs, setSyncJobs] = useState<SyncJob[]>([]);
  const [audit, setAudit] = useState<AuditLog[]>([]);
  const [memuat, setMemuat] = useState(true);
  const [pesan, setPesan] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [sibuk, setSibuk] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const [pemilikPilihan, setPemilikPilihan] = useState<Record<string, string>>({});
  const [catatanPayout, setCatatanPayout] = useState<Record<string, string>>({});
  const [formSettings, setFormSettings] = useState({
    affiliateId: ctx.settings.affiliateId,
    threshold: String(ctx.settings.payoutThreshold),
    rateLimit: String(ctx.settings.rateLimitPerHour),
    userShare: String(ctx.settings.userSharePercent),
  });

  const muat = useCallback(async () => {
    setMemuat(true);
    try {
      const [u, l, c, p, tak, pay, sj, al] = await Promise.all([
        supabase.from('profiles').select('*').order('created_at', { ascending: true }).limit(500),
        supabase.from('affiliate_links').select('id', { count: 'exact', head: true }),
        supabase.from('conversions').select('order_commission, order_status').limit(5000),
        supabase.from('payouts').select('*').order('requested_at', { ascending: false }).limit(200),
        supabase
          .from('conversions')
          .select('*')
          .is('user_id', null)
          .order('order_time', { ascending: false, nullsFirst: false })
          .limit(200),
        supabase.from('payouts').select('amount, status').limit(5000),
        supabase.from('sync_jobs').select('*').order('started_at', { ascending: false }).limit(30),
        supabase.from('audit_logs').select('*').order('created_at', { ascending: false }).limit(30),
      ]);
      const conversions = (c.data ?? []) as Pick<Conversion, 'order_commission' | 'order_status'>[];
      const semuaPayout = (pay.data ?? []) as Pick<Payout, 'amount' | 'status'>[];
      const menunggu = semuaPayout.filter((x) => x.status === 'Diajukan');
      setUsers((u.data ?? []) as Profile[]);
      setStat({
        user: (u.data ?? []).length,
        link: l.count ?? 0,
        order: conversions.filter((x) => x.order_status !== 'Gugur').length,
        komisi: conversions
          .filter((x) => x.order_status !== 'Gugur')
          .reduce((s, x) => s + Number(x.order_commission ?? 0), 0),
        payoutMenunggu: menunggu.length,
        payoutMenungguRp: menunggu.reduce((s, x) => s + Number(x.amount ?? 0), 0),
      });
      setTakTeratribusi((tak.data ?? []) as Conversion[]);
      setPayouts((p.data ?? []) as Payout[]);
      setSyncJobs((sj.data ?? []) as SyncJob[]);
      setAudit((al.data ?? []) as AuditLog[]);
    } catch {
      setError('Gagal memuat data admin. Coba muat ulang.');
    } finally {
      setMemuat(false);
    }
  }, []);

  useEffect(() => {
    void muat();
  }, [muat]);

  const namaUser = (id: string | null) => {
    if (!id) return '-';
    const u = users.find((x) => x.id === id);
    return u ? `${u.display_name || u.email || u.sub_id} (${u.sub_id})` : id.slice(0, 8);
  };

  // ---------- Impor CSV ----------
  async function imporCsv(file: File) {
    setError(null);
    setPesan(null);
    setSibuk(true);
    try {
      const teks = await file.text();
      const baris = parseCsv(teks);
      if (baris.length < 2) throw new Error('File CSV kosong atau hanya berisi header.');
      const header = baris[0].map(normalisasiHeader);
      const idx = (nama: string[]) => header.findIndex((h) => nama.includes(h));
      const kolom = {
        orderId: idx(['orderid']),
        orderTime: idx(['ordertime']),
        shopName: idx(['shopname']),
        productName: idx(['productname']),
        purchaseValue: idx(['purchasevalue']),
        itemCommission: idx(['itemcommission']),
        orderCommission: idx(['ordercommission']),
        orderStatus: idx(['orderstatus']),
        tag: idx(['taglink', 'subid', 'subid1', 'tag']),
      };
      if (kolom.orderId < 0) {
        throw new Error(
          'Kolom "Order id" tidak ditemukan. Pastikan file ini Conversion Report dari Shopee Affiliate.',
        );
      }
      const ambil = (r: string[], i: number) => (i >= 0 ? (r[i] ?? '').trim() : '');

      const { data: profiles } = await supabase.from('profiles').select('id, sub_id');
      const profilBySub = new Map((profiles ?? []).map((p) => [p.sub_id, p.id as string]));
      const { data: semuaLink } = await supabase
        .from('affiliate_links')
        .select('id, user_id, sub_ids, created_at')
        .order('created_at', { ascending: false })
        .limit(5000);
      const cariLink = (userId: string, tag: string) =>
        (semuaLink ?? []).find(
          (l) =>
            l.user_id === userId &&
            (l.sub_ids === tag ||
              (l.sub_ids ?? '').split(',').map((s: string) => s.trim()).includes(tag)),
        )?.id ?? null;

      const dataBaris = baris.slice(1).filter((r) => ambil(r, kolom.orderId) !== '');
      const orderIds = dataBaris.map((r) => ambil(r, kolom.orderId));
      const existing = new Map<string, { user_id: string | null; link_id: string | null }>();
      for (let i = 0; i < orderIds.length; i += 200) {
        const { data } = await supabase
          .from('conversions')
          .select('order_id, user_id, link_id')
          .in('order_id', orderIds.slice(i, i + 200));
        for (const row of data ?? []) existing.set(row.order_id, row);
      }

      let takTeratribusiCount = 0;
      const rows = dataBaris.map((r) => {
        const orderId = ambil(r, kolom.orderId);
        const tagMentah = ambil(r, kolom.tag);
        const tag = tagMentah && tagMentah !== '----' ? tagMentah : null;
        const userDariTag = tag ? (profilBySub.get(tag) ?? null) : null;
        const lama = existing.get(orderId);
        const userId = lama?.user_id ?? userDariTag;
        const linkId =
          lama?.link_id ?? (userId && tag ? cariLink(userId, tag) : null);
        if (!userId) takTeratribusiCount += 1;
        const statusMentah = ambil(r, kolom.orderStatus);
        return {
          order_id: orderId,
          user_id: userId,
          link_id: linkId,
          shop_name: ambil(r, kolom.shopName) || null,
          product_name: ambil(r, kolom.productName) || null,
          purchase_value: parseAngka(ambil(r, kolom.purchaseValue)),
          item_commission: parseAngka(ambil(r, kolom.itemCommission)),
          order_commission: parseAngka(ambil(r, kolom.orderCommission)) ?? 0,
          order_status: mapStatusShopee(statusMentah),
          tag_link: tag,
          order_time: parseWaktu(ambil(r, kolom.orderTime)),
          status_note: statusMentah ? `Status Shopee: ${statusMentah}` : null,
          source: 'IMPOR_CSV',
          updated_at: new Date().toISOString(),
        };
      });

      const { error: errUpsert } = await supabase
        .from('conversions')
        .upsert(rows, { onConflict: 'order_id' });
      if (errUpsert) throw new Error('Impor gagal: ' + errUpsert.message);

      const dibuat = rows.filter((r) => !existing.has(r.order_id)).length;
      const diperbarui = rows.length - dibuat;
      await supabase.from('sync_jobs').insert({
        source: 'IMPOR_CSV_ADMIN',
        status: 'Selesai',
        rows_created: dibuat,
        rows_updated: diperbarui,
        finished_at: new Date().toISOString(),
        note: `file=${file.name} kind=conversion created=${dibuat} updated=${diperbarui} unattributed=${takTeratribusiCount}`,
      });
      await tulisAudit(
        ctx.profile.email || ctx.profile.sub_id,
        'IMPOR_CSV',
        file.name,
        `created=${dibuat} updated=${diperbarui} unattributed=${takTeratribusiCount}`,
      );
      setPesan(
        `Impor selesai: ${dibuat} order baru, ${diperbarui} diperbarui, ${takTeratribusiCount} masuk antrean Tak Teratribusi.`,
      );
      await muat();
      await ctx.muatUlang();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Impor gagal.');
    } finally {
      setSibuk(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  }

  // ---------- Tetapkan pemilik ----------
  async function tetapkanPemilik(c: Conversion) {
    const userId = pemilikPilihan[c.order_id];
    if (!userId) {
      setError('Pilih dulu pemilik untuk order ' + c.order_id);
      return;
    }
    setSibuk(true);
    setError(null);
    const pemilik = users.find((u) => u.id === userId);
    let linkId: string | null = null;
    if (pemilik) {
      const { data } = await supabase
        .from('affiliate_links')
        .select('id')
        .eq('user_id', userId)
        .eq('sub_ids', pemilik.sub_id)
        .order('created_at', { ascending: false })
        .limit(1);
      linkId = data?.[0]?.id ?? null;
    }
    const { error } = await supabase
      .from('conversions')
      .update({ user_id: userId, link_id: linkId, updated_at: new Date().toISOString() })
      .eq('order_id', c.order_id);
    setSibuk(false);
    if (error) {
      setError('Gagal menetapkan pemilik: ' + error.message);
      return;
    }
    await tulisAudit(
      ctx.profile.email || ctx.profile.sub_id,
      'TETAPKAN_PEMILIK',
      c.order_id,
      `pemilik=${pemilik?.sub_id ?? userId}`,
    );
    setPesan(`Order ${c.order_id} ditetapkan ke ${namaUser(userId)}.`);
    await muat();
  }

  // ---------- Payout ----------
  async function ubahPayout(p: Payout, status: Payout['status']) {
    const catatan = (catatanPayout[p.id] ?? '').trim();
    if (status === 'Ditolak' && !catatan) {
      setError('Isi alasan penolakan dulu.');
      return;
    }
    setSibuk(true);
    setError(null);
    const { error } = await supabase
      .from('payouts')
      .update({
        status,
        admin_note: catatan || p.admin_note,
        paid_at: status === 'Ditransfer' ? new Date().toISOString() : p.paid_at,
      })
      .eq('id', p.id);
    setSibuk(false);
    if (error) {
      setError('Gagal mengubah payout: ' + error.message);
      return;
    }
    await tulisAudit(
      ctx.profile.email || ctx.profile.sub_id,
      'PAYOUT_' + status.toUpperCase(),
      p.id,
      catatan || null,
    );
    setPesan(`Payout ${formatRp(p.amount)} → ${status}.`);
    await muat();
    await ctx.muatUlang();
  }

  // ---------- Pengaturan ----------
  async function simpanSettings() {
    setSibuk(true);
    setError(null);
    const rows = [
      { key: 'affiliate_id', value: formSettings.affiliateId.trim() },
      { key: 'payout_threshold', value: Number(formSettings.threshold) || 10000 },
      { key: 'rate_limit_per_hour', value: Number(formSettings.rateLimit) || 20 },
      {
        key: 'user_share_percent',
        value: Math.min(100, Math.max(0, Number(formSettings.userShare) || 80)),
      },
    ];
    const { error } = await supabase.from('settings').upsert(rows, { onConflict: 'key' });
    setSibuk(false);
    if (error) {
      setError('Gagal menyimpan pengaturan: ' + error.message);
      return;
    }
    await tulisAudit(ctx.profile.email || ctx.profile.sub_id, 'UBAH_PENGATURAN', null, JSON.stringify(rows));
    setPesan('Pengaturan tersimpan.');
    await ctx.muatUlang();
  }

  // ---------- Pemeriksaan ----------
  async function pemeriksaan() {
    setSibuk(true);
    setError(null);
    setPesan(null);
    try {
      const [{ data: links }, { data: clicks }, { data: convs }] = await Promise.all([
        supabase.from('affiliate_links').select('id, clicks, orders, commission').limit(5000),
        supabase.from('link_clicks').select('link_id').limit(10000),
        supabase.from('conversions').select('link_id, order_commission, order_status').limit(10000),
      ]);
      const klikPer = new Map<string, number>();
      for (const k of clicks ?? []) klikPer.set(k.link_id, (klikPer.get(k.link_id) ?? 0) + 1);
      const orderPer = new Map<string, number>();
      const komisiPer = new Map<string, number>();
      for (const c of convs ?? []) {
        if (!c.link_id || c.order_status === 'Gugur') continue;
        orderPer.set(c.link_id, (orderPer.get(c.link_id) ?? 0) + 1);
        komisiPer.set(c.link_id, (komisiPer.get(c.link_id) ?? 0) + Number(c.order_commission ?? 0));
      }
      let diperbarui = 0;
      let ditolak = 0;
      let sudahBenar = 0;
      for (const l of links ?? []) {
        const baru = {
          clicks: klikPer.get(l.id) ?? 0,
          orders: orderPer.get(l.id) ?? 0,
          commission: komisiPer.get(l.id) ?? 0,
        };
        if (
          baru.clicks === l.clicks &&
          baru.orders === l.orders &&
          Number(baru.commission) === Number(l.commission)
        ) {
          sudahBenar += 1;
          continue;
        }
        const { data, error } = await supabase
          .from('affiliate_links')
          .update(baru)
          .eq('id', l.id)
          .select('id');
        if (error || !data || data.length === 0) ditolak += 1;
        else diperbarui += 1;
      }
      const ringkasan = `link diperiksa=${(links ?? []).length} sudah benar=${sudahBenar} diperbarui=${diperbarui} ditolak policy=${ditolak}`;
      await supabase.from('sync_jobs').insert({
        source: 'PEMERIKSAAN_MANUAL',
        status: 'Selesai',
        finished_at: new Date().toISOString(),
        note: ringkasan,
      });
      await tulisAudit(ctx.profile.email || ctx.profile.sub_id, 'PEMERIKSAAN', null, ringkasan);
      setPesan(
        `Pemeriksaan selesai: ${sudahBenar} link sudah benar, ${diperbarui} diperbarui` +
          (ditolak > 0
            ? `, ${ditolak} tidak bisa diperbarui dari sini (counter link milik user lain hanya bisa diubah pemiliknya/worker).`
            : '.'),
      );
      await muat();
      await ctx.muatUlang();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Pemeriksaan gagal.');
    } finally {
      setSibuk(false);
    }
  }

  const antreanPayout = payouts.filter((p) => p.status === 'Diajukan' || p.status === 'Disetujui');

  return (
    <>
      <h1>Admin</h1>
      <p className="lembut">Halaman khusus admin. User biasa tidak melihat halaman ini.</p>
      {error && <div className="pesan-error">{error}</div>}
      {pesan && <div className="pesan-sukses">{pesan}</div>}
      {memuat && <p className="lembut">Memuat data admin…</p>}

      {stat && (
        <div className="stat-grid">
          <div className="angka-kartu">
            <div className="angka-label">User</div>
            <div className="angka-nilai">{stat.user}</div>
          </div>
          <div className="angka-kartu">
            <div className="angka-label">Link</div>
            <div className="angka-nilai">{stat.link}</div>
          </div>
          <div className="angka-kartu">
            <div className="angka-label">Order</div>
            <div className="angka-nilai">{stat.order}</div>
          </div>
          <div className="angka-kartu">
            <div className="angka-label">Total komisi</div>
            <div className="angka-nilai">{formatRp(stat.komisi)}</div>
          </div>
          <div className="angka-kartu">
            <div className="angka-label">Payout menunggu</div>
            <div className="angka-nilai oranye">
              {stat.payoutMenunggu} · {formatRp(stat.payoutMenungguRp)}
            </div>
          </div>
        </div>
      )}

      <Card>
        <h2>Impor CSV Conversion Report</h2>
        <p className="lembut">
          Unduh Conversion Report dari Shopee Affiliate, lalu unggah file CSV-nya di sini. Order
          dicocokkan ke user lewat Tag_link (ID Affiliate).
        </p>
        <input
          ref={fileRef}
          type="file"
          accept=".csv,text/csv"
          style={{ display: 'none' }}
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void imporCsv(f);
          }}
        />
        <button
          type="button"
          className="btn btn-primary btn-block"
          disabled={sibuk}
          onClick={() => fileRef.current?.click()}
        >
          {sibuk ? 'Memproses…' : 'Pilih File CSV & Impor'}
        </button>
        <button
          type="button"
          className="btn btn-outline btn-block"
          style={{ marginTop: 10 }}
          disabled={sibuk}
          onClick={() => void pemeriksaan()}
        >
          Jalankan Pemeriksaan Sekarang
        </button>
        <p className="caption" style={{ marginTop: 8, marginBottom: 0 }}>
          Pemeriksaan menghitung ulang counter klik/order/komisi tiap link dari data yang ada.
        </p>
      </Card>

      <Card>
        <h2>Antrean payout ({antreanPayout.length})</h2>
        {antreanPayout.length === 0 ? (
          <p className="lembut" style={{ margin: 0 }}>Tidak ada pengajuan penarikan menunggu.</p>
        ) : (
          antreanPayout.map((p) => (
            <div key={p.id} style={{ borderBottom: '1px solid var(--garis)', padding: '12px 0' }}>
              <div className="baris" style={{ borderBottom: 'none', padding: 0 }}>
                <div className="baris-utama">
                  <div className="baris-judul">
                    {formatRp(p.amount)} · {namaUser(p.user_id)}
                  </div>
                  <div className="baris-sub">
                    {formatTanggal(p.requested_at)} · {p.method ?? '-'} {p.destination_number ?? ''}
                    {p.destination_name ? ` a.n. ${p.destination_name}` : ''}
                  </div>
                </div>
                <PayoutBadge status={p.status} />
              </div>
              <input
                type="text"
                placeholder="Catatan / bukti transfer / alasan tolak"
                value={catatanPayout[p.id] ?? ''}
                onChange={(e) => setCatatanPayout({ ...catatanPayout, [p.id]: e.target.value })}
                style={{ margin: '10px 0' }}
              />
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {p.status === 'Diajukan' && (
                  <button type="button" className="btn btn-outline btn-small" disabled={sibuk} onClick={() => void ubahPayout(p, 'Disetujui')}>
                    Setujui
                  </button>
                )}
                <button type="button" className="btn btn-outline btn-small" disabled={sibuk} onClick={() => void ubahPayout(p, 'Ditransfer')}>
                  Tandai sudah ditransfer
                </button>
                <button type="button" className="btn btn-bahaya btn-small" disabled={sibuk} onClick={() => void ubahPayout(p, 'Ditolak')}>
                  Tolak
                </button>
              </div>
            </div>
          ))
        )}
      </Card>

      <Card>
        <h2>Tak Teratribusi ({takTeratribusi.length})</h2>
        <p className="lembut">Order yang Tag_link-nya tidak cocok ke user mana pun.</p>
        {takTeratribusi.length === 0 ? (
          <p className="lembut" style={{ margin: 0 }}>Antrean kosong. Bagus.</p>
        ) : (
          takTeratribusi.map((c) => (
            <div key={c.order_id} style={{ borderBottom: '1px solid var(--garis)', padding: '12px 0' }}>
              <div className="baris" style={{ borderBottom: 'none', padding: 0 }}>
                <div className="baris-utama">
                  <div className="baris-judul">{c.product_name || c.order_id}</div>
                  <div className="baris-sub">
                    {c.order_id} · Tag_link: {c.tag_link ?? '-'} · Komisi {formatRp(c.order_commission)} ·{' '}
                    {formatTanggal(c.order_time)}
                  </div>
                </div>
                <StatusBadge status={c.order_status} />
              </div>
              <div style={{ display: 'flex', gap: 8, marginTop: 10, flexWrap: 'wrap' }}>
                <select
                  value={pemilikPilihan[c.order_id] ?? ''}
                  onChange={(e) => setPemilikPilihan({ ...pemilikPilihan, [c.order_id]: e.target.value })}
                  style={{ flex: 1, minWidth: 200 }}
                >
                  <option value="">Pilih pemilik…</option>
                  {users.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.display_name || u.email} ({u.sub_id})
                    </option>
                  ))}
                </select>
                <button type="button" className="btn btn-outline" disabled={sibuk} onClick={() => void tetapkanPemilik(c)}>
                  Tetapkan
                </button>
              </div>
            </div>
          ))
        )}
      </Card>

      <Card>
        <h2>Daftar user ({users.length})</h2>
        <div className="tabel-wrap">
          <table>
            <thead>
              <tr>
                <th>Nama</th>
                <th>ID Affiliate</th>
                <th>Email</th>
                <th>Rekening</th>
                <th>Daftar</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td>
                    {u.display_name || '-'}
                    {u.is_admin ? ' (admin)' : ''}
                  </td>
                  <td>{u.sub_id}</td>
                  <td>{u.email || '-'}</td>
                  <td>
                    {u.payout_method ? `${u.payout_method} ${samarkanNomor(u.payout_number)}` : '-'}
                  </td>
                  <td>{formatTanggal(u.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Card>
        <h2>Pengaturan platform</h2>
        <label className="field">
          <span>Affiliate ID Shopee</span>
          <input
            type="text"
            value={formSettings.affiliateId}
            onChange={(e) => setFormSettings({ ...formSettings, affiliateId: e.target.value })}
          />
        </label>
        <div className="form-grid">
          <label className="field">
            <span>Minimal penarikan (Rp)</span>
            <input
              type="number"
              value={formSettings.threshold}
              onChange={(e) => setFormSettings({ ...formSettings, threshold: e.target.value })}
            />
          </label>
          <label className="field">
            <span>Jatah user dari komisi (%)</span>
            <input
              type="number"
              min={0}
              max={100}
              value={formSettings.userShare}
              onChange={(e) => setFormSettings({ ...formSettings, userShare: e.target.value })}
            />
          </label>
          <label className="field">
            <span>Batas link per jam</span>
            <input
              type="number"
              value={formSettings.rateLimit}
              onChange={(e) => setFormSettings({ ...formSettings, rateLimit: e.target.value })}
            />
          </label>
        </div>
        <button type="button" className="btn btn-outline btn-block" disabled={sibuk} onClick={() => void simpanSettings()}>
          Simpan Pengaturan
        </button>
      </Card>

      <Card>
        <h2>Riwayat sinkronisasi</h2>
        {syncJobs.length === 0 ? (
          <p className="lembut" style={{ margin: 0 }}>Belum ada riwayat.</p>
        ) : (
          syncJobs.map((j) => (
            <div className="baris" key={j.id}>
              <div className="baris-utama">
                <div className="baris-judul">
                  {j.source} · {j.status}
                </div>
                <div className="baris-sub" style={{ whiteSpace: 'normal' }}>
                  {formatTanggalJam(j.started_at)} · baru {j.rows_created} · diperbarui {j.rows_updated}
                  {j.note ? ` · ${j.note}` : ''}
                </div>
              </div>
            </div>
          ))
        )}
      </Card>

      <Card>
        <h2>Log audit</h2>
        {audit.length === 0 ? (
          <p className="lembut" style={{ margin: 0 }}>Belum ada log.</p>
        ) : (
          audit.map((a) => (
            <div className="baris" key={a.id}>
              <div className="baris-utama">
                <div className="baris-judul">
                  {a.action}
                  {a.object_ref ? ` · ${a.object_ref}` : ''}
                </div>
                <div className="baris-sub" style={{ whiteSpace: 'normal' }}>
                  {formatTanggalJam(a.created_at)} · {a.actor}
                  {a.detail ? ` · ${a.detail}` : ''}
                </div>
              </div>
            </div>
          ))
        )}
      </Card>
    </>
  );
}
