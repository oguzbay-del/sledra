import React, { useEffect } from 'react';
import {
  ArrowLeft,
  BadgeCheck,
  Bell,
  BookOpen,
  CheckCircle2,
  ClipboardEdit,
  Dumbbell,
  Flag,
  HelpCircle,
  QrCode,
  Timer,
  X,
} from 'lucide-react';
import { PAGE_HELP, SCREEN_META } from '../data/hyroxData';
import type { CoachNotification, ScreenId } from '../types';

interface AppHeaderProps {
  activeScreen: ScreenId;
  onNavigate: (screen: ScreenId) => void;
  unreadCount: number;
  onOpenNotifications: () => void;
  onOpenHelp: () => void;
  timerModeBadge?: string;
}

const DESKTOP_NAV_ITEMS: { id: ScreenId; label: string }[] = [
  { id: 'companion', label: 'Salon' },
  { id: 'timer', label: 'Zamanlayıcı' },
  { id: 'simulation', label: 'Simülasyon' },
  { id: 'race-card', label: 'Yarış Kartı' },
  { id: 'rulebook', label: 'Kural Kitabı' },
];

export const AppHeader: React.FC<AppHeaderProps> = ({
  activeScreen,
  onNavigate,
  unreadCount,
  onOpenNotifications,
  onOpenHelp,
  timerModeBadge,
}) => {
  const meta = SCREEN_META[activeScreen];
  const helpInfo = PAGE_HELP[activeScreen];

  return (
    <>
      <header className="sticky top-0 z-30 bg-light-inverse-surface text-light-inverse-on-surface border-b border-dark-outline-variant">
        {/* Mobile Top Bar (< lg) */}
        <div className="lg:hidden px-4 py-2 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            {meta.backTo ? (
              <button
                type="button"
                onClick={() => onNavigate(meta.backTo!)}
                aria-label="Geri"
                className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded bg-dark-surface-container text-dark-on-surface hover:bg-dark-surface-container-high transition-colors shrink-0"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              </button>
            ) : (
              <span className="px-2 py-1 rounded-sm bg-signal-yellow text-on-signal-yellow font-headline text-xs font-extrabold tracking-wide whitespace-nowrap shrink-0">
                {meta.kicker}
              </span>
            )}
            <div className="min-w-0">
              {meta.backTo && (
                <p className="font-label text-[11px] font-bold tracking-wider text-signal-yellow truncate">
                  {meta.kicker}
                </p>
              )}
              <h1 className="font-headline text-base font-bold text-light-inverse-on-surface truncate">
                {meta.title}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {(timerModeBadge || meta.badge) && (
              <span
                className={`px-2 py-1 rounded-sm font-mono text-[11px] font-bold whitespace-nowrap ${
                  activeScreen === 'companion'
                    ? 'bg-wayfinding-amber text-on-wayfinding-amber'
                    : activeScreen === 'timer'
                    ? 'bg-wayfinding-green text-on-wayfinding-green'
                    : 'bg-signal-yellow text-on-signal-yellow'
                }`}
              >
                {timerModeBadge || meta.badge}
              </span>
            )}
            <button
              type="button"
              onClick={onOpenNotifications}
              aria-label={`Bildirimler (${unreadCount} okunmamış)`}
              className="min-h-[40px] px-2.5 rounded bg-dark-surface-container border border-dark-outline-variant text-dark-on-surface inline-flex items-center gap-1.5 hover:bg-dark-surface-container-high transition-colors"
            >
              <Bell className="w-4 h-4 text-signal-yellow" aria-hidden="true" />
              <span className="px-1.5 py-0.5 rounded-sm bg-signal-yellow text-on-signal-yellow font-mono text-[11px] font-bold tabular-nums">
                {unreadCount}
              </span>
            </button>
            <button
              type="button"
              onClick={onOpenHelp}
              aria-label="Bu Sayfa Ne Yapar?"
              title="Bu Sayfa Ne Yapar?"
              className="min-h-[40px] min-w-[40px] rounded bg-dark-surface-container-high border border-dark-outline-variant text-signal-yellow inline-flex items-center justify-center hover:bg-signal-yellow hover:text-on-signal-yellow transition-colors"
            >
              <HelpCircle className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Desktop 3-Zone Top Bar Contract (>= lg) */}
        <div className="hidden lg:flex max-w-6xl mx-auto px-6 py-3 items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => onNavigate('companion')}
            className="font-display text-lg font-extrabold tracking-tight text-signal-yellow whitespace-nowrap shrink-0 hover:opacity-90 transition-opacity"
          >
            AMS • HYROX
          </button>

          <nav aria-label="Ana Uygulama Menüsü" className="flex items-center gap-6">
            {DESKTOP_NAV_ITEMS.map((item) => {
              const isActive = activeScreen === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`text-sm font-label font-semibold whitespace-nowrap shrink-0 pb-0.5 transition-colors border-b-2 ${
                    isActive
                      ? 'text-signal-yellow border-signal-yellow'
                      : 'text-light-inverse-on-surface/85 border-transparent hover:text-light-inverse-on-surface hover:border-dark-outline'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={() => onNavigate('qr-connect')}
            className={`px-4 py-2 rounded font-label text-xs font-bold whitespace-nowrap shrink-0 transition-colors ${
              activeScreen === 'qr-connect'
                ? 'bg-wayfinding-green text-on-wayfinding-green'
                : 'bg-signal-yellow text-on-signal-yellow hover:bg-light-secondary-container'
            }`}
          >
            QR & Davet
          </button>
        </div>
      </header>

      {/* Desktop Wayfinding Breadcrumb & Utility Bar (>= lg) */}
      <div className="hidden lg:block bg-dark-surface-container border-b border-dark-outline-variant text-dark-on-surface">
        <div className="max-w-6xl mx-auto px-6 py-2 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 font-label text-xs">
            <span className="px-2 py-0.5 rounded-sm bg-wayfinding-green text-white font-bold uppercase tracking-wider text-[11px]">
              KONUM
            </span>
            <span className="text-dark-on-surface-variant">{helpInfo.section}</span>
            <span className="text-dark-outline" aria-hidden="true">
              ›
            </span>
            <span className="text-signal-yellow font-semibold">{helpInfo.title}</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onNavigate('quick-log')}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded text-xs font-label font-semibold border transition-colors whitespace-nowrap ${
                activeScreen === 'quick-log'
                  ? 'bg-signal-yellow text-on-signal-yellow border-signal-yellow'
                  : 'bg-dark-surface-container-high text-dark-on-surface border-dark-outline-variant hover:border-signal-yellow'
              }`}
            >
              <ClipboardEdit className="w-3.5 h-3.5" aria-hidden="true" />
              <span>15 Sn Hızlı Kayıt</span>
            </button>
            <button
              type="button"
              onClick={onOpenNotifications}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-dark-surface-container-high border border-dark-outline-variant text-dark-on-surface font-label text-xs font-semibold hover:border-signal-yellow transition-colors whitespace-nowrap"
            >
              <Bell className="w-3.5 h-3.5 text-signal-yellow" aria-hidden="true" />
              <span>Bildirimler</span>
              <span className="px-1.5 rounded-sm bg-signal-yellow text-on-signal-yellow font-mono text-[11px] font-bold tabular-nums">
                {unreadCount}
              </span>
            </button>
            <button
              type="button"
              onClick={onOpenHelp}
              aria-label="Bu Sayfa Ne Yapar?"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-dark-surface-container-high border border-dark-outline-variant text-signal-yellow font-label text-xs font-semibold hover:bg-signal-yellow hover:text-on-signal-yellow transition-colors whitespace-nowrap"
            >
              <HelpCircle className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Rehber</span>
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

interface BottomNavProps {
  activeScreen: ScreenId;
  onNavigate: (screen: ScreenId) => void;
}

const MOBILE_TABS: { id: ScreenId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'companion', label: 'Salon', icon: Dumbbell },
  { id: 'timer', label: 'Sayaç', icon: Timer },
  { id: 'simulation', label: 'Simülasyon', icon: Flag },
  { id: 'race-card', label: 'Yarış', icon: BadgeCheck },
  { id: 'qr-connect', label: 'QR', icon: QrCode },
];

export const MobileBottomNav: React.FC<BottomNavProps> = ({ activeScreen, onNavigate }) => {
  return (
    <nav
      aria-label="Mobil Alt Menü"
      className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-light-inverse-surface/95 backdrop-blur-md border-t border-dark-outline-variant"
    >
      <div className="grid grid-cols-5 h-14">
        {MOBILE_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeScreen === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onNavigate(tab.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`flex flex-col items-center justify-center gap-0.5 transition-colors ${
                isActive ? 'text-signal-yellow' : 'text-dark-on-surface-variant hover:text-dark-on-surface'
              }`}
            >
              <Icon className="w-5 h-5" aria-hidden="true" />
              <span className="font-label text-[10px] font-bold tracking-tight whitespace-nowrap">
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};

interface NotificationsModalProps {
  open: boolean;
  onClose: () => void;
  notifications: CoachNotification[];
  onMarkAllRead: () => void;
  onOpenTarget: (id: string, screen: ScreenId) => void;
}

export const NotificationsModal: React.FC<NotificationsModalProps> = ({
  open,
  onClose,
  notifications,
  onMarkAllRead,
  onOpenTarget,
}) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="notif-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
    >
      <div className="w-full max-w-lg rounded-md border border-light-outline bg-light-surface-container-lowest text-light-on-surface shadow-xl overflow-hidden">
        <div className="bg-light-inverse-surface text-light-inverse-on-surface px-5 py-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Bell className="w-5 h-5 text-signal-yellow" aria-hidden="true" />
            <div>
              <span className="block font-label text-[11px] font-bold text-dark-on-surface-variant">
                ANTRENÖR & SALON AKIŞI
              </span>
              <h2 id="notif-modal-title" className="font-headline text-base font-bold">
                Bildirim Merkezi
              </h2>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onMarkAllRead}
              className="px-2.5 py-1 rounded bg-dark-surface-container-high text-signal-yellow font-label text-xs font-semibold hover:bg-dark-surface-container"
            >
              Tümünü Okundu Yap
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Bildirimleri Kapat"
              className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded hover:bg-dark-surface-container-high text-light-inverse-on-surface"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="p-5 flex flex-col gap-3 max-h-[70vh] overflow-y-auto">
          {notifications.map((n) => (
            <div
              key={n.id}
              className={`p-4 rounded-md border flex flex-col gap-2 ${
                n.unread
                  ? 'border-light-primary bg-light-surface-container-low'
                  : 'border-light-outline-variant bg-light-surface-container-lowest'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-headline text-sm font-bold text-light-on-surface">
                  {n.title}
                </span>
                <span className="font-mono text-xs text-light-on-surface-variant whitespace-nowrap">
                  {n.time} {n.unread ? '· YENİ' : ''}
                </span>
              </div>
              <p className="font-body text-sm text-light-on-surface-variant">{n.message}</p>
              <div className="pt-1 flex justify-end">
                <button
                  type="button"
                  onClick={() => onOpenTarget(n.id, n.targetScreen)}
                  className="px-3 py-1.5 rounded bg-signal-yellow text-on-signal-yellow font-label text-xs font-bold hover:opacity-90 transition-opacity"
                >
                  {n.actionLabel} →
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

interface HelpModalProps {
  open: boolean;
  onClose: () => void;
  activeScreen: ScreenId;
  onNavigate: (screen: ScreenId) => void;
}

export const HelpModal: React.FC<HelpModalProps> = ({
  open,
  onClose,
  activeScreen,
  onNavigate,
}) => {
  const helpInfo = PAGE_HELP[activeScreen];

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="page-help-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
    >
      <div className="w-full max-w-lg rounded-md border border-light-outline bg-light-surface-container-lowest text-light-on-surface shadow-xl overflow-hidden">
        <div className="bg-light-inverse-surface text-light-inverse-on-surface px-6 py-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <BookOpen className="w-5 h-5 text-signal-yellow" aria-hidden="true" />
            <div>
              <span className="block font-label text-xs text-dark-on-surface-variant">
                {helpInfo.section}
              </span>
              <h2 id="page-help-title" className="font-headline text-lg font-bold">
                {helpInfo.title}
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Yardımı Kapat"
            className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded hover:bg-dark-surface-container-high text-light-inverse-on-surface"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="p-6 flex flex-col gap-4">
          <div className="p-4 rounded bg-light-surface-container-low border border-light-outline-variant">
            <span className="block font-label text-xs font-bold text-light-on-surface-variant uppercase mb-1">
              Bu sayfa ne yapar?
            </span>
            <p className="font-body text-sm text-light-on-surface">{helpInfo.summary}</p>
          </div>

          <div>
            <span className="block font-label text-xs font-bold text-light-on-surface-variant uppercase mb-2">
              Buradan neler yapabilirsin?
            </span>
            <ul className="flex flex-col gap-2 font-body text-sm text-light-on-surface">
              {helpInfo.actions.map((act) => (
                <li key={act} className="flex items-start gap-2">
                  <CheckCircle2
                    className="w-4 h-4 text-wayfinding-green mt-0.5 shrink-0"
                    aria-hidden="true"
                  />
                  <span>{act}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="pt-3 border-t border-light-outline-variant flex flex-wrap items-center justify-between gap-2">
            <span className="font-label text-xs font-bold text-light-on-surface-variant">
              Hızlı Geçiş:
            </span>
            <div className="flex flex-wrap gap-2">
              {helpInfo.links.map((lnk) => (
                <button
                  key={lnk.screen}
                  type="button"
                  onClick={() => {
                    onNavigate(lnk.screen);
                    onClose();
                  }}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-low hover:bg-signal-yellow hover:text-on-signal-yellow font-label text-xs font-bold text-light-on-surface transition-colors"
                >
                  {lnk.label} →
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
