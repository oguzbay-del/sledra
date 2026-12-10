import React, { useEffect, useState } from 'react';
import { IMAGE_ASSETS, RACE_SEGMENTS } from '../data/hyroxData';
import type { ScreenId } from '../types';
import { ResilientImage } from './ResilientImage';

interface RaceSimulationScreenProps {
  onNavigate: (screen: ScreenId) => void;
}

function formatClock(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const RaceSimulationScreen: React.FC<RaceSimulationScreenProps> = ({ onNavigate }) => {
  const [mode, setMode] = useState<'SOLO' | 'DOUBLES'>('SOLO');
  const [sec, setSec] = useState(0);
  const [running, setRunning] = useState(false);
  const [idx, setIdx] = useState(0);
  const [splits, setSplits] = useState<string[]>(() =>
    new Array(RACE_SEGMENTS.length).fill('—')
  );

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setSec((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [running]);

  const currentSeg = RACE_SEGMENTS[idx] || RACE_SEGMENTS[RACE_SEGMENTS.length - 1];
  const isCompleted = idx >= RACE_SEGMENTS.length;

  const handleRecordSplit = () => {
    if (isCompleted) return;
    const recorded = formatClock(sec);
    setSplits((prev) => {
      const next = [...prev];
      next[idx] = recorded;
      return next;
    });
    const nextIdx = idx + 1;
    setIdx(nextIdx);
    if (nextIdx >= RACE_SEGMENTS.length) {
      setRunning(false);
    }
  };

  const handleReset = () => {
    setRunning(false);
    setSec(0);
    setIdx(0);
    setSplits(new Array(RACE_SEGMENTS.length).fill('—'));
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6">
      {/* Left Column: Live Split Clock + Solo/Doubles Mode + Roxzone Map */}
      <div className="lg:col-span-5 flex flex-col gap-4">
        {/* Solo / Doubles Toggle Bar */}
        <div className="flex items-center justify-between rounded-md bg-light-inverse-surface text-light-inverse-on-surface px-4 py-2.5 border border-dark-outline-variant">
          <span className="font-label text-xs font-bold tracking-wider text-signal-yellow">
            YARIŞ FORMATI
          </span>
          <div className="flex items-center gap-1 bg-dark-surface-container p-1 rounded border border-dark-outline-variant">
            <button
              type="button"
              onClick={() => setMode('SOLO')}
              className={`min-h-[36px] px-3 py-1 rounded font-label text-xs font-bold transition-colors ${
                mode === 'SOLO'
                  ? 'bg-signal-yellow text-on-signal-yellow'
                  : 'text-dark-on-surface hover:bg-dark-surface-container-high'
              }`}
            >
              Solo
            </button>
            <button
              type="button"
              onClick={() => setMode('DOUBLES')}
              className={`min-h-[36px] px-3 py-1 rounded font-label text-xs font-bold transition-colors ${
                mode === 'DOUBLES'
                  ? 'bg-signal-yellow text-on-signal-yellow'
                  : 'text-dark-on-surface hover:bg-dark-surface-container-high'
              }`}
            >
              Doubles
            </button>
          </div>
        </div>

        {/* Live Split Clock */}
        <section className="rounded-md bg-dark-background text-dark-on-background border border-dark-outline-variant p-4 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className="px-2 py-0.5 rounded-sm bg-signal-yellow text-on-signal-yellow font-label text-[11px] font-bold">
              AKTİF SEGMENT
            </span>
            <span className="font-mono text-xs font-semibold text-dark-on-surface-variant tabular-nums">
              {Math.min(idx + 1, RACE_SEGMENTS.length)} / {RACE_SEGMENTS.length}
            </span>
          </div>

          <h2 className="font-headline text-xl font-bold text-dark-on-surface">
            {isCompleted
              ? 'Simülasyon Tamamlandı'
              : `${idx + 1}. ${currentSeg.name}`}
          </h2>

          <div className="flex items-center justify-between gap-3">
            <span className="font-mono text-4xl font-extrabold text-signal-yellow tabular-nums">
              {formatClock(sec)}
            </span>
            <span className="font-mono text-xs font-semibold text-dark-on-surface-variant tabular-nums">
              Hedef: {currentSeg.target}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-1">
            <button
              type="button"
              onClick={() => setRunning((prev) => !prev)}
              disabled={isCompleted}
              className="min-h-[44px] py-2.5 px-4 rounded bg-signal-yellow text-on-signal-yellow font-label text-sm font-bold hover:opacity-90 transition-opacity disabled:opacity-50"
            >
              {running ? 'Duraklat' : sec > 0 ? 'Devam Et' : 'Başlat'}
            </button>
            <button
              type="button"
              onClick={handleRecordSplit}
              disabled={isCompleted}
              className="min-h-[44px] py-2.5 px-4 rounded bg-wayfinding-green text-on-wayfinding-green font-label text-sm font-bold hover:opacity-90 transition-opacity disabled:opacity-50"
            >
              Split Kaydet
            </button>
          </div>

          {(sec > 0 || idx > 0) && (
            <button
              type="button"
              onClick={handleReset}
              className="min-h-[40px] py-1.5 rounded border border-dark-outline-variant bg-dark-surface-container text-dark-on-surface font-label text-xs font-bold hover:bg-dark-surface-container-high transition-colors"
            >
              Simülasyonu Sıfırla
            </button>
          )}
        </section>

        {/* Compact Roxzone Map */}
        <div className="relative rounded-md overflow-hidden border border-light-outline-variant">
          <ResilientImage
            src={IMAGE_ASSETS.courseMap}
            alt="HYROX Roxzone Parkur Akışı"
            className="w-full h-32 lg:h-40 object-cover"
            fallbackTitle="Roxzone Parkur Haritası"
          />
          <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-black/80 via-black/40 to-transparent pointer-events-none" />
          <span className="absolute bottom-2.5 left-2.5 px-2.5 py-1 rounded-sm bg-dark-background/90 text-signal-yellow font-mono text-xs font-bold">
            ROXZONE • SONRAKİ: {currentSeg.zone}
          </span>
        </div>
      </div>

      {/* Right Column: Upcoming Segments List */}
      <div className="lg:col-span-7">
        <section className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-4 flex flex-col gap-3">
          <div className="flex items-center justify-between border-b border-light-outline-variant pb-2">
            <h3 className="font-headline text-base font-bold text-light-on-surface">
              Segment Akışı
            </h3>
            <button
              type="button"
              onClick={() => onNavigate('rulebook')}
              className="font-label text-xs font-bold text-light-primary hover:underline"
            >
              Standartlar →
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {RACE_SEGMENTS.map((seg, i) => {
              const isCurrent = i === idx;
              const recordedSplit = splits[i];
              return (
                <div
                  key={seg.id}
                  className={`p-3 rounded border flex items-center justify-between gap-2 ${
                    isCurrent
                      ? 'border-light-primary bg-light-secondary-container'
                      : 'border-light-outline-variant bg-light-surface-container-low'
                  }`}
                >
                  <div className="min-w-0">
                    <p className="font-title text-sm font-bold text-light-on-surface truncate">
                      {i + 1}. {seg.name}
                    </p>
                    <p className="font-body text-xs text-light-on-surface-variant">
                      {mode === 'DOUBLES' ? seg.share : 'Solo'} · Hedef {seg.target}
                    </p>
                  </div>
                  <span
                    className={`font-mono text-xs font-bold tabular-nums shrink-0 ${
                      recordedSplit === '—'
                        ? 'text-light-on-surface-variant'
                        : 'px-2 py-1 rounded-sm bg-wayfinding-green text-on-wayfinding-green'
                    }`}
                  >
                    {recordedSplit}
                  </span>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};
