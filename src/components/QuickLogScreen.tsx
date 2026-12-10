import React, { useState } from 'react';
import { Music } from 'lucide-react';
import { IMAGE_ASSETS } from '../data/hyroxData';
import type { QuickLogEntry } from '../types';
import { ResilientImage } from './ResilientImage';

interface QuickLogScreenProps {
  logs: QuickLogEntry[];
  onSubmitLog: (entry: Omit<QuickLogEntry, 'id' | 'createdAt'>) => void;
}

const RPE_OPTIONS = [6, 7, 8, 9, 10];

export const QuickLogScreen: React.FC<QuickLogScreenProps> = ({ logs, onSubmitLog }) => {
  const [result, setResult] = useState('102 kg • 21:10');
  const [rpe, setRpe] = useState(8);
  const [note, setNote] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!result.trim()) return;
    onSubmitLog({
      assignmentTitle: '4×25m Sled Pull + 20 dk Zone 2',
      result: result.trim(),
      rpe,
      note: note.trim(),
    });
    setSubmitted(true);
    setNote('');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6">
      {/* Left: Assignment Summary Card */}
      <div className="lg:col-span-5 flex flex-col gap-4">
        <section className="bg-light-surface-container-low border border-light-outline-variant rounded-md p-4 flex flex-col gap-2">
          <ResilientImage
            src={IMAGE_ASSETS.sledPush}
            alt="4x25m Sled Pull + Zone 2"
            className="w-full h-32 lg:h-40 object-cover rounded border border-light-outline-variant mb-1"
            fallbackTitle="4×25m Sled Pull + Zone 2"
          />
          <span className="font-label text-[11px] font-bold tracking-wider text-light-on-surface-variant">
            ANTRENÖR ATAMASI
          </span>
          <h2 className="font-headline text-xl font-bold text-light-on-surface">
            4×25m Sled Pull + 20 dk Zone 2
          </h2>
          <p className="font-body text-xs text-light-on-surface-variant">
            Hedef: 102 kg • Nabız &lt; 145 bpm
          </p>
          <a
            href="https://open.spotify.com"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-wayfinding-green text-on-wayfinding-green font-label text-xs font-bold hover:opacity-90 transition-opacity"
          >
            <Music className="w-4 h-4" aria-hidden="true" />
            <span>Spotify Antrenman Listesini Aç</span>
          </a>
        </section>

        {logs.length > 0 && (
          <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 flex flex-col gap-2">
            <h3 className="font-headline text-sm font-bold text-light-on-surface">
              Gönderilen Son Kayıtlar
            </h3>
            <div className="flex flex-col gap-2">
              {logs.slice(0, 3).map((item) => (
                <div
                  key={item.id}
                  className="p-2.5 rounded border border-light-outline-variant bg-light-surface-container-low flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <p className="font-mono text-xs font-semibold text-light-on-surface truncate">
                      {item.result}
                    </p>
                    <p className="font-body text-xs text-light-on-surface-variant truncate">
                      {item.note || item.assignmentTitle}
                    </p>
                  </div>
                  <span className="px-2 py-0.5 rounded-sm bg-signal-yellow text-on-signal-yellow font-mono text-[11px] font-bold tabular-nums shrink-0">
                    RPE {item.rpe}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Right: 15-Second Quick Form */}
      <div className="lg:col-span-7">
        <form
          onSubmit={handleSubmit}
          className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 flex flex-col gap-4"
        >
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="ql-result"
              className="font-label text-[11px] font-bold tracking-wider text-light-on-surface"
            >
              GERÇEKLEŞEN AĞIRLIK / SÜRE
            </label>
            <input
              id="ql-result"
              type="text"
              value={result}
              onChange={(e) => {
                setResult(e.target.value);
                setSubmitted(false);
              }}
              className="w-full min-h-[44px] px-3 py-2 rounded border border-light-outline bg-light-surface text-light-on-surface font-mono text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-signal-yellow"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="font-label text-[11px] font-bold tracking-wider text-light-on-surface">
              ZORLUK (RPE 1–10)
            </span>
            <div className="grid grid-cols-5 gap-2">
              {RPE_OPTIONS.map((val) => {
                const active = rpe === val;
                return (
                  <button
                    key={val}
                    type="button"
                    onClick={() => {
                      setRpe(val);
                      setSubmitted(false);
                    }}
                    className={`min-h-[44px] py-2 rounded font-mono text-sm font-bold tabular-nums border transition-colors ${
                      active
                        ? 'bg-signal-yellow text-on-signal-yellow border-light-primary'
                        : 'bg-light-surface text-light-on-surface border-light-outline hover:bg-light-surface-container-low'
                    }`}
                  >
                    {val}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="ql-note"
              className="font-label text-[11px] font-bold tracking-wider text-light-on-surface"
            >
              KISA NOT (OPSİYONEL)
            </label>
            <textarea
              id="ql-note"
              rows={3}
              value={note}
              onChange={(e) => {
                setNote(e.target.value);
                setSubmitted(false);
              }}
              placeholder="Son sette tutuş yoruldu..."
              className="w-full p-3 rounded border border-light-outline bg-light-surface text-light-on-surface font-body text-sm focus:outline-none focus:ring-2 focus:ring-signal-yellow"
            />
          </div>

          <button
            type="submit"
            className="w-full min-h-[48px] py-3 px-4 rounded bg-light-inverse-surface text-light-inverse-on-surface font-label text-sm font-bold hover:opacity-90 transition-opacity"
          >
            Kaydı Antrenöre Gönder
          </button>

          {submitted && (
            <p className="font-label text-xs font-bold text-wayfinding-green text-center">
              Kayıt antrenör paneline iletildi!
            </p>
          )}
        </form>
      </div>
    </div>
  );
};
