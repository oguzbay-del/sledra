import React, { useState } from 'react';
import { DIVISION_LABELS, IMAGE_ASSETS, RULEBOOK_DIVISIONS } from '../data/hyroxData';
import type { DivisionKey, ScreenId } from '../types';
import { ResilientImage } from './ResilientImage';

interface RulebookScreenProps {
  onNavigate: (screen: ScreenId) => void;
}

const DIVISION_ORDER: DivisionKey[] = ['open_men', 'open_women', 'pro_men', 'doubles'];

export const RulebookScreen: React.FC<RulebookScreenProps> = ({ onNavigate }) => {
  const [division, setDivision] = useState<DivisionKey>('open_men');
  const rows = RULEBOOK_DIVISIONS[division];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6">
      {/* Left Column: Visual Standard Banner + Division Selector + Critical Penalty */}
      <div className="lg:col-span-5 flex flex-col gap-4">
        <div className="relative rounded-md overflow-hidden border border-light-outline-variant">
          <ResilientImage
            src={IMAGE_ASSETS.wallBall}
            alt="Wall Ball Standartları"
            className="w-full h-32 lg:h-48 object-cover"
            fallbackTitle="Wall Ball Standartları"
          />
          <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-black/80 via-black/40 to-transparent pointer-events-none" />
          <span className="absolute bottom-2.5 left-2.5 px-2.5 py-1 rounded-sm bg-dark-background/90 text-signal-yellow font-mono text-xs font-bold">
            WALL BALL • 3.00M / 2.70M
          </span>
        </div>

        {/* Division Filter Buttons */}
        <section className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-4 flex flex-col gap-2.5">
          <span className="font-label text-[11px] font-bold tracking-wider text-light-on-surface-variant">
            YARIŞ KATEGORİSİ SEÇ
          </span>
          <div className="grid grid-cols-2 gap-2">
            {DIVISION_ORDER.map((key) => {
              const active = division === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setDivision(key)}
                  className={`min-h-[44px] px-3 py-2 rounded font-label text-xs font-bold transition-colors ${
                    active
                      ? 'bg-signal-yellow text-on-signal-yellow'
                      : 'border border-light-outline-variant bg-light-surface-container-low text-light-on-surface hover:bg-light-surface-container'
                  }`}
                >
                  {DIVISION_LABELS[key]}
                </button>
              );
            })}
          </div>
        </section>

        {/* Critical Penalty Card */}
        <section className="rounded-md border border-light-outline-variant bg-light-error-container p-4 flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <span className="font-title text-base font-bold text-light-on-error-container">
              Eksik Koşu Turu Cezası
            </span>
            <span className="px-2.5 py-1 rounded-sm bg-light-error text-light-on-error font-mono text-xs font-bold tabular-nums whitespace-nowrap">
              +3 DK
            </span>
          </div>
          <p className="font-body text-xs text-light-on-error-container leading-relaxed">
            Her 1000m koşu turu mattan okutulmazsa bitiş süresine otomatik eklenir. Wall Ball&apos;da
            tam squat derinliği ve hedef merkez teması zorunludur.
          </p>
        </section>

        <button
          type="button"
          onClick={() => onNavigate('simulation')}
          className="min-h-[44px] px-4 py-2.5 rounded-md bg-light-inverse-surface text-signal-yellow font-label text-xs font-bold hover:opacity-90 transition-opacity"
        >
          Yarış Simülasyonunda Test Et →
        </button>
      </div>

      {/* Right Column: Official Station Standards */}
      <div className="lg:col-span-7">
        <section className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-4 flex flex-col gap-3">
          <div className="flex items-center justify-between border-b border-light-outline-variant pb-2">
            <h2 className="font-headline text-base font-bold text-light-on-surface">
              İstasyon Ağırlıkları &amp; Standartlar
            </h2>
            <span className="font-label text-xs font-bold text-light-primary">
              {DIVISION_LABELS[division]}
            </span>
          </div>

          <div className="flex flex-col gap-2">
            {rows.map((row) => (
              <div
                key={row.station}
                className="p-3.5 rounded border border-light-outline-variant bg-light-surface-container-low flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="font-title text-sm lg:text-base font-bold text-light-on-surface">
                    {row.station}
                  </p>
                  <p className="font-body text-xs text-light-on-surface-variant">{row.detail}</p>
                </div>
                <span className="px-2.5 py-1 rounded-sm bg-light-surface-container-lowest border border-light-outline-variant font-mono text-xs font-bold text-light-on-surface tabular-nums whitespace-nowrap shrink-0">
                  {row.standard}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
