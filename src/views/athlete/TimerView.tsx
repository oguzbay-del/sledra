import React, { useEffect, useRef, useState } from 'react';
import { SafeImage } from '../../components/SafeImg';
import { useHyrox } from '../../context/HyroxContext';
import { EQUIPMENT_SWAPS, LEVEL_MULT } from '../../data/hyroxData';
import { HYROX_IMAGES } from '../../data/images';
import type { SessionKey } from '../../types/hyrox';

type TimerMode = 'FORTIME' | 'AMRAP' | 'EMOM' | 'TABATA';
type FsmState = 'IDLE' | 'RUNNING' | 'STATION' | 'REST' | 'PAUSED' | 'COMPLETED';

interface QueueItem {
  name: string;
  meta: string;
}

interface LapRow {
  num: number;
  station: string;
  split: number;
  total: number;
  skipped: boolean;
}

function fmtTime(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const mm = String(Math.floor(s / 60)).padStart(2, '0');
  const ss = String(s % 60).padStart(2, '0');
  return `${mm}:${ss}`;
}

export function TimerView() {
  const { planner, timerPreset, setTimerPreset, logCompletedWorkout, setRoute } = useHyrox();

  const mult = LEVEL_MULT[planner.level] || 0.65;
  const compPace = (Number(planner.thresholdPace || 5) + 0.25).toFixed(2);
  const z2Pace = (Number(planner.thresholdPace || 5) + 0.75).toFixed(2);

  const basePresets: Record<SessionKey, QueueItem[]> = {
    A: [
      { name: 'Isınma (Dinamik Mobilite)', meta: '5-8 dk • BW' },
      { name: 'Ana Koşu Bloğu (Zone 2)', meta: `36 dk • Hedef ${z2Pace} dk/km` },
      { name: 'Strides (Hızlanma)', meta: '4x100m • Kontrollü' },
      { name: 'Soğuma & Esneme', meta: '5 dk • BW' },
    ],
    B: [
      { name: 'Goblet / Front Squat', meta: '4 set • 8-10 tekrar' },
      { name: 'Romanian Deadlift (RDL)', meta: '3 set • 10 tekrar' },
      { name: 'Sled Push (#2)', meta: `4 set • 23m • ${Math.round(152 * mult)} kg` },
      { name: 'Sled Pull (#3)', meta: `4 set • 23m • ${Math.round(103 * mult)} kg` },
      { name: 'Wall Ball (#8)', meta: `3 set • 23 tekrar • ${Math.round(6 * mult)} kg` },
      { name: 'Farmers Carry (#6)', meta: `3 set • 54m • ${Math.round(24 * mult)} kg` },
    ],
    C: [
      { name: 'Tur 1: Koşu + SkiErg (#1)', meta: `900m Koşu (${compPace} dk/km) + 450m Ski` },
      { name: 'Tur 2: Koşu + Sled Push (#2)', meta: `900m Koşu + 23m Sled (${Math.round(152 * mult)} kg)` },
      { name: 'Tur 3: Koşu + Burpee Broad Jump (#4)', meta: '900m Koşu + 36m BBJ' },
      { name: 'Tur 4: Koşu + Row (#5)', meta: '900m Koşu + 450m Row' },
      { name: 'Tur 5: Koşu + Wall Ball (#8)', meta: `900m Koşu + 27 WB (${Math.round(6 * mult)} kg)` },
    ],
    D: [
      { name: 'Trap Bar Deadlift', meta: '4 set • 6-8 tekrar' },
      { name: 'Sandbag Lunge (#7)', meta: `3 set • 36m • ${Math.round(20 * mult)} kg` },
      { name: 'Farmers Carry + Dead Hang', meta: `3 set • 72m + 30 sn • ${Math.round(24 * mult)} kg` },
      { name: 'Core Circuit (Plank + Pallof)', meta: '3 tur • 40 sn iş / 20 sn dinlenme' },
    ],
    MANUEL: (planner.manual.rows || []).map((r) => ({
      name: r.name,
      meta: `${r.sets} • ${r.dist} • ${r.load}`,
    })),
  };

  const [mode, setMode] = useState<TimerMode>('FORTIME');
  const [fsmState, setFsmState] = useState<FsmState>('IDLE');
  const [prevState, setPrevState] = useState<FsmState>('RUNNING');
  const [activeStationIdx, setActiveStationIdx] = useState(0);
  const [cfg1, setCfg1] = useState(45);
  const [cfg2, setCfg2] = useState(60);
  const [cfg3, setCfg3] = useState(5);

  const [coachedPanelOpen, setCoachedPanelOpen] = useState(true);
  const [castMode, setCastMode] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [equipSwapped, setEquipSwapped] = useState(false);
  const [voiceCuePill, setVoiceCuePill] = useState('AUDIO DUCKING HAZIR');

  const [elapsedSec, setElapsedSec] = useState(0);
  const [blockElapsedSec, setBlockElapsedSec] = useState(0);
  const [laps, setLaps] = useState<LapRow[]>([]);

  const [summaryOpen, setSummaryOpen] = useState(false);
  const [finishRpe, setFinishRpe] = useState(7);
  const [summaryNote, setSummaryNote] = useState('');
  const [finishToast, setFinishToast] = useState(false);

  const sessionStartRef = useRef(0);
  const blockStartRef = useRef(0);
  const totalPausedRef = useRef(0);
  const blockPausedRef = useRef(0);
  const pauseStartRef = useRef(0);
  const lastCompleteRef = useRef(0);
  const lastBeepSecRef = useRef(-1);
  const lastT10FiredRef = useRef(false);

  const applySwapIfActive = (name: string): string => {
    if (!equipSwapped) return name;
    return name
      .replace(/SkiErg/gi, EQUIPMENT_SWAPS.skierg.title)
      .replace(/Sled Push/gi, EQUIPMENT_SWAPS.sled_push.title)
      .replace(/Sled Pull/gi, EQUIPMENT_SWAPS.sled_pull.title)
      .replace(/Row/gi, EQUIPMENT_SWAPS.rowerg.title)
      .replace(/Wall Ball/gi, EQUIPMENT_SWAPS.wall_ball.title);
  };

  const queueList: QueueItem[] = (basePresets[timerPreset] || []).map((item) => ({
    ...item,
    name: applySwapIfActive(item.name),
  }));

  const currentBlock = queueList[activeStationIdx] || { name: 'Serbest Antrenman', meta: 'Özel Tempo' };
  const nextBlock = queueList[activeStationIdx + 1];

  const beep = (freq = 1200) => {
    if (!soundEnabled) return;
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.value = 0.08;
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.14);
    } catch {
      // ignore audio context failures
    }
  };

  const speakCue = (text: string) => {
    setVoiceCuePill('AUDIO DUCKING AKTİF');
    if (!soundEnabled) {
      window.setTimeout(() => setVoiceCuePill('AUDIO DUCKING HAZIR'), 1400);
      return;
    }
    try {
      if (typeof window.speechSynthesis !== 'undefined') {
        const utter = new SpeechSynthesisUtterance(text);
        utter.lang = 'tr-TR';
        utter.rate = 1.05;
        utter.onend = () => setVoiceCuePill('AUDIO DUCKING HAZIR');
        window.speechSynthesis.speak(utter);
      } else {
        setTimeout(() => setVoiceCuePill('AUDIO DUCKING HAZIR'), 1500);
      }
    } catch {
      setVoiceCuePill('AUDIO DUCKING HAZIR');
    }
  };

  const handleModeSelect = (nextMode: TimerMode) => {
    setFsmState('IDLE');
    setMode(nextMode);
    setElapsedSec(0);
    setBlockElapsedSec(0);
    if (nextMode === 'FORTIME') {
      setCfg1(45);
      setCfg2(60);
      setCfg3(queueList.length || 5);
    } else if (nextMode === 'AMRAP') {
      setCfg1(20);
      setCfg2(10);
      setCfg3(6);
    } else if (nextMode === 'EMOM') {
      setCfg1(60);
      setCfg2(0);
      setCfg3(12);
    } else {
      setCfg1(40);
      setCfg2(20);
      setCfg3(8);
    }
  };

  const isRunning = fsmState === 'RUNNING' || fsmState === 'STATION' || fsmState === 'REST';

  useEffect(() => {
    if (!isRunning) return;
    const id = window.setInterval(() => {
      const now = performance.now();
      const totalEl = Math.max(0, (now - sessionStartRef.current - totalPausedRef.current) / 1000);
      const blockEl = Math.max(0, (now - blockStartRef.current - blockPausedRef.current) / 1000);
      setElapsedSec(totalEl);
      setBlockElapsedSec(blockEl);

      if (mode === 'AMRAP' && totalEl >= cfg1 * 60) {
        setFsmState('COMPLETED');
      } else if (mode === 'EMOM' || mode === 'TABATA') {
        const v1 = Math.max(1, cfg1);
        const v2 = Math.max(0, cfg2);
        const v3 = Math.max(1, cfg3);
        const cycle = v1 + v2;
        const total = cycle * v3;
        const inCycle = totalEl % cycle;
        const isWork = inCycle < v1;
        const rem = totalEl >= total ? 0 : isWork ? v1 - inCycle : cycle - inCycle;
        const remCeil = Math.ceil(rem);
        if (!isWork && remCeil === 10 && !lastT10FiredRef.current) {
          lastT10FiredRef.current = true;
          speakCue(`10 saniye. Sıradaki istasyon: ${nextBlock ? nextBlock.name : currentBlock.name}`);
        }
        if (remCeil >= 1 && remCeil <= 3 && remCeil !== lastBeepSecRef.current) {
          lastBeepSecRef.current = remCeil;
          beep(1200);
        }
        if (isWork) lastT10FiredRef.current = false;

        if (totalEl >= total && total > 0) {
          setFsmState('COMPLETED');
        } else {
          setFsmState(isWork ? 'STATION' : 'REST');
        }
      }
    }, 150);
    return () => window.clearInterval(id);
  }, [isRunning, mode, cfg1, cfg2, cfg3, currentBlock.name, nextBlock]);

  const handleStartOrPause = () => {
    const now = performance.now();
    if (fsmState === 'IDLE' || fsmState === 'COMPLETED') {
      sessionStartRef.current = now;
      blockStartRef.current = now;
      totalPausedRef.current = 0;
      blockPausedRef.current = 0;
      setElapsedSec(0);
      setBlockElapsedSec(0);
      setFsmState(activeStationIdx === 0 ? 'RUNNING' : 'STATION');
      beep(1200);
      speakCue('Blok 1 başlıyor.');
    } else if (fsmState === 'PAUSED') {
      const delta = now - pauseStartRef.current;
      totalPausedRef.current += delta;
      blockPausedRef.current += delta;
      setFsmState(prevState);
    } else {
      setPrevState(fsmState);
      pauseStartRef.current = now;
      setFsmState('PAUSED');
    }
  };

  const openCompleteSummary = () => {
    setFsmState('COMPLETED');
    setSummaryOpen(true);
    speakCue('Tebrikler, antrenman tamamlandı. Özet ekranı hazır.');
  };

  const advanceBlock = (skipped: boolean) => {
    const now = performance.now();
    if (!skipped && now - lastCompleteRef.current < 1200) return;
    lastCompleteRef.current = now;

    const totalSec = fsmState === 'IDLE' ? 0 : elapsedSec;
    const splitSec = fsmState === 'IDLE' ? 0 : blockElapsedSec;

    setLaps((prev) => [
      {
        num: prev.length + 1,
        station: currentBlock.name,
        split: splitSec,
        total: totalSec,
        skipped,
      },
      ...prev,
    ]);

    if (activeStationIdx < queueList.length - 1) {
      const nextIdx = activeStationIdx + 1;
      setActiveStationIdx(nextIdx);
      blockStartRef.current = now;
      blockPausedRef.current = 0;
      setBlockElapsedSec(0);
      setFsmState(nextIdx % 2 === 0 ? 'RUNNING' : 'STATION');
      beep(980);
      speakCue(`Sıradaki blok: ${queueList[nextIdx].name}`);
    } else {
      openCompleteSummary();
    }
  };

  const resetTimer = () => {
    setFsmState('IDLE');
    setElapsedSec(0);
    setBlockElapsedSec(0);
    setActiveStationIdx(0);
    totalPausedRef.current = 0;
    blockPausedRef.current = 0;
  };

  let displayClock = '00:00';
  let progressPct = 0;
  let roundCounterText = `İstasyon ${Math.min(activeStationIdx + 1, Math.max(1, queueList.length))} / ${Math.max(1, queueList.length)}`;

  const v1 = Math.max(1, cfg1);
  const v2 = Math.max(0, cfg2);
  const v3 = Math.max(1, cfg3);

  if (mode === 'FORTIME') {
    displayClock = fmtTime(blockElapsedSec);
    progressPct = Math.min(100, (elapsedSec / (v1 * 60)) * 100);
  } else if (mode === 'AMRAP') {
    const total = v1 * 60;
    const rem = Math.max(0, total - elapsedSec);
    displayClock = fmtTime(rem);
    progressPct = Math.min(100, (elapsedSec / total) * 100);
    roundCounterText = `Tur ${laps.length + 1} / ${v3}`;
  } else {
    const cycle = v1 + v2;
    const total = cycle * v3;
    const roundIdx = Math.min(v3, Math.floor(elapsedSec / cycle) + 1);
    const inCycle = elapsedSec % cycle;
    const isWork = inCycle < v1;
    const rem = elapsedSec >= total ? 0 : isWork ? v1 - inCycle : cycle - inCycle;
    displayClock = fmtTime(rem);
    progressPct = Math.min(100, (inCycle / cycle) * 100);
    roundCounterText = `Tur ${roundIdx} / ${v3}`;
  }

  const phasePillClass =
    fsmState === 'PAUSED' || fsmState === 'REST'
      ? 'bg-wayfinding-amber text-on-wayfinding-amber'
      : fsmState === 'COMPLETED'
      ? 'bg-light-tertiary text-light-on-tertiary'
      : isRunning
      ? 'bg-wayfinding-green text-on-wayfinding-green'
      : 'bg-signal-yellow text-on-signal-yellow';

  const modeLabels =
    mode === 'FORTIME'
      ? { sub: 'FOR TIME • TARGET-DRIVEN FSM', c1: 'Süre Sınırı (dk)', c2: 'Geçiş Uyarısı (sn)', c3: 'Hedef Tur' }
      : mode === 'AMRAP'
      ? { sub: 'AMRAP • TIME-DRIVEN FSM', c1: 'Toplam Süre (dk)', c2: 'Son Uyarı (sn)', c3: 'Hedef Tur' }
      : mode === 'EMOM'
      ? { sub: 'EMOM • TIME-DRIVEN FSM', c1: 'Tur Süresi (sn)', c2: 'Dinlenme (sn)', c3: 'Toplam Dakika' }
      : { sub: 'İNTERVAL / TABATA • FSM', c1: 'Çalışma (sn)', c2: 'Dinlenme (sn)', c3: 'Toplam Tur' };

  const effectiveTotalSec = Math.round(elapsedSec) || 1845;
  const kcal = Math.round(Math.max(1, Math.round(effectiveTotalSec / 60)) * 11.4);

  return (
    <div className="flex flex-col gap-gutter-lg">
      {/* Banner + Session Preset Picker */}
      <div className="flex flex-col gap-gutter-md">
        <div className="flex flex-wrap items-center justify-between gap-gutter-md bg-light-surface-container-lowest border border-light-outline-variant rounded-md px-gutter-lg py-gutter-sm">
          <div className="flex items-center gap-gutter-sm">
            <span className="px-gutter-sm py-gutter-xs rounded-sm bg-signal-yellow text-on-signal-yellow font-label text-label-sm">
              AKTİF SEANS
            </span>
            <span className="font-body text-body-sm text-light-on-surface-variant">
              Kronometreyi planladığın seans akışına göre otomatik yükle
            </span>
          </div>
          <label className="flex items-center gap-gutter-xs">
            <span className="font-label text-label-sm text-light-on-surface-variant uppercase">
              Seans:
            </span>
            <select
              value={timerPreset}
              onChange={(e) => {
                setTimerPreset(e.target.value as SessionKey);
                setActiveStationIdx(0);
              }}
              className="rounded border border-light-outline-variant bg-light-surface-container-low px-gutter-sm py-gutter-xs font-label text-label-sm text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-signal-yellow focus:outline-none"
            >
              <option value="C">SEANS C (Compromised Run)</option>
              <option value="B">SEANS B (Güç + İstasyon)</option>
              <option value="D">SEANS D (Güç + Grip)</option>
              <option value="A">SEANS A (Koşu Zone 2)</option>
              <option value="MANUEL">MANUEL (Özel Antrenman)</option>
            </select>
          </label>
        </div>

        <SafeImage
          src={HYROX_IMAGES.stationSkiergRow}
          alt="SkiErg ve Row İstasyonu"
          className="w-full h-28 object-cover rounded-md border border-light-outline-variant"
        />
      </div>

      {/* Mode Selector Bar */}
      <div className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-sm flex flex-wrap items-center justify-between gap-gutter-md">
        <div role="tablist" aria-label="Zamanlayıcı Modları" className="grid grid-cols-2 sm:grid-cols-4 gap-gutter-xs flex-1">
          {(
            [
              { id: 'FORTIME', icon: 'timer', label: 'For Time' },
              { id: 'AMRAP', icon: 'hourglass_bottom', label: 'AMRAP / Sayaç' },
              { id: 'EMOM', icon: 'repeat', label: 'EMOM' },
              { id: 'TABATA', icon: 'bolt', label: 'İnterval / Tabata' },
            ] as const
          ).map((m) => {
            const active = mode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleModeSelect(m.id)}
                className={
                  active
                    ? 'inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm rounded bg-signal-yellow text-on-signal-yellow font-label text-label-lg transition-colors whitespace-nowrap shrink-0'
                    : 'inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm rounded text-light-on-surface-variant hover:bg-light-surface-container font-label text-label-lg transition-colors whitespace-nowrap shrink-0'
                }
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  {m.icon}
                </span>
                <span>{m.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-gutter-sm">
          <div className="inline-flex rounded border border-light-outline-variant bg-light-surface-container-low p-0.5">
            <button
              type="button"
              onClick={() => setCoachedPanelOpen(true)}
              className={
                coachedPanelOpen
                  ? 'px-gutter-sm py-gutter-xs rounded bg-light-inverse-surface text-signal-yellow font-label text-label-sm whitespace-nowrap'
                  : 'px-gutter-sm py-gutter-xs rounded text-light-on-surface font-label text-label-sm whitespace-nowrap'
              }
            >
              Rehberli Form
            </button>
            <button
              type="button"
              onClick={() => setCoachedPanelOpen(false)}
              className={
                !coachedPanelOpen
                  ? 'px-gutter-sm py-gutter-xs rounded bg-light-inverse-surface text-signal-yellow font-label text-label-sm whitespace-nowrap'
                  : 'px-gutter-sm py-gutter-xs rounded text-light-on-surface font-label text-label-sm whitespace-nowrap'
              }
            >
              Büyük Sesli Sayaç
            </button>
          </div>

          <button
            type="button"
            onClick={() => setCastMode((c) => !c)}
            className={
              castMode
                ? 'inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded bg-signal-yellow text-on-signal-yellow font-label text-label-sm whitespace-nowrap'
                : 'inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded border border-light-outline-variant bg-light-surface-container-low text-light-on-surface font-label text-label-sm hover:bg-signal-yellow hover:text-on-signal-yellow whitespace-nowrap'
            }
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              cast
            </span>
            <span>Büyük Ekran</span>
          </button>

          <label className="inline-flex items-center gap-gutter-xs px-gutter-sm cursor-pointer">
            <input
              type="checkbox"
              checked={soundEnabled}
              onChange={(e) => setSoundEnabled(e.target.checked)}
              className="rounded border-light-outline-variant text-light-primary focus:ring-signal-yellow"
            />
            <span className="font-label text-label-sm text-light-on-surface whitespace-nowrap">
              Sesli Koçluk
            </span>
          </label>
        </div>
      </div>

      {/* Main Split: Clock + Station Queue */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
        <section className="lg:col-span-7 rounded-md bg-dark-background text-dark-on-background border border-dark-outline-variant p-gutter-lg flex flex-col gap-gutter-lg">
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm pb-gutter-md border-b border-dark-outline-variant">
            <div className="flex flex-wrap items-center gap-gutter-sm">
              <span className={`px-gutter-md py-gutter-xs rounded-full font-label text-label-sm uppercase ${phasePillClass}`}>
                {fsmState}
              </span>
              <span className="font-mono text-mono-sm text-dark-on-surface-variant">
                {modeLabels.sub}
              </span>
              <span className="px-gutter-sm py-gutter-xs rounded bg-dark-surface-container border border-dark-outline-variant font-mono text-mono-sm text-wayfinding-green">
                {voiceCuePill}
              </span>
            </div>
            <div className="px-gutter-sm py-gutter-xs rounded bg-dark-surface-container border border-dark-outline-variant font-mono text-mono-sm text-dark-on-surface tabular-nums">
              {roundCounterText}
            </div>
          </div>

          {coachedPanelOpen && (
            <div className="rounded-md border border-dark-outline-variant bg-dark-surface-container overflow-hidden grid grid-cols-1 sm:grid-cols-12 items-center">
              <div className="sm:col-span-5 relative h-32">
                <SafeImage
                  src={HYROX_IMAGES.stationSkiergRow}
                  alt="İstasyon Form Döngüsü"
                  className="w-full h-full object-cover"
                />
                <span className="absolute top-2 left-2 px-gutter-xs py-0.5 rounded-sm bg-dark-background/85 text-wayfinding-green font-mono text-mono-sm">
                  6 SN FORM DÖNGÜSÜ
                </span>
              </div>
              <div className="sm:col-span-7 p-gutter-md flex flex-col gap-gutter-xs">
                <div className="flex items-center justify-between gap-gutter-xs">
                  <span className="font-label text-label-sm text-signal-yellow uppercase">
                    Teknik İpucu
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      const next = !equipSwapped;
                      setEquipSwapped(next);
                      if (next) speakCue(EQUIPMENT_SWAPS.skierg.voice_cue_note);
                    }}
                    className="px-gutter-sm py-0.5 rounded bg-signal-yellow text-on-signal-yellow font-label text-label-sm hover:opacity-90 whitespace-nowrap"
                  >
                    {equipSwapped ? 'Orijinal Ekipmana Dön' : 'Ekipman Yok → İkame Et'}
                  </button>
                </div>
                <p className="font-body text-body-sm text-dark-on-surface">
                  {equipSwapped
                    ? `${EQUIPMENT_SWAPS.skierg.conversion_ratio} • ${EQUIPMENT_SWAPS.skierg.load_guidance}`
                    : 'Kalçadan kuvvet al, kolları kilitlemeden ritmik çekiş yap.'}
                </p>
                <span className="font-mono text-mono-sm text-dark-on-surface-variant">
                  {equipSwapped
                    ? 'Ekipman İkamesi Aktif (12H Şema Kuralları)'
                    : 'Ekipman: Tam Donanımlı Salon'}
                </span>
              </div>
            </div>
          )}

          {/* Clock Display */}
          <div className="py-gutter-lg flex flex-col items-center justify-center gap-gutter-md bg-dark-surface-container-low rounded-md border border-dark-outline-variant px-gutter-md">
            <span className="font-headline text-headline-md text-signal-yellow text-center text-balance">
              {currentBlock.name}
            </span>
            <div
              className="font-mono text-dark-on-surface tabular-nums tracking-tight font-extrabold"
              style={{ fontSize: castMode ? '104px' : '72px', lineHeight: 1.05 }}
            >
              {displayClock}
            </div>
            <div className="w-full max-w-md flex flex-col gap-gutter-xs">
              <div className="w-full h-3 rounded-full bg-dark-surface-container-highest overflow-hidden">
                <div
                  className="h-full bg-signal-yellow transition-all duration-state-change"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
              <div className="flex items-center justify-between font-mono text-mono-sm text-dark-on-surface-variant tabular-nums">
                <span>{currentBlock.meta}</span>
                <span>Toplam: {fmtTime(elapsedSec)}</span>
              </div>
            </div>
            <div className="w-full max-w-md px-gutter-md py-gutter-xs rounded bg-dark-surface-container border border-dark-outline-variant flex items-center justify-between gap-gutter-sm">
              <span className="font-label text-label-sm text-dark-on-surface-variant uppercase">
                Sırada:
              </span>
              <span className="font-mono text-mono-sm text-signal-yellow truncate">
                {nextBlock ? `${nextBlock.name} • Hedef RPE 7` : 'Son Blok • Seans Özeti & Toparlanma'}
              </span>
            </div>
          </div>

          {/* Mode Config Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md bg-dark-surface-container p-gutter-md rounded border border-dark-outline-variant">
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-dark-on-surface-variant uppercase">
                {modeLabels.c1}
              </span>
              <input
                type="number"
                min={1}
                max={120}
                value={cfg1}
                onChange={(e) => setCfg1(Number(e.target.value) || 1)}
                className="w-full rounded border border-dark-outline-variant bg-dark-surface-container-high px-gutter-sm py-gutter-xs font-mono text-mono-md text-dark-on-surface tabular-nums focus:border-signal-yellow focus:ring-2 focus:ring-signal-yellow focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-dark-on-surface-variant uppercase">
                {modeLabels.c2}
              </span>
              <input
                type="number"
                min={0}
                max={300}
                value={cfg2}
                onChange={(e) => setCfg2(Number(e.target.value) || 0)}
                className="w-full rounded border border-dark-outline-variant bg-dark-surface-container-high px-gutter-sm py-gutter-xs font-mono text-mono-md text-dark-on-surface tabular-nums focus:border-signal-yellow focus:ring-2 focus:ring-signal-yellow focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-dark-on-surface-variant uppercase">
                {modeLabels.c3}
              </span>
              <input
                type="number"
                min={1}
                max={40}
                value={cfg3}
                onChange={(e) => setCfg3(Number(e.target.value) || 1)}
                className="w-full rounded border border-dark-outline-variant bg-dark-surface-container-high px-gutter-sm py-gutter-xs font-mono text-mono-md text-dark-on-surface tabular-nums focus:border-signal-yellow focus:ring-2 focus:ring-signal-yellow focus:outline-none"
              />
            </label>
          </div>

          {/* Controls */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-sm">
            <button
              type="button"
              onClick={handleStartOrPause}
              className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-md rounded bg-signal-yellow text-on-signal-yellow font-label text-label-lg hover:bg-light-secondary-container transition-colors"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                {isRunning ? 'pause' : 'play_arrow'}
              </span>
              <span>{isRunning ? 'Duraklat' : fsmState === 'PAUSED' ? 'Devam Et' : 'Başlat'}</span>
            </button>

            <button
              type="button"
              onClick={() => advanceBlock(false)}
              className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-md rounded bg-wayfinding-green text-on-wayfinding-green font-label text-label-lg hover:opacity-90 transition-opacity"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                skip_next
              </span>
              <span>Sonraki Blok →</span>
            </button>

            <button
              type="button"
              onClick={resetTimer}
              className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-md rounded border border-dark-outline-variant bg-dark-surface-container-high text-dark-on-surface font-label text-label-lg hover:bg-dark-surface-container-highest transition-colors"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                restart_alt
              </span>
              <span>Sıfırla</span>
            </button>
          </div>

          {fsmState === 'PAUSED' && (
            <div className="rounded border border-signal-yellow bg-dark-surface-container p-gutter-sm flex flex-wrap items-center justify-between gap-gutter-sm">
              <span className="font-label text-label-sm text-signal-yellow uppercase">
                DURAKLATILDI (PAUSED)
              </span>
              <div className="flex flex-wrap items-center gap-gutter-xs">
                <button
                  type="button"
                  onClick={handleStartOrPause}
                  className="px-gutter-sm py-gutter-xs rounded bg-wayfinding-green text-on-wayfinding-green font-label text-label-sm"
                >
                  Devam Et
                </button>
                <button
                  type="button"
                  onClick={() => advanceBlock(true)}
                  className="px-gutter-sm py-gutter-xs rounded bg-signal-yellow text-on-signal-yellow font-label text-label-sm"
                >
                  Bloğu Atla
                </button>
                <button
                  type="button"
                  onClick={openCompleteSummary}
                  className="px-gutter-sm py-gutter-xs rounded bg-light-error text-light-on-error font-label text-label-sm"
                >
                  Antrenmanı Bitir
                </button>
              </div>
            </div>
          )}

          {/* End-of-Workout Trigger */}
          <div className="rounded border border-dark-outline-variant bg-dark-surface-container p-gutter-md flex flex-wrap items-center justify-between gap-gutter-sm">
            <div className="flex items-center gap-gutter-sm">
              <span className="font-label text-label-sm text-signal-yellow uppercase">Seans Sonu:</span>
              <label className="inline-flex items-center gap-gutter-xs">
                <span className="font-label text-label-sm text-dark-on-surface-variant">RPE (1–10)</span>
                <input
                  type="number"
                  min={1}
                  max={10}
                  value={finishRpe}
                  onChange={(e) => setFinishRpe(Math.max(1, Math.min(10, Number(e.target.value) || 7)))}
                  className="w-16 rounded border border-dark-outline-variant bg-dark-surface-container-high px-gutter-xs py-1 font-mono text-mono-sm text-dark-on-surface tabular-nums"
                />
              </label>
              {finishToast && (
                <span className="font-mono text-mono-sm text-wayfinding-green">Takvime işlendi ✓</span>
              )}
            </div>
            <button
              type="button"
              onClick={openCompleteSummary}
              className="px-gutter-md py-gutter-sm rounded bg-wayfinding-green text-on-wayfinding-green font-label text-label-lg hover:opacity-90"
            >
              Antrenmanı Tamamla &amp; Özet →
            </button>
          </div>
        </section>

        {/* Right: Station Queue + Lap Log */}
        <aside className="lg:col-span-5 flex flex-col gap-gutter-lg">
          <article className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest overflow-hidden">
            <header className="px-gutter-lg py-gutter-md bg-light-surface-container-low border-b border-light-outline-variant flex items-center justify-between gap-gutter-sm">
              <div className="flex items-center gap-gutter-sm">
                <span className="px-gutter-sm py-gutter-xs rounded-sm bg-signal-yellow text-on-signal-yellow font-label text-label-sm">
                  AKIŞ
                </span>
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  İstasyon Sırası
                </h2>
              </div>
              <span className="font-mono text-mono-sm text-light-on-surface-variant">
                {queueList.length} Blok
              </span>
            </header>
            <ul className="divide-y divide-light-outline-variant">
              {queueList.map((item, idx) => {
                const isActive = idx === activeStationIdx;
                const isDone = idx < activeStationIdx;
                return (
                  <li
                    key={`${item.name}-${idx}`}
                    onClick={() => {
                      setActiveStationIdx(idx);
                      blockStartRef.current = performance.now();
                      blockPausedRef.current = 0;
                      setBlockElapsedSec(0);
                    }}
                    className={`cursor-pointer px-gutter-lg py-gutter-md flex items-center justify-between gap-gutter-md transition-colors ${
                      isActive ? 'bg-light-secondary-container' : 'hover:bg-light-surface-container-low'
                    }`}
                  >
                    <div className="flex items-center gap-gutter-md">
                      <span
                        className={`w-7 h-7 rounded-sm flex items-center justify-center font-mono text-mono-sm font-bold shrink-0 ${
                          isActive
                            ? 'bg-signal-yellow text-on-signal-yellow'
                            : isDone
                            ? 'bg-wayfinding-green text-on-wayfinding-green'
                            : 'bg-light-surface-container text-light-on-surface-variant'
                        }`}
                      >
                        {isDone ? '✓' : idx + 1}
                      </span>
                      <div>
                        <p className="font-title text-title-md text-light-on-surface">{item.name}</p>
                        <p className="font-body text-body-sm text-light-on-surface-variant">{item.meta}</p>
                      </div>
                    </div>
                    {isActive && (
                      <span className="px-gutter-sm py-gutter-xs rounded-full bg-light-inverse-surface text-signal-yellow font-label text-label-sm">
                        AKTİF
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
          </article>

          <article className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest overflow-hidden">
            <header className="px-gutter-lg py-gutter-md bg-light-surface-container-low border-b border-light-outline-variant flex items-center justify-between gap-gutter-sm">
              <h2 className="font-headline text-headline-md text-light-on-surface">
                Geçiş &amp; Tur Kayıtları
              </h2>
              <button
                type="button"
                onClick={() => setLaps([])}
                className="px-gutter-sm py-gutter-xs rounded border border-light-outline-variant bg-light-surface-container-lowest font-label text-label-sm text-light-on-surface-variant hover:bg-light-surface-container"
              >
                Temizle
              </button>
            </header>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-light-inverse-surface text-light-inverse-on-surface">
                  <tr>
                    <th className="px-gutter-md py-gutter-sm font-label text-label-sm uppercase">Tur</th>
                    <th className="px-gutter-md py-gutter-sm font-label text-label-sm uppercase">İstasyon</th>
                    <th className="px-gutter-md py-gutter-sm font-label text-label-sm uppercase">Bölüm</th>
                    <th className="px-gutter-md py-gutter-sm font-label text-label-sm uppercase">Toplam</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant font-mono text-mono-sm">
                  {laps.length === 0 ? (
                    <tr>
                      <td
                        colSpan={4}
                        className="px-gutter-md py-gutter-md text-center font-body text-body-sm text-light-on-surface-variant"
                      >
                        Henüz tur kaydı yok. Antrenman sırasında &quot;Sonraki Blok →&quot; butonuna basın.
                      </td>
                    </tr>
                  ) : (
                    laps.map((l) => (
                      <tr key={l.num} className="hover:bg-light-surface-container-low">
                        <td className="px-gutter-md py-gutter-sm tabular-nums">#{l.num}</td>
                        <td className="px-gutter-md py-gutter-sm font-body text-body-sm text-light-on-surface">
                          {l.station}
                          {l.skipped ? ' (Atlandı)' : ''}
                        </td>
                        <td className="px-gutter-md py-gutter-sm text-wayfinding-green tabular-nums">
                          {fmtTime(l.split)}
                        </td>
                        <td className="px-gutter-md py-gutter-sm text-light-on-surface tabular-nums">
                          {fmtTime(l.total)}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </article>
        </aside>
      </div>

      {/* Session Summary Modal */}
      {summaryOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-dark-background/80 flex items-center justify-center p-gutter-md"
        >
          <section className="w-full max-w-2xl rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between border-b border-light-outline-variant pb-gutter-sm">
              <div>
                <span className="px-gutter-sm py-0.5 rounded-sm bg-wayfinding-green text-on-wayfinding-green font-label text-label-sm">
                  SEANS TAMAMLANDI
                </span>
                <h2 className="font-headline text-headline-md text-light-on-surface mt-gutter-xs">
                  Antrenman Özeti &amp; Kayıt
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSummaryOpen(false)}
                className="px-gutter-sm py-gutter-xs rounded border border-light-outline-variant font-label text-label-sm"
              >
                Kapat
              </button>
            </div>

            <div className="grid grid-cols-3 gap-gutter-sm">
              <div className="p-gutter-md rounded bg-light-inverse-surface text-light-inverse-on-surface">
                <span className="font-label text-label-sm text-light-outline-variant uppercase block">
                  Toplam Süre
                </span>
                <span className="font-mono text-headline-md text-signal-yellow tabular-nums">
                  {fmtTime(effectiveTotalSec)}
                </span>
              </div>
              <div className="p-gutter-md rounded border border-light-outline-variant bg-light-surface-container-low">
                <span className="font-label text-label-sm text-light-on-surface-variant uppercase block">
                  Tamamlanan Blok
                </span>
                <span className="font-mono text-headline-md text-light-on-surface tabular-nums">
                  {Math.max(1, activeStationIdx + 1)} / {queueList.length}
                </span>
              </div>
              <div className="p-gutter-md rounded border border-light-outline-variant bg-light-surface-container-low">
                <span className="font-label text-label-sm text-light-on-surface-variant uppercase block">
                  Tahmini Kalori
                </span>
                <span className="font-mono text-headline-md text-wayfinding-green tabular-nums">
                  {kcal} kcal
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-gutter-xs max-h-48 overflow-y-auto">
              {queueList.map((it, idx) => (
                <div
                  key={idx}
                  className="p-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-low flex items-center justify-between gap-gutter-sm"
                >
                  <div>
                    <span className="font-title text-title-md text-light-on-surface block">
                      {idx + 1}. {it.name}
                    </span>
                    <span className="font-body text-body-sm text-light-on-surface-variant">
                      {it.meta}
                    </span>
                  </div>
                  <span className="px-gutter-sm py-0.5 rounded bg-wayfinding-green text-on-wayfinding-green font-mono text-mono-sm">
                    ✓
                  </span>
                </div>
              ))}
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-light-on-surface-variant uppercase">
                Algılanan Zorluk (RPE 1–10)
              </span>
              <div className="grid grid-cols-5 sm:grid-cols-10 gap-gutter-xs">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((val) => {
                  const active = finishRpe === val;
                  return (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setFinishRpe(val)}
                      className={
                        active
                          ? 'py-gutter-xs rounded bg-signal-yellow text-on-signal-yellow font-mono text-mono-sm font-bold'
                          : 'py-gutter-xs rounded border border-light-outline-variant bg-light-surface-container-low text-light-on-surface font-mono text-mono-sm'
                      }
                    >
                      {val}
                    </button>
                  );
                })}
              </div>
              <input
                type="text"
                value={summaryNote}
                onChange={(e) => setSummaryNote(e.target.value)}
                placeholder="Opsiyonel Sled / Wall Ball / Koşu notu..."
                className="mt-gutter-xs w-full rounded border border-light-outline-variant bg-light-surface-container-low px-gutter-sm py-gutter-xs font-body text-body-sm"
              />
            </div>

            <button
              type="button"
              onClick={() => {
                logCompletedWorkout(timerPreset, effectiveTotalSec, finishRpe, summaryNote);
                setFinishToast(true);
                setSummaryOpen(false);
                setRoute('calendar');
              }}
              className="w-full py-gutter-md rounded bg-wayfinding-green text-on-wayfinding-green font-label text-label-lg hover:opacity-90"
            >
              Kaydet &amp; Takvime Dön ✓
            </button>
          </section>
        </div>
      )}
    </div>
  );
}
