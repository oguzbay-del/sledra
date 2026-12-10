import React, { useState } from 'react';
import { SafeImage } from '../../components/SafeImg';
import { useHyrox } from '../../context/HyroxContext';
import { HYROX_IMAGES } from '../../data/images';
import type { AthleteLevel, HyroxDivision } from '../../types/hyrox';

function fmtHMS(sec: number): string {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = Math.floor(sec % 60);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function fmtMS(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

const STATION_PERF = [
  { name: '1. SkiErg (1000m)', time: '4:08', score: 86, status: 'Güçlü', cls: 'bg-wayfinding-green text-on-wayfinding-green' },
  { name: '2. Sled Push (50m)', time: '2:45', score: 78, status: 'Dengeli', cls: 'bg-wayfinding-green text-on-wayfinding-green' },
  { name: '3. Sled Pull (50m)', time: '4:35', score: 48, status: 'Zayıf (+2 Set Önerildi)', cls: 'bg-light-error text-light-on-error' },
  { name: '4. Burpee Broad Jump (80m)', time: '4:12', score: 68, status: 'Orta', cls: 'bg-wayfinding-amber text-on-wayfinding-amber' },
  { name: '5. Row (1000m)', time: '4:02', score: 88, status: 'Güçlü', cls: 'bg-wayfinding-green text-on-wayfinding-green' },
  { name: '6. Farmers Carry (200m)', time: '2:18', score: 82, status: 'Güçlü', cls: 'bg-wayfinding-green text-on-wayfinding-green' },
  { name: '7. Sandbag Lunge (100m)', time: '4:20', score: 65, status: 'Orta', cls: 'bg-wayfinding-amber text-on-wayfinding-amber' },
  { name: '8. Wall Ball (100 reps)', time: '5:50', score: 42, status: 'Zayıf (+30 Rep Önerildi)', cls: 'bg-light-error text-light-on-error' },
];

export function AnalyticsView() {
  const { planner, setPlanner, completedWorkouts, setRoute } = useHyrox();

  const [predPace, setPredPace] = useState(Number(planner.thresholdPace) || 4.85);
  const [predEff, setPredEff] = useState(0.92);
  const [predRox, setPredRox] = useState(5.5);

  const [hrMax, setHrMax] = useState(188);
  const [hrRest, setHrRest] = useState(52);
  const [overloadApplied, setOverloadApplied] = useState(false);

  const [profName, setProfName] = useState(planner.athleteName || 'Ahmet Taner');
  const [profLevel, setProfLevel] = useState<AthleteLevel>(planner.level);
  const [profDiv, setProfDiv] = useState<HyroxDivision>(planner.division);
  const [profPace, setProfPace] = useState(planner.thresholdPace || 4.85);
  const [profTargetMin, setProfTargetMin] = useState(planner.targetTimeMin || 80);
  const [profPain, setProfPain] = useState(planner.painNote || 'Sol diz hafif yük hassasiyeti');
  const [profSavedToast, setProfSavedToast] = useState(false);

  const runSec = Math.round(8 * ((predPace || 4.85) + 0.3) * 60);
  const stationSec = Math.round((36 * (predEff || 0.92) + (predRox || 5.5)) * 60);

  const hrReserve = Math.max(40, (hrMax || 188) - (hrRest || 52));
  const hrZones = [
    { z: 'Zone 1 • Toparlanma', min: 0.5, max: 0.6, badge: 'bg-light-surface-container text-light-on-surface' },
    { z: 'Zone 2 • Aerobik Temel', min: 0.6, max: 0.72, badge: 'bg-wayfinding-green text-on-wayfinding-green' },
    { z: 'Zone 3 • Tempo / Eşik Altı', min: 0.72, max: 0.82, badge: 'bg-signal-yellow text-on-signal-yellow' },
    { z: 'Zone 4 • Yarış & Compromised', min: 0.82, max: 0.9, badge: 'bg-wayfinding-amber text-on-wayfinding-amber' },
    { z: 'Zone 5 • Maksimal Efor', min: 0.9, max: 1.0, badge: 'bg-light-error text-light-on-error' },
  ];

  const avgRpe =
    completedWorkouts.length > 0
      ? (completedWorkouts.reduce((acc, w) => acc + w.rpe, 0) / completedWorkouts.length).toFixed(1)
      : '7.4';

  const handleApplyOverload = () => {
    setOverloadApplied(true);
    const nextPace = Number(Math.max(3.5, predPace - 0.1).toFixed(2));
    setPredPace(nextPace);
    setProfPace(nextPace);
    setPlanner((prev) => ({
      ...prev,
      thresholdPace: nextPace,
    }));
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setPlanner((prev) => ({
      ...prev,
      athleteName: profName.trim() || prev.athleteName,
      level: profLevel,
      division: profDiv,
      thresholdPace: Number(profPace) || prev.thresholdPace,
      targetTimeMin: Number(profTargetMin) || prev.targetTimeMin,
      painNote: profPain,
    }));
    if (Number(profPace) > 0) {
      setPredPace(Number(profPace));
    }
    setProfSavedToast(true);
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      {/* Top Row: Race Time Predictor + Progressive Overload */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
        <section className="lg:col-span-7 rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg flex flex-col justify-between gap-gutter-md">
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm pb-gutter-sm border-b border-light-outline-variant">
            <div className="flex items-center gap-gutter-sm">
              <span className="px-gutter-sm py-gutter-xs rounded-sm bg-signal-yellow text-on-signal-yellow font-label text-label-sm">
                TAHMİN
              </span>
              <h2 className="font-headline text-headline-md text-light-on-surface">
                HYROX Yarış Süresi Tahmincisi
              </h2>
            </div>
            <span className="font-mono text-mono-sm text-light-on-surface-variant">
              8×1 km + 8 İstasyon
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-light-on-surface-variant uppercase">
                5K Koşu Temposu (dk/km)
              </span>
              <input
                type="number"
                step="0.05"
                min={3.2}
                max={8.0}
                value={predPace}
                onChange={(e) => setPredPace(Number(e.target.value) || 4.85)}
                className="w-full rounded border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-sm font-mono text-mono-md tabular-nums focus:border-light-primary focus:ring-2 focus:ring-signal-yellow focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-light-on-surface-variant uppercase">
                İstasyon Verimliliği
              </span>
              <select
                value={String(predEff)}
                onChange={(e) => setPredEff(Number(e.target.value) || 0.92)}
                className="w-full rounded border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-sm font-body text-body-md focus:border-light-primary focus:ring-2 focus:ring-signal-yellow focus:outline-none"
              >
                <option value="1.05">Gelişmekte (Beginner)</option>
                <option value="0.92">Dengeli (Intermediate)</option>
                <option value="0.8">Yüksek (Pro / Elit)</option>
              </select>
            </label>
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-light-on-surface-variant uppercase">
                Roxzone Geçiş (dk)
              </span>
              <input
                type="number"
                step="0.5"
                min={2}
                max={15}
                value={predRox}
                onChange={(e) => setPredRox(Number(e.target.value) || 5.5)}
                className="w-full rounded border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-sm font-mono text-mono-md tabular-nums focus:border-light-primary focus:ring-2 focus:ring-signal-yellow focus:outline-none"
              />
            </label>
          </div>

          <div className="rounded bg-light-inverse-surface text-light-inverse-on-surface p-gutter-md grid grid-cols-1 sm:grid-cols-3 gap-gutter-md items-center">
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-light-outline-variant uppercase">
                Tahmini Bitiş
              </span>
              <span className="font-mono text-display-lg text-signal-yellow tabular-nums">
                {fmtHMS(runSec + stationSec)}
              </span>
            </div>
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-light-outline-variant uppercase">
                Toplam Koşu (8 km)
              </span>
              <span className="font-mono text-mono-lg text-light-inverse-on-surface tabular-nums">
                {fmtMS(runSec)}
              </span>
            </div>
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-light-outline-variant uppercase">
                8 İstasyon + Roxzone
              </span>
              <span className="font-mono text-mono-lg text-light-inverse-on-surface tabular-nums">
                {fmtMS(stationSec)}
              </span>
            </div>
          </div>
        </section>

        {/* Progressive Overload Tracker */}
        <section className="lg:col-span-5 rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg flex flex-col justify-between gap-gutter-md">
          <div className="flex items-center justify-between gap-gutter-sm pb-gutter-sm border-b border-light-outline-variant">
            <div className="flex items-center gap-gutter-sm">
              <span className="px-gutter-sm py-gutter-xs rounded-sm bg-wayfinding-green text-on-wayfinding-green font-label text-label-sm">
                PROGRESYON
              </span>
              <h2 className="font-headline text-headline-md text-light-on-surface">
                Akıllı Yük Artışı
              </h2>
            </div>
            <span className="material-symbols-outlined text-wayfinding-green" aria-hidden="true">
              trending_up
            </span>
          </div>

          <div className="relative rounded overflow-hidden border border-light-outline-variant">
            <SafeImage
              src={HYROX_IMAGES.stationSledPush}
              alt="HYROX Sled Push İstasyonu"
              className="w-full h-32 object-cover"
            />
            <span className="absolute bottom-2 left-2 px-gutter-sm py-gutter-xs rounded-sm bg-dark-background/85 text-signal-yellow font-mono text-mono-sm">
              İSTASYON #2 • SLED PUSH
            </span>
          </div>

          <div className="flex flex-col gap-gutter-sm">
            <div className="p-gutter-md rounded border border-light-outline-variant bg-light-secondary-container flex items-center justify-between gap-gutter-sm">
              <div>
                <p className="font-title text-title-md text-light-on-secondary-container">
                  Sled Push (#2) Yük Artışı Hazır
                </p>
                <p className="font-body text-body-sm text-light-on-secondary-container">
                  Son 2 hafta %100 tamamlandı. Önerilen yeni yük:
                </p>
              </div>
              <span className="px-gutter-md py-gutter-xs rounded bg-signal-yellow text-on-signal-yellow font-mono text-mono-md font-bold whitespace-nowrap shrink-0">
                +10 kg
              </span>
            </div>
            <div className="p-gutter-md rounded border border-light-outline-variant bg-light-surface-container-low flex items-center justify-between gap-gutter-sm">
              <div>
                <p className="font-title text-title-md text-light-on-surface">
                  Compromised Run Temposu
                </p>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Hedef tempo 5.25&apos;ten 5.15 dk/km&apos;ye çekilebilir.
                </p>
              </div>
              <span className="px-gutter-md py-gutter-xs rounded bg-light-surface-container font-mono text-mono-sm text-wayfinding-green font-bold whitespace-nowrap shrink-0">
                -10 sn/km
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleApplyOverload}
            className={`w-full py-gutter-sm rounded font-label text-label-lg transition-colors cursor-pointer ${
              overloadApplied
                ? 'bg-wayfinding-green text-on-wayfinding-green'
                : 'bg-signal-yellow text-on-signal-yellow hover:bg-light-secondary-container'
            }`}
          >
            {overloadApplied ? 'Yeni Yükler Uygulandı ✓' : 'Yeni Yükleri Programa Uygula'}
          </button>
        </section>
      </div>

      {/* Bottom Row: Weak Station Analysis + HR Zone Calculator */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
        <section className="lg:col-span-7 rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between gap-gutter-sm pb-gutter-sm border-b border-light-outline-variant">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              İstasyon Bazlı Zayıf Nokta Analizi
            </h2>
            <span className="font-label text-label-sm text-light-error">2 Kritik İstasyon</span>
          </div>
          <div className="flex flex-col gap-gutter-sm">
            {STATION_PERF.map((s) => (
              <div key={s.name} className="flex flex-col gap-gutter-xs">
                <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                  <span className="font-title text-title-md text-light-on-surface">{s.name}</span>
                  <div className="flex items-center gap-gutter-sm">
                    <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                      {s.time}
                    </span>
                    <span className={`px-gutter-sm py-gutter-xs rounded-sm font-label text-label-sm ${s.cls}`}>
                      {s.status}
                    </span>
                  </div>
                </div>
                <div className="w-full h-2.5 rounded-full bg-light-surface-container overflow-hidden">
                  <div
                    className={`h-full ${s.cls.split(' ')[0]}`}
                    style={{ width: `${s.score}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="lg:col-span-5 rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between gap-gutter-sm pb-gutter-sm border-b border-light-outline-variant">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              Nabız Bölgesi Hesaplayıcı
            </h2>
            <span className="font-mono text-mono-sm text-light-on-surface-variant">
              Karvonen / %Max
            </span>
          </div>
          <div className="grid grid-cols-2 gap-gutter-md">
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-light-on-surface-variant uppercase">
                Maks. Nabız (bpm)
              </span>
              <input
                type="number"
                min={140}
                max={220}
                value={hrMax}
                onChange={(e) => setHrMax(Number(e.target.value) || 188)}
                className="w-full rounded border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-sm font-mono text-mono-md tabular-nums focus:border-light-primary focus:ring-2 focus:ring-signal-yellow focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-light-on-surface-variant uppercase">
                Dinlenik Nabız
              </span>
              <input
                type="number"
                min={35}
                max={100}
                value={hrRest}
                onChange={(e) => setHrRest(Number(e.target.value) || 52)}
                className="w-full rounded border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-sm font-mono text-mono-md tabular-nums focus:border-light-primary focus:ring-2 focus:ring-signal-yellow focus:outline-none"
              />
            </label>
          </div>
          <div className="flex flex-col gap-gutter-xs">
            {hrZones.map((item) => {
              const lo = Math.round((hrRest || 52) + hrReserve * item.min);
              const hi = Math.round((hrRest || 52) + hrReserve * item.max);
              return (
                <div
                  key={item.z}
                  className="p-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-low flex items-center justify-between gap-gutter-sm"
                >
                  <span className={`px-gutter-sm py-gutter-xs rounded-sm font-label text-label-sm ${item.badge}`}>
                    {item.z}
                  </span>
                  <span className="font-mono text-mono-md text-light-on-surface tabular-nums whitespace-nowrap">
                    {lo} – {hi} bpm
                  </span>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Week 4 / 8 / 10 Milestone Comparison */}
      <section className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg flex flex-col gap-gutter-md">
        <div className="flex flex-wrap items-center justify-between gap-gutter-sm pb-gutter-sm border-b border-light-outline-variant">
          <div className="flex items-center gap-gutter-sm">
            <span className="px-gutter-sm py-gutter-xs rounded-sm bg-signal-yellow text-on-signal-yellow font-label text-label-sm">
              KİLOMETRE TAŞLARI
            </span>
            <h2 className="font-headline text-headline-md text-light-on-surface">
              4., 8. ve 10. Hafta Simülasyon Süre Kıyaslaması
            </h2>
          </div>
          <div className="flex items-center gap-gutter-sm">
            <span className="font-mono text-mono-sm text-wayfinding-green">
              {completedWorkouts.length} Kayıtlı Seans • 12 Haftalık Gelişim Eğrisi
            </span>
            <button
              type="button"
              onClick={() => setRoute('simulation')}
              className="px-gutter-sm py-1 rounded border border-light-outline-variant bg-light-surface-container-low font-label text-label-sm text-light-on-surface hover:bg-light-surface-container whitespace-nowrap shrink-0 cursor-pointer"
            >
              Simülasyon Başlat →
            </button>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
          <div className="p-gutter-md rounded border border-light-outline-variant bg-light-surface-container-low flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between">
              <span className="px-gutter-sm py-0.5 rounded-sm bg-light-inverse-surface text-signal-yellow font-label text-label-sm">
                4. HAFTA
              </span>
              <span className="font-mono text-mono-sm text-light-on-surface-variant">
                Yarım HYROX
              </span>
            </div>
            <p className="font-mono text-[32px] leading-9 font-bold text-light-on-surface tabular-nums">
              00:44:20
            </p>
            <div className="w-full h-3 rounded-full bg-light-surface-container overflow-hidden">
              <div className="h-full bg-wayfinding-amber w-[82%]" />
            </div>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Baz ölçüm: 4×1km + 4 İstasyon
            </p>
          </div>

          <div className="p-gutter-md rounded border border-light-outline-variant bg-light-surface-container-low flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between">
              <span className="px-gutter-sm py-0.5 rounded-sm bg-wayfinding-green text-on-wayfinding-green font-label text-label-sm">
                8. HAFTA
              </span>
              <span className="font-mono text-mono-sm text-wayfinding-green">-04:35 Gelişim</span>
            </div>
            <p className="font-mono text-[32px] leading-9 font-bold text-wayfinding-green tabular-nums">
              00:39:45
            </p>
            <div className="w-full h-3 rounded-full bg-light-surface-container overflow-hidden">
              <div className="h-full bg-wayfinding-green w-[68%]" />
            </div>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Yarım HYROX Pro Tempo Testi
            </p>
          </div>

          <div className="p-gutter-md rounded border-2 border-light-inverse-surface bg-light-inverse-surface text-light-inverse-on-surface flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between">
              <span className="px-gutter-sm py-0.5 rounded-sm bg-signal-yellow text-on-signal-yellow font-label text-label-sm">
                10. HAFTA
              </span>
              <span className="font-mono text-mono-sm text-signal-yellow">TAM HYROX</span>
            </div>
            <p className="font-mono text-[32px] leading-9 font-bold text-signal-yellow tabular-nums">
              01:21:10
            </p>
            <div className="w-full h-3 rounded-full bg-dark-surface-container overflow-hidden">
              <div className="h-full bg-signal-yellow w-[92%]" />
            </div>
            <p className="font-body text-body-sm text-light-outline-variant">
              Hedef Sub 1:25 başarıyla geçildi ✓
            </p>
          </div>
        </div>
      </section>

      {/* Athlete Profile & PR Archive */}
      <section className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg flex flex-col gap-gutter-md">
        <div className="flex flex-wrap items-center justify-between gap-gutter-md pb-gutter-sm border-b border-light-outline-variant">
          <div className="flex items-center gap-gutter-sm">
            <SafeImage
              src={HYROX_IMAGES.athleteAvatarAhmet}
              alt={profName}
              className="w-10 h-10 rounded-full object-cover border border-light-outline-variant"
            />
            <div>
              <h2 className="font-headline text-headline-md text-light-on-surface">
                Sporcu Profili &amp; PR Arşivi
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Kişisel rekorlar, ortalama RPE ve manuel/takvim seans özeti
              </p>
            </div>
          </div>
          <span className="px-gutter-sm py-gutter-xs rounded-sm bg-signal-yellow text-on-signal-yellow font-mono text-mono-sm">
            ORT. RPE {avgRpe}
          </span>
        </div>

        <form
          onSubmit={handleSaveProfile}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-md p-gutter-md rounded border border-light-outline-variant bg-light-surface-container-low"
        >
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-light-on-surface-variant uppercase">
              Ad Soyad (Üyelik)
            </span>
            <input
              type="text"
              value={profName}
              onChange={(e) => {
                setProfName(e.target.value);
                setProfSavedToast(false);
              }}
              className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-sm font-body text-body-md focus:border-light-primary focus:ring-2 focus:ring-signal-yellow focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-light-on-surface-variant uppercase">
              Seviye
            </span>
            <select
              value={profLevel}
              onChange={(e) => {
                setProfLevel(e.target.value as AthleteLevel);
                setProfSavedToast(false);
              }}
              className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-sm font-body text-body-md focus:border-light-primary focus:ring-2 focus:ring-signal-yellow focus:outline-none"
            >
              <option value="Beginner">Başlangıç (Beginner)</option>
              <option value="Intermediate">Orta (Intermediate)</option>
              <option value="Advanced">İleri (Advanced)</option>
            </select>
          </label>
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-light-on-surface-variant uppercase">
              Resmi Kategori (Division)
            </span>
            <select
              value={profDiv}
              onChange={(e) => {
                setProfDiv(e.target.value as HyroxDivision);
                setProfSavedToast(false);
              }}
              className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-sm font-body text-body-md focus:border-light-primary focus:ring-2 focus:ring-signal-yellow focus:outline-none"
            >
              <option value="Men Open">Men Open</option>
              <option value="Women Open">Women Open</option>
              <option value="Men Pro">Men Pro</option>
              <option value="Women Pro">Women Pro</option>
              <option value="Mixed Doubles">Mixed Doubles</option>
            </select>
          </label>
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-light-on-surface-variant uppercase">
              Eşik Tempo (dk/km)
            </span>
            <input
              type="number"
              step="0.05"
              value={profPace}
              onChange={(e) => {
                setProfPace(Number(e.target.value) || 4.85);
                setProfSavedToast(false);
              }}
              className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-sm font-mono text-mono-md tabular-nums focus:border-light-primary focus:ring-2 focus:ring-signal-yellow focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-light-on-surface-variant uppercase">
              Hedef Yarış Süresi (dk)
            </span>
            <input
              type="number"
              min={50}
              max={180}
              value={profTargetMin}
              onChange={(e) => {
                setProfTargetMin(Number(e.target.value) || 80);
                setProfSavedToast(false);
              }}
              className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-sm font-mono text-mono-md tabular-nums focus:border-light-primary focus:ring-2 focus:ring-signal-yellow focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-light-on-surface-variant uppercase">
              Hassas / Ağrı Bölgesi
            </span>
            <input
              type="text"
              value={profPain}
              onChange={(e) => {
                setProfPain(e.target.value);
                setProfSavedToast(false);
              }}
              className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-sm font-body text-body-md focus:border-light-primary focus:ring-2 focus:ring-signal-yellow focus:outline-none"
            />
          </label>
          <div className="sm:col-span-2 lg:col-span-3 flex flex-wrap items-center justify-between gap-gutter-sm pt-gutter-xs">
            {profSavedToast ? (
              <span className="font-label text-label-sm text-wayfinding-green">
                Üyelik ve atletik bilgiler güncellendi ✓
              </span>
            ) : (
              <span />
            )}
            <button
              type="submit"
              className="ml-auto px-gutter-lg py-gutter-sm rounded bg-signal-yellow text-on-signal-yellow font-label text-label-lg hover:bg-light-secondary-container transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Üyelik &amp; Atletik Bilgileri Kaydet
            </button>
          </div>
        </form>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-gutter-md">
          <div className="p-gutter-md rounded border border-light-outline-variant bg-light-surface-container-low">
            <p className="font-label text-label-sm text-light-on-surface-variant">
              EN İYİ 1000M SKIERG
            </p>
            <p className="font-mono text-mono-lg text-light-on-surface tabular-nums mt-gutter-xs">
              03:48
            </p>
          </div>
          <div className="p-gutter-md rounded border border-light-outline-variant bg-light-surface-container-low">
            <p className="font-label text-label-sm text-light-on-surface-variant">
              EN İYİ 1000M ROW
            </p>
            <p className="font-mono text-mono-lg text-light-on-surface tabular-nums mt-gutter-xs">
              03:54
            </p>
          </div>
          <div className="p-gutter-md rounded border border-light-outline-variant bg-light-surface-container-low">
            <p className="font-label text-label-sm text-light-on-surface-variant">
              SLED PUSH 50M PR
            </p>
            <p className="font-mono text-mono-lg text-light-on-surface tabular-nums mt-gutter-xs">
              01:36 • 152 kg
            </p>
          </div>
          <div className="p-gutter-md rounded border border-light-outline-variant bg-light-surface-container-low">
            <p className="font-label text-label-sm text-light-on-surface-variant">
              YARIŞ PR (MEN OPEN)
            </p>
            <p className="font-mono text-mono-lg text-wayfinding-green tabular-nums mt-gutter-xs">
              01:18:42
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
