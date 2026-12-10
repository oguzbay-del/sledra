import React, { useState } from 'react';
import { SafeImage } from '../../components/SafeImg';
import { useHyrox } from '../../context/HyroxContext';
import { getDivisionWeight, STATIONS } from '../../data/hyroxData';
import { HYROX_IMAGES } from '../../data/images';
import type { OfficialRace } from '../../types/hyrox';

export function RaceCalendarView() {
  const {
    races,
    activeRaceId,
    setActiveRaceId,
    addRace,
    applyRaceToPlanner,
    planner,
    setRoute,
  } = useHyrox();

  const [taperToast, setTaperToast] = useState(false);
  const [raceCardOpen, setRaceCardOpen] = useState(false);
  const [newRaceToast, setNewRaceToast] = useState(false);

  const [newName, setNewName] = useState('');
  const [newVenue, setNewVenue] = useState('');
  const [newDate, setNewDate] = useState('');
  const [newWave, setNewWave] = useState('');

  const currentRace = races.find((r) => r.id === activeRaceId) || races[0];

  const handleApplyToPlanner = () => {
    applyRaceToPlanner(currentRace);
    setTaperToast(true);
  };

  const handleAddRace = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newVenue.trim() || !newDate) return;

    const target = new Date(`${newDate}T00:00:00`);
    const days = Math.max(1, Math.ceil((target.getTime() - Date.now()) / 86400000));
    const taperDate = new Date(target.getTime() - 14 * 86400000);
    const fmtTr = (d: Date) =>
      d.toLocaleDateString('tr-TR', { day: '2-digit', month: 'short', year: 'numeric' }).toUpperCase();

    const created: OfficialRace = {
      id: `race-${Date.now()}`,
      name: newName.trim(),
      venue: newVenue.trim(),
      date: fmtTr(target),
      days,
      wave: newWave.trim() || `${planner.division} • Start Wave: 10:00`,
      phase: days <= 14 ? 'TAPER' : days <= 42 ? 'BUILD' : 'BASE',
      taper: fmtTr(taperDate),
      badge: `${newName.replace('HYROX ', '').toUpperCase()} • ${days} GÜN`,
    };

    addRace(created);
    setNewName('');
    setNewVenue('');
    setNewDate('');
    setNewWave('');
    setTaperToast(false);
    setNewRaceToast(true);
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      {/* Active Race Hero & Countdown */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
        <div className="lg:col-span-7 relative rounded-md overflow-hidden border border-light-outline-variant bg-dark-background min-h-64 flex flex-col justify-end">
          <SafeImage
            src={HYROX_IMAGES.raceArenaAmsterdam}
            alt="HYROX Amsterdam Kapalı Arena Yarış Atmosferi"
            className="absolute inset-0 w-full h-full object-cover opacity-65"
          />
          <div className="relative z-10 bg-dark-background/85 p-gutter-lg flex flex-col gap-gutter-md border-t border-dark-outline-variant">
            <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
              <div className="flex items-center gap-gutter-sm">
                <span className="px-gutter-sm py-gutter-xs rounded-sm bg-signal-yellow text-on-signal-yellow font-label text-label-sm">
                  SEÇİLİ HEDEF YARIŞ
                </span>
                <span className="font-mono text-mono-sm text-dark-on-surface-variant">
                  {currentRace.venue}
                </span>
              </div>
              <span className="px-gutter-sm py-gutter-xs rounded-sm bg-wayfinding-green text-on-wayfinding-green font-mono text-mono-sm tabular-nums">
                {currentRace.date}
              </span>
            </div>

            <div className="flex flex-wrap items-end justify-between gap-gutter-md">
              <div>
                <h2 className="font-headline text-headline-lg text-dark-on-surface">
                  {currentRace.name}
                </h2>
                <p className="font-body text-body-md text-dark-on-surface-variant">
                  {currentRace.wave}
                </p>
              </div>
              <div className="flex items-baseline gap-gutter-sm bg-dark-surface-container px-gutter-md py-gutter-sm rounded border border-dark-outline-variant">
                <span className="font-mono text-display-lg text-signal-yellow tabular-nums">
                  {currentRace.days}
                </span>
                <span className="font-label text-label-sm text-dark-on-surface-variant uppercase">
                  GÜN KALDI
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* CX Quick Flow Actions */}
        <aside className="lg:col-span-5 rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg flex flex-col justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs border-b border-light-outline-variant pb-gutter-sm">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              Otomatik Hazırlık Akışı
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Seçilen yarış tarihine göre antrenman fazları ve son 2 hafta taper planı tek tıkla güncellenir.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-gutter-md">
            <div className="p-gutter-md rounded border border-light-outline-variant bg-light-surface-container-low">
              <span className="font-label text-label-sm text-light-on-surface-variant uppercase">
                AKTİF FAZ
              </span>
              <p className="font-headline text-title-md text-wayfinding-amber mt-gutter-xs">
                {currentRace.phase}
              </p>
            </div>
            <div className="p-gutter-md rounded border border-light-outline-variant bg-light-surface-container-low">
              <span className="font-label text-label-sm text-light-on-surface-variant uppercase">
                TAPER BAŞLANGICI
              </span>
              <p className="font-mono text-mono-md text-light-on-surface tabular-nums mt-gutter-xs">
                {currentRace.taper}
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-gutter-sm">
            <button
              type="button"
              onClick={handleApplyToPlanner}
              className="w-full py-gutter-sm px-gutter-md rounded bg-signal-yellow text-on-signal-yellow font-label text-label-lg hover:bg-light-secondary-container transition-colors cursor-pointer"
            >
              Bu Yarışı Planlayıcıya &amp; Takvime Uygula
            </button>
            <div className="grid grid-cols-2 gap-gutter-sm">
              <button
                type="button"
                onClick={() => setRoute('planner')}
                className="text-center py-gutter-sm px-gutter-sm rounded border border-light-outline bg-light-surface-container-low text-light-on-surface font-label text-label-sm hover:bg-light-surface-container cursor-pointer"
              >
                Planlayıcıya Git
              </button>
              <button
                type="button"
                onClick={() => setRaceCardOpen(true)}
                className="text-center py-gutter-sm px-gutter-sm rounded bg-light-inverse-surface text-light-inverse-on-surface font-label text-label-sm hover:opacity-90 cursor-pointer"
              >
                Yarış Günü Kartı
              </button>
            </div>
            {taperToast && (
              <p className="font-label text-label-sm text-wayfinding-green text-center">
                Takvim ve son 2 hafta Taper yükü güncellendi ✓
              </p>
            )}
          </div>
        </aside>
      </section>

      {/* Bottom Split: Official Race List + 2-Week Taper Protocol */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
        <section className="lg:col-span-7 rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg flex flex-col gap-gutter-md">
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm pb-gutter-sm border-b border-light-outline-variant">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              2027 Resmi HYROX Yarışları
            </h2>
            <span className="font-mono text-mono-sm text-light-on-surface-variant">
              Avrupa &amp; Türkiye
            </span>
          </div>

          <div className="flex flex-col gap-gutter-sm">
            {races.map((r) => {
              const selected = r.id === currentRace.id;
              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => {
                    setActiveRaceId(r.id);
                    setTaperToast(false);
                  }}
                  className={`w-full text-left p-gutter-md rounded border flex flex-wrap items-center justify-between gap-gutter-sm transition-colors cursor-pointer ${
                    selected
                      ? 'border-light-primary bg-light-secondary-container'
                      : 'border-light-outline-variant bg-light-surface-container-low hover:bg-light-surface-container'
                  }`}
                >
                  <div>
                    <p className="font-headline text-title-md text-light-on-surface">{r.name}</p>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      {r.venue}
                    </p>
                  </div>
                  <div className="flex items-center gap-gutter-sm">
                    <span className="font-mono text-mono-sm text-light-on-surface tabular-nums">
                      {r.date}
                    </span>
                    <span
                      className={`px-gutter-sm py-gutter-xs rounded-sm font-label text-label-sm whitespace-nowrap shrink-0 ${
                        selected
                          ? 'bg-signal-yellow text-on-signal-yellow'
                          : 'bg-light-inverse-surface text-light-inverse-on-surface'
                      }`}
                    >
                      {selected ? 'SEÇİLİ' : `${r.days} GÜN`}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          <form
            onSubmit={handleAddRace}
            className="mt-gutter-sm pt-gutter-md border-t border-light-outline-variant grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm"
          >
            <div className="sm:col-span-2 flex items-center justify-between">
              <h3 className="font-headline text-title-md text-light-on-surface">
                Sisteme Yeni HYROX Yarışı Ekle
              </h3>
              <span className="font-label text-label-sm text-light-on-surface-variant">
                Amsterdam, Londra, Viyana vb.
              </span>
            </div>
            <input
              type="text"
              required
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Yarış Adı (Örn: HYROX Viyana 2027)"
              className="w-full rounded border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-sm font-body text-body-sm focus:border-light-primary focus:ring-2 focus:ring-signal-yellow focus:outline-none"
            />
            <input
              type="text"
              required
              value={newVenue}
              onChange={(e) => setNewVenue(e.target.value)}
              placeholder="Şehir & Salon (Örn: Messe Wien • Hall A)"
              className="w-full rounded border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-sm font-body text-body-sm focus:border-light-primary focus:ring-2 focus:ring-signal-yellow focus:outline-none"
            />
            <input
              type="date"
              required
              value={newDate}
              onChange={(e) => setNewDate(e.target.value)}
              className="w-full rounded border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-sm font-mono text-mono-sm focus:border-light-primary focus:ring-2 focus:ring-signal-yellow focus:outline-none"
            />
            <input
              type="text"
              value={newWave}
              onChange={(e) => setNewWave(e.target.value)}
              placeholder="Kategori & Wave (Örn: Men Open • 10:00)"
              className="w-full rounded border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-sm font-body text-body-sm focus:border-light-primary focus:ring-2 focus:ring-signal-yellow focus:outline-none"
            />
            <div className="sm:col-span-2 flex items-center justify-between gap-gutter-sm">
              {newRaceToast ? (
                <span className="font-label text-label-sm text-wayfinding-green">
                  Yeni yarış takvime eklendi ve seçildi ✓
                </span>
              ) : (
                <span />
              )}
              <button
                type="submit"
                className="ml-auto px-gutter-md py-gutter-sm rounded bg-light-inverse-surface text-light-inverse-on-surface font-label text-label-sm hover:opacity-90 whitespace-nowrap shrink-0 cursor-pointer"
              >
                + Yarışı Sisteme Ekle
              </button>
            </div>
          </form>
        </section>

        {/* 2-Week Taper Schedule */}
        <section className="lg:col-span-5 rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between gap-gutter-sm pb-gutter-sm border-b border-light-outline-variant">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              Son 2 Hafta Taper Planı
            </h2>
            <span className="px-gutter-sm py-gutter-xs rounded-sm bg-wayfinding-green text-on-wayfinding-green font-label text-label-sm">
              OTOMATİK
            </span>
          </div>

          <div className="flex flex-col gap-gutter-sm">
            <div className="p-gutter-md rounded border border-light-outline-variant bg-light-surface-container-low flex flex-col gap-gutter-xs">
              <div className="flex items-center justify-between">
                <span className="font-mono text-mono-sm text-wayfinding-amber font-bold">
                  T-14 GÜN • TAPER HAFTA 1
                </span>
                <span className="font-mono text-mono-sm text-light-on-surface-variant">
                  Hacim -%35
                </span>
              </div>
              <p className="font-body text-body-sm text-light-on-surface">
                İstasyon ağırlıkları korunur, toplam koşu mesafesi 28 km&apos;den 18 km&apos;ye çekilir. Kısa yarış temposu dokunuşları.
              </p>
            </div>

            <div className="p-gutter-md rounded border border-light-outline-variant bg-light-secondary-container flex flex-col gap-gutter-xs">
              <div className="flex items-center justify-between">
                <span className="font-mono text-mono-sm text-light-on-secondary-container font-bold">
                  T-7 GÜN • YARIŞ HAFTASI
                </span>
                <span className="font-mono text-mono-sm text-light-on-secondary-container">
                  Hacim -%60
                </span>
              </div>
              <p className="font-body text-body-sm text-light-on-secondary-container">
                Salı hafif 3×1 km pace, Perşembe 15 dk mobilite. Cuma 18:00&apos;den itibaren karbonhidrat yükleme + elektrolit.
              </p>
            </div>

            <div className="p-gutter-md rounded border border-light-outline-variant bg-light-surface-container-low flex flex-col gap-gutter-xs">
              <div className="flex items-center justify-between">
                <span className="font-mono text-mono-sm text-wayfinding-green font-bold">
                  T-0 • START TÜNELİ
                </span>
                <span className="font-mono text-mono-sm text-light-on-surface-variant">
                  Tam Enerji
                </span>
              </div>
              <p className="font-body text-body-sm text-light-on-surface">
                Start wave saatinden 90 dk önce salona giriş, 10 dk Zone 2 ısınma ve Roxzone giriş/çıkış kapı kontrolü.
              </p>
            </div>
          </div>
        </section>
      </div>

      {/* Pocket Race Day Card Modal */}
      {raceCardOpen && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setRaceCardOpen(false);
          }}
          className="fixed inset-0 z-50 flex items-center justify-center p-gutter-md bg-black/70"
        >
          <div className="w-full max-w-lg rounded-md border border-dark-outline bg-dark-background text-dark-on-surface shadow-2xl overflow-hidden">
            <div className="px-gutter-lg py-gutter-md bg-light-inverse-surface border-b border-dark-outline-variant flex items-center justify-between">
              <div>
                <span className="px-gutter-sm py-0.5 rounded-sm bg-signal-yellow text-on-signal-yellow font-label text-label-sm">
                  YARIŞ GÜNÜ CEP KARTI
                </span>
                <h3 className="font-headline text-headline-md text-dark-on-surface mt-1">
                  {currentRace.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setRaceCardOpen(false)}
                className="p-1 rounded hover:bg-dark-surface-container-high text-dark-on-surface cursor-pointer"
                aria-label="Kapat"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <div className="p-gutter-lg flex flex-col gap-gutter-md">
              <div className="grid grid-cols-2 gap-gutter-sm">
                <div className="p-gutter-sm rounded bg-dark-surface-container border border-dark-outline-variant">
                  <span className="font-label text-label-sm text-dark-on-surface-variant">WAVE &amp; KATEGORİ</span>
                  <p className="font-mono text-mono-sm text-signal-yellow mt-0.5">{currentRace.wave}</p>
                </div>
                <div className="p-gutter-sm rounded bg-dark-surface-container border border-dark-outline-variant">
                  <span className="font-label text-label-sm text-dark-on-surface-variant">HEDEF KOŞU / SÜRE</span>
                  <p className="font-mono text-mono-sm text-dark-on-surface mt-0.5">
                    {(planner.thresholdPace + 0.15).toFixed(2)} dk/km • {planner.targetTimeMin} dk
                  </p>
                </div>
              </div>

              <div className="rounded border border-dark-outline-variant bg-dark-surface-container p-gutter-md flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-signal-yellow uppercase">
                  Resmi Ağırlık Kontrolü ({planner.division})
                </span>
                <div className="grid grid-cols-2 gap-x-gutter-md gap-y-1 font-mono text-mono-sm">
                  {STATIONS.filter((st) => getDivisionWeight(st, planner.division) > 0).map((st) => (
                    <div key={st.id} className="flex justify-between">
                      <span className="text-dark-on-surface-variant">{st.name}:</span>
                      <span className="text-dark-on-surface">
                        {getDivisionWeight(st, planner.division)} kg
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-end gap-gutter-sm">
                <button
                  type="button"
                  onClick={() => {
                    setRaceCardOpen(false);
                    setRoute('rulebook');
                  }}
                  className="px-gutter-md py-gutter-sm rounded border border-dark-outline-variant bg-dark-surface-container text-dark-on-surface font-label text-label-sm hover:bg-dark-surface-container-high cursor-pointer"
                >
                  Kural Kitabını Aç
                </button>
                <button
                  type="button"
                  onClick={() => setRaceCardOpen(false)}
                  className="px-gutter-md py-gutter-sm rounded bg-signal-yellow text-on-signal-yellow font-label text-label-sm cursor-pointer"
                >
                  Hazırım ✓
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
