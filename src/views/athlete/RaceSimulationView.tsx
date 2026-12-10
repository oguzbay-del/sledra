import React, { useEffect, useState } from 'react';
import { SafeImage } from '../../components/SafeImg';
import { useHyrox } from '../../context/HyroxContext';
import { SIMULATION_SEGMENTS, SIMULATION_WEIGHTS } from '../../data/hyroxData';
import { HYROX_IMAGES } from '../../data/images';

type RaceMode = 'SOLO' | 'HALF' | 'DOUBLES';
type WeightCat = 'OPEN_M' | 'OPEN_W' | 'PRO_M' | 'PRO_W';

function fmtClock(sec: number): string {
  const mm = String(Math.floor(sec / 60)).padStart(2, '0');
  const ss = String(sec % 60).padStart(2, '0');
  return `${mm}:${ss}`;
}

export function RaceSimulationView() {
  const { doublesShares, setRoute, planner } = useHyrox();

  const initialCat: WeightCat =
    planner.division === 'Women Open' || planner.division === 'Women Doubles'
      ? 'OPEN_W'
      : planner.division === 'Men Pro'
      ? 'PRO_M'
      : planner.division === 'Women Pro'
      ? 'PRO_W'
      : 'OPEN_M';

  const [mode, setMode] = useState<RaceMode>(
    planner.division.includes('Doubles') ? 'DOUBLES' : 'SOLO',
  );
  const [cat, setCat] = useState<WeightCat>(initialCat);
  const [wizStep, setWizStep] = useState<1 | 2 | 3>(1);
  const [sec, setSec] = useState(0);
  const [running, setRunning] = useState(false);
  const [currentIdx, setCurrentIdx] = useState(0);

  const activeSegments =
    mode === 'HALF' ? SIMULATION_SEGMENTS.slice(0, 8) : SIMULATION_SEGMENTS;
  const [splits, setSplits] = useState<string[]>(() =>
    new Array(SIMULATION_SEGMENTS.length).fill('—'),
  );

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setSec((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [running]);

  const weightInfo = SIMULATION_WEIGHTS[cat] || SIMULATION_WEIGHTS.OPEN_M;
  const configSummary = `${mode} • ${weightInfo.label} (${activeSegments.length} Segment)`;

  const handleModeChange = (nextMode: RaceMode) => {
    setMode(nextMode);
    setRunning(false);
    setSec(0);
    setCurrentIdx(0);
    setSplits(new Array(SIMULATION_SEGMENTS.length).fill('—'));
  };

  const handleStartPause = () => {
    setWizStep(3);
    setRunning((r) => !r);
  };

  const handleSplit = () => {
    if (currentIdx >= activeSegments.length) return;
    setSplits((prev) => {
      const next = [...prev];
      next[currentIdx] = fmtClock(sec);
      return next;
    });
    const nextIndex = currentIdx + 1;
    setCurrentIdx(nextIndex);
    if (nextIndex >= activeSegments.length) {
      setRunning(false);
    }
  };

  const handleReset = () => {
    setRunning(false);
    setSec(0);
    setCurrentIdx(0);
    setSplits(new Array(SIMULATION_SEGMENTS.length).fill('—'));
  };

  const getPartnerShare = (segIdx: number, defaultDoubles: string, defaultSolo: string) => {
    if (mode !== 'DOUBLES') return defaultSolo;
    if (segIdx % 2 === 1) {
      const stationIdx = Math.floor(segIdx / 2);
      const custom = doublesShares[stationIdx];
      if (custom) {
        return `Ahmet ${custom.partnerAShare} / Mert ${custom.partnerBShare}`;
      }
    }
    return defaultDoubles;
  };

  const isFinished = currentIdx >= activeSegments.length;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
      {/* Left: 3-Step Simulation Wizard + Live Split Tracker */}
      <section className="lg:col-span-8 flex flex-col gap-gutter-lg">
        <div className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg flex flex-col gap-gutter-md">
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm border-b border-light-outline-variant pb-gutter-sm">
            <div className="flex flex-wrap items-center gap-gutter-sm">
              <span className="px-gutter-sm py-gutter-xs rounded-sm bg-signal-yellow text-on-signal-yellow font-label text-label-sm">
                SİMÜLASYON SİHİRBAZI
              </span>
              <span className="font-mono text-mono-sm text-light-on-surface-variant">
                {configSummary}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-gutter-xs" aria-label="Simülasyon Adımları">
              {[
                { s: 1 as const, label: '1. Format' },
                { s: 2 as const, label: '2. Ağırlıklar' },
                { s: 3 as const, label: '3. Canlı Split' },
              ].map((pill) => {
                const cls =
                  wizStep === pill.s
                    ? 'bg-signal-yellow text-on-signal-yellow'
                    : pill.s < wizStep
                    ? 'bg-wayfinding-green text-on-wayfinding-green'
                    : 'bg-light-surface-container-low text-light-on-surface-variant';
                return (
                  <button
                    key={pill.s}
                    type="button"
                    onClick={() => setWizStep(pill.s)}
                    className={`px-gutter-sm py-gutter-xs rounded font-label text-label-sm whitespace-nowrap shrink-0 transition-colors ${cls}`}
                  >
                    {pill.label}
                  </button>
                );
              })}
            </div>
          </div>

          {wizStep === 1 && (
            <div className="flex flex-col gap-gutter-sm">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-sm">
                {(
                  [
                    {
                      id: 'SOLO' as RaceMode,
                      title: 'Tam Solo Simülasyon',
                      desc: '8×1000m Koşu + 8 İstasyon (16 Segment)',
                    },
                    {
                      id: 'HALF' as RaceMode,
                      title: 'Yarım Simülasyon',
                      desc: '4×1000m Koşu + 4 İstasyon (8 Segment)',
                    },
                    {
                      id: 'DOUBLES' as RaceMode,
                      title: 'Doubles (Çiftler)',
                      desc: 'Partner Paylaşımlı İstasyonlar (16 Segment)',
                    },
                  ] as const
                ).map((card) => {
                  const active = mode === card.id;
                  return (
                    <button
                      key={card.id}
                      type="button"
                      onClick={() => handleModeChange(card.id)}
                      className={
                        active
                          ? 'text-left p-gutter-md rounded border-2 border-light-inverse-surface bg-light-surface-container-lowest transition-colors'
                          : 'text-left p-gutter-md rounded border border-light-outline-variant bg-light-surface-container-low hover:bg-light-surface-container transition-colors'
                      }
                    >
                      <span className="font-headline text-title-md text-light-on-surface block">
                        {card.title}
                      </span>
                      <span className="font-body text-body-sm text-light-on-surface-variant">
                        {card.desc}
                      </span>
                    </button>
                  );
                })}
              </div>
              <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                <button
                  type="button"
                  onClick={() => setRoute('doubles')}
                  className="px-gutter-md py-gutter-xs rounded border border-light-outline-variant bg-light-surface-container-low text-light-on-surface font-label text-label-sm hover:bg-light-surface-container whitespace-nowrap shrink-0"
                >
                  Doubles Partner Paylaşımını Düzenle →
                </button>
                <button
                  type="button"
                  onClick={() => setWizStep(2)}
                  className="px-gutter-lg py-gutter-sm rounded bg-signal-yellow text-on-signal-yellow font-label text-label-lg hover:bg-light-secondary-container whitespace-nowrap shrink-0"
                >
                  İleri: Kategori &amp; Ağırlıklar →
                </button>
              </div>
            </div>
          )}

          {wizStep === 2 && (
            <div className="flex flex-col gap-gutter-sm">
              <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                <label className="flex items-center gap-gutter-sm">
                  <span className="font-label text-label-sm text-light-on-surface-variant uppercase">
                    Kategori:
                  </span>
                  <select
                    value={cat}
                    onChange={(e) => setCat(e.target.value as WeightCat)}
                    className="rounded border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-xs font-body text-body-sm focus:border-light-primary focus:ring-2 focus:ring-signal-yellow focus:outline-none"
                  >
                    <option value="OPEN_M">Open Erkek</option>
                    <option value="OPEN_W">Open Kadın</option>
                    <option value="PRO_M">Pro Erkek</option>
                    <option value="PRO_W">Pro Kadın</option>
                  </select>
                </label>
                <span className="font-mono text-mono-sm text-light-on-surface bg-light-surface-container-low px-gutter-sm py-gutter-xs rounded border border-light-outline-variant">
                  {weightInfo.text}
                </span>
              </div>
              <div className="flex items-center justify-between pt-gutter-xs">
                <button
                  type="button"
                  onClick={() => setWizStep(1)}
                  className="px-gutter-md py-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-low text-light-on-surface font-label text-label-sm whitespace-nowrap shrink-0"
                >
                  ← Geri
                </button>
                <button
                  type="button"
                  onClick={() => setWizStep(3)}
                  className="px-gutter-lg py-gutter-sm rounded bg-wayfinding-green text-on-wayfinding-green font-label text-label-lg hover:opacity-90 whitespace-nowrap shrink-0"
                >
                  Kronometreye Geç &amp; Başlat ✓
                </button>
              </div>
            </div>
          )}

          {wizStep === 3 && (
            <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
              <p className="font-body text-body-sm text-light-on-surface">
                Aktif Kurulum:{' '}
                <strong className="font-mono">
                  {configSummary}
                  {isFinished ? ` • Bitiş: ${fmtClock(sec)}` : ''}
                </strong>
              </p>
              <div className="flex items-center gap-gutter-xs">
                <button
                  type="button"
                  onClick={handleReset}
                  className="px-gutter-sm py-gutter-xs rounded border border-light-outline-variant bg-light-surface-container-low text-light-on-surface font-label text-label-sm hover:bg-light-surface-container whitespace-nowrap shrink-0"
                >
                  Sıfırla
                </button>
                <button
                  type="button"
                  onClick={() => setWizStep(1)}
                  className="px-gutter-sm py-gutter-xs rounded border border-light-outline-variant bg-light-surface-container-low text-light-on-surface font-label text-label-sm hover:bg-light-surface-container whitespace-nowrap shrink-0"
                >
                  Kurulumu Düzenle
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Live Simulation Clock Board */}
        <div className="rounded-md bg-dark-background text-dark-on-background border border-dark-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
          <div className="flex flex-wrap items-center justify-between gap-gutter-md">
            <div>
              <div className="flex flex-wrap items-center gap-gutter-xs">
                <span className="px-gutter-sm py-gutter-xs rounded-sm bg-signal-yellow text-on-signal-yellow font-label text-label-sm">
                  CANLI SİMÜLASYON
                </span>
                <div className="flex items-center gap-gutter-xs bg-dark-surface-container p-0.5 rounded border border-dark-outline-variant">
                  <button
                    type="button"
                    onClick={() => handleModeChange('SOLO')}
                    className={`px-gutter-sm py-0.5 rounded font-label text-label-sm whitespace-nowrap shrink-0 ${
                      mode === 'SOLO'
                        ? 'bg-signal-yellow text-on-signal-yellow'
                        : 'text-dark-on-surface hover:bg-dark-surface-container-high'
                    }`}
                  >
                    Solo Mod
                  </button>
                  <button
                    type="button"
                    onClick={() => handleModeChange('DOUBLES')}
                    className={`px-gutter-sm py-0.5 rounded font-label text-label-sm whitespace-nowrap shrink-0 ${
                      mode === 'DOUBLES'
                        ? 'bg-signal-yellow text-on-signal-yellow'
                        : 'text-dark-on-surface hover:bg-dark-surface-container-high'
                    }`}
                  >
                    Doubles (Çiftler)
                  </button>
                </div>
              </div>
              <h2 className="font-headline text-headline-lg text-dark-on-surface mt-gutter-xs">
                {activeSegments[currentIdx]
                  ? `${currentIdx + 1}. ${activeSegments[currentIdx].name}`
                  : 'Yarış Simülasyonu Tamamlandı ✓'}
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-gutter-md">
              <span className="font-mono text-display-lg text-signal-yellow tabular-nums">
                {fmtClock(sec)}
              </span>
              <button
                type="button"
                onClick={handleStartPause}
                disabled={isFinished}
                className="px-gutter-md py-gutter-sm rounded bg-signal-yellow text-on-signal-yellow font-label text-label-lg hover:bg-light-secondary-container disabled:opacity-40 whitespace-nowrap shrink-0"
              >
                {running ? 'Duraklat' : sec > 0 ? 'Devam Et' : 'Başlat'}
              </button>
              <button
                type="button"
                onClick={handleSplit}
                disabled={isFinished}
                className="px-gutter-md py-gutter-sm rounded bg-wayfinding-green text-on-wayfinding-green font-label text-label-lg hover:opacity-90 disabled:opacity-40 whitespace-nowrap shrink-0"
              >
                Split Kaydet
              </button>
            </div>
          </div>
        </div>

        {/* 16/8 Segment Split Table */}
        <div className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest overflow-hidden">
          <div className="px-gutter-lg py-gutter-md border-b border-light-outline-variant flex flex-wrap items-center justify-between gap-gutter-sm">
            <h3 className="font-headline text-headline-md text-light-on-surface">
              {activeSegments.length} Segment Yarış Akışı (Koşu + İstasyon)
            </h3>
            {mode === 'DOUBLES' && (
              <span className="px-gutter-sm py-gutter-xs rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm">
                Partner Paylaşımı Aktif
              </span>
            )}
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-light-inverse-surface text-light-inverse-on-surface">
                <tr>
                  <th className="px-gutter-md py-gutter-sm font-label text-label-sm uppercase">#</th>
                  <th className="px-gutter-md py-gutter-sm font-label text-label-sm uppercase">Segment</th>
                  <th className="px-gutter-md py-gutter-sm font-label text-label-sm uppercase">Hedef</th>
                  <th className="px-gutter-md py-gutter-sm font-label text-label-sm uppercase">
                    Partner Paylaşımı
                  </th>
                  <th className="px-gutter-md py-gutter-sm font-label text-label-sm uppercase">
                    Kayıtlı Süre
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant font-body text-body-sm">
                {activeSegments.map((seg, idx) => {
                  const isCurrent = idx === currentIdx;
                  const splitVal = splits[idx];
                  return (
                    <tr
                      key={seg.name}
                      className={
                        isCurrent
                          ? 'bg-light-secondary-container font-semibold'
                          : 'hover:bg-light-surface-container-low'
                      }
                    >
                      <td className="px-gutter-md py-gutter-sm font-mono text-mono-sm tabular-nums">
                        {idx + 1}
                      </td>
                      <td className="px-gutter-md py-gutter-sm font-title text-title-md text-light-on-surface">
                        {seg.name}
                      </td>
                      <td className="px-gutter-md py-gutter-sm font-mono text-mono-sm tabular-nums">
                        {seg.target}
                      </td>
                      <td className="px-gutter-md py-gutter-sm font-body text-body-sm text-light-on-surface-variant">
                        {getPartnerShare(idx, seg.doubles, seg.solo)}
                      </td>
                      <td className="px-gutter-md py-gutter-sm font-mono text-mono-sm tabular-nums">
                        {splitVal === '—' ? (
                          <span className="text-light-on-surface">—</span>
                        ) : (
                          <span className="px-gutter-sm py-gutter-xs rounded-sm bg-wayfinding-green text-on-wayfinding-green">
                            {splitVal}
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Right: Race Day Nutrition & Hydration Plan */}
      <aside className="lg:col-span-4 rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg flex flex-col gap-gutter-md">
        <div className="flex items-center gap-gutter-sm pb-gutter-sm border-b border-light-outline-variant">
          <span className="px-gutter-sm py-gutter-xs rounded-sm bg-signal-yellow text-on-signal-yellow font-label text-label-sm">
            BESLENME
          </span>
          <h2 className="font-headline text-headline-md text-light-on-surface">
            Yarış Günü Hidrasyon
          </h2>
        </div>

        <div className="relative rounded overflow-hidden border border-light-outline-variant">
          <SafeImage
            src={HYROX_IMAGES.hyroxRaceCourseMap}
            alt="HYROX Yarış Parkuru ve Roxzone Haritası"
            className="w-full h-36 object-cover"
          />
          <span className="absolute bottom-2 left-2 px-gutter-sm py-gutter-xs rounded-sm bg-dark-background/85 text-signal-yellow font-mono text-mono-sm">
            ROXZONE AKIŞ HARİTASI
          </span>
        </div>

        <div className="flex flex-col gap-gutter-sm">
          <div className="p-gutter-md rounded border border-light-outline-variant bg-light-surface-container-low flex flex-col gap-gutter-xs">
            <span className="font-mono text-mono-sm text-wayfinding-green font-bold">
              T-3 SAAT • KAHVALTI
            </span>
            <p className="font-body text-body-sm text-light-on-surface">
              120g kompleks karbonhidrat (yulaf + muz + bal) + 500 ml elektrolit.
            </p>
          </div>
          <div className="p-gutter-md rounded border border-light-outline-variant bg-light-surface-container-low flex flex-col gap-gutter-xs">
            <span className="font-mono text-mono-sm text-wayfinding-amber font-bold">
              T-20 DK • ISINMA
            </span>
            <p className="font-body text-body-sm text-light-on-surface">
              1 adet izotonik jel (25g karbonhidrat) + 200 ml su.
            </p>
          </div>
          <div className="p-gutter-md rounded border border-light-outline-variant bg-light-secondary-container flex flex-col gap-gutter-xs">
            <span className="font-mono text-mono-sm text-light-on-secondary-container font-bold">
              İSTASYON #4 SONRASI (ROW ÖNCESİ)
            </span>
            <p className="font-body text-body-sm text-light-on-secondary-container">
              1 adet kafeinli jel (75 mg kafein) + Roxzone su istasyonunda 2 yudum.
            </p>
          </div>
          <div className="p-gutter-md rounded border border-light-outline-variant bg-light-surface-container-low flex flex-col gap-gutter-xs">
            <span className="font-mono text-mono-sm text-light-tertiary font-bold">
              BİTİŞ SONRASI (+30 DK)
            </span>
            <p className="font-body text-body-sm text-light-on-surface">
              30g whey protein + 60g hızlı karbonhidrat + sodyum/magnezyum.
            </p>
          </div>
        </div>
      </aside>
    </div>
  );
}
