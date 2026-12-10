import React, { useEffect, useState } from 'react';
import { useHyrox } from '../context/HyroxContext';
import { COACH_PAGE_HELP, NAV_ITEMS as COACH_NAV_ITEMS } from '../data/hyroxData';
import type { AppRoute, WorkspaceMode } from '../types/hyrox';
import { HelpModal, PAGE_HELP_MAP, type UnifiedHelpInfo } from './HelpModal';

const ATHLETE_NAV_ITEMS: { route: AppRoute; label: string }[] = [
  { route: 'planner', label: 'Planlayıcı' },
  { route: 'calendar', label: 'Takvim' },
  { route: 'timer', label: 'Zamanlayıcı' },
  { route: 'simulation', label: 'Yarış Sim.' },
  { route: 'doubles', label: 'Doubles' },
  { route: 'analytics', label: 'Analitik & PR' },
  { route: 'races', label: 'Yarış Takvimi' },
  { route: 'rulebook', label: 'Kural Kitabı' },
];

const HEADER_SUBTITLES: Record<AppRoute, { title: string; subtitle: string }> = {
  planner: {
    title: 'HYROX Antrenman Programı Aracı',
    subtitle: 'Schiphol Wayfinding Edition • Dinamik Seviye, Faz ve İstasyon Planlama',
  },
  calendar: {
    title: 'Haftalık Antrenman Takvimi',
    subtitle: 'Schiphol Wayfinding Edition • Günlük Seans Takibi & Hazır Program Şablonları',
  },
  timer: {
    title: 'Egzersiz Zamanlayıcı',
    subtitle: 'Schiphol Wayfinding Edition • For Time, EMOM, Tabata & AMRAP Salon Kronometresi',
  },
  simulation: {
    title: 'Yarış Simülasyonu & Split Kaydedici',
    subtitle: '8×1000m Koşu + 8 İstasyon • Solo / Yarım / Doubles & Yarış Günü Hidrasyon Planı',
  },
  doubles: {
    title: 'Doubles (Çiftler) Partner Koordinasyon',
    subtitle: 'İstasyon Görev Paylaşımı • Ortak Hedef Süre: 01:08:00',
  },
  analytics: {
    title: 'Performans & İlerleme Analitiği',
    subtitle: 'Yarış Tahmini, Zayıf İstasyon Analizi, Nabız Bölgeleri & Akıllı Yük Artışı',
  },
  races: {
    title: 'Resmi Yarış Takvimi & Taper Planlayıcı',
    subtitle: 'Hedef Yarış Seçimi, Geri Sayım, Son 2 Hafta Yük Azaltma & Start Wave Hazırlığı',
  },
  rulebook: {
    title: 'HYROX Kural Kitabı & Ağırlık Standartları',
    subtitle: 'Resmi Kategori Ağırlıkları, Hareket Standartları ve Zaman Cezası Rehberi',
  },
  notifications: {
    title: 'Öğrenci Bildirim & Ödev Merkezi',
    subtitle: 'Ders Dışı Atanan Egzersizler, Hatırlatmalar ve Antrenör Notları',
  },
  auth: {
    title: 'Sporcu Girişi & Kurulum',
    subtitle: 'Schiphol Wayfinding Edition • Google Hesabı, Rol Seçimi ve 60 Saniyelik Kurulum',
  },
};

export const WORKSPACE_MODES: { id: WorkspaceMode; label: string; icon: string }[] = [
  { id: 'athlete', label: 'Sporcu Web', icon: 'directions_run' },
  { id: 'coach', label: 'Antrenör & Canlı TV', icon: 'tv' },
  { id: 'mobile', label: 'Mobil Companion', icon: 'smartphone' },
];

interface AppHeaderProps {
  rightActions?: React.ReactNode;
  brandTag?: string;
}

