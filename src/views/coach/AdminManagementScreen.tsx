import React, { useState } from 'react';
import { AppHeader } from '../../components/AppHeader';
import { SafeImg } from '../../components/SafeImg';
import { useHyrox } from '../../context/HyroxContext';
import { IMAGES } from '../../data/hyroxData';
import type { UserRole } from '../../types/hyrox';

export const AdminManagementScreen: React.FC = () => {
  const {
    adminUsers,
    updateAdminUserRole,
    relations,
    groups,
    broadcastNotification,
    navigate,
    showToast,
  } = useHyrox();

  const [uFilter, setUFilter] = useState<'ALL' | UserRole>('ALL');
  const [relFilter, setRelFilter] = useState<'ALL' | 'APPROVED' | 'PENDING'>('ALL');
  const [roleToast, setRoleToast] = useState(false);

  const [targetAudience, setTargetAudience] = useState('Tüm Kullanıcılar (Antrenör + Sporcu)');
  const [msgTitle, setMsgTitle] = useState('HYROX İstanbul 2027 Kayıtları Açıldı');
  const [msgBody, setMsgBody] = useState(
    'Yeni yarış takvimi ve güncel 2027 kategori ağırlıkları sisteme eklendi.'
  );
  const [broadcastToast, setBroadcastToast] = useState(false);

  const filteredUsers = adminUsers.filter((u) => uFilter === 'ALL' || u.role === uFilter);
  const filteredRelations = relations.filter((r) => relFilter === 'ALL' || r.status === relFilter);

  const handleRoleChange = (uid: string, newRole: UserRole) => {
    updateAdminUserRole(uid, newRole);
    setRoleToast(true);
    window.setTimeout(() => setRoleToast(false), 2000);
  };

  const handleBroadcast = () => {
    broadcastNotification(
      targetAudience,
      msgTitle.trim() || 'Sistem Duyurusu',
      msgBody.trim() || 'Duyuru detayı.'
    );
    setBroadcastToast(true);
    showToast('Sistem duyurusu tüm kullanıcıların bildirim ziline iletildi ✓');
    window.setTimeout(() => setBroadcastToast(false), 3000);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <AppHeader
        brandTag="AMS • ADMIN"
        rightActions={
          <>
            <button
              type="button"
              onClick={() => navigate('coach-athlete-matching')}
              className="px-gutter-md py-gutter-xs rounded bg-signal-yellow text-on-signal-yellow font-label text-label-sm cursor-pointer whitespace-nowrap"
            >
              QR &amp; Davet Merkezi
            </button>
            <button
              type="button"
              onClick={() => navigate('coach-dashboard')}
              className="px-gutter-md py-gutter-xs rounded border border-dark-outline-variant bg-dark-surface-container text-dark-on-surface font-label text-label-sm cursor-pointer whitespace-nowrap"
            >
              Antrenör Paneli
            </button>
          </>
        }
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-gutter-md lg:px-gutter-lg py-gutter-lg flex flex-col gap-gutter-lg">
        {/* Admin Overview Banner */}
        <div className="relative rounded-md overflow-hidden border border-light-outline-variant">
          <SafeImg
            src={IMAGES.heroGym}
            alt="HYROX Platform Yönetimi"
            className="w-full h-32 object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-dark-background/90 via-dark-background/60 to-transparent flex items-center px-gutter-lg">
            <div>
              <span className="px-gutter-sm py-gutter-xs rounded-sm bg-signal-yellow text-on-signal-yellow font-label text-label-sm">
                YÖNETİM &amp; DUYURU
              </span>
              <p className="font-headline text-headline-md text-dark-on-surface mt-gutter-xs">
                N:N Çoklu Antrenör / Sporcu / Sınıf İlişkileri &amp; Genel Bildirim Yayını
              </p>
            </div>
          </div>
        </div>

        {/* 4-Card KPI Strip */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-gutter-md">
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-md">
            <p className="font-label text-label-sm text-light-on-surface-variant">
              TOPLAM ANTRENÖR
            </p>
            <p className="font-mono text-display-lg text-light-on-surface tabular-nums">6</p>
          </div>
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-md">
            <p className="font-label text-label-sm text-light-on-surface-variant">TOPLAM SPORCU</p>
            <p className="font-mono text-display-lg text-light-on-surface tabular-nums">48</p>
          </div>
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-md">
            <p className="font-label text-label-sm text-light-on-surface-variant">
              N:N AKTİF BAĞLANTI
            </p>
            <p className="font-mono text-display-lg text-wayfinding-green tabular-nums">64</p>
          </div>
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-md">
            <p className="font-label text-label-sm text-light-on-surface-variant">AKTİF SINIF</p>
            <p className="font-mono text-display-lg text-wayfinding-amber tabular-nums">
              {groups.length + 6}
            </p>
          </div>
        </section>

        {/* Registered Users & Role Management */}
        <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden">
          <div className="px-gutter-lg py-gutter-md border-b border-light-outline-variant flex flex-wrap items-center justify-between gap-gutter-md">
            <div>
              <h2 className="font-headline text-headline-md text-light-on-surface">
                Kayıtlı Kullanıcılar &amp; Rol Yönetimi
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Kullanıcılar ilk Google girişinde rolünü seçer; Admin dilediği zaman rolü
                değiştirebilir.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-gutter-xs">
              {roleToast && (
                <span className="px-gutter-sm py-gutter-xs rounded-sm bg-wayfinding-green text-on-wayfinding-green font-label text-label-sm">
                  Kullanıcı rolü güncellendi ✓
                </span>
              )}
              {(
                [
                  { id: 'ALL', label: 'Tümü' },
                  { id: 'ATHLETE', label: 'Sporcu' },
                  { id: 'COACH', label: 'Antrenör' },
                  { id: 'BOTH', label: 'Çift Rol' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setUFilter(tab.id)}
                  className={
                    uFilter === tab.id
                      ? 'px-gutter-sm py-gutter-xs rounded bg-signal-yellow text-on-signal-yellow font-label text-label-sm cursor-pointer'
                      : 'px-gutter-sm py-gutter-xs rounded border border-light-outline-variant text-light-on-surface font-label text-label-sm cursor-pointer'
                  }
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-light-inverse-surface text-light-inverse-on-surface">
                <tr>
                  <th className="px-gutter-md py-gutter-sm font-label text-label-sm uppercase">
                    Kullanıcı
                  </th>
                  <th className="px-gutter-md py-gutter-sm font-label text-label-sm uppercase">
                    Google E-posta
                  </th>
                  <th className="px-gutter-md py-gutter-sm font-label text-label-sm uppercase">
                    İlk Giriş Seçimi
                  </th>
                  <th className="px-gutter-md py-gutter-sm font-label text-label-sm uppercase">
                    Aktif Rol (Admin Değiştir)
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant font-body text-body-sm">
                {filteredUsers.map((u) => (
                  <tr key={u.id} className="hover:bg-light-surface-container-low">
                    <td className="px-gutter-md py-gutter-sm font-headline text-title-md text-light-on-surface">
                      {u.name}
                    </td>
                    <td className="px-gutter-md py-gutter-sm font-mono text-mono-sm text-light-on-surface-variant">
                      {u.email}
                    </td>
                    <td className="px-gutter-md py-gutter-sm font-body text-body-sm text-light-on-surface-variant">
                      {u.initial}
                    </td>
                    <td className="px-gutter-md py-gutter-sm">
                      <select
                        value={u.role}
                        onChange={(e) => handleRoleChange(u.id, e.target.value as UserRole)}
                        className="rounded border border-light-outline-variant bg-light-surface-container-low px-gutter-sm py-gutter-xs font-label text-label-sm text-light-on-surface"
                      >
                        <option value="ATHLETE">Sporcu</option>
                        <option value="COACH">Antrenör</option>
                        <option value="BOTH">Sporcu + Antrenör</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Bottom Split: N:N Relationship Directory + Admin Global Notification Broadcast */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
          <section className="lg:col-span-7 bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden">
            <div className="px-gutter-lg py-gutter-md border-b border-light-outline-variant flex flex-wrap items-center justify-between gap-gutter-md">
              <div>
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  N:N Kullanıcı &amp; Sınıf İlişkileri
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Kullanıcılar karşılıklı davet veya QR ile otomatik bağlanır.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-gutter-xs">
                {(
                  [
                    { id: 'ALL', label: 'Tümü' },
                    { id: 'APPROVED', label: 'Aktif' },
                    { id: 'PENDING', label: 'Davette' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setRelFilter(tab.id)}
                    className={
                      relFilter === tab.id
                        ? 'px-gutter-sm py-gutter-xs rounded bg-signal-yellow text-on-signal-yellow font-label text-label-sm cursor-pointer'
                        : 'px-gutter-sm py-gutter-xs rounded border border-light-outline-variant text-light-on-surface font-label text-label-sm cursor-pointer'
                    }
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-light-inverse-surface text-light-inverse-on-surface">
                  <tr>
                    <th className="px-gutter-md py-gutter-sm font-label text-label-sm uppercase">
                      Antrenör / Sınıf
                    </th>
                    <th className="px-gutter-md py-gutter-sm font-label text-label-sm uppercase">
                      Sporcu
                    </th>
                    <th className="px-gutter-md py-gutter-sm font-label text-label-sm uppercase">
                      Bağlantı
                    </th>
                    <th className="px-gutter-md py-gutter-sm font-label text-label-sm uppercase">
                      Durum
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant font-body text-body-sm">
                  {filteredRelations.map((r) => (
                    <tr key={r.id} className="hover:bg-light-surface-container-low">
                      <td className="px-gutter-md py-gutter-sm font-headline text-title-md text-light-on-surface">
                        {r.coach}
                      </td>
                      <td className="px-gutter-md py-gutter-sm font-title text-title-md text-light-on-surface">
                        {r.athlete}
                      </td>
                      <td className="px-gutter-md py-gutter-sm font-body text-body-sm text-light-on-surface-variant">
                        {r.type}
                      </td>
                      <td className="px-gutter-md py-gutter-sm">
                        <span
                          className={`px-gutter-sm py-gutter-xs rounded-sm font-label text-label-sm ${
                            r.status === 'APPROVED'
                              ? 'bg-wayfinding-green text-on-wayfinding-green'
                              : 'bg-wayfinding-amber text-on-wayfinding-amber'
                          }`}
                        >
                          {r.status === 'APPROVED' ? 'AKTİF' : 'BEKLİYOR'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <aside className="lg:col-span-5 bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between pb-gutter-sm border-b border-light-outline-variant">
              <h2 className="font-headline text-headline-md text-light-on-surface">
                Sistem Duyurusu Gönder
              </h2>
              <span className="px-gutter-sm py-gutter-xs rounded-sm bg-signal-yellow text-on-signal-yellow font-label text-label-sm">
                ÜST BİLDİRİM
              </span>
            </div>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-light-on-surface-variant uppercase">
                Hedef Kitle
              </span>
              <select
                value={targetAudience}
                onChange={(e) => setTargetAudience(e.target.value)}
                className="w-full rounded border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-sm font-body text-body-md"
              >
                <option value="Tüm Kullanıcılar (Antrenör + Sporcu)">
                  Tüm Kullanıcılar (Antrenör + Sporcu)
                </option>
                <option value="Yalnızca Antrenörler">Yalnızca Antrenörler</option>
                <option value="Yalnızca Sporcular">Yalnızca Sporcular</option>
              </select>
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-light-on-surface-variant uppercase">
                Duyuru Başlığı
              </span>
              <input
                type="text"
                value={msgTitle}
                onChange={(e) => setMsgTitle(e.target.value)}
                className="w-full rounded border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-sm font-body text-body-md"
              />
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-light-on-surface-variant uppercase">
                Mesaj İçeriği
              </span>
              <textarea
                rows={3}
                value={msgBody}
                onChange={(e) => setMsgBody(e.target.value)}
                className="w-full rounded border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-sm font-body text-body-md"
              />
            </label>

            <button
              type="button"
              onClick={handleBroadcast}
              className="w-full py-gutter-sm rounded bg-light-inverse-surface text-light-inverse-on-surface font-label text-label-lg cursor-pointer"
            >
              Tüm Ekranlara Bildirim Gönder
            </button>

            {broadcastToast && (
              <p className="font-label text-label-sm text-wayfinding-green text-center">
                Bildirim tüm kullanıcıların üst bildirim ziline iletildi ✓
              </p>
            )}
          </aside>
        </div>
      </main>
    </div>
  );
};
