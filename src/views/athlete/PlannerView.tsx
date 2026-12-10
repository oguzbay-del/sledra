import React, { useEffect, useState } from 'react';
import { SafeImage } from '../../components/SafeImg';
import { useHyrox } from '../../context/HyroxContext';
import {
  DAY_MATRIX,
  getDivisionWeight,
  getStationCode,
  getTrainingLoad,
  LEVEL_MULT,
  PHASE_MULT,
  STATIONS,
} from '../../data/hyroxData';
import { HYROX_IMAGES } from '../../data/images';
import type { AthleteLevel, HyroxDivision, PlannerTab, SessionKey, TrainingPhase } from '../../types/hyrox';

function formatTrDate(dateStr: string, addDays: number): string {
  const d = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(d.getTime())) return '—';
  d.setDate(d.getDate() + addDays);
  const months = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];
  const dd = String(d.getDate()).padStart(2, '0');
  return `${dd} ${months[d.getMonth()]} ${d.getFullYear()}`;
}

export function PlannerView() {
  const { planner, setPlanner, resetPlanner, switchWorkspace } = useHyrox();
  const [wizStep, setWizStep] = useState<1 | 2 | 3 | 4>(1);
  const [tvTimerSec, setTvTimerSec] = useState(0);
  const [tvTimerRunning, setTvTimerRunning] = useState(false);

  useEffect(() => {
    if (!tvTimerRunning) return;
    const id = window.setInterval(() => {
      setTvTimerSec((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [tvTimerRunning]);

  const w = Math.max(4, Math.min(16, Number(planner.totalWeeks) || 12));
  const baseWeeks = Math.max(2, Math.round(w * 0.33));
  const buildWeeks = Math.max(2, Math.round(w * 0.34));
  const remWeeks = Math.max(1, w - baseWeeks - buildWeeks);
  const peakWeeks = Math.max(1, remWeeks - 1);
  const taperWeeks = remWeeks >= 1 ? 1 : 0;

  const mult = LEVEL_MULT[planner.level];
  const racePace = ((Number(planner.targetTimeMin) * 0.52) / 8).toFixed(2);
  const z2Pace = (Number(planner.thresholdPace) + 0.75).toFixed(2);
  const compPace = (Number(planner.thresholdPace) + 0.25).toFixed(2);

  const buildSessions = (phaseName: TrainingPhase) => {
    const pm = PHASE_MULT[phaseName] || 0.9;
    const goblet = planner.level === 'Beginner' ? '16 kg' : planner.level === 'Intermediate' ? '24 kg' : '32 kg';
    const rdl = planner.level === 'Beginner' ? '30 kg' : planner.level === 'Intermediate' ? '50 kg' : '70 kg';
    const dl = planner.level === 'Beginner' ? '40 kg' : planner.level === 'Intermediate' ? '70 kg' : '100 kg';

    const lSki = getTrainingLoad(STATIONS[0], planner.division, planner.level);
    const lPush = getTrainingLoad(STATIONS[1], planner.division, planner.level);
    const lPull = getTrainingLoad(STATIONS[2], planner.division, planner.level);
    const lBbj = getTrainingLoad(STATIONS[3], planner.division, planner.level);
    const lRow = getTrainingLoad(STATIONS[4], planner.division, planner.level);
    const lCarry = getTrainingLoad(STATIONS[5], planner.division, planner.level);
    const lLunge = getTrainingLoad(STATIONS[6], planner.division, planner.level);
    const lWb = getTrainingLoad(STATIONS[7], planner.division, planner.level);

    return {
      A: {
        title: 'SEANS A — KOŞU (Zone 2 & Eşik Temposu)',
        shortTitle: 'SEANS A (Koşu Zone 2)',
        rows: [
          { idx: 1, name: 'Isınma (Dinamik Mobilite)', sets: '1 set', dist: '5-8 dk', load: 'BW', note: 'Kalça açıcılar, ankle mobility, hafif jogging' },
          { idx: 2, name: 'Ana Koşu Bloğu (Zone 2)', sets: '1 blok', dist: `${Math.round(40 * pm)} dk`, load: `Hedef: ${z2Pace} dk/km`, note: 'Burundan nefes / konuşma temposu, kadans 175-180 spm' },
          { idx: 3, name: 'Strides (Hızlanma Tekrarları)', sets: `${phaseName === 'TAPER' ? 2 : 4} tekrar`, dist: '100m', load: 'Hızlı / Kontrollü', note: 'Tekrarlar arası 60 sn yürüyüş dinlenme' },
          { idx: 4, name: 'Soğuma & Esneme', sets: '1 set', dist: '5 dk', load: 'BW', note: 'Baldır, hamstring ve kalça fleksör esnetme' },
        ],
      },
      B: {
        title: 'SEANS B — GÜÇ + İSTASYON TEKNİK',
        shortTitle: 'SEANS B (Güç + İstasyon)',
        rows: [
          { idx: 1, name: 'Goblet / Front Squat', sets: `${phaseName === 'TAPER' ? 3 : 4} set`, dist: '8-10 tekrar', load: goblet, note: 'Tam derinlik, set arası 90 sn dinlenme' },
          { idx: 2, name: 'Romanian Deadlift (RDL)', sets: '3 set', dist: '10 tekrar', load: rdl, note: 'Kalça menteşesi (hinge), düz omurga' },
          { idx: 3, name: 'Sled Push (İstasyon #2)', sets: `${phaseName === 'TAPER' ? 3 : 4} set`, dist: `${Math.round(25 * pm)}m`, load: lPush, note: 'Alçak gövde açısı, kısa adımlar, set arası 90 sn' },
          { idx: 4, name: 'Sled Pull (İstasyon #3)', sets: `${phaseName === 'TAPER' ? 3 : 4} set`, dist: `${Math.round(25 * pm)}m`, load: lPull, note: 'Kalça geride, el-üzerine-el çekiş' },
          { idx: 5, name: 'Wall Ball (İstasyon #8)', sets: '3 set', dist: `${Math.round(25 * pm)} tekrar`, load: lWb, note: 'Tam squat derinliği + hedef çizgiye atış' },
          { idx: 6, name: 'Farmers Carry (İstasyon #6)', sets: '3 set', dist: `${Math.round(60 * pm)}m`, load: lCarry, note: 'Dik postür, sıkı kavrama, set arası 60 sn' },
        ],
      },
      C: {
        title: 'SEANS C — COMPROMISED RUNNING (Yarış Simülasyonu)',
        shortTitle: 'SEANS C (Compromised Run)',
        rows: [
          { idx: 1, name: 'Tur 1: Koşu + SkiErg (#1)', sets: '1 tur', dist: `${Math.round(1000 * pm)}m Koşu + ${Math.round(500 * pm)}m Ski`, load: lSki, note: `Koşu hedefi: ${compPace} dk/km` },
          { idx: 2, name: 'Tur 2: Koşu + Sled Push (#2)', sets: '1 tur', dist: `${Math.round(1000 * pm)}m Koşu + ${Math.round(25 * pm)}m Sled`, load: lPush, note: 'Yüksek nabızda bacak kontrolü, 90 sn geçiş' },
          { idx: 3, name: 'Tur 3: Koşu + Burpee Broad Jump (#4)', sets: '1 tur', dist: `${Math.round(1000 * pm)}m Koşu + ${Math.round(40 * pm)}m BBJ`, load: lBbj, note: 'Sabit nefes ritmi, zıplama mesafesini koru' },
          { idx: 4, name: 'Tur 4: Koşu + Row (#5)', sets: '1 tur', dist: `${Math.round(1000 * pm)}m Koşu + ${Math.round(500 * pm)}m Row`, load: lRow, note: 'İlk 150m nabzı dengele, ardından sabit split' },
          { idx: 5, name: 'Tur 5: Koşu + Wall Ball (#8)', sets: '1 tur', dist: `${Math.round(1000 * pm)}m Koşu + ${Math.round(30 * pm)} WB`, load: lWb, note: 'Yorgun bacaklarla no-rep vermeden bitiriş' },
        ],
      },
      D: {
        title: 'SEANS D — GÜÇ + GRİP & LUNGE DAYANIKLILIK',
        shortTitle: 'SEANS D (Güç + Grip)',
        rows: [
          { idx: 1, name: 'Trap Bar / Conventional Deadlift', sets: '4 set', dist: '6-8 tekrar', load: dl, note: 'Patlayıcı kalkış, kontrollü iniş, 120 sn dinlenme' },
          { idx: 2, name: 'Sandbag Lunge (İstasyon #7)', sets: '3 set', dist: `${Math.round(40 * pm)}m`, load: lLunge, note: 'Dik gövde, 90° diz açısı, dinlenmeden dönüş' },
          { idx: 3, name: 'Farmers Carry + Dead Hang', sets: '3 set', dist: `${Math.round(80 * pm)}m + 30 sn`, load: lCarry, note: 'Ön kol ve kavrama dayanıklılığı' },
          { idx: 4, name: 'Core Circuit (Plank + Pallof Press)', sets: '3 tur', dist: '40 sn iş / 20 sn dinlenme', load: 'BW / Band', note: 'Rotasyon önleyici core stabilizasyonu' },
        ],
      },
    };
  };

  const sessions = buildSessions(planner.previewPhase);
  const daysPattern = DAY_MATRIX[planner.weeklyDays] || DAY_MATRIX[4];

  const TABS: { id: PlannerTab; icon: string; label: string }[] = [
    { id: 'setup', icon: 'tune', label: '1. Kurulum' },
    { id: 'weekly', icon: 'calendar_month', label: '2. Haftalık Plan' },
    { id: 'sessions', icon: 'fitness_center', label: '3. Seans Detay' },
    { id: 'stations', icon: 'directions_run', label: '4. İstasyonlar' },
    { id: 'tv', icon: 'monitor', label: '5. TV Display' },
    { id: 'manual', icon: 'edit_note', label: '6. Manuel' },
  ];

  const switchTab = (tabId: PlannerTab) => {
    setPlanner((prev) => ({ ...prev, activeTab: tabId }));
  };

  const isTvManual = planner.tvSession === 'MANUEL';
  const activeTvSess = planner.tvSession !== 'MANUEL' ? sessions[planner.tvSession] : null;
  const tvRows = isTvManual
    ? planner.manual.rows.map((r, i) => ({
        idx: i + 1,
        code: getStationCode(r.name),
        name: r.name,
        sets: r.sets,
        dist: r.dist,
        load: r.load,
        note: r.note,
      }))
    : (activeTvSess?.rows || []).map((r) => ({
        idx: r.idx,
        code: getStationCode(r.name),
        name: r.name,
        sets: r.sets,
        dist: r.dist,
        load: r.load,
        note: r.note,
      }));

  const tvMM = String(Math.floor(tvTimerSec / 60)).padStart(2, '0');
  const tvSS = String(tvTimerSec % 60).padStart(2, '0');

  return (
    <div className="flex flex-col gap-gutter-lg">
      {/* Module Navigation Tabs */}
      <nav aria-label="Program Modülleri">
        <div
          role="tablist"
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-gutter-xs bg-dark-surface-container-lowest p-gutter-xs rounded-md border border-dark-outline-variant"
        >
          {TABS.map((tab) => {
            const isSel = planner.activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isSel}
                onClick={() => switchTab(tab.id)}
                className={
                  isSel
                    ? 'inline-flex items-center justify-center gap-gutter-xs px-gutter-sm py-gutter-sm rounded bg-signal-yellow text-on-signal-yellow font-label text-label-lg transition-colors duration-state-change whitespace-nowrap shrink-0 cursor-pointer'
                    : 'inline-flex items-center justify-center gap-gutter-xs px-gutter-sm py-gutter-sm rounded text-light-inverse-on-surface hover:bg-dark-surface-container-high font-label text-label-lg transition-colors duration-state-change whitespace-nowrap shrink-0 cursor-pointer'
                }
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  {tab.icon}
                </span>
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* TAB 1: SETUP WIZARD */}
      {planner.activeTab === 'setup' && (
        <section role="tabpanel" className="flex flex-col gap-gutter-lg">
          <div className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-md flex flex-col gap-gutter-md">
            <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
              <div>
                <span className="px-gutter-sm py-gutter-xs rounded-sm bg-signal-yellow text-on-signal-yellow font-label text-label-sm">
                  KURULUM SİHİRBAZI
                </span>
                <h2 className="font-headline text-headline-md text-light-on-surface mt-gutter-xs">
                  4 Adımda Kişisel HYROX Planını Oluştur
                </h2>
              </div>
              <button
                type="button"
                onClick={resetPlanner}
                className="px-gutter-sm py-gutter-xs rounded border border-light-outline-variant bg-light-surface-container-low text-light-on-surface font-label text-label-sm hover:bg-light-surface-container transition-colors duration-state-change whitespace-nowrap shrink-0"
              >
                Varsayılana Sıfırla
              </button>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-gutter-xs" role="tablist" aria-label="Kurulum Adımları">
              {[
                { step: 1 as const, label: '1. Sporcu & Kategori' },
                { step: 2 as const, label: '2. Süre & Hedef Tempo' },
                { step: 3 as const, label: '3. Faz & Gün Dağılımı' },
                { step: 4 as const, label: '4. Özet & Planı Başlat' },
              ].map((s) => (
                <button
                  key={s.step}
                  type="button"
                  onClick={() => setWizStep(s.step)}
                  className={
                    wizStep === s.step
                      ? 'px-gutter-md py-gutter-sm rounded bg-signal-yellow text-on-signal-yellow font-label text-label-sm text-left'
                      : 'px-gutter-md py-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-low text-light-on-surface font-label text-label-sm text-left hover:bg-light-surface-container'
                  }
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          {wizStep === 1 && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
              <div className="lg:col-span-7 rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg flex flex-col gap-gutter-md">
                <h3 className="font-headline text-headline-md text-light-on-surface">
                  Adım 1 — Sporcu, Seviye &amp; Kategori
                </h3>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  İstasyon ağırlıkları ve yük çarpanı seçtiğin kategori ve seviyeye göre otomatik ayarlanır.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                  <label className="flex flex-col gap-gutter-xs sm:col-span-2">
                    <span className="font-label text-label-lg text-light-on-surface">İsim / Sporcu</span>
                    <input
                      type="text"
                      value={planner.athleteName}
                      onChange={(e) => setPlanner((p) => ({ ...p, athleteName: e.target.value }))}
                      className="w-full rounded border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-signal-yellow focus:outline-none"
                    />
                  </label>
                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-lg text-light-on-surface">Seviye</span>
                    <select
                      value={planner.level}
                      onChange={(e) => setPlanner((p) => ({ ...p, level: e.target.value as AthleteLevel }))}
                      className="w-full rounded border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-signal-yellow focus:outline-none"
                    >
                      <option value="Beginner">Beginner (0.65x)</option>
                      <option value="Intermediate">Intermediate (0.85x)</option>
                      <option value="Advanced">Advanced (1.00x)</option>
                    </select>
                  </label>
                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-lg text-light-on-surface">Cinsiyet / Division</span>
                    <select
                      value={planner.division}
                      onChange={(e) => setPlanner((p) => ({ ...p, division: e.target.value as HyroxDivision }))}
                      className="w-full rounded border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-signal-yellow focus:outline-none"
                    >
                      <option value="Men Open">Men Open</option>
                      <option value="Women Open">Women Open</option>
                      <option value="Men Pro">Men Pro</option>
                      <option value="Women Pro">Women Pro</option>
                      <option value="Men Doubles">Men Doubles</option>
                      <option value="Women Doubles">Women Doubles</option>
                      <option value="Mixed Doubles">Mixed Doubles</option>
                    </select>
                  </label>
                </div>
                <div className="mt-auto pt-gutter-md flex justify-end">
                  <button
                    type="button"
                    onClick={() => setWizStep(2)}
                    className="px-gutter-lg py-gutter-sm rounded bg-signal-yellow text-on-signal-yellow font-label text-label-lg hover:bg-light-secondary-container transition-colors"
                  >
                    Sonraki: Süre &amp; Tempo →
                  </button>
                </div>
              </div>
              <div className="lg:col-span-5 rounded-md border border-light-outline-variant overflow-hidden bg-dark-background flex flex-col justify-between">
                <SafeImage
                  src={HYROX_IMAGES.stationSledPush}
                  alt="Sled Push İstasyonu"
                  className="w-full h-56 object-cover"
                />
                <div className="p-gutter-lg flex items-center justify-between">
                  <span className="font-label text-label-sm text-dark-on-surface-variant">
                    SEVİYE YÜK ÇARPANI
                  </span>
                  <span className="font-mono text-mono-lg text-signal-yellow tabular-nums">
                    {mult.toFixed(2)}x
                  </span>
                </div>
              </div>
            </div>
          )}

          {wizStep === 2 && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
              <div className="lg:col-span-7 rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg flex flex-col gap-gutter-md">
                <h3 className="font-headline text-headline-md text-light-on-surface">
                  Adım 2 — Süre, Haftalık Gün &amp; Eşik Tempo
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-lg text-light-on-surface">
                      Toplam Hafta (4–16)
                    </span>
                    <input
                      type="number"
                      min={4}
                      max={16}
                      value={planner.totalWeeks}
                      onChange={(e) =>
                        setPlanner((p) => ({ ...p, totalWeeks: Math.max(4, Math.min(16, Number(e.target.value) || 12)) }))
                      }
                      className="w-full rounded border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-sm font-mono text-mono-md text-light-on-surface tabular-nums focus:border-light-primary focus:ring-2 focus:ring-signal-yellow focus:outline-none"
                    />
                  </label>
                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-lg text-light-on-surface">
                      Haftalık Antrenman Günü
                    </span>
                    <select
                      value={planner.weeklyDays}
                      onChange={(e) =>
                        setPlanner((p) => ({ ...p, weeklyDays: Number(e.target.value) as 3 | 4 | 5 | 6 }))
                      }
                      className="w-full rounded border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-sm font-mono text-mono-md text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-signal-yellow focus:outline-none"
                    >
                      <option value={3}>3 Gün / Hafta</option>
                      <option value={4}>4 Gün / Hafta</option>
                      <option value={5}>5 Gün / Hafta</option>
                      <option value={6}>6 Gün / Hafta</option>
                    </select>
                  </label>
                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-lg text-light-on-surface">
                      Hedef Yarış Süresi (dk)
                    </span>
                    <input
                      type="number"
                      min={45}
                      max={180}
                      value={planner.targetTimeMin}
                      onChange={(e) =>
                        setPlanner((p) => ({ ...p, targetTimeMin: Number(e.target.value) || 90 }))
                      }
                      className="w-full rounded border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-sm font-mono text-mono-md text-light-on-surface tabular-nums focus:border-light-primary focus:ring-2 focus:ring-signal-yellow focus:outline-none"
                    />
                  </label>
                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-lg text-light-on-surface">
                      5K / Eşik Koşu (dk/km)
                    </span>
                    <input
                      type="number"
                      step={0.05}
                      min={3.0}
                      max={9.0}
                      value={planner.thresholdPace}
                      onChange={(e) =>
                        setPlanner((p) => ({ ...p, thresholdPace: Number(e.target.value) || 5.0 }))
                      }
                      className="w-full rounded border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-sm font-mono text-mono-md text-light-on-surface tabular-nums focus:border-light-primary focus:ring-2 focus:ring-signal-yellow focus:outline-none"
                    />
                  </label>
                  <label className="flex flex-col gap-gutter-xs sm:col-span-2">
                    <span className="font-label text-label-lg text-light-on-surface">
                      Başlangıç Tarihi
                    </span>
                    <input
                      type="date"
                      value={planner.startDate}
                      onChange={(e) => setPlanner((p) => ({ ...p, startDate: e.target.value }))}
                      className="w-full rounded border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-sm font-mono text-mono-md text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-signal-yellow focus:outline-none"
                    />
                  </label>
                </div>
                <div className="pt-gutter-md flex justify-between gap-gutter-sm">
                  <button
                    type="button"
                    onClick={() => setWizStep(1)}
                    className="px-gutter-md py-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-low font-label text-label-sm"
                  >
                    ← Önceki
                  </button>
                  <button
                    type="button"
                    onClick={() => setWizStep(3)}
                    className="px-gutter-lg py-gutter-sm rounded bg-signal-yellow text-on-signal-yellow font-label text-label-lg"
                  >
                    Sonraki: Faz &amp; Dağılım →
                  </button>
                </div>
              </div>

              <div className="lg:col-span-5 rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg flex flex-col gap-gutter-md">
                <h4 className="font-headline text-title-md text-light-on-surface">
                  Otomatik Koşu Tempoların
                </h4>
                <div className="flex flex-col gap-gutter-sm">
                  <div className="p-gutter-md rounded border border-light-outline-variant bg-light-surface-container-low flex justify-between items-center">
                    <span className="font-label text-label-sm text-light-on-surface-variant">
                      HEDEF YARIŞ KOŞU
                    </span>
                    <span className="font-mono text-mono-lg text-light-tertiary tabular-nums">
                      {racePace} dk/km
                    </span>
                  </div>
                  <div className="p-gutter-md rounded border border-light-outline-variant bg-light-surface-container-low flex justify-between items-center">
                    <span className="font-label text-label-sm text-light-on-surface-variant">
                      ZONE 2 KOŞU
                    </span>
                    <span className="font-mono text-mono-lg text-wayfinding-green tabular-nums">
                      {z2Pace} dk/km
                    </span>
                  </div>
                  <div className="p-gutter-md rounded border border-light-outline-variant bg-light-surface-container-low flex justify-between items-center">
                    <span className="font-label text-label-sm text-light-on-surface-variant">
                      COMPROMISED RUN
                    </span>
                    <span className="font-mono text-mono-lg text-wayfinding-amber tabular-nums">
                      {compPace} dk/km
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {wizStep === 3 && (
            <div className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg flex flex-col gap-gutter-md">
              <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                <h3 className="font-headline text-headline-md text-light-on-surface">
                  Adım 3 — Otomatik Faz &amp; Haftalık Gün Dağılımı
                </h3>
                <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                  {baseWeeks} Base • {buildWeeks} Build • {peakWeeks} Peak • {taperWeeks} Taper
                </span>
              </div>
              <div className="w-full h-4 rounded-sm overflow-hidden flex gap-gutter-xs">
                <div style={{ flex: baseWeeks }} className="bg-wayfinding-green rounded-sm" title={`Base: ${baseWeeks} hafta`} />
                <div style={{ flex: buildWeeks }} className="bg-wayfinding-amber rounded-sm" title={`Build: ${buildWeeks} hafta`} />
                <div style={{ flex: peakWeeks }} className="bg-light-error rounded-sm" title={`Peak: ${peakWeeks} hafta`} />
                <div style={{ flex: taperWeeks }} className="bg-light-tertiary rounded-sm" title={`Taper: ${taperWeeks} hafta`} />
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-light-inverse-surface text-light-inverse-on-surface">
                    <tr>
                      <th className="px-gutter-sm py-gutter-sm font-label text-label-sm uppercase">Gün</th>
                      <th className="px-gutter-sm py-gutter-sm font-label text-label-sm uppercase">Pzt</th>
                      <th className="px-gutter-sm py-gutter-sm font-label text-label-sm uppercase">Sal</th>
                      <th className="px-gutter-sm py-gutter-sm font-label text-label-sm uppercase">Çar</th>
                      <th className="px-gutter-sm py-gutter-sm font-label text-label-sm uppercase">Per</th>
                      <th className="px-gutter-sm py-gutter-sm font-label text-label-sm uppercase">Cum</th>
                      <th className="px-gutter-sm py-gutter-sm font-label text-label-sm uppercase">Cmt</th>
                      <th className="px-gutter-sm py-gutter-sm font-label text-label-sm uppercase">Paz</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-light-outline-variant font-body text-body-sm">
                    {([3, 4, 5, 6] as const).map((d) => {
                      const active = planner.weeklyDays === d;
                      return (
                        <tr
                          key={d}
                          onClick={() => setPlanner((p) => ({ ...p, weeklyDays: d }))}
                          className={`cursor-pointer ${
                            active
                              ? 'bg-light-secondary-container font-semibold text-light-on-secondary-container'
                              : 'hover:bg-light-surface-container-low text-light-on-surface-variant'
                          }`}
                        >
                          <td className="px-gutter-sm py-gutter-sm font-mono text-mono-sm whitespace-nowrap">
                            {d} Gün
                          </td>
                          {DAY_MATRIX[d].map((s, idx) => (
                            <td key={idx} className="px-gutter-sm py-gutter-sm">
                              {s}
                            </td>
                          ))}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <div className="pt-gutter-sm flex justify-between gap-gutter-sm">
                <button
                  type="button"
                  onClick={() => setWizStep(2)}
                  className="px-gutter-md py-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-low font-label text-label-sm"
                >
                  ← Önceki
                </button>
                <button
                  type="button"
                  onClick={() => setWizStep(4)}
                  className="px-gutter-lg py-gutter-sm rounded bg-signal-yellow text-on-signal-yellow font-label text-label-lg"
                >
                  Sonraki: Özet &amp; Başlat →
                </button>
              </div>
            </div>
          )}

          {wizStep === 4 && (
            <div className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg flex flex-col gap-gutter-lg">
              <div className="flex flex-wrap items-center justify-between gap-gutter-sm border-b border-light-outline-variant pb-gutter-sm">
                <div>
                  <h3 className="font-headline text-headline-md text-light-on-surface">
                    Adım 4 — Plan Özeti Hazır
                  </h3>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    Tüm istasyon ağırlıkları, fazlar ve koşu tempoları hesaplandı.
                  </p>
                </div>
                <span className="px-gutter-sm py-gutter-xs rounded-sm bg-wayfinding-green text-on-wayfinding-green font-label text-label-sm">
                  HAZIR ✓
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                <article className="rounded border border-light-outline-variant bg-light-surface-container-low p-gutter-md flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-sm text-light-on-surface-variant uppercase">
                    Tahmini Yarış Tarihi
                  </span>
                  <span className="font-mono text-mono-lg text-light-on-surface tabular-nums">
                    {formatTrDate(planner.startDate, w * 7 - 1)}
                  </span>
                </article>
                <article className="rounded border border-light-outline-variant bg-light-surface-container-low p-gutter-md flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-sm text-light-on-surface-variant uppercase">
                    Toplam Planlanan Seans
                  </span>
                  <span className="font-mono text-mono-lg text-light-on-surface tabular-nums">
                    {w * planner.weeklyDays} Seans
                  </span>
                </article>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                <button
                  type="button"
                  onClick={() => setWizStep(3)}
                  className="px-gutter-md py-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-low font-label text-label-sm"
                >
                  ← Önceki
                </button>
                <button
                  type="button"
                  onClick={() => switchTab('weekly')}
                  className="px-gutter-lg py-gutter-sm rounded bg-signal-yellow text-on-signal-yellow font-label text-label-lg hover:bg-light-secondary-container transition-colors"
                >
                  Planı Oluştur ve 2. Haftalık Plana Geç →
                </button>
              </div>
            </div>
          )}
        </section>
      )}

      {/* TAB 2: WEEKLY PLAN */}
      {planner.activeTab === 'weekly' && (
        <section role="tabpanel" className="flex flex-col gap-gutter-lg">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md items-stretch">
            {[
              { name: 'BASE', weeks: baseWeeks, mult: '75%', focus: 'Aerobik temel (Zone 2) + istasyon tekniği', badgeCls: 'bg-wayfinding-green text-on-wayfinding-green' },
              { name: 'BUILD', weeks: buildWeeks, mult: '90%', focus: 'Yarış yüküne geçiş + Compromised Running', badgeCls: 'bg-wayfinding-amber text-on-wayfinding-amber' },
              { name: 'PEAK', weeks: peakWeeks, mult: '100%', focus: 'Tam yarış simülasyonu + zayıf istasyon odaklı', badgeCls: 'bg-light-error text-light-on-error' },
              { name: 'TAPER', weeks: taperWeeks, mult: '55%', focus: 'Hacim düşüşü + sinir sistemi tazelenmesi + yarış', badgeCls: 'bg-light-tertiary text-light-on-tertiary' },
            ].map((p) => (
              <article
                key={p.name}
                className="h-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-md flex flex-col justify-between gap-gutter-sm"
              >
                <div className="flex items-center justify-between gap-gutter-sm">
                  <span className={`px-gutter-sm py-gutter-xs rounded-full font-label text-label-sm ${p.badgeCls}`}>
                    {p.name}
                  </span>
                  <span className="font-mono text-mono-md text-light-on-surface tabular-nums">
                    {p.weeks} Hafta • {p.mult}
                  </span>
                </div>
                <p className="font-body text-body-sm text-light-on-surface-variant">{p.focus}</p>
              </article>
            ))}
          </div>

          <div className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest overflow-hidden">
            <div className="px-gutter-lg py-gutter-md border-b border-light-outline-variant">
              <h2 className="font-headline text-headline-md text-light-on-surface">
                16 Haftalık Dinamik Antrenman Takvimi
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Aktif haftalar kurulumdaki toplam hafta sayısına göre otomatik işaretlenir.
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-light-inverse-surface text-light-inverse-on-surface">
                  <tr>
                    <th className="px-gutter-sm py-gutter-sm font-label text-label-sm uppercase">Hafta</th>
                    <th className="px-gutter-sm py-gutter-sm font-label text-label-sm uppercase">Durum</th>
                    <th className="px-gutter-sm py-gutter-sm font-label text-label-sm uppercase">Başlangıç</th>
                    <th className="px-gutter-sm py-gutter-sm font-label text-label-sm uppercase">Faz</th>
                    <th className="px-gutter-sm py-gutter-sm font-label text-label-sm uppercase">Hacim</th>
                    <th className="px-gutter-sm py-gutter-sm font-label text-label-sm uppercase">Pazartesi</th>
                    <th className="px-gutter-sm py-gutter-sm font-label text-label-sm uppercase">Salı</th>
                    <th className="px-gutter-sm py-gutter-sm font-label text-label-sm uppercase">Çarşamba</th>
                    <th className="px-gutter-sm py-gutter-sm font-label text-label-sm uppercase">Perşembe</th>
                    <th className="px-gutter-sm py-gutter-sm font-label text-label-sm uppercase">Cuma</th>
                    <th className="px-gutter-sm py-gutter-sm font-label text-label-sm uppercase">Cumartesi</th>
                    <th className="px-gutter-sm py-gutter-sm font-label text-label-sm uppercase">Pazar</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant font-body text-body-sm">
                  {Array.from({ length: 16 }, (_, i) => i + 1).map((weekNum) => {
                    const isActive = weekNum <= w;
                    let phase = '—';
                    let vol = '—';
                    let badge = 'bg-light-surface-container text-light-on-surface-variant';
                    if (isActive) {
                      if (weekNum <= baseWeeks) {
                        phase = 'BASE';
                        vol = '75%';
                        badge = 'bg-wayfinding-green text-on-wayfinding-green';
                      } else if (weekNum <= baseWeeks + buildWeeks) {
                        phase = 'BUILD';
                        vol = '90%';
                        badge = 'bg-wayfinding-amber text-on-wayfinding-amber';
                      } else if (weekNum < w) {
                        phase = 'PEAK';
                        vol = '100%';
                        badge = 'bg-light-error text-light-on-error';
                      } else {
                        phase = 'TAPER';
                        vol = '55%';
                        badge = 'bg-light-tertiary text-light-on-tertiary';
                      }
                    }
                    const startStr = isActive ? formatTrDate(planner.startDate, (weekNum - 1) * 7) : '—';
                    return (
                      <tr
                        key={weekNum}
                        className={isActive ? 'hover:bg-light-surface-container-low' : 'opacity-50 bg-light-surface-container-low'}
                      >
                        <td className="px-gutter-sm py-gutter-sm font-mono text-mono-sm tabular-nums">
                          H{String(weekNum).padStart(2, '0')}
                        </td>
                        <td className="px-gutter-sm py-gutter-sm">
                          <span className={`font-label text-label-sm ${isActive ? 'text-wayfinding-green' : 'text-light-on-surface-variant'}`}>
                            {isActive ? 'AKTİF' : 'PASİF'}
                          </span>
                        </td>
                        <td className="px-gutter-sm py-gutter-sm font-mono text-mono-sm tabular-nums whitespace-nowrap">
                          {startStr}
                        </td>
                        <td className="px-gutter-sm py-gutter-sm">
                          <span className={`inline-block px-gutter-sm py-gutter-xs rounded-full font-label text-label-sm ${badge}`}>
                            {phase}
                          </span>
                        </td>
                        <td className="px-gutter-sm py-gutter-sm font-mono text-mono-sm tabular-nums">{vol}</td>
                        {isActive ? (
                          daysPattern.map((d, idx) => (
                            <td key={idx} className="px-gutter-sm py-gutter-sm">
                              {d}
                            </td>
                          ))
                        ) : (
                          <td colSpan={7} className="px-gutter-sm py-gutter-sm text-light-on-surface-variant">
                            —
                          </td>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      {/* TAB 3: SESSION DETAILS */}
      {planner.activeTab === 'sessions' && (
        <section role="tabpanel" className="flex flex-col gap-gutter-lg">
          <div className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg flex flex-wrap items-center justify-between gap-gutter-md">
            <div>
              <h2 className="font-headline text-headline-md text-light-on-surface">
                Dinamik Seans Detay Şablonları
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Seçili faz çarpanı, sporcu seviyesi ve kategori ağırlıklarına göre tüm mesafe ve yükler anlık hesaplanır.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-gutter-sm">
              <span className="font-label text-label-lg text-light-on-surface">Önizleme Fazı:</span>
              <div className="flex flex-wrap items-center gap-gutter-xs bg-light-surface-container p-gutter-xs rounded border border-light-outline-variant">
                {(
                  [
                    { id: 'BASE', label: 'BASE (75%)' },
                    { id: 'BUILD', label: 'BUILD (90%)' },
                    { id: 'PEAK', label: 'PEAK (100%)' },
                    { id: 'TAPER', label: 'TAPER (55%)' },
                  ] as const
                ).map((ph) => {
                  const active = planner.previewPhase === ph.id;
                  return (
                    <button
                      key={ph.id}
                      type="button"
                      onClick={() => setPlanner((p) => ({ ...p, previewPhase: ph.id }))}
                      className={
                        active
                          ? 'px-gutter-md py-gutter-xs rounded font-label text-label-sm bg-signal-yellow text-on-signal-yellow whitespace-nowrap shrink-0'
                          : 'px-gutter-md py-gutter-xs rounded font-label text-label-sm text-light-on-surface-variant hover:bg-light-surface-container-lowest whitespace-nowrap shrink-0'
                      }
                    >
                      {ph.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-gutter-lg">
            {(['A', 'B', 'C', 'D'] as const).map((key) => {
              const s = sessions[key];
              return (
                <article
                  key={key}
                  className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest overflow-hidden"
                >
                  <header className="px-gutter-lg py-gutter-md bg-light-surface-container-low border-b border-light-outline-variant flex flex-wrap items-center justify-between gap-gutter-sm">
                    <h3 className="font-headline text-headline-md text-light-on-surface">{s.title}</h3>
                    <button
                      type="button"
                      onClick={() =>
                        setPlanner((p) => ({ ...p, tvSession: key, activeTab: 'tv' }))
                      }
                      className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded bg-signal-yellow text-on-signal-yellow font-label text-label-lg hover:bg-light-secondary-container transition-colors whitespace-nowrap shrink-0"
                    >
                      <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                        tv
                      </span>
                      <span>TV Panosuna Aktar</span>
                    </button>
                  </header>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead className="bg-light-inverse-surface text-light-inverse-on-surface">
                        <tr>
                          <th className="px-gutter-md py-gutter-sm font-label text-label-sm uppercase">#</th>
                          <th className="px-gutter-md py-gutter-sm font-label text-label-sm uppercase">Hareket / İstasyon</th>
                          <th className="px-gutter-md py-gutter-sm font-label text-label-sm uppercase">Set / Tur</th>
                          <th className="px-gutter-md py-gutter-sm font-label text-label-sm uppercase">Mesafe / Süre / Rep</th>
                          <th className="px-gutter-md py-gutter-sm font-label text-label-sm uppercase">Hedef Yük / Tempo</th>
                          <th className="px-gutter-md py-gutter-sm font-label text-label-sm uppercase">Teknik &amp; Tempo Notu</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-light-outline-variant">
                        {s.rows.map((r) => (
                          <tr key={r.idx} className="hover:bg-light-surface-container-low">
                            <td className="px-gutter-md py-gutter-sm font-mono text-mono-sm tabular-nums">
                              {r.idx}
                            </td>
                            <td className="px-gutter-md py-gutter-sm font-title text-title-md text-light-on-surface">
                              {r.name}
                            </td>
                            <td className="px-gutter-md py-gutter-sm font-mono text-mono-sm">{r.sets}</td>
                            <td className="px-gutter-md py-gutter-sm font-mono text-mono-sm">{r.dist}</td>
                            <td className="px-gutter-md py-gutter-sm">
                              <span className="inline-block px-gutter-sm py-gutter-xs rounded-sm bg-signal-yellow text-on-signal-yellow font-mono text-mono-sm whitespace-nowrap">
                                {r.load}
                              </span>
                            </td>
                            <td className="px-gutter-md py-gutter-sm font-body text-body-sm text-light-on-surface-variant">
                              {r.note}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* TAB 4: STATIONS */}
      {planner.activeTab === 'stations' && (
        <section role="tabpanel" className="flex flex-col gap-gutter-lg">
          <div className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest overflow-hidden">
            <div className="px-gutter-lg py-gutter-md border-b border-light-outline-variant">
              <h2 className="font-headline text-headline-md text-light-on-surface">
                HYROX 8 İstasyon Rehberi &amp; Dinamik Yük Hesaplayıcı
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Seçili kategori ve seviye çarpanınıza göre antrenman hedef yükleri sarı sütunda vurgulanır.
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-light-inverse-surface text-light-inverse-on-surface">
                  <tr>
                    <th className="px-gutter-sm py-gutter-sm font-label text-label-sm uppercase">#</th>
                    <th className="px-gutter-sm py-gutter-sm font-label text-label-sm uppercase">İstasyon</th>
                    <th className="px-gutter-sm py-gutter-sm font-label text-label-sm uppercase">Mesafe / Rep</th>
                    <th className="px-gutter-sm py-gutter-sm font-label text-label-sm uppercase">Men Open</th>
                    <th className="px-gutter-sm py-gutter-sm font-label text-label-sm uppercase">Women Open</th>
                    <th className="px-gutter-sm py-gutter-sm font-label text-label-sm uppercase">Men Pro</th>
                    <th className="px-gutter-sm py-gutter-sm font-label text-label-sm uppercase">Women Pro</th>
                    <th className="px-gutter-sm py-gutter-sm font-label text-label-sm uppercase">Mixed Dbl</th>
                    <th className="px-gutter-sm py-gutter-sm font-label text-label-sm uppercase">Kategori Yükü</th>
                    <th className="px-gutter-sm py-gutter-sm font-label text-label-sm uppercase bg-signal-yellow text-on-signal-yellow">
                      Antrenman Hedefi
                    </th>
                    <th className="px-gutter-sm py-gutter-sm font-label text-label-sm uppercase">
                      Teknik İpucu &amp; Hata Uyarısı
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant font-body text-body-sm">
                  {STATIONS.map((st) => {
                    const catWeight = getDivisionWeight(st, planner.division);
                    const catStr = catWeight === 0 ? 'BW / Erg' : `${catWeight} kg`;
                    const targetStr = getTrainingLoad(st, planner.division, planner.level);
                    return (
                      <tr key={st.id} className="hover:bg-light-surface-container-low">
                        <td className="px-gutter-sm py-gutter-sm font-mono text-mono-sm tabular-nums">{st.id}</td>
                        <td className="px-gutter-sm py-gutter-sm font-title text-title-md text-light-on-surface">
                          {st.name}
                        </td>
                        <td className="px-gutter-sm py-gutter-sm font-mono text-mono-sm">{st.dist}</td>
                        <td className="px-gutter-sm py-gutter-sm font-mono text-mono-sm tabular-nums">{st.menOpen || '—'}</td>
                        <td className="px-gutter-sm py-gutter-sm font-mono text-mono-sm tabular-nums">{st.womenOpen || '—'}</td>
                        <td className="px-gutter-sm py-gutter-sm font-mono text-mono-sm tabular-nums">{st.menPro || '—'}</td>
                        <td className="px-gutter-sm py-gutter-sm font-mono text-mono-sm tabular-nums">{st.womenPro || '—'}</td>
                        <td className="px-gutter-sm py-gutter-sm font-mono text-mono-sm tabular-nums">{st.mixed || '—'}</td>
                        <td className="px-gutter-sm py-gutter-sm font-mono text-mono-sm font-semibold">{catStr}</td>
                        <td className="px-gutter-sm py-gutter-sm bg-light-secondary-container font-mono text-mono-md text-light-on-secondary-container font-bold whitespace-nowrap">
                          {targetStr}
                        </td>
                        <td className="px-gutter-sm py-gutter-sm font-body text-body-sm text-light-on-surface-variant">
                          {st.tip}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className="px-gutter-lg py-gutter-sm bg-light-surface-container-low border-t border-light-outline-variant font-body text-body-sm text-light-on-surface-variant">
              Not: Farmers Carry ağırlıkları tek el (1x Kettlebell) cinsindendir (örn. 24 kg = 2x24 kg). Wall Ball hedef yüksekliği: Erkekler 3.00 m, Kadınlar 2.70 m.
            </div>
          </div>
        </section>
      )}

      {/* TAB 5: TV DISPLAY */}
      {planner.activeTab === 'tv' && (
        <section role="tabpanel" className="flex flex-col gap-gutter-lg">
          <div className="rounded-md bg-dark-background text-dark-on-background border border-dark-outline-variant p-gutter-lg flex flex-col gap-gutter-lg">
            <div className="flex flex-wrap items-center justify-between gap-gutter-md pb-gutter-md border-b border-dark-outline-variant">
              <div className="flex flex-col gap-gutter-xs">
                <div className="flex flex-wrap items-center gap-gutter-sm">
                  <span className="px-gutter-sm py-gutter-xs rounded-sm bg-signal-yellow text-on-signal-yellow font-label text-label-sm">
                    AMS • SCHIPHOL HYROX BOARD
                  </span>
                  <span className="px-gutter-sm py-gutter-xs rounded-full bg-wayfinding-amber text-on-wayfinding-amber font-label text-label-sm">
                    {isTvManual ? 'MANUEL MOD' : `${planner.previewPhase} FAZI`}
                  </span>
                </div>
                <h2 className="font-display text-display-lg-mobile lg:text-display-lg text-dark-on-surface uppercase">
                  {isTvManual
                    ? (planner.manual.title || 'ÖZEL HYROX ANTRENMANI').toUpperCase()
                    : `${activeTvSess?.shortTitle.toUpperCase()} • ${planner.previewPhase} FAZI`}
                </h2>
                <p className="font-mono text-mono-md text-dark-on-surface-variant">
                  SPORCU: {(planner.athleteName || 'ATHLETE').toUpperCase()} | KATEGORİ: {planner.division} ({planner.level}) | HEDEF: {planner.targetTimeMin} DK
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-gutter-md">
                <button
                  type="button"
                  onClick={() => switchWorkspace('coach', 'live-tv')}
                  className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded bg-wayfinding-green text-on-wayfinding-green font-label text-label-sm hover:opacity-90 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    cast_connected
                  </span>
                  <span>Canlı Salon TV Odasına Aç →</span>
                </button>

                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-sm text-dark-on-surface-variant uppercase">
                    Ekrandaki Seans
                  </span>
                  <select
                    value={planner.tvSession}
                    onChange={(e) =>
                      setPlanner((p) => ({ ...p, tvSession: e.target.value as SessionKey }))
                    }
                    className="rounded border border-dark-outline-variant bg-dark-surface-container-high px-gutter-md py-gutter-sm font-label text-label-lg text-dark-on-surface focus:border-signal-yellow focus:ring-2 focus:ring-signal-yellow focus:outline-none"
                  >
                    <option value="A">SEANS A (Koşu Zone 2)</option>
                    <option value="B">SEANS B (Güç + İstasyon)</option>
                    <option value="C">SEANS C (Compromised Run)</option>
                    <option value="D">SEANS D (Güç + Grip)</option>
                    <option value="MANUEL">MANUEL (Özel Antrenman)</option>
                  </select>
                </label>

                <div className="rounded border border-dark-outline-variant bg-dark-surface-container p-gutter-sm flex items-center gap-gutter-md">
                  <div className="flex flex-col">
                    <span className="font-label text-label-sm text-dark-on-surface-variant uppercase">
                      SALON ZAMANLAYICI
                    </span>
                    <span className="font-mono text-mono-lg text-signal-yellow tabular-nums">
                      {tvMM}:{tvSS}
                    </span>
                  </div>
                  <div className="flex items-center gap-gutter-xs">
                    <button
                      type="button"
                      onClick={() => setTvTimerRunning((r) => !r)}
                      className="px-gutter-sm py-gutter-xs rounded bg-signal-yellow text-on-signal-yellow font-label text-label-sm"
                    >
                      {tvTimerRunning ? 'Duraklat' : 'Başlat'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setTvTimerRunning(false);
                        setTvTimerSec(0);
                      }}
                      className="px-gutter-sm py-gutter-xs rounded border border-dark-outline-variant bg-dark-surface-container-high text-dark-on-surface font-label text-label-sm"
                    >
                      Sıfırla
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="overflow-x-auto rounded border border-dark-outline-variant bg-dark-surface-container-low">
              <table className="w-full text-left border-collapse">
                <thead className="bg-dark-surface-container-highest text-signal-yellow border-b border-dark-outline-variant">
                  <tr>
                    <th className="px-gutter-md py-gutter-sm font-label text-label-sm uppercase">#</th>
                    <th className="px-gutter-md py-gutter-sm font-label text-label-sm uppercase">Kod</th>
                    <th className="px-gutter-md py-gutter-sm font-label text-label-sm uppercase">Hareket / İstasyon</th>
                    <th className="px-gutter-md py-gutter-sm font-label text-label-sm uppercase">Set / Tur</th>
                    <th className="px-gutter-md py-gutter-sm font-label text-label-sm uppercase">Mesafe / Rep / Süre</th>
                    <th className="px-gutter-md py-gutter-sm font-label text-label-sm uppercase">Hedef Yük / Tempo</th>
                    <th className="px-gutter-md py-gutter-sm font-label text-label-sm uppercase">Teknik &amp; Tempo Notu</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-dark-outline-variant font-body text-body-md text-dark-on-surface">
                  {tvRows.map((r) => (
                    <tr key={r.idx} className="hover:bg-dark-surface-container">
                      <td className="px-gutter-md py-gutter-sm font-mono text-mono-md text-dark-on-surface-variant tabular-nums">
                        {r.idx}
                      </td>
                      <td className="px-gutter-md py-gutter-sm">
                        <span className="inline-block px-gutter-sm py-gutter-xs rounded-sm bg-signal-yellow text-on-signal-yellow font-mono text-mono-sm font-bold">
                          {r.code}
                        </span>
                      </td>
                      <td className="px-gutter-md py-gutter-sm font-title text-title-md text-dark-on-surface">
                        {r.name}
                      </td>
                      <td className="px-gutter-md py-gutter-sm font-mono text-mono-md text-dark-on-surface">
                        {r.sets}
                      </td>
                      <td className="px-gutter-md py-gutter-sm font-mono text-mono-md text-signal-yellow">
                        {r.dist}
                      </td>
                      <td className="px-gutter-md py-gutter-sm font-mono text-mono-md text-dark-on-surface font-bold">
                        {r.load}
                      </td>
                      <td className="px-gutter-md py-gutter-sm font-body text-body-sm text-dark-on-surface-variant">
                        {r.note}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex flex-col gap-gutter-sm">
              <span className="font-label text-label-sm text-dark-on-surface-variant uppercase">
                HYROX 8 İSTASYON HIZLI YÜK REFERANSI (SEÇİLİ KATEGORİ &amp; SEVİYE HEDEF AĞIRLIKLARI)
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-gutter-sm items-stretch">
                {STATIONS.map((st) => (
                  <div
                    key={st.id}
                    className="h-full rounded border border-dark-outline-variant bg-dark-surface-container p-gutter-sm flex flex-col justify-between gap-gutter-xs"
                  >
                    <span className="font-label text-label-sm text-dark-on-surface-variant">
                      {st.id}. {st.name}
                    </span>
                    <span className="font-mono text-mono-md text-signal-yellow font-bold">
                      {getTrainingLoad(st, planner.division, planner.level)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="px-gutter-md py-gutter-sm rounded bg-signal-yellow text-on-signal-yellow font-mono text-mono-md flex flex-wrap items-center justify-between gap-gutter-sm">
              {isTvManual ? (
                <>
                  <span>SÜRE: {planner.manual.duration} DK</span>
                  <span>{planner.manual.rest}</span>
                </>
              ) : (
                <>
                  <span>SEANS SÜRESİ: ~50-60 DK | DİNLENME: 60-90 SN</span>
                  <span>
                    ZONE 2: {z2Pace} DK/KM | COMPROMISED: {compPace} DK/KM
                  </span>
                </>
              )}
            </div>
          </div>
        </section>
      )}

      {/* TAB 6: MANUAL BUILDER */}
      {planner.activeTab === 'manual' && (
        <section role="tabpanel" className="flex flex-col gap-gutter-lg">
          <div className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg flex flex-col gap-gutter-lg">
            <div className="flex flex-wrap items-center justify-between gap-gutter-md pb-gutter-md border-b border-light-outline-variant">
              <div>
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  Manuel Antrenman Oluşturucu
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Özel antrenmanınızı düzenleyin; değişiklikler anında 5. TV Display sekmesine yansır.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-gutter-sm">
                <button
                  type="button"
                  onClick={() => {
                    if (planner.manual.rows.length >= 10) return;
                    setPlanner((p) => ({
                      ...p,
                      manual: {
                        ...p.manual,
                        rows: [
                          ...p.manual.rows,
                          { name: 'Yeni Hareket', sets: '3 set', dist: '20 tekrar', load: 'BW', note: 'Kontrollü tempo' },
                        ],
                      },
                    }));
                  }}
                  className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-low text-light-on-surface font-label text-label-lg hover:bg-light-surface-container transition-colors whitespace-nowrap shrink-0"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    add
                  </span>
                  <span>Hareket Ekle</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setPlanner((p) => ({ ...p, tvSession: 'MANUEL', activeTab: 'tv' }))
                  }
                  className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded bg-signal-yellow text-on-signal-yellow font-label text-label-lg hover:bg-light-secondary-container transition-colors whitespace-nowrap shrink-0"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    tv
                  </span>
                  <span>TV Ekranında Göster</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md">
              <label className="flex flex-col gap-gutter-xs lg:col-span-2">
                <span className="font-label text-label-lg text-light-on-surface">Antrenman Adı</span>
                <input
                  type="text"
                  value={planner.manual.title}
                  onChange={(e) =>
                    setPlanner((p) => ({ ...p, manual: { ...p.manual, title: e.target.value } }))
                  }
                  className="w-full rounded border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-signal-yellow focus:outline-none"
                />
              </label>
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-lg text-light-on-surface">Tarih</span>
                <input
                  type="date"
                  value={planner.manual.date}
                  onChange={(e) =>
                    setPlanner((p) => ({ ...p, manual: { ...p.manual, date: e.target.value } }))
                  }
                  className="w-full rounded border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-sm font-mono text-mono-md text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-signal-yellow focus:outline-none"
                />
              </label>
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-lg text-light-on-surface">Toplam Süre (dk)</span>
                <input
                  type="number"
                  min={10}
                  max={180}
                  value={planner.manual.duration}
                  onChange={(e) =>
                    setPlanner((p) => ({
                      ...p,
                      manual: { ...p.manual, duration: Number(e.target.value) || 55 },
                    }))
                  }
                  className="w-full rounded border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-sm font-mono text-mono-md text-light-on-surface tabular-nums focus:border-light-primary focus:ring-2 focus:ring-signal-yellow focus:outline-none"
                />
              </label>
              <label className="flex flex-col gap-gutter-xs sm:col-span-2 lg:col-span-4">
                <span className="font-label text-label-lg text-light-on-surface">Dinlenme Protokolü</span>
                <input
                  type="text"
                  value={planner.manual.rest}
                  onChange={(e) =>
                    setPlanner((p) => ({ ...p, manual: { ...p.manual, rest: e.target.value } }))
                  }
                  className="w-full rounded border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-signal-yellow focus:outline-none"
                />
              </label>
            </div>

            <div className="overflow-x-auto rounded border border-light-outline-variant">
              <table className="w-full text-left border-collapse">
                <thead className="bg-light-inverse-surface text-light-inverse-on-surface">
                  <tr>
                    <th className="px-gutter-sm py-gutter-sm font-label text-label-sm uppercase">#</th>
                    <th className="px-gutter-sm py-gutter-sm font-label text-label-sm uppercase">Hareket / İstasyon</th>
                    <th className="px-gutter-sm py-gutter-sm font-label text-label-sm uppercase">Set / Tur</th>
                    <th className="px-gutter-sm py-gutter-sm font-label text-label-sm uppercase">Mesafe / Rep</th>
                    <th className="px-gutter-sm py-gutter-sm font-label text-label-sm uppercase">Hedef Yük / Tempo</th>
                    <th className="px-gutter-sm py-gutter-sm font-label text-label-sm uppercase">Not / Tempo</th>
                    <th className="px-gutter-sm py-gutter-sm font-label text-label-sm uppercase">İşlem</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant">
                  {planner.manual.rows.map((r, idx) => (
                    <tr key={idx}>
                      <td className="px-gutter-sm py-gutter-sm font-mono text-mono-sm tabular-nums">
                        {idx + 1}
                      </td>
                      <td className="px-gutter-sm py-gutter-sm">
                        <input
                          type="text"
                          value={r.name}
                          onChange={(e) =>
                            setPlanner((p) => {
                              const next = [...p.manual.rows];
                              next[idx] = { ...next[idx], name: e.target.value };
                              return { ...p, manual: { ...p.manual, rows: next } };
                            })
                          }
                          className="w-full rounded border border-light-outline-variant bg-light-surface-container-low px-gutter-sm py-gutter-xs font-body text-body-sm"
                        />
                      </td>
                      <td className="px-gutter-sm py-gutter-sm">
                        <input
                          type="text"
                          value={r.sets}
                          onChange={(e) =>
                            setPlanner((p) => {
                              const next = [...p.manual.rows];
                              next[idx] = { ...next[idx], sets: e.target.value };
                              return { ...p, manual: { ...p.manual, rows: next } };
                            })
                          }
                          className="w-24 rounded border border-light-outline-variant bg-light-surface-container-low px-gutter-sm py-gutter-xs font-mono text-mono-sm"
                        />
                      </td>
                      <td className="px-gutter-sm py-gutter-sm">
                        <input
                          type="text"
                          value={r.dist}
                          onChange={(e) =>
                            setPlanner((p) => {
                              const next = [...p.manual.rows];
                              next[idx] = { ...next[idx], dist: e.target.value };
                              return { ...p, manual: { ...p.manual, rows: next } };
                            })
                          }
                          className="w-28 rounded border border-light-outline-variant bg-light-surface-container-low px-gutter-sm py-gutter-xs font-mono text-mono-sm"
                        />
                      </td>
                      <td className="px-gutter-sm py-gutter-sm">
                        <input
                          type="text"
                          value={r.load}
                          onChange={(e) =>
                            setPlanner((p) => {
                              const next = [...p.manual.rows];
                              next[idx] = { ...next[idx], load: e.target.value };
                              return { ...p, manual: { ...p.manual, rows: next } };
                            })
                          }
                          className="w-28 rounded border border-light-outline-variant bg-light-surface-container-low px-gutter-sm py-gutter-xs font-mono text-mono-sm"
                        />
                      </td>
                      <td className="px-gutter-sm py-gutter-sm">
                        <input
                          type="text"
                          value={r.note}
                          onChange={(e) =>
                            setPlanner((p) => {
                              const next = [...p.manual.rows];
                              next[idx] = { ...next[idx], note: e.target.value };
                              return { ...p, manual: { ...p.manual, rows: next } };
                            })
                          }
                          className="w-full rounded border border-light-outline-variant bg-light-surface-container-low px-gutter-sm py-gutter-xs font-body text-body-sm"
                        />
                      </td>
                      <td className="px-gutter-sm py-gutter-sm">
                        <button
                          type="button"
                          aria-label="Satırı Sil"
                          onClick={() =>
                            setPlanner((p) => {
                              const next = p.manual.rows.filter((_, i) => i !== idx);
                              return { ...p, manual: { ...p.manual, rows: next } };
                            })
                          }
                          className="inline-flex items-center justify-center w-8 h-8 rounded border border-light-outline-variant text-light-on-surface-variant hover:bg-light-error-container hover:text-light-on-error-container"
                        >
                          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                            delete
                          </span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
