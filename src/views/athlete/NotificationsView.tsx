import React, { useState } from 'react';
import { SafeImage } from '../../components/SafeImg';
import { useHyrox } from '../../context/HyroxContext';
import { HYROX_IMAGES } from '../../data/images';
import type { NotificationItem } from '../../types/hyrox';

export function NotificationsView() {
  const {
    notifications,
    markNotificationRead,
    extraAssignment,
    saveExtraAssignment,
    setRoute,
  } = useHyrox();

  const [quickLogOpen, setQuickLogOpen] = useState(false);
  const [videoModalOpen, setVideoModalOpen] = useState(false);
  const [logResult, setLogResult] = useState(extraAssignment.loggedResult || '');
  const [logRpe, setLogRpe] = useState(extraAssignment.rpe || 7);
  const [savedToast, setSavedToast] = useState(false);

  const pendingHomework = extraAssignment.completed
    ? 0
    : notifications.filter((n) => n.type === 'homework' && !n.read).length + 1;
  const unreadComments = notifications.filter((n) => n.type === 'video' && !n.read).length;

  const getImageSrc = (key: NotificationItem['imageKey']) => {
    if (key === 'wallball') return HYROX_IMAGES.stationWallBall;
    if (key === 'skierg') return HYROX_IMAGES.stationSkiergRow;
    return HYROX_IMAGES.stationSledPush;
  };

  const handleActionClick = (item: NotificationItem) => {
    if (item.ctaAction === 'quicklog') {
      setQuickLogOpen(true);
    } else if (item.ctaAction === 'video') {
      markNotificationRead(item.id);
      setVideoModalOpen(true);
    } else {
      markNotificationRead(item.id);
      setRoute('analytics');
    }
  };

  const handleQuickLogSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    saveExtraAssignment(logResult.trim() || '102 kg • 20 dk Zone 2 tamamlandı', logRpe);
    setQuickLogOpen(false);
    setSavedToast(true);
  };

  return (
    <div className="max-w-5xl w-full mx-auto flex flex-col gap-gutter-lg">
      {/* Top Action Strip */}
      <div className="rounded-md bg-light-inverse-surface text-light-inverse-on-surface border border-dark-outline-variant p-gutter-lg flex flex-wrap items-center justify-between gap-gutter-md">
        <div>
          <span className="px-gutter-sm py-0.5 rounded-sm bg-signal-yellow text-on-signal-yellow font-label text-label-sm">
            BİLDİRİM &amp; ÖDEV MERKEZİ
          </span>
          <h2 className="font-headline text-headline-md text-light-inverse-on-surface mt-gutter-xs">
            Ders Dışı Atanan Egzersizler, Hatırlatmalar ve Antrenör Notları
          </h2>
        </div>
        <button
          type="button"
          onClick={() => setQuickLogOpen(true)}
          className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded bg-signal-yellow text-on-signal-yellow font-label text-label-lg hover:bg-light-secondary-container transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            bolt
          </span>
          <span>Hızlı Kayıt Gir</span>
        </button>
      </div>

      {/* Summary KPI Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-md">
          <p className="font-label text-label-sm text-light-on-surface-variant">
            BEKLEYEN DERS DIŞI ÖDEV
          </p>
          <p className="font-mono text-mono-lg text-wayfinding-amber tabular-nums">
            {pendingHomework} Görev
          </p>
        </div>
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-md">
          <p className="font-label text-label-sm text-light-on-surface-variant">ANTRENÖR YORUMU</p>
          <p className="font-mono text-mono-lg text-light-on-surface tabular-nums">
            {unreadComments} Yeni
          </p>
        </div>
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-md">
          <p className="font-label text-label-sm text-light-on-surface-variant">HAFTALIK UYUM</p>
          <p className="font-mono text-mono-lg text-wayfinding-green tabular-nums">
            {extraAssignment.completed ? '%96' : '%92'}
          </p>
        </div>
      </section>

      {savedToast && (
        <div className="p-gutter-md rounded border border-wayfinding-green bg-light-surface-container-lowest flex items-center justify-between gap-gutter-sm">
          <span className="font-label text-label-sm text-wayfinding-green">
            Ders dışı ödev kaydedildi ({extraAssignment.loggedResult} • RPE {extraAssignment.rpe}/10) ✓
          </span>
          <button
            type="button"
            onClick={() => setRoute('calendar')}
            className="font-label text-label-sm text-light-primary hover:underline whitespace-nowrap shrink-0 cursor-pointer"
          >
            Takvimde Gör →
          </button>
        </div>
      )}

      {/* Notification Feed */}
      <section className="flex flex-col gap-gutter-md">
        {notifications.map((item) => {
          const isCompleted = item.type === 'completed' || (item.id === 'notif-1' && extraAssignment.completed);
          const badgeClass =
            isCompleted
              ? 'bg-wayfinding-green text-on-wayfinding-green'
              : item.type === 'video'
              ? 'bg-light-tertiary-container text-light-on-tertiary-container'
              : 'bg-signal-yellow text-on-signal-yellow';

          return (
            <article
              key={item.id}
              className={`${
                isCompleted ? 'bg-light-surface-container-low' : 'bg-light-surface-container-lowest'
              } border border-light-outline-variant rounded-md p-gutter-lg flex flex-wrap items-center justify-between gap-gutter-md`}
            >
              <div className="flex items-center gap-gutter-md max-w-2xl">
                <SafeImage
                  src={getImageSrc(item.imageKey)}
                  alt={item.title}
                  className="w-20 h-20 rounded object-cover border border-light-outline-variant shrink-0 hidden sm:block"
                />
                <div className="flex flex-col gap-gutter-xs">
                  <div className="flex flex-wrap items-center gap-gutter-sm">
                    <span className={`px-gutter-sm py-gutter-xs rounded-sm font-label text-label-sm ${badgeClass}`}>
                      {item.id === 'notif-1' && extraAssignment.completed ? 'TAMAMLANDI ✓' : item.badge}
                    </span>
                    <span className="font-mono text-mono-sm text-light-on-surface-variant">
                      {item.timeText}
                    </span>
                  </div>
                  <h3 className="font-headline text-title-md text-light-on-surface">{item.title}</h3>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    {item.id === 'notif-1' && extraAssignment.completed
                      ? `Kaydedilen Sonuç: ${extraAssignment.loggedResult} • RPE ${extraAssignment.rpe}/10`
                      : item.description}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleActionClick(item)}
                className={
                  item.type === 'homework'
                    ? 'px-gutter-md py-gutter-sm rounded bg-light-inverse-surface text-light-inverse-on-surface font-label text-label-lg hover:opacity-90 whitespace-nowrap shrink-0 cursor-pointer'
                    : 'px-gutter-md py-gutter-sm rounded border border-light-outline text-light-on-surface font-label text-label-lg hover:bg-light-surface-container whitespace-nowrap shrink-0 cursor-pointer'
                }
              >
                {item.ctaLabel}
              </button>
            </article>
          );
        })}
      </section>

      {/* Quick Log Modal */}
      {quickLogOpen && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setQuickLogOpen(false);
          }}
          className="fixed inset-0 z-50 flex items-center justify-center p-gutter-md bg-black/60 backdrop-blur-xs"
        >
          <form
            onSubmit={handleQuickLogSubmit}
            className="w-full max-w-md rounded-md border border-light-outline bg-light-surface-container-lowest text-light-on-surface shadow-xl overflow-hidden"
          >
            <div className="bg-light-inverse-surface text-light-inverse-on-surface px-gutter-lg py-gutter-md flex items-center justify-between">
              <div className="flex items-center gap-gutter-sm">
                <span className="material-symbols-outlined text-signal-yellow">bolt</span>
                <h3 className="font-headline text-title-lg">Ders Dışı Hızlı Kayıt</h3>
              </div>
              <button
                type="button"
                onClick={() => setQuickLogOpen(false)}
                className="p-1 rounded hover:bg-dark-surface-container-high text-light-inverse-on-surface cursor-pointer"
                aria-label="Kapat"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <div className="p-gutter-lg flex flex-col gap-gutter-md">
              <p className="font-body text-body-sm text-light-on-surface-variant">
                {extraAssignment.drill}
              </p>
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-light-on-surface-variant uppercase">
                  Ağırlık / Süre / Not
                </span>
                <input
                  type="text"
                  value={logResult}
                  onChange={(e) => setLogResult(e.target.value)}
                  placeholder="Örn: 102 kg • 20 dk Zone 2 (142 bpm)"
                  className="w-full rounded border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-sm font-body text-body-md focus:border-light-primary focus:ring-2 focus:ring-signal-yellow focus:outline-none"
                />
              </label>
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-light-on-surface-variant uppercase">
                  Algılanan Zorluk (RPE: {logRpe}/10)
                </span>
                <input
                  type="range"
                  min={1}
                  max={10}
                  value={logRpe}
                  onChange={(e) => setLogRpe(Number(e.target.value))}
                  className="w-full accent-wayfinding-green"
                />
              </label>
              <button
                type="submit"
                className="w-full py-gutter-sm rounded bg-wayfinding-green text-on-wayfinding-green font-label text-label-lg hover:opacity-90 cursor-pointer"
              >
                Kaydet &amp; Antrenöre İlet ✓
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Video Feedback Modal */}
      {videoModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setVideoModalOpen(false);
          }}
          className="fixed inset-0 z-50 flex items-center justify-center p-gutter-md bg-black/60 backdrop-blur-xs"
        >
          <div className="w-full max-w-lg rounded-md border border-light-outline bg-light-surface-container-lowest text-light-on-surface shadow-xl overflow-hidden">
            <div className="bg-light-inverse-surface text-light-inverse-on-surface px-gutter-lg py-gutter-md flex items-center justify-between">
              <div className="flex items-center gap-gutter-sm">
                <span className="material-symbols-outlined text-signal-yellow">videocam</span>
                <div>
                  <span className="block font-label text-label-sm text-dark-on-surface-variant">
                    ANT. CAN YILMAZ • ZAMAN DAMGALI NOT
                  </span>
                  <h3 className="font-headline text-title-lg">
                    Wall Ball Form Videosu (00:34)
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setVideoModalOpen(false)}
                className="p-1 rounded hover:bg-dark-surface-container-high text-light-inverse-on-surface cursor-pointer"
                aria-label="Kapat"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <div className="p-gutter-lg flex flex-col gap-gutter-md">
              <div className="relative rounded overflow-hidden border border-light-outline-variant">
                <SafeImage
                  src={HYROX_IMAGES.stationWallBall}
                  alt="Wall Ball Form Kontrol Karesi"
                  className="w-full h-48 object-cover"
                />
                <span className="absolute bottom-2 left-2 px-gutter-sm py-0.5 rounded bg-dark-background/85 text-signal-yellow font-mono text-mono-sm">
                  00:34 • DİRSEK POZİSYONU
                </span>
              </div>
              <div className="p-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-gutter-xs">
                <p className="font-headline text-title-md text-light-on-surface">
                  Antrenör Düzeltme Notu
                </p>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  &ldquo;Çömelme derinliği paralel altında çok iyi. Topu karşılarken dirsekleri gövdeye biraz daha yakın tutarak üst gövde yorgunluğunu azaltabilirsin.&rdquo;
                </p>
              </div>
              <div className="flex justify-end gap-gutter-sm">
                <button
                  type="button"
                  onClick={() => {
                    setVideoModalOpen(false);
                    setRoute('rulebook');
                  }}
                  className="px-gutter-md py-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-low font-label text-label-sm text-light-on-surface cursor-pointer"
                >
                  Wall Ball Kuralları
                </button>
                <button
                  type="button"
                  onClick={() => setVideoModalOpen(false)}
                  className="px-gutter-md py-gutter-sm rounded bg-signal-yellow text-on-signal-yellow font-label text-label-sm cursor-pointer"
                >
                  Anlaşıldı ✓
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