export const AppHeader: React.FC<AppHeaderProps> = ({
  rightActions,
  brandTag = 'AMS • HYROX',
}) => {
  const {
    workspaceMode,
    switchWorkspace,
    route,
    setRoute,
    planner,
    setPlanner,
    unreadCount,
    races,
    activeRaceId,
    activeScreen,
    navigate,
    coachNotifications,
    notifications,
    markAllNotificationsRead,
    activeAccountRole,
    setActiveAccountRole,
    firebaseUser,
    cloudSyncActive,
    signInWithGoogle,
    signOutGoogle,
    wsConnected,
  } = useHyrox();

  const [helpOpen, setHelpOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);

  const isCoachWorkspace = workspaceMode === 'coach';
  const coachHelp = COACH_PAGE_HELP[activeScreen];
  const athleteMeta = HEADER_SUBTITLES[route];
  const athleteHelp = PAGE_HELP_MAP[route];

  const helpInfo: UnifiedHelpInfo = isCoachWorkspace
    ? {
        section: coachHelp.section,
        title: coachHelp.title,
        summary: coachHelp.summary,
        actions: coachHelp.actions,
        links: coachHelp.links.map((l) => ({ label: l.label, target: l.target })),
      }
    : athleteHelp;

  const activeRace = races.find((r) => r.id === activeRaceId) || races[0];

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setHelpOpen(false);
        setNotifOpen(false);
        setAccountOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleGoogleAction = async () => {
    setAuthBusy(true);
    try {
      if (firebaseUser) {
        await signOutGoogle();
      } else {
        await signInWithGoogle();
      }
    } catch {
      // popup cancelled or blocked
    } finally {
      setAuthBusy(false);
    }
  };

  return (
    <>
      <header className="bg-light-inverse-surface text-light-inverse-on-surface border-b border-light-outline sticky top-0 z-30">
        {/* Top Platform Switcher Bar */}
        <div className="bg-dark-surface-container-lowest border-b border-dark-outline-variant">
          <div className="max-w-7xl mx-auto px-gutter-md lg:px-gutter-lg py-1.5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Platform Modu">
              <span className="font-label text-[10px] uppercase tracking-wider text-dark-on-surface-variant mr-1 hidden sm:inline">
                PLATFORM MODU:
              </span>
              {WORKSPACE_MODES.map((m) => {
                const active = workspaceMode === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => switchWorkspace(m.id)}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-label font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      active
                        ? 'bg-signal-yellow text-on-signal-yellow'
                        : 'bg-dark-surface-container text-dark-on-surface hover:bg-dark-surface-container-high border border-dark-outline-variant'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                      {m.icon}
                    </span>
                    <span>{m.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              {wsConnected && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-wayfinding-green/20 border border-wayfinding-green/40 text-wayfinding-green font-mono text-[11px] whitespace-nowrap">
                  <span className="w-1.5 h-1.5 rounded-full bg-wayfinding-green" />
                  <span>WS Canlı</span>
                </span>
              )}
              <button
                type="button"
                disabled={authBusy}
                onClick={handleGoogleAction}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-label font-semibold border transition-colors whitespace-nowrap cursor-pointer ${
                  cloudSyncActive
                    ? 'bg-wayfinding-green/20 border-wayfinding-green text-wayfinding-green hover:bg-wayfinding-green/30'
                    : 'bg-dark-surface-container border-dark-outline-variant text-dark-on-surface hover:border-signal-yellow'
                }`}
              >
                <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                  {cloudSyncActive ? 'cloud_done' : 'login'}
                </span>
                <span>
                  {authBusy
                    ? 'Bağlanıyor...'
                    : firebaseUser
                      ? firebaseUser.displayName?.split(' ')[0] || 'Google Bağlı'
                      : 'Google Giriş'}
                </span>
              </button>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-gutter-md lg:px-gutter-lg py-gutter-sm flex flex-col gap-gutter-sm">
          {/* Top Brand + Title + Utility Controls */}
          <div className="flex flex-wrap items-center justify-between gap-gutter-md">
            <div className="flex items-center gap-gutter-md">
              <button
                type="button"
                onClick={() =>
                  isCoachWorkspace ? navigate('coach-dashboard') : setRoute('planner')
                }
                className="px-gutter-sm py-gutter-xs rounded-sm bg-signal-yellow text-on-signal-yellow font-headline text-title-md tracking-tight whitespace-nowrap shrink-0 hover:bg-light-secondary-container transition-colors cursor-pointer"
              >
                {brandTag}
              </button>
              <div>
                <h1 className="font-headline text-headline-md text-light-inverse-on-surface">
                  {isCoachWorkspace ? coachHelp.title : athleteMeta.title}
                </h1>
                <p className="font-body text-body-sm text-light-outline-variant">
                  {isCoachWorkspace ? coachHelp.subtitle : athleteMeta.subtitle}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-gutter-sm">
              {isCoachWorkspace && rightActions}

              {!isCoachWorkspace && (
                <div className="px-gutter-md py-gutter-xs rounded bg-dark-surface-container border border-dark-outline-variant flex items-center gap-gutter-sm">
                  <span className="font-label text-label-sm text-dark-on-surface-variant whitespace-nowrap">
                    SPORCU:
                  </span>
                  <span className="font-mono text-mono-sm text-signal-yellow whitespace-nowrap">
                    {(firebaseUser?.displayName || planner.athleteName || 'ATHLETE').toUpperCase()}
                  </span>
                  <span className="text-dark-outline">|</span>
                  <span className="font-mono text-mono-sm text-dark-on-surface whitespace-nowrap">
                    {planner.division}
                  </span>
                  <span className="text-dark-outline hidden sm:inline">|</span>
                  <span className="font-mono text-mono-sm text-dark-on-surface hidden sm:inline whitespace-nowrap">
                    {planner.level}
                  </span>
                </div>
              )}

              {!isCoachWorkspace && route === 'planner' && (
                <button
                  type="button"
                  onClick={() => setPlanner((prev) => ({ ...prev, activeTab: 'tv' }))}
                  className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded bg-signal-yellow text-on-signal-yellow font-label text-label-sm hover:bg-light-secondary-container transition-colors duration-state-change whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    tv
                  </span>
                  <span>TV Panosuna Geç</span>
                </button>
              )}

              {!isCoachWorkspace && route === 'races' && activeRace && (
                <div className="px-gutter-md py-gutter-xs rounded bg-dark-surface-container border border-dark-outline-variant flex items-center gap-gutter-sm">
                  <span className="font-label text-label-sm text-dark-on-surface-variant">HEDEF:</span>
                  <span className="font-mono text-mono-sm text-signal-yellow tabular-nums whitespace-nowrap">
                    {activeRace.badge}
                  </span>
                </div>
              )}

              <button
                type="button"
                onClick={() => {
                  if (isCoachWorkspace) {
                    setNotifOpen(true);
                    markAllNotificationsRead();
                  } else {
                    setRoute('notifications');
                  }
                }}
                aria-label="Bildirimler"
                className={`inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded border font-label text-label-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  !isCoachWorkspace && route === 'notifications'
                    ? 'bg-signal-yellow text-on-signal-yellow border-signal-yellow'
                    : 'bg-dark-surface-container border-dark-outline-variant text-dark-on-surface hover:bg-dark-surface-container-high'
                }`}
              >
                <span
                  className={`material-symbols-outlined text-title-md ${
                    !isCoachWorkspace && route === 'notifications'
                      ? 'text-on-signal-yellow'
                      : 'text-signal-yellow'
                  }`}
                  aria-hidden="true"
                >
                  notifications
                </span>
                <span className="px-gutter-xs rounded-full bg-signal-yellow text-on-signal-yellow font-mono text-mono-sm tabular-nums">
                  {unreadCount}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (isCoachWorkspace) {
                    setAccountOpen(true);
                  } else {
                    setRoute('auth');
                  }
                }}
                className={`inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded border font-label text-label-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  !isCoachWorkspace && route === 'auth'
                    ? 'bg-signal-yellow text-on-signal-yellow border-signal-yellow'
                    : 'bg-dark-surface-container border-dark-outline-variant text-dark-on-surface hover:bg-dark-surface-container-high'
                }`}
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  account_circle
                </span>
                <span>
                  {isCoachWorkspace
                    ? `Hesap (${
                        activeAccountRole === 'ADMIN'
                          ? 'Admin'
                          : activeAccountRole === 'COACH'
                            ? 'Antrenör'
                            : 'Sporcu'
                      })`
                    : 'Hesap'}
                </span>
              </button>
            </div>
          </div>

          {/* Global App Navigation */}
          <nav
            aria-label="Ana Uygulama Menüsü"
            className="flex flex-wrap items-center gap-gutter-xs bg-dark-surface-container-lowest p-gutter-xs rounded-md border border-dark-outline-variant"
          >
            {isCoachWorkspace
              ? COACH_NAV_ITEMS.map((item) => {
                  const isActive = item.id === activeScreen;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => navigate(item.id)}
                      aria-current={isActive ? 'page' : undefined}
                      className={
                        isActive
                          ? 'inline-flex items-center gap-1.5 px-gutter-sm py-gutter-xs rounded font-label text-label-sm bg-signal-yellow text-on-signal-yellow ring-2 ring-signal-yellow/60 shadow-sm whitespace-nowrap shrink-0 cursor-pointer'
                          : 'px-gutter-sm py-gutter-xs rounded font-label text-label-sm text-light-inverse-on-surface hover:bg-dark-surface-container-high transition-colors whitespace-nowrap shrink-0 cursor-pointer'
                      }
                    >
                      {isActive && (
                        <span className="w-1.5 h-1.5 rounded-full bg-on-signal-yellow" aria-hidden="true" />
                      )}
                      <span>{item.label}</span>
                    </button>
                  );
                })
              : ATHLETE_NAV_ITEMS.map((item) => {
                  const isActive = item.route === route;
                  return (
                    <button
                      key={item.route}
                      type="button"
                      onClick={() => setRoute(item.route)}
                      aria-current={isActive ? 'page' : undefined}
                      className={
                        isActive
                          ? 'inline-flex items-center gap-1.5 px-gutter-sm py-gutter-xs rounded font-label text-label-sm bg-signal-yellow text-on-signal-yellow ring-2 ring-signal-yellow/60 shadow-sm whitespace-nowrap shrink-0 transition-colors cursor-pointer'
                          : 'px-gutter-sm py-gutter-xs rounded font-label text-label-sm text-light-inverse-on-surface hover:bg-dark-surface-container-high whitespace-nowrap shrink-0 transition-colors cursor-pointer'
                      }
                    >
                      {isActive && (
                        <span className="w-1.5 h-1.5 rounded-full bg-on-signal-yellow" aria-hidden="true" />
                      )}
                      <span>{item.label}</span>
                    </button>
                  );
                })}
          </nav>

          {/* Wayfinding Breadcrumb Bar */}
          <div
            id="wayfinding-breadcrumb-bar"
            className="flex flex-wrap items-center justify-between gap-gutter-sm px-gutter-sm py-gutter-xs rounded bg-dark-surface-container border border-dark-outline-variant text-dark-on-surface"
          >
            <div className="flex flex-wrap items-center gap-gutter-xs font-label text-label-sm">
              <span className="px-gutter-xs py-0.5 rounded-sm bg-wayfinding-green text-white uppercase tracking-wider text-[11px]">
                KONUM
              </span>
              <span className="text-dark-on-surface-variant">{helpInfo.section}</span>
              <span className="text-dark-outline" aria-hidden="true">
                ›
              </span>
              <span className="text-signal-yellow font-semibold">{helpInfo.title}</span>
            </div>
            <button
              type="button"
              onClick={() => setHelpOpen(true)}
              aria-expanded={helpOpen}
              aria-label="Bu Sayfa Ne Yapar?"
              title="Bu Sayfa Ne Yapar?"
              className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-dark-surface-container-high hover:bg-signal-yellow hover:text-on-signal-yellow border border-dark-outline-variant text-signal-yellow transition-colors focus:outline-none focus:ring-2 focus:ring-signal-yellow shrink-0 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                help
              </span>
            </button>
          </div>
        </div>
      </header>

      <HelpModal open={helpOpen} onClose={() => setHelpOpen(false)} info={helpInfo} />

      {/* Coach Notification Center Modal */}
      {notifOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Bildirim Merkezi"
          onClick={() => setNotifOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center p-gutter-md bg-black/60 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-md border border-light-outline bg-light-surface-container-lowest text-light-on-surface shadow-xl overflow-hidden"
          >
            <div className="bg-light-inverse-surface text-light-inverse-on-surface px-gutter-lg py-gutter-md flex items-center justify-between">
              <div className="flex items-center gap-gutter-sm">
                <span className="material-symbols-outlined text-signal-yellow" aria-hidden="true">
                  notifications
                </span>
                <h2 className="font-headline text-title-lg">Bildirim &amp; Ödev Merkezi</h2>
              </div>
              <button
                type="button"
                onClick={() => setNotifOpen(false)}
                aria-label="Kapat"
                className="p-1 rounded hover:bg-dark-surface-container-high cursor-pointer"
              >
                <span className="material-symbols-outlined" aria-hidden="true">
                  close
                </span>
              </button>
            </div>
            <div className="p-gutter-lg max-h-[70vh] overflow-y-auto flex flex-col gap-gutter-sm">
              {coachNotifications.map((n) => (
                <div
                  key={n.id}
                  className="p-gutter-md rounded border border-light-outline-variant bg-light-surface-container-low flex flex-col gap-gutter-xs"
                >
                  <div className="flex items-center justify-between gap-gutter-sm">
                    <span className="font-headline text-title-md text-light-on-surface">
                      {n.title}
                    </span>
                    <span className="font-mono text-mono-sm text-light-on-surface-variant shrink-0">
                      {n.createdAt}
                    </span>
                  </div>
                  <p className="font-body text-body-sm text-light-on-surface-variant">{n.body}</p>
                  <div className="flex items-center justify-between pt-1">
                    <span className="font-label text-label-sm text-wayfinding-green">
                      Hedef: {n.target}
                    </span>
                    {n.linkScreen && (
                      <button
                        type="button"
                        onClick={() => {
                          setNotifOpen(false);
                          navigate(n.linkScreen!);
                        }}
                        className="px-gutter-sm py-gutter-xs rounded bg-signal-yellow text-on-signal-yellow font-label text-label-sm cursor-pointer"
                      >
                        İlgili Ekrana Git →
                      </button>
                    )}
                  </div>
                </div>
              ))}
              {notifications.slice(0, 3).map((n) => (
                <div
                  key={n.id}
                  className="p-gutter-md rounded border border-light-outline-variant bg-light-surface-container-lowest flex flex-col gap-gutter-xs"
                >
                  <div className="flex items-center justify-between gap-gutter-sm">
                    <span className="font-headline text-title-md text-light-on-surface">
                      {n.title}
                    </span>
                    <span className="font-mono text-mono-sm text-light-on-surface-variant shrink-0">
                      {n.timeText}
                    </span>
                  </div>
                  <p className="font-body text-body-sm text-light-on-surface-variant">{n.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Account Role & Cloud Switcher Modal */}
      {accountOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Hesap ve Rol Seçimi"
          onClick={() => setAccountOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center p-gutter-md bg-black/60 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-md border border-light-outline bg-light-surface-container-lowest text-light-on-surface shadow-xl overflow-hidden"
          >
            <div className="bg-light-inverse-surface text-light-inverse-on-surface px-gutter-lg py-gutter-md flex items-center justify-between">
              <div className="flex items-center gap-gutter-sm">
                <span className="material-symbols-outlined text-signal-yellow" aria-hidden="true">
                  account_circle
                </span>
                <h2 className="font-headline text-title-lg">Hesap &amp; Aktif Görünüm</h2>
              </div>
              <button
                type="button"
                onClick={() => setAccountOpen(false)}
                aria-label="Kapat"
                className="p-1 rounded hover:bg-dark-surface-container-high cursor-pointer"
              >
                <span className="material-symbols-outlined" aria-hidden="true">
                  close
                </span>
              </button>
            </div>
            <div className="p-gutter-lg flex flex-col gap-gutter-md">
              <div className="p-gutter-md rounded border border-light-outline-variant bg-light-surface-container-low flex items-center justify-between gap-gutter-sm">
                <div>
                  <span className="block font-headline text-title-md text-light-on-surface">
                    {firebaseUser ? firebaseUser.displayName || 'Google Kullanıcısı' : 'Coach Can • Yerel Oturum'}
                  </span>
                  <span className="block font-body text-body-sm text-light-on-surface-variant">
                    {firebaseUser ? firebaseUser.email : 'Bulut senkronizasyonu için Google hesabı bağla'}
                  </span>
                </div>
                <button
                  type="button"
                  disabled={authBusy}
                  onClick={handleGoogleAction}
                  className="px-gutter-sm py-gutter-xs rounded bg-signal-yellow text-on-signal-yellow font-label text-label-sm cursor-pointer shrink-0"
                >
                  {firebaseUser ? 'Çıkış' : 'Google Giriş'}
                </button>
              </div>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Schiphol HYROX Club hesabı üzerinden rol görünümünü değiştirin:
              </p>
              <div className="grid grid-cols-3 gap-gutter-sm">
                {(
                  [
                    { id: 'COACH', label: 'Antrenör', target: 'coach-dashboard' },
                    { id: 'ADMIN', label: 'Admin', target: 'admin-management' },
                    { id: 'ATHLETE', label: 'Sporcu', target: 'coach-athlete-matching' },
                  ] as const
                ).map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => {
                      setActiveAccountRole(r.id);
                      setAccountOpen(false);
                      if (r.id === 'ATHLETE') {
                        switchWorkspace('athlete', 'planner');
                      } else {
                        navigate(r.target);
                      }
                    }}
                    className={
                      activeAccountRole === r.id
                        ? 'py-gutter-sm px-gutter-sm rounded bg-signal-yellow text-on-signal-yellow font-label text-label-sm cursor-pointer'
                        : 'py-gutter-sm px-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-low text-light-on-surface font-label text-label-sm hover:bg-light-surface-container cursor-pointer'
                    }
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
