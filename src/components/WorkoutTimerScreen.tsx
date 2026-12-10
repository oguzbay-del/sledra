import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { EQUIPMENT_SWAP_RULES, IMAGE_ASSETS } from '../data/hyroxData';
import type { ScreenId } from '../types';
import { ResilientImage } from './ResilientImage';

type TimerMode = 'EMOM' | 'INTERVAL' | 'CHRONO';
type FsmState = 'IDLE' | 'STATION' | 'RUNNING' | 'PAUSED' | 'COMPLETED';

interface WorkoutTimerScreenProps {
  onStatusChange: (badge: string) => void;
  onCompleteWorkout: (rpe: number, mode: TimerMode, round: number) => void;
  onNavigate: (screen: ScreenId) => void;
}

function formatClock(sec: number): string {
  const v = Math.max(0, Math.floor(sec));
  return `${String(Math.floor(v / 60)).padStart(2, '0')}:${String(v % 60).padStart(2, '0')}`;
}

export const WorkoutTimerScreen: React.FC<WorkoutTimerScreenProps> = ({
  onStatusChange,
  onCompleteWorkout,
  onNavigate,
}) => {
  const [viewMode, setViewMode] = useState<'coached' | 'audio'>('coached');
  const [swapped, setSwapped] = useState(false);
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [mode, setMode] = useState<TimerMode>('EMOM');
  const [fsmState, setFsmState] = useState<FsmState>('IDLE');
  const [prevState, setPrevState] = useState<FsmState>('STATION');
  const [round, setRound] = useState(1);
  const [displaySec, setDisplaySec] = useState(60);
  const [rpe, setRpe] = useState(7);
  const [logged, setLogged] = useState(false);

  const blockStartRef = useRef(0);
  const pausedMsRef = useRef(0);
  const pauseStartRef = useRef(0);
  const lastCompleteRef = useRef(0);
  const lastBeepSecRef = useRef(-1);
  const lastT10Ref = useRef(false);

  const swapAlt = EQUIPMENT_SWAP_RULES.skierg;

  const beep = useCallback(
    (freq = 1200) => {
      if (!audioEnabled) return;
      try {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return;
        const ctx = new AudioCtx();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.frequency.value = freq;
        gain.gain.value = 0.08;
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.12);
      } catch {
        // AudioContext unavailable in restricted environments
      }
    },
    [audioEnabled]
  );

  const speakCue = useCallback(
    (text: string) => {
      if (!audioEnabled) return;
      try {
        if ('speechSynthesis' in window) {
          const u = new SpeechSynthesisUtterance(text);
          u.lang = 'tr-TR';
          u.rate = 1.05;
          window.speechSynthesis.speak(u);
        }
      } catch {
        // Ignore speech synthesis errors
      }
    },
    [audioEnabled]
  );

  useEffect(() => {
    onStatusChange(`${mode} • ${fsmState}`);
  }, [mode, fsmState, onStatusChange]);

  const getTarget = useCallback((m: TimerMode) => {
    return m === 'EMOM' ? 60 : m === 'INTERVAL' ? 40 : 0;
  }, []);

  useEffect(() => {
    if (fsmState === 'IDLE') {
      setDisplaySec(getTarget(mode));
      return;
    }
    if (fsmState === 'PAUSED' || fsmState === 'COMPLETED') {
      return;
    }

    const intervalId = window.setInterval(() => {
      const elapsed = Math.max(
        0,
        (performance.now() - blockStartRef.current - pausedMsRef.current) / 1000
      );
      const target = getTarget(mode);
      const disp = mode === 'CHRONO' ? elapsed : Math.max(0, target - elapsed);
      setDisplaySec(disp);

      if (mode !== 'CHRONO') {
        const rem = Math.ceil(disp);
        if (rem === 10 && !lastT10Ref.current) {
          lastT10Ref.current = true;
          speakCue('10 saniye. Sıradaki istasyon hazırlan.');
        }
        if (rem >= 1 && rem <= 3 && rem !== lastBeepSecRef.current) {
          lastBeepSecRef.current = rem;
          beep(1200);
        }
        if (disp <= 0) {
          setRound((r) => Math.min(16, r + 1));
          blockStartRef.current = performance.now();
          pausedMsRef.current = 0;
          lastBeepSecRef.current = -1;
          lastT10Ref.current = false;
          speakCue('Başla');
        }
      }
    }, 150);

    return () => window.clearInterval(intervalId);
  }, [fsmState, mode, getTarget, beep, speakCue]);

  const handleModeSwitch = (nextMode: TimerMode) => {
    setFsmState('IDLE');
    setMode(nextMode);
    setRound(1);
    pausedMsRef.current = 0;
    lastBeepSecRef.current = -1;
    lastT10Ref.current = false;
    setDisplaySec(getTarget(nextMode));
    setLogged(false);
  };

  const handleStartPause = () => {
    if (fsmState === 'IDLE' || fsmState === 'COMPLETED') {
      const nextState: FsmState = mode === 'CHRONO' ? 'RUNNING' : 'STATION';
      blockStartRef.current = performance.now();
      pausedMsRef.current = 0;
      lastBeepSecRef.current = -1;
      lastT10Ref.current = false;
      setFsmState(nextState);
      setLogged(false);
      speakCue('Başla');
    } else if (fsmState === 'PAUSED') {
      pausedMsRef.current += performance.now() - pauseStartRef.current;
      setFsmState(prevState);
    } else {
      setPrevState(fsmState);
      pauseStartRef.current = performance.now();
      setFsmState('PAUSED');
    }
  };

  const handleReset = () => {
    setFsmState('IDLE');
    setRound(1);
    pausedMsRef.current = 0;
    lastBeepSecRef.current = -1;
    lastT10Ref.current = false;
    setDisplaySec(getTarget(mode));
    setLogged(false);
  };

  const handleNextStep = () => {
    const now = performance.now();
    if (now - lastCompleteRef.current < 1500) return;
    lastCompleteRef.current = now;
    setRound((r) => Math.min(16, r + 1));
    blockStartRef.current = now;
    pausedMsRef.current = 0;
    lastBeepSecRef.current = -1;
    lastT10Ref.current = false;
    beep(980);
    speakCue('Sonraki blok başlıyor.');
  };

  const handleSwapToggle = () => {
    const next = !swapped;
    setSwapped(next);
    if (next) {
      speakCue(swapAlt.voiceCueNote);
    }
  };

  const handleComplete = () => {
    setFsmState('COMPLETED');
    setLogged(true);
    onCompleteWorkout(rpe, mode, round);
  };

  const startLabel =
    fsmState === 'IDLE' || fsmState === 'COMPLETED'
      ? 'Başlat'
      : fsmState === 'PAUSED'
      ? 'Devam Et'
      : 'Duraklat';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6">
      {/* Left Column: View Toggle + Form Card / Equipment Swap + End-of-Workout Log */}
      <div className="lg:col-span-5 flex flex-col gap-4">
        {/* 2-Mode Player Toggle */}
        <div className="grid grid-cols-2 gap-1.5 bg-light-surface-container p-1.5 rounded-md border border-light-outline-variant">
          <button
            type="button"
            onClick={() => setViewMode('coached')}
            className={`min-h-[44px] py-2 px-3 rounded font-label text-xs font-bold transition-colors ${
              viewMode === 'coached'
                ? 'bg-light-inverse-surface text-signal-yellow'
                : 'text-light-on-surface hover:bg-light-surface-container-high'
            }`}
          >
            Rehberli Form
          </button>
          <button
            type="button"
            onClick={() => setViewMode('audio')}
            className={`min-h-[44px] py-2 px-3 rounded font-label text-xs font-bold transition-colors ${
              viewMode === 'audio'
                ? 'bg-light-inverse-surface text-signal-yellow'
                : 'text-light-on-surface hover:bg-light-surface-container-high'
            }`}
          >
            Büyük Sesli Sayaç
          </button>
        </div>

        {/* Looping Form Clip & Equipment Swap */}
        {viewMode === 'coached' && (
          <div className="rounded-md overflow-hidden border border-light-outline-variant bg-light-surface-container-lowest">
            <div className="relative">
              <ResilientImage
                src={IMAGE_ASSETS.skiergRow}
                alt="SkiErg ve Row İstasyon Zamanlayıcısı"
                className="w-full h-36 lg:h-48 object-cover"
                fallbackTitle="SkiErg + RowErg İstasyonu"
              />
              <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/80 via-black/40 to-transparent pointer-events-none" />
              <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-sm bg-dark-background/90 text-wayfinding-green font-mono text-[11px] font-bold">
                FORM DÖNGÜSÜ • 6 SN
              </span>
              <span className="absolute bottom-2.5 left-2.5 right-2.5 px-2.5 py-1 rounded-sm bg-dark-background/90 text-signal-yellow font-mono text-xs font-bold truncate">
                {swapped
                  ? `İKAME: ${swapAlt.title.toUpperCase()}`
                  : 'BLOK: SKIERG + 1000M KOŞU'}
              </span>
            </div>

            <div className="p-3.5 flex flex-col gap-2 border-t border-light-outline-variant">
              <div className="flex items-center justify-between gap-2">
                <span className="font-body text-xs text-light-on-surface-variant">
                  {swapped ? swapAlt.conversionRatio : 'Ekipman: Tam Salon'}
                </span>
                <button
                  type="button"
                  onClick={handleSwapToggle}
                  className="min-h-[44px] px-3 py-2 rounded bg-signal-yellow text-on-signal-yellow font-label text-xs font-bold hover:opacity-90 transition-opacity whitespace-nowrap shrink-0"
                >
                  {swapped ? 'Orijinale Dön' : 'Ekipman Yok → İkame Et'}
                </button>
              </div>
              {swapped && (
                <p className="font-body text-xs text-wayfinding-green font-medium">
                  Form İpucu: {swapAlt.loadGuidance}
                </p>
              )}
            </div>
          </div>
        )}

        {/* Frictionless 1-Tap End-of-Workout Log */}
        <section className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-4 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className="font-label text-[11px] font-bold tracking-wider text-light-on-surface-variant">
              SÜRTÜNMESİZ SEANS KAYDI
            </span>
            {logged && (
              <span className="font-mono text-xs font-bold text-wayfinding-green">
                Kaydedildi ✓
              </span>
            )}
          </div>
          <div className="grid grid-cols-2 gap-2">
            <input
              type="number"
              min={1}
              max={10}
              value={rpe}
              onChange={(e) => {
                setRpe(Math.max(1, Math.min(10, Number(e.target.value) || 1)));
                setLogged(false);
              }}
              aria-label="RPE"
              placeholder="RPE (1-10)"
              className="min-h-[44px] rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 font-mono text-sm font-semibold tabular-nums text-light-on-surface"
            />
            <button
              type="button"
              onClick={handleComplete}
              className="min-h-[44px] py-2 px-3 rounded bg-wayfinding-green text-on-wayfinding-green font-label text-xs font-bold hover:opacity-90 transition-opacity"
            >
              Antrenmanı Tamamla ✓
            </button>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('rulebook')}
            className="text-left font-label text-xs font-semibold text-light-primary hover:underline"
          >
            İstasyon standartlarını Kural Kitabından gör →
          </button>
        </section>
      </div>

      {/* Right Column: Mode Tabs + Giant Touch Timer Card */}
      <div className="lg:col-span-7 flex flex-col gap-4">
        {/* Mode Tabs */}
        <div className="grid grid-cols-3 gap-1.5 bg-light-surface-container p-1.5 rounded-md border border-light-outline-variant">
          {(
            [
              { id: 'EMOM', label: "EMOM 16'" },
              { id: 'INTERVAL', label: '40/20 İnt.' },
              { id: 'CHRONO', label: 'Kronometre' },
            ] as { id: TimerMode; label: string }[]
          ).map((tab) => {
            const active = mode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleModeSwitch(tab.id)}
                className={`min-h-[44px] py-2 px-3 rounded font-label text-xs font-bold transition-colors ${
                  active
                    ? 'bg-signal-yellow text-on-signal-yellow'
                    : 'text-light-on-surface hover:bg-light-surface-container-high'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Giant Touch Timer Card */}
        <section className="rounded-md bg-dark-background text-dark-on-background border border-dark-outline-variant p-6 flex flex-col items-center gap-5 text-center flex-1 justify-between">
          <div className="w-full flex items-center justify-between gap-2">
            <span className="font-label text-xs font-bold text-dark-on-surface-variant">TUR</span>
            <button
              type="button"
              onClick={() => setAudioEnabled((prev) => !prev)}
              className={`min-h-[36px] inline-flex items-center gap-1.5 px-2.5 py-1 rounded font-mono text-[11px] font-bold transition-colors ${
                audioEnabled
                  ? 'bg-dark-surface-container text-wayfinding-green border border-wayfinding-green/40'
                  : 'bg-dark-surface-container text-dark-on-surface-variant border border-dark-outline-variant'
              }`}
            >
              {audioEnabled ? (
                <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <VolumeX className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span>{audioEnabled ? 'SESLİ KOÇLUK + DUCKING' : 'SES KAPALI'}</span>
            </button>
            <span className="font-mono text-sm font-bold text-signal-yellow tabular-nums">
              {String(round).padStart(2, '0')} / 16
            </span>
          </div>

          <span className="font-mono text-6xl lg:text-7xl font-extrabold text-dark-on-surface tabular-nums py-3 tracking-tight">
            {formatClock(displaySec)}
          </span>

          <div className="w-full px-3.5 py-2.5 rounded bg-dark-surface-container border border-dark-outline-variant flex items-center justify-between gap-2 text-left">
            <span className="font-label text-xs font-bold text-dark-on-surface-variant shrink-0">
              SIRADA:
            </span>
            <span className="font-mono text-xs font-semibold text-signal-yellow truncate">
              1000m Koşu • Hedef RPE 7
            </span>
          </div>

          <div className="w-full flex flex-col gap-2.5">
            <div className="w-full grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={handleStartPause}
                className="min-h-[48px] py-3 px-4 rounded bg-signal-yellow text-on-signal-yellow font-label text-sm font-bold hover:opacity-90 transition-opacity"
              >
                {startLabel}
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="min-h-[48px] py-3 px-4 rounded border border-dark-outline-variant bg-dark-surface-container text-dark-on-surface font-label text-sm font-bold hover:bg-dark-surface-container-high transition-colors"
              >
                Sıfırla
              </button>
            </div>

            <button
              type="button"
              onClick={handleNextStep}
              className="w-full min-h-[48px] py-3 px-4 rounded bg-wayfinding-green text-on-wayfinding-green font-label text-sm font-bold hover:opacity-90 transition-opacity"
            >
              Sonraki Blok →
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};
