import React, { useState } from 'react';
import { AppHeader } from '../../components/AppHeader';
import { SafeImg } from '../../components/SafeImg';
import { useHyrox } from '../../context/HyroxContext';
import type { AttendanceStatus } from '../../types/hyrox';

export const AttendanceMakeupScreen: React.FC = () => {
  const {
    attendance,
    updateAttendanceStatus,
    saveAttendanceAndSendMakeups,
    autoMakeupEnabled,
    setAutoMakeupEnabled,
    quietHours,
    setQuietHours,
  } = useHyrox();

  const [savedBanner, setSavedBanner] = useState(false);

  const cycleStatus = (current: AttendanceStatus): AttendanceStatus => {
    if (current === 'PRESENT') return 'LATE';
    if (current === 'LATE') return 'ABSENT';
    return 'PRESENT';
  };

  const handleSave = () => {
    saveAttendanceAndSendMakeups();
    setSavedBanner(true);
    window.setTimeout(() => setSavedBanner(false), 3000);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <AppHeader />

      <main className="max-w-5xl w-full mx-auto px-gutter-md lg:px-gutter-lg py-gutter-lg flex flex-col gap-gutter-lg">
        <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
            <div>
              <h2 className="font-headline text-title-md text-light-on-surface">
                Akşam 19:00 Seansı — Yoklama Listesi
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                &quot;Gelmedi&quot; seçilen sporculara otomatik telafi ödevi gönderilir. Durumu
                değiştirmek için rozete dokunun.
              </p>
            </div>
            <button
              type="button"
              onClick={handleSave}
              className="px-gutter-md py-gutter-sm rounded bg-signal-yellow text-on-signal-yellow font-label text-label-lg cursor-pointer"
            >
              Yoklamayı Kaydet &amp; Telafileri Gönder
            </button>
          </div>

          {savedBanner && (
            <div className="p-gutter-sm rounded bg-wayfinding-green text-on-wayfinding-green font-label text-label-sm">
              Yoklama kaydedildi ve gelmeyen sporculara telafi bildirimi gönderildi ✓
            </div>
          )}

          <div className="divide-y divide-light-outline-variant">
            {attendance.map((rec) => (
              <div
                key={rec.id}
                className="py-gutter-md flex flex-wrap items-center justify-between gap-gutter-md"
              >
                <div className="flex items-center gap-gutter-sm">
                  {rec.avatar && (
                    <SafeImg
                      src={rec.avatar}
                      alt={rec.name}
                      className="w-10 h-10 rounded-full object-cover border border-light-outline-variant"
                    />
                  )}
                  <div>
                    <p className="font-headline text-title-md">{rec.name}</p>
                    {rec.status === 'ABSENT' && rec.makeupNote && (
                      <p className="font-body text-body-sm text-wayfinding-amber">
                        {rec.makeupNote}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-gutter-xs">
                  <button
                    type="button"
                    onClick={() => updateAttendanceStatus(rec.id, 'PRESENT')}
                    className={
                      rec.status === 'PRESENT'
                        ? 'px-gutter-md py-gutter-xs rounded bg-wayfinding-green text-on-wayfinding-green font-label text-label-sm cursor-pointer'
                        : 'px-gutter-sm py-gutter-xs rounded border border-light-outline-variant text-light-on-surface-variant font-label text-label-sm hover:bg-light-surface-container cursor-pointer'
                    }
                  >
                    DERSTE
                  </button>
                  <button
                    type="button"
                    onClick={() => updateAttendanceStatus(rec.id, 'LATE')}
                    className={
                      rec.status === 'LATE'
                        ? 'px-gutter-md py-gutter-xs rounded bg-signal-yellow text-on-signal-yellow font-label text-label-sm cursor-pointer'
                        : 'px-gutter-sm py-gutter-xs rounded border border-light-outline-variant text-light-on-surface-variant font-label text-label-sm hover:bg-light-surface-container cursor-pointer'
                    }
                  >
                    GEÇ KALDI
                  </button>
                  <button
                    type="button"
                    onClick={() => updateAttendanceStatus(rec.id, 'ABSENT')}
                    onDoubleClick={() => updateAttendanceStatus(rec.id, cycleStatus(rec.status))}
                    className={
                      rec.status === 'ABSENT'
                        ? 'px-gutter-md py-gutter-xs rounded bg-wayfinding-amber text-on-wayfinding-amber font-label text-label-sm cursor-pointer'
                        : 'px-gutter-sm py-gutter-xs rounded border border-light-outline-variant text-light-on-surface-variant font-label text-label-sm hover:bg-light-surface-container cursor-pointer'
                    }
                  >
                    GELMEDİ • TELAFİ
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Consolidated Auto-Makeup & Quiet Hours Settings */}
        <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg grid grid-cols-1 md:grid-cols-2 gap-gutter-md items-center">
          <label className="flex items-center justify-between gap-gutter-md p-gutter-md rounded border border-light-outline-variant bg-light-surface-container-low cursor-pointer">
            <div>
              <p className="font-headline text-title-md text-light-on-surface">
                Otomatik Telafi Tetikleyicisi
              </p>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Gelmeyen sporcuya 48 saatlik ödev otomatik atanır.
              </p>
            </div>
            <input
              type="checkbox"
              checked={autoMakeupEnabled}
              onChange={(e) => setAutoMakeupEnabled(e.target.checked)}
              aria-label="Otomatik Telafi Aktif"
              className="w-5 h-5 rounded border-light-outline text-light-primary focus:ring-signal-yellow cursor-pointer"
            />
          </label>

          <div className="flex items-center justify-between gap-gutter-md p-gutter-md rounded border border-light-outline-variant bg-light-surface-container-low">
            <div>
              <p className="font-headline text-title-md text-light-on-surface">
                Sessiz Saat Koruması
              </p>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Bu aralıkta otomatik hatırlatmalar kuyruğa alınır.
              </p>
            </div>
            <select
              value={quietHours}
              onChange={(e) => setQuietHours(e.target.value)}
              aria-label="Sessiz Saat Aralığı"
              className="px-gutter-sm py-gutter-xs rounded-sm bg-light-inverse-surface text-signal-yellow font-mono text-mono-sm tabular-nums cursor-pointer"
            >
              <option value="22:00 – 07:30">22:00 – 07:30</option>
              <option value="21:30 – 08:00">21:30 – 08:00</option>
              <option value="23:00 – 07:00">23:00 – 07:00</option>
            </select>
          </div>
        </section>
      </main>
    </div>
  );
};
