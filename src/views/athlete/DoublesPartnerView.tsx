import React from 'react';
import { SafeImage } from '../../components/SafeImg';
import { useHyrox } from '../../context/HyroxContext';
import { HYROX_IMAGES } from '../../data/images';

function parseMMSS(val: string): number {
  const parts = val.split(':').map((n) => Number.parseInt(n, 10));
  if (parts.length !== 2 || Number.isNaN(parts[0]) || Number.isNaN(parts[1])) return 0;
  return parts[0] * 60 + parts[1];
}

function fmtMMSS(sec: number): string {
  const m = String(Math.floor(sec / 60)).padStart(2, '0');
  const s = String(sec % 60).padStart(2, '0');
  return `${m}:${s}`;
}

export function DoublesPartnerView() {
  const { doublesShares, updateDoublesShare, setRoute, setPlanner } = useHyrox();

  const totalStationSec = doublesShares.reduce((sum, r) => sum + parseMMSS(r.targetSplit), 0);

  return (
    <div className="max-w-5xl w-full mx-auto flex flex-col gap-gutter-lg">
      {/* Partner Overview Banner & CTA */}
      <div className="rounded-md bg-light-inverse-surface text-light-inverse-on-surface border border-dark-outline-variant p-gutter-lg flex flex-wrap items-center justify-between gap-gutter-md">
        <div>
          <span className="px-gutter-sm py-0.5 rounded-sm bg-signal-yellow text-on-signal-yellow font-label text-label-sm">
            DOUBLES KOORDİNASYON
          </span>
          <h2 className="font-headline text-headline-md text-light-inverse-on-surface mt-gutter-xs">
            İstasyon Görev Paylaşımı • Ortak Hedef Süre: 01:08:00
          </h2>
          <p className="font-body text-body-sm text-light-outline-variant">
            Toplam 8 İstasyon Hedef Süresi:{' '}
            <span className="font-mono text-signal-yellow tabular-nums">
              {fmtMMSS(totalStationSec)}
            </span>{' '}
            (+ 8×1 km Koşu)
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setPlanner((p) => ({ ...p, division: 'Mixed Doubles' }));
            setRoute('simulation');
          }}
          className="px-gutter-md py-gutter-sm rounded bg-signal-yellow text-on-signal-yellow font-label text-label-lg hover:bg-light-secondary-container transition-colors whitespace-nowrap shrink-0"
        >
          Simülasyonda Test Et
        </button>
      </div>

      {/* Partner Profiles */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex items-center gap-gutter-md">
          <SafeImage
            src={HYROX_IMAGES.athleteAvatarAhmet}
            alt="Partner A: Ahmet Taner"
            className="w-16 h-16 rounded-md object-cover border-2 border-signal-yellow shrink-0"
          />
          <div>
            <p className="font-label text-label-sm text-light-on-surface-variant">PARTNER A</p>
            <h2 className="font-headline text-headline-md text-light-on-surface">Ahmet Taner</h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Ağırlık İstasyonları: Sled Push, Farmers Carry, Wall Ball (%60)
            </p>
          </div>
        </div>

        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex items-center gap-gutter-md">
          <SafeImage
            src={HYROX_IMAGES.coachAvatarCan}
            alt="Partner B: Mert Yılmaz"
            className="w-16 h-16 rounded-md object-cover border border-light-outline-variant shrink-0"
          />
          <div>
            <p className="font-label text-label-sm text-light-on-surface-variant">PARTNER B</p>
            <h2 className="font-headline text-headline-md text-light-on-surface">Mert Yılmaz</h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Erg &amp; Tempo İstasyonları: SkiErg, Row, Burpee Broad Jump (%60)
            </p>
          </div>
        </div>
      </section>

      {/* Station Share Allocation Table */}
      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
        <div className="flex flex-wrap items-center justify-between gap-gutter-sm border-b border-light-outline-variant pb-gutter-sm">
          <div>
            <h3 className="font-headline text-headline-md text-light-on-surface">
              8 İstasyon Paylaşım Planı
            </h3>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Mesafe/tekrar paylaşımlarını doğrudan düzenleyin; Yarış Simülasyonu Doubles moduna otomatik aktarılır.
            </p>
          </div>
          <span className="px-gutter-sm py-gutter-xs rounded-sm bg-wayfinding-green text-on-wayfinding-green font-label text-label-sm">
            CANLI SENKRONİZE
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-light-outline-variant font-label text-label-sm text-light-on-surface-variant">
                <th className="py-gutter-sm pr-gutter-sm">İstasyon</th>
                <th className="py-gutter-sm px-gutter-sm">Ahmet Payı</th>
                <th className="py-gutter-sm px-gutter-sm">Mert Payı</th>
                <th className="py-gutter-sm pl-gutter-sm text-right">Hedef Split</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant font-body text-body-md">
              {doublesShares.map((row) => (
                <tr key={row.id} className="hover:bg-light-surface-container-low">
                  <td className="py-gutter-sm pr-gutter-sm font-headline text-light-on-surface">
                    {row.station}
                  </td>
                  <td className="py-gutter-sm px-gutter-sm">
                    <input
                      type="text"
                      value={row.partnerAShare}
                      onChange={(e) => updateDoublesShare(row.id, 'partnerAShare', e.target.value)}
                      className="w-28 rounded border border-light-outline-variant bg-light-surface-container-low px-gutter-sm py-1 font-mono text-mono-sm text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-signal-yellow focus:outline-none"
                    />
                  </td>
                  <td className="py-gutter-sm px-gutter-sm">
                    <input
                      type="text"
                      value={row.partnerBShare}
                      onChange={(e) => updateDoublesShare(row.id, 'partnerBShare', e.target.value)}
                      className="w-28 rounded border border-light-outline-variant bg-light-surface-container-low px-gutter-sm py-1 font-mono text-mono-sm text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-signal-yellow focus:outline-none"
                    />
                  </td>
                  <td className="py-gutter-sm pl-gutter-sm text-right">
                    <input
                      type="text"
                      value={row.targetSplit}
                      onChange={(e) => updateDoublesShare(row.id, 'targetSplit', e.target.value)}
                      className="w-20 text-right rounded border border-light-outline-variant bg-light-surface-container-low px-gutter-sm py-1 font-mono text-mono-sm tabular-nums text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-signal-yellow focus:outline-none"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
