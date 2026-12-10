import React, { useEffect, useState } from 'react';
import { BadgeCheck, BookOpen, ClipboardEdit, QrCode, Timer } from 'lucide-react';
import { COACH_FOLDERS, IMAGE_ASSETS, WORKOUT_PRESETS } from '../data/hyroxData';
import type { ScreenId, StationChecklistItem } from '../types';
import { ResilientImage } from './ResilientImage';

interface SalonCompanionScreenProps {
  sessionTitle: string;
  items: StationChecklistItem[];
  selectedFolder: string;
  selectedWorkout: string;
  rpe: number;
  sessionSaved: boolean;
  onSelectFolder: (folderId: string) => void;
  onSelectWorkout: (workoutId: string) => void;
  onLoadLesson: () => void;
  onToggleItem: (id: string) => void;
  onChangeRpe: (val: number) => void;
  onSaveSession: (elapsedSeconds: number) => void;
  onNavigate: (screen: ScreenId) => void;
}

function formatClock(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const SalonCompanionScreen: React.FC<SalonCompanionScreenProps> = ({
  sessionTitle,
  items,
  selectedFolder,
  selectedWorkout,
  rpe,
  sessionSaved,
  onSelectFolder,
  onSelectWorkout,
  onLoadLesson,
  onToggleItem,
  onChangeRpe,
  onSaveSession,
  onNavigate,
}) => {
  const [elapsedSec, setElapsedSec] = useState(0);
  const [running, setRunning] = useState(false);
  const [syncStatus, setSyncStatus] = useState<'Senkron' | 'Yüklendi ✓'>('Senkron');

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [running]);

  const doneCount = items.filter((item) => item.done).length;
  const nextPending = items.find((item) => !item.done);

  const handleLoadClick = () => {
    onLoadLesson();
    setSyncStatus('Yüklendi ✓');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6">
      {/* Left Column on Desktop: Coach Picker + Departure Board Timer + Quick RPE */}
      <div className="lg:col-span-5 flex flex-col gap-4">
        {/* Coach Last-Minute Folder & Lesson Quick Picker */}
        <section className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-4 flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <span className="px-2 py-0.5 rounded-sm bg-signal-yellow text-on-signal-yellow font-label text-[11px] font-bold tracking-wider">
              ANTRENÖR HIZLI SEÇİM
            </span>
            <span className="font-mono text-xs font-semibold text-wayfinding-green">
              {syncStatus}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <select
              aria-label="Klasör Seç"
              value={selectedFolder}
              onChange={(e) => {
                onSelectFolder(e.target.value);
                setSyncStatus('Senkron');
              }}
              className="min-h-[44px] rounded border border-light-outline-variant bg-light-surface-container-low px-2.5 py-2 font-body text-xs text-light-on-surface"
            >
              {COACH_FOLDERS.map((folder) => (
                <option key={folder.id} value={folder.id}>
                  {folder.label}
                </option>
              ))}
            </select>

            <select
              aria-label="Ders Seç"
              value={selectedWorkout}
              onChange={(e) => {
                onSelectWorkout(e.target.value);
                setSyncStatus('Senkron');
              }}
              className="min-h-[44px] rounded border border-light-outline-variant bg-light-surface-container-low px-2.5 py-2 font-body text-xs text-light-on-surface"
            >
              {Object.values(WORKOUT_PRESETS).map((preset) => (
                <option key={preset.id} value={preset.id}>
                  {preset.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleLoadClick}
              className="flex-1 min-h-[44px] py-2 px-3 rounded bg-light-inverse-surface text-signal-yellow font-label text-xs font-bold hover:opacity-90 transition-opacity"
            >
              Dersi Yükle
            </button>
            <button
              type="button"
              onClick={() => onNavigate('timer')}
              className="min-h-[44px] px-4 py-2 rounded bg-wayfinding-green text-on-wayfinding-green font-label text-xs font-bold hover:opacity-90 transition-opacity whitespace-nowrap"
            >
              Saha Zamanlayıcı
            </button>
          </div>
        </section>

        {/* Compact Departure-Board Timer */}
        <section className="rounded-md bg-dark-background text-dark-on-background border border-dark-outline-variant p-4 flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <span className="font-label text-xs font-bold text-signal-yellow uppercase tracking-wider truncate">
              {sessionTitle}
            </span>
            <span className="font-mono text-xs font-semibold text-dark-on-surface-variant tabular-nums whitespace-nowrap">
              {doneCount} / {items.length} Blok
            </span>
          </div>

          <div className="flex items-center justify-between gap-3">
            <span className="font-mono text-3xl font-extrabold text-dark-on-surface tabular-nums">
              {formatClock(elapsedSec)}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setRunning((prev) => !prev)}
                className="min-h-[44px] px-4 py-2 rounded bg-signal-yellow text-on-signal-yellow font-label text-sm font-bold hover:opacity-90 transition-opacity whitespace-nowrap"
              >
                {running ? 'Duraklat' : 'Başlat'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setRunning(false);
                  setElapsedSec(0);
                }}
                className="min-h-[44px] px-3 py-2 rounded border border-dark-outline-variant bg-dark-surface-container-high text-dark-on-surface font-label text-xs font-bold hover:bg-dark-surface-container-highest transition-colors whitespace-nowrap"
              >
                Sıfırla
              </button>
            </div>
          </div>
        </section>

        {/* Quick RPE Finish */}
        <section className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-4 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <label htmlFor="mob-rpe" className="font-label text-sm font-bold text-light-on-surface">
              Seans Zorluğu (RPE)
            </label>
            <span className="font-mono text-sm font-bold text-wayfinding-amber tabular-nums">
              {rpe} / 10
            </span>
          </div>
          <input
            id="mob-rpe"
            type="range"
            min={1}
            max={10}
            value={rpe}
            onChange={(e) => onChangeRpe(Number(e.target.value))}
            className="w-full accent-light-primary cursor-pointer"
          />
          <button
            type="button"
            onClick={() => onSaveSession(elapsedSec)}
            className="w-full min-h-[44px] py-2.5 px-4 rounded bg-wayfinding-green text-on-wayfinding-green font-label text-sm font-bold hover:opacity-90 transition-opacity"
          >
            {sessionSaved ? 'Seans Kaydedildi ✓' : 'Seansı Tamamla & Kaydet'}
          </button>
        </section>
      </div>

      {/* Right Column on Desktop: Station Banner + Checklist + Quick Navigation */}
      <div className="lg:col-span-7 flex flex-col gap-4">
        {/* Tap-to-Complete Checklist */}
        <section className="flex flex-col gap-3">
          <div className="relative rounded-md overflow-hidden border border-light-outline-variant">
            <ResilientImage
              src={IMAGE_ASSETS.sledPush}
              alt="Aktif İstasyon: Sled Push"
              className="w-full h-32 lg:h-44 object-cover"
              fallbackTitle="Sled Push İstasyonu"
            />
            <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-black/80 via-black/40 to-transparent pointer-events-none" />
            <span className="absolute bottom-2.5 left-2.5 px-2.5 py-1 rounded-sm bg-dark-background/90 text-signal-yellow font-mono text-xs font-bold">
              {nextPending
                ? `SIRADAKİ: ${nextPending.name.toUpperCase()}`
                : 'TÜM İSTASYONLAR TAMAMLANDI'}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <h2 className="font-headline text-base font-bold text-light-on-surface">
              Bugünkü İstasyonlar
            </h2>
            <span className="font-mono text-xs text-light-on-surface-variant tabular-nums">
              {doneCount}/{items.length} tamamlandı
            </span>
          </div>

          <div className="flex flex-col gap-2">
            {items.map((it) => (
              <button
                key={it.id}
                type="button"
                onClick={() => onToggleItem(it.id)}
                className={`w-full min-h-[56px] text-left p-3.5 rounded-md border flex items-center justify-between gap-3 transition-colors ${
                  it.done
                    ? 'border-wayfinding-green bg-light-surface-container'
                    : 'border-light-outline-variant bg-light-surface-container-lowest hover:bg-light-surface-container-low'
                }`}
              >
                <div>
                  <p
                    className={`font-title text-sm lg:text-base font-bold ${
                      it.done
                        ? 'line-through text-light-on-surface-variant'
                        : 'text-light-on-surface'
                    }`}
                  >
                    {it.name}
                  </p>
                  <p className="font-body text-xs text-light-on-surface-variant">{it.detail}</p>
                </div>
                <span
                  className={`px-2.5 py-1 rounded-sm font-label text-xs font-bold whitespace-nowrap shrink-0 ${
                    it.done
                      ? 'bg-wayfinding-green text-on-wayfinding-green'
                      : 'bg-signal-yellow text-on-signal-yellow'
                  }`}
                >
                  {it.done ? 'BİTTİ' : 'YAP'}
                </span>
              </button>
            ))}
          </div>
        </section>

        {/* Mobile & Desktop Quick Navigation */}
        <nav aria-label="Mobil Hızlı Geçiş" className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => onNavigate('qr-connect')}
            className="min-h-[48px] p-3 rounded-md border border-light-outline-variant bg-light-surface-container-lowest hover:border-light-primary flex items-center gap-2 font-label text-xs font-bold text-light-on-surface transition-colors"
          >
            <QrCode className="w-4 h-4 text-light-primary shrink-0" aria-hidden="true" />
            <span>QR & Davet</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('timer')}
            className="min-h-[48px] p-3 rounded-md border border-light-outline-variant bg-light-surface-container-lowest hover:border-light-primary flex items-center gap-2 font-label text-xs font-bold text-light-on-surface transition-colors"
          >
            <Timer className="w-4 h-4 text-light-primary shrink-0" aria-hidden="true" />
            <span>Zamanlayıcı</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('race-card')}
            className="min-h-[48px] p-3 rounded-md border border-light-outline-variant bg-light-surface-container-lowest hover:border-light-primary flex items-center gap-2 font-label text-xs font-bold text-light-on-surface transition-colors"
          >
            <BadgeCheck className="w-4 h-4 text-light-primary shrink-0" aria-hidden="true" />
            <span>Yarış Kartı</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('rulebook')}
            className="min-h-[48px] p-3 rounded-md border border-light-outline-variant bg-light-surface-container-lowest hover:border-light-primary flex items-center gap-2 font-label text-xs font-bold text-light-on-surface transition-colors"
          >
            <BookOpen className="w-4 h-4 text-light-primary shrink-0" aria-hidden="true" />
            <span>Kural Kitabı</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('quick-log')}
            className="col-span-2 sm:col-span-2 min-h-[48px] p-3 rounded-md border border-light-outline-variant bg-light-surface-container-lowest hover:border-light-primary flex items-center gap-2 font-label text-xs font-bold text-light-on-surface transition-colors"
          >
            <ClipboardEdit className="w-4 h-4 text-wayfinding-green shrink-0" aria-hidden="true" />
            <span>15 Sn Ders Dışı Hızlı Kayıt</span>
          </button>
        </nav>
      </div>
    </div>
  );
};
