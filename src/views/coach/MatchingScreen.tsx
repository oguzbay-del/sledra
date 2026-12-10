import React, { useState } from 'react';
import { AppHeader } from '../../components/AppHeader';
import { SafeImg } from '../../components/SafeImg';
import { useHyrox } from '../../context/HyroxContext';

export const MatchingScreen: React.FC = () => {
  const { people, updatePersonStatus, showToast } = useHyrox();

  const [roleFilter, setRoleFilter] = useState<'ALL' | 'COACH' | 'ATHLETE' | 'FRIEND'>('ALL');
  const [query, setQuery] = useState('');

  const filtered = people.filter((p) => {
    const matchRole = roleFilter === 'ALL' || p.role === roleFilter;
    const q = query.trim().toLowerCase();
    return (
      matchRole &&
      (!q ||
        p.name.toLowerCase().includes(q) ||
        p.city.toLowerCase().includes(q) ||
        p.code.toLowerCase().includes(q))
    );
  });

  const incoming = people.filter((p) => p.status === 'INCOMING');
  const active = people.filter((p) => p.status === 'CONNECTED');

  return (
    <div className="min-h-screen flex flex-col">
      <AppHeader />

      <main className="flex-1 max-w-7xl w-full mx-auto px-gutter-md lg:px-gutter-lg py-gutter-lg grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
        {/* Left: QR & WhatsApp Share + Search Directory */}
        <div className="lg:col-span-7 flex flex-col gap-gutter-lg">
          <section className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg flex flex-wrap items-center justify-between gap-gutter-lg">
            <div className="flex items-center gap-gutter-md">
              <div
                className="p-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-low shrink-0"
                aria-label="Kişisel QR Kod"
              >
                <svg
                  width="72"
                  height="72"
                  viewBox="0 0 36 36"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  role="img"
                  aria-label="QR Kod"
                >
                  <rect width="36" height="36" fill="#FFFFFF" />
                  <rect x="2" y="2" width="10" height="10" stroke="#1F1B10" strokeWidth="2" />
                  <rect x="5" y="5" width="4" height="4" fill="#1F1B10" />
                  <rect x="24" y="2" width="10" height="10" stroke="#1F1B10" strokeWidth="2" />
                  <rect x="27" y="5" width="4" height="4" fill="#1F1B10" />
                  <rect x="2" y="24" width="10" height="10" stroke="#1F1B10" strokeWidth="2" />
                  <rect x="5" y="27" width="4" height="4" fill="#1F1B10" />
                  <rect x="15" y="4" width="4" height="4" fill="#1F1B10" />
                  <rect x="15" y="12" width="6" height="6" fill="#FFD100" />
                  <rect x="4" y="15" width="6" height="4" fill="#1F1B10" />
                  <rect x="24" y="15" width="4" height="6" fill="#1F1B10" />
                  <rect x="16" y="24" width="6" height="4" fill="#1F1B10" />
                  <rect x="26" y="26" width="6" height="6" fill="#1F1B10" />
                </svg>
              </div>
              <div>
                <span className="px-gutter-sm py-gutter-xs rounded-sm bg-signal-yellow text-on-signal-yellow font-label text-label-sm">
                  KİŞİSEL QR &amp; DAVET LİNKİ
                </span>
                <h2 className="font-headline text-title-md text-light-on-surface mt-gutter-xs">
                  Kod: HYX-AHMET-2027
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Arkadaş, antrenör veya sporcu eklemek için QR okut ya da WhatsApp&apos;tan link
                  gönder.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-gutter-sm">
              <a
                href="https://wa.me/?text=HYROX%20hesab%C4%B1ma%20ba%C4%9Flanmak%20i%C3%A7in%20davet%20linki%3A%20https%3A%2F%2Fhyrox.app%2Fconnect%2FHYX-AHMET-2027"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded bg-wayfinding-green text-on-wayfinding-green font-label text-label-sm"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  share
                </span>
                <span>WhatsApp Davet Linki</span>
              </a>
            </div>
          </section>

          {/* Search Directory */}
          <section className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex flex-wrap items-center justify-between gap-gutter-sm pb-gutter-sm border-b border-light-outline-variant">
              <h2 className="font-headline text-headline-md text-light-on-surface">
                Antrenör, Sporcu &amp; Arkadaş Ara
              </h2>
              <div className="flex items-center gap-gutter-xs bg-light-surface-container p-gutter-xs rounded border border-light-outline-variant">
                {(
                  [
                    { id: 'ALL', label: 'Tümü' },
                    { id: 'COACH', label: 'Antrenör' },
                    { id: 'ATHLETE', label: 'Sporcu' },
                    { id: 'FRIEND', label: 'Arkadaş' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setRoleFilter(tab.id)}
                    className={
                      roleFilter === tab.id
                        ? 'px-gutter-sm py-gutter-xs rounded bg-signal-yellow text-on-signal-yellow font-label text-label-sm cursor-pointer'
                        : 'px-gutter-sm py-gutter-xs rounded text-light-on-surface font-label text-label-sm cursor-pointer'
                    }
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="İsim, şehir veya QR/davet kodu gir (Örn: Kaan, Zeynep, HYX-...)"
              className="w-full rounded border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-sm font-body text-body-md focus:border-light-primary focus:ring-2 focus:ring-signal-yellow focus:outline-none"
            />

            <div className="flex flex-col gap-gutter-sm">
              {filtered.length === 0 ? (
                <p className="font-body text-body-sm text-light-on-surface-variant py-gutter-md text-center">
                  Aradığınız kritere uygun kişi bulunamadı.
                </p>
              ) : (
                filtered.map((p) => (
                  <div
                    key={p.id}
                    className="p-gutter-md rounded border border-light-outline-variant bg-light-surface-container-low flex flex-wrap items-center justify-between gap-gutter-md"
                  >
                    <div className="flex items-center gap-gutter-md">
                      <SafeImg
                        src={p.img}
                        alt={p.name}
                        className="w-12 h-12 rounded-full object-cover border border-light-outline-variant shrink-0"
                      />
                      <div>
                        <div className="flex items-center gap-gutter-xs flex-wrap">
                          <span className="font-headline text-title-md text-light-on-surface">
                            {p.name}
                          </span>
                          <span className="px-gutter-sm py-gutter-xs rounded-sm bg-light-inverse-surface text-light-inverse-on-surface font-label text-label-sm">
                            {p.roleLabel}
                          </span>
                        </div>
                        <p className="font-body text-body-sm text-light-on-surface-variant">
                          {p.city} • <span className="font-mono">{p.code}</span>
                        </p>
                      </div>
                    </div>

                    {p.status === 'NONE' && (
                      <button
                        type="button"
                        onClick={() => {
                          updatePersonStatus(p.id, 'SENT');
                          showToast(`${p.name} için davet gönderildi ✓`);
                        }}
                        className="px-gutter-md py-gutter-xs rounded bg-signal-yellow text-on-signal-yellow font-label text-label-sm cursor-pointer"
                      >
                        Davet Gönder
                      </button>
                    )}
                    {p.status === 'SENT' && (
                      <span className="px-gutter-sm py-gutter-xs rounded bg-light-surface-container text-light-on-surface-variant font-label text-label-sm">
                        Onay Bekleniyor
                      </span>
                    )}
                    {p.status === 'INCOMING' && (
                      <span className="px-gutter-sm py-gutter-xs rounded bg-wayfinding-amber text-on-wayfinding-amber font-label text-label-sm">
                        İstek Geldi
                      </span>
                    )}
                    {p.status === 'CONNECTED' && (
                      <span className="px-gutter-sm py-gutter-xs rounded bg-wayfinding-green text-on-wayfinding-green font-label text-label-sm">
                        Bağlı ✓
                      </span>
                    )}
                  </div>
                ))
              )}
            </div>
          </section>
        </div>

        {/* Right: Incoming Invites + Active Connections */}
        <aside className="lg:col-span-5 flex flex-col gap-gutter-lg">
          <section className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between pb-gutter-sm border-b border-light-outline-variant">
              <h2 className="font-headline text-headline-md text-light-on-surface">
                Gelen Davetler
              </h2>
              <span className="px-gutter-sm py-gutter-xs rounded-sm bg-wayfinding-amber text-on-wayfinding-amber font-mono text-mono-sm tabular-nums">
                {incoming.length} BEKLEYEN
              </span>
            </div>
            <div className="flex flex-col gap-gutter-sm">
              {incoming.length === 0 ? (
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Bekleyen davet isteği yok.
                </p>
              ) : (
                incoming.map((p) => (
                  <div
                    key={p.id}
                    className="p-gutter-md rounded border border-light-outline-variant bg-light-secondary-container flex flex-col gap-gutter-sm"
                  >
                    <div className="flex items-center gap-gutter-sm">
                      <SafeImg
                        src={p.img}
                        alt={p.name}
                        className="w-10 h-10 rounded-full object-cover border border-light-outline-variant"
                      />
                      <div>
                        <p className="font-headline text-title-md text-light-on-secondary-container">
                          {p.name}
                        </p>
                        <p className="font-body text-body-sm text-light-on-secondary-container">
                          {p.roleLabel} • {p.city}
                        </p>
                      </div>
                    </div>
                    <p className="font-body text-body-sm text-light-on-secondary-container">
                      Kabul edersen PR arşivi, takvim ve ortak sınıf/antrenman verileri paylaşılır.
                    </p>
                    <div className="flex items-center gap-gutter-sm">
                      <button
                        type="button"
                        onClick={() => {
                          updatePersonStatus(p.id, 'CONNECTED');
                          showToast(`${p.name} ile N:N bağlantı onaylandı ✓`);
                        }}
                        className="flex-1 py-gutter-xs rounded bg-wayfinding-green text-on-wayfinding-green font-label text-label-sm cursor-pointer"
                      >
                        Kabul Et
                      </button>
                      <button
                        type="button"
                        onClick={() => updatePersonStatus(p.id, 'NONE')}
                        className="px-gutter-md py-gutter-xs rounded border border-light-outline text-light-on-surface font-label text-label-sm cursor-pointer"
                      >
                        Reddet
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>

          <section className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between pb-gutter-sm border-b border-light-outline-variant">
              <h2 className="font-headline text-headline-md text-light-on-surface">
                Onaylı Bağlantılarım (N:N)
              </h2>
              <span className="font-label text-label-sm text-wayfinding-green">
                KARŞILIKLI ONAYLI
              </span>
            </div>
            <div className="flex flex-col gap-gutter-sm">
              {active.length === 0 ? (
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Henüz onaylı bağlantı bulunmuyor.
                </p>
              ) : (
                active.map((p) => (
                  <div
                    key={p.id}
                    className="p-gutter-md rounded border border-light-outline-variant bg-light-surface-container-low flex items-center justify-between gap-gutter-sm"
                  >
                    <div>
                      <p className="font-headline text-title-md text-light-on-surface">{p.name}</p>
                      <p className="font-body text-body-sm text-wayfinding-green">
                        {p.roleLabel} • PR, Takvim &amp; Program Paylaşımı Açık
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        updatePersonStatus(p.id, 'NONE');
                        showToast(`${p.name} bağlantısı kaldırıldı`);
                      }}
                      className="px-gutter-sm py-gutter-xs rounded bg-light-error-container text-light-on-error-container font-label text-label-sm cursor-pointer shrink-0"
                    >
                      Bağlantıyı Kes
                    </button>
                  </div>
                ))
              )}
            </div>
          </section>
        </aside>
      </main>
    </div>
  );
};
