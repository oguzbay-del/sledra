import React from 'react';
import { Flag, BookOpen } from 'lucide-react';
import { IMAGE_ASSETS } from '../data/hyroxData';
import type { BagCheckItem, ScreenId, TimelineStep } from '../types';
import { ResilientImage } from './ResilientImage';

interface RaceCardScreenProps {
  timeline: TimelineStep[];
  bagItems: BagCheckItem[];
  onCycleTimelineStatus: (id: string) => void;
  onToggleBagItem: (id: string) => void;
  onNavigate: (screen: ScreenId) => void;
}

export const RaceCardScreen: React.FC<RaceCardScreenProps> = ({
  timeline,
  bagItems,
  onCycleTimelineStatus,
  onToggleBagItem,
  onNavigate,
}) => {
  const checkedCount = bagItems.filter((item) => item.checked).length;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6">
      {/* Left Column: Signal Yellow Hero + Roxzone Map */}
      <div className="lg:col-span-5 flex flex-col gap-4">
        <section className="bg-signal-yellow text-on-signal-yellow rounded-md p-5 flex items-center justify-between gap-4">
          <div>
            <p className="font-label text-[11px] font-bold tracking-wider">HEDEF KM KOŞU HIZI</p>
            <p className="font-mono text-3xl font-extrabold tabular-nums">4.55 dk/km</p>
          </div>
          <div className="text-right">
            <p className="font-label text-[11px] font-bold tracking-wider">HEDEF BİTİŞ</p>
            <p className="font-mono text-2xl font-bold tabular-nums">01:18:30</p>
          </div>
        </section>

        <div className="relative rounded-md overflow-hidden border border-light-outline-variant">
          <ResilientImage
            src={IMAGE_ASSETS.courseMap}
            alt="HYROX Yarış Parkuru ve Roxzone Haritası"
            className="w-full h-36 lg:h-52 object-cover"
            fallbackTitle="Roxzone Parkur Haritası"
          />
          <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-black/80 via-black/40 to-transparent pointer-events-none" />
          <span className="absolute bottom-2.5 left-2.5 px-2.5 py-1 rounded-sm bg-dark-background/90 text-signal-yellow font-mono text-xs font-bold">
            ROXZONE PARKUR PLANI
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => onNavigate('simulation')}
            className="min-h-[44px] px-3 py-2.5 rounded-md bg-light-inverse-surface text-signal-yellow font-label text-xs font-bold inline-flex items-center justify-center gap-1.5 hover:opacity-90 transition-opacity"
          >
            <Flag className="w-4 h-4" aria-hidden="true" />
            <span>Yarış Simülasyonu</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('rulebook')}
            className="min-h-[44px] px-3 py-2.5 rounded-md border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-label text-xs font-bold inline-flex items-center justify-center gap-1.5 hover:border-light-primary transition-colors"
          >
            <BookOpen className="w-4 h-4 text-light-primary" aria-hidden="true" />
            <span>Kural Kitabı</span>
          </button>
        </div>
      </div>

      {/* Right Column: Warmup & Nutrition Timeline + Bag Checklist */}
      <div className="lg:col-span-7 flex flex-col gap-4">
        <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-base font-bold text-light-on-surface">
              Isınma &amp; Beslenme Zaman Çizelgesi
            </h2>
            <span className="font-label text-[11px] font-semibold text-light-on-surface-variant">
              Durumu değiştirmek için dokun
            </span>
          </div>

          <div className="flex flex-col divide-y divide-light-outline-variant">
            {timeline.map((step) => (
              <button
                key={step.id}
                type="button"
                onClick={() => onCycleTimelineStatus(step.id)}
                className="min-h-[48px] py-2.5 flex items-center justify-between gap-3 text-left hover:bg-light-surface-container-low px-1.5 rounded transition-colors"
              >
                <span className="font-body text-sm text-light-on-surface">
                  <strong className="font-mono font-bold tabular-nums">{step.time}</strong> —{' '}
                  {step.label}
                </span>
                <span
                  className={`px-2 py-0.5 rounded-sm font-mono text-[11px] font-bold whitespace-nowrap shrink-0 ${
                    step.status === 'TAMAM'
                      ? 'bg-wayfinding-green text-on-wayfinding-green'
                      : step.status === 'SIRADA'
                      ? 'bg-signal-yellow text-on-signal-yellow'
                      : 'bg-light-surface-container text-light-on-surface-variant'
                  }`}
                >
                  {step.status}
                </span>
              </button>
            ))}
          </div>
        </section>

        <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-base font-bold text-light-on-surface">
              Çanta Kontrol Listesi
            </h2>
            <span className="font-mono text-xs font-bold text-wayfinding-green tabular-nums">
              {checkedCount} / {bagItems.length} Hazır
            </span>
          </div>

          <div className="flex flex-col gap-2">
            {bagItems.map((item) => (
              <label
                key={item.id}
                className="min-h-[44px] flex items-center gap-3 px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low font-body text-sm text-light-on-surface cursor-pointer hover:border-light-primary transition-colors"
              >
                <input
                  type="checkbox"
                  checked={item.checked}
                  onChange={() => onToggleBagItem(item.id)}
                  className="w-4 h-4 rounded accent-wayfinding-green"
                />
                <span className={item.checked ? 'line-through text-light-on-surface-variant' : ''}>
                  {item.label}
                </span>
              </label>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
