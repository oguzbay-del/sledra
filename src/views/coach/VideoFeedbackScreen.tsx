import React, { useEffect, useState } from 'react';
import { AppHeader } from '../../components/AppHeader';
import { SafeImg } from '../../components/SafeImg';
import { useHyrox } from '../../context/HyroxContext';

function formatSec(sec: number): string {
  const m = Math.floor(sec / 60);
  const r = sec % 60;
  return `${m < 10 ? '0' + m : m}:${r < 10 ? '0' + r : r}`;
}

export const VideoFeedbackScreen: React.FC = () => {
  const { videos, updateVideoCurrentSec, addVideoNote } = useHyrox();

  const [activeVideoId, setActiveVideoId] = useState(videos[0]?.id || 'vid-1');
  const [isPlaying, setIsPlaying] = useState(false);
  const [noteInput, setNoteInput] = useState('');

  const activeVideo = videos.find((v) => v.id === activeVideoId) || videos[0];

  useEffect(() => {
    if (!isPlaying || !activeVideo) return;
    const timer = window.setInterval(() => {
      updateVideoCurrentSec(
        activeVideo.id,
        activeVideo.currentSec + 1 >= activeVideo.durationSec ? 0 : activeVideo.currentSec + 1
      );
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isPlaying, activeVideo, updateVideoCurrentSec]);

  if (!activeVideo) return null;

  const progressPct = Math.min(
    100,
    Math.max(0, Math.round((activeVideo.currentSec / activeVideo.durationSec) * 100))
  );

  const handleScrub = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    updateVideoCurrentSec(activeVideo.id, Math.round(ratio * activeVideo.durationSec));
  };

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = noteInput.trim();
    if (!trimmed) return;
    addVideoNote(activeVideo.id, activeVideo.currentSec, trimmed);
    setNoteInput('');
  };

  return (
    <div className="min-h-screen flex flex-col">
      <AppHeader />

      <main className="max-w-7xl w-full mx-auto px-gutter-md lg:px-gutter-lg py-gutter-lg grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg">
        {/* Left: Video Player & Athlete Switcher */}
        <section className="lg:col-span-7 bg-dark-surface-container border border-dark-outline-variant rounded-md p-gutter-lg flex flex-col justify-between min-h-80 text-dark-on-surface">
          <div className="flex items-center justify-between gap-gutter-sm">
            <span className="px-gutter-sm py-gutter-xs rounded-sm bg-signal-yellow text-on-signal-yellow font-label text-label-sm">
              {activeVideo.badgeLabel}
            </span>
            <span className="font-mono text-mono-sm text-dark-on-surface-variant tabular-nums">
              {formatSec(activeVideo.currentSec)} / {activeVideo.durationLabel}
            </span>
          </div>

          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            className="relative rounded overflow-hidden border border-dark-outline-variant my-gutter-md text-left cursor-pointer group"
          >
            <SafeImg
              src={activeVideo.img}
              alt={activeVideo.title}
              className="w-full h-64 object-cover opacity-85"
            />
            <div className="absolute inset-0 bg-dark-background/40 flex flex-col items-center justify-center gap-gutter-sm text-center p-gutter-md">
              <span
                className="material-symbols-outlined text-display-lg text-signal-yellow group-hover:scale-110 transition-transform"
                aria-hidden="true"
              >
                {isPlaying ? 'pause_circle' : 'play_circle'}
              </span>
              <p className="font-headline text-title-md text-dark-on-surface">
                {activeVideo.title}
              </p>
            </div>
          </button>

          {/* Interactive Scrubber */}
          <div className="flex flex-col gap-gutter-xs">
            <div
              role="slider"
              aria-label="Video Zaman Çizelgesi"
              aria-valuemin={0}
              aria-valuemax={activeVideo.durationSec}
              aria-valuenow={activeVideo.currentSec}
              tabIndex={0}
              onClick={handleScrub}
              className="w-full bg-dark-surface-container-high rounded-full h-2.5 cursor-pointer relative overflow-hidden"
            >
              <div
                className="bg-signal-yellow h-full rounded-full transition-all duration-100"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          {/* Athlete Video Switcher */}
          <div className="grid grid-cols-2 gap-gutter-sm mt-gutter-md pt-gutter-md border-t border-dark-outline-variant">
            {videos.map((v) => {
              const isSelected = v.id === activeVideo.id;
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    setActiveVideoId(v.id);
                  }}
                  className={
                    isSelected
                      ? 'flex items-center gap-gutter-sm p-gutter-xs rounded bg-dark-surface-container-high border border-signal-yellow cursor-pointer text-left'
                      : 'flex items-center gap-gutter-sm p-gutter-xs rounded bg-dark-surface-container-low border border-dark-outline-variant cursor-pointer text-left hover:bg-dark-surface-container-high'
                  }
                >
                  <SafeImg
                    src={v.img}
                    alt={v.tabLabel}
                    className="w-16 h-10 rounded object-cover shrink-0"
                  />
                  <span
                    className={`font-label text-label-sm truncate ${
                      isSelected ? 'text-dark-on-surface' : 'text-dark-on-surface-variant'
                    }`}
                  >
                    {v.tabLabel}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Right: Timestamped Coach Notes */}
        <section className="lg:col-span-5 bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
          <h2 className="font-headline text-title-md text-light-on-surface">
            Zaman Damgalı Antrenör Notları
          </h2>

          <div className="flex flex-col gap-gutter-sm">
            {activeVideo.notes.map((note) => (
              <button
                key={note.id}
                type="button"
                onClick={() => updateVideoCurrentSec(activeVideo.id, note.timeSec)}
                className={
                  note.tone === 'yellow'
                    ? 'p-gutter-md rounded bg-light-primary-container border border-light-primary text-left cursor-pointer'
                    : 'p-gutter-md rounded bg-light-surface-container border border-light-outline-variant text-left cursor-pointer hover:bg-light-surface-container-high'
                }
              >
                <span
                  className={`font-mono text-mono-sm tabular-nums ${
                    note.tone === 'yellow'
                      ? 'text-light-on-primary-container'
                      : 'text-wayfinding-green'
                  }`}
                >
                  {note.timeLabel}
                </span>
                <p
                  className={`font-body text-body-sm mt-0.5 ${
                    note.tone === 'yellow'
                      ? 'text-light-on-primary-container'
                      : 'text-light-on-surface'
                  }`}
                >
                  {note.text}
                </p>
              </button>
            ))}
          </div>

          <form
            onSubmit={handleAddNote}
            className="mt-auto flex flex-col gap-gutter-sm pt-gutter-md border-t border-light-outline-variant"
          >
            <input
              type="text"
              value={noteInput}
              onChange={(e) => setNoteInput(e.target.value)}
              placeholder={`${formatSec(activeVideo.currentSec)} için yeni teknik not yaz...`}
              className="w-full rounded border border-light-outline bg-light-surface text-light-on-surface font-body text-body-md px-gutter-sm py-gutter-sm focus:border-light-primary focus:ring-2 focus:ring-signal-yellow focus:outline-none"
            />
            <button
              type="submit"
              className="px-gutter-md py-gutter-sm rounded bg-light-inverse-surface text-light-inverse-on-surface font-label text-label-lg cursor-pointer"
            >
              Notu Öğrenciye Bildir
            </button>
          </form>
        </section>
      </main>
    </div>
  );
};
