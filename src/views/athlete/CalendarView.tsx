import React, { useState } from 'react';
import { SafeImage } from '../../components/SafeImg';
import { useHyrox } from '../../context/HyroxContext';
import { EQUIPMENT_SWAPS, GORUCK_WEEK, SCHIPHOL_PATTERNS } from '../../data/hyroxData';
import { HYROX_IMAGES } from '../../data/images';
import type { CalendarPlanType, SessionKey } from '../../types/hyrox';

const DAYS_TR = ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar'];

function fmtDate(baseStr: string, offsetDays: number): string {
  const d = new Date(`${baseStr}T00:00:00`);
  if (Number.isNaN(d.getTime())) return '—';
  d.setDate(d.getDate() + offsetDays);
  const m = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];
  return `${String(d.getDate()).padStart(2, '0')} ${m[d.getMonth()]}`;
}

export function CalendarView() {
  const {
    planner,
    calendar,
    setCalendar,
    missingEquipment,
    setMissingEquipment,
    extraAssignment,
    saveExtraAssignment,
    setRoute,
    setTimerPreset,
  } = useHyrox();

  const [swapOpen, setSwapOpen] = useState(false);
  const [extraInput, setExtraInput] = useState(extraAssignment.loggedResult || '');
  const [extraRpe, setExtraRpe] = useState(extraAssignment.rpe || 7);
  const [extraSentToast, setExtraSentToast] = useState(false);

  const z2 = (Number(planner.thresholdPace || 5) + 0.75).toFixed(2);
  const comp = (Number(planner.thresholdPace || 5) + 0.25).toFixed(2);

  const getBlocksForType = (type: string): string[] => {
    if (type.includes('KOŞU (Zone 2)')) {
      return ['5-8 dk Dinamik Isınma', `36 dk Zone 2 (${z2} dk/km)`, '4x100m Strides', '5 dk Soğuma'];
    }
    if (type.includes('GÜÇ + İSTASYON')) {
      return ['Goblet/Front Squat 4x8', 'RDL 3x10', 'Sled Push & Pull 4x25m', 'Wall Ball & Carry 3 set'];
    }
    if (type.includes('COMPROMISED')) {
      return [
        `1000m Koşu (${comp} dk/km)`,
        'SkiErg 500m + Sled 25m',
        'Burpee Broad Jump 40m',
        'Row 500m + Wall Ball 30',
      ];
    }
    if (type.includes('GÜÇ + GRİP')) {
      return ['Deadlift 4x6-8', 'Sandbag Lunge 3x40m', 'Farmers Carry + Dead Hang', 'Core Circuit 3 tur'];
    }
    if (type.includes('INTERVAL')) {
      return ['10 dk Isınma', '6x400m Eşik İntervali', '90 sn Aktif Dinlenme', '5 dk Soğuma'];
    }
    if (type.includes('UZUN')) {
      return ['10 dk Isınma', '45 dk Karma Koşu + Erg', 'Teknik İstasyon Geçişi', '10 dk Esnetme'];
    }
    if (type.includes('RECOVERY')) {
      return ['20 dk Hafif Bisiklet/Erg', 'Kalça & Ayak Bileği Mobilite', 'Nefes Çalışması', 'Foam Roller'];
    }
    return ['Tam Dinlenme Günü', 'Hidrasyon & Beslenme', 'Hafif Yürüyüş', 'Ertesi Gün Hazırlığı'];
  };

  const isGoruck = calendar.planType === 'GORUCK';
  const isStarter = calendar.planType === 'STARTER';
  const isAccel = calendar.planType === 'ACCELERATOR';
  const maxWeeks = isGoruck
    ? 8
    : isStarter || isAccel
    ? 12
    : Number(planner.totalWeeks) || 12;
  const activeWeek = Math.min(calendar.currentWeek, maxWeeks);

  const daysCount = (isStarter ? 3 : isAccel ? 5 : planner.weeklyDays || 4) as 3 | 4 | 5 | 6;
  const pattern = SCHIPHOL_PATTERNS[daysCount] || SCHIPHOL_PATTERNS[4];

  const dayItems = DAYS_TR.map((dayName, idx) => {
    const item = isGoruck
      ? GORUCK_WEEK[idx]
      : {
          type: pattern[idx],
          title: pattern[idx],
          meta: pattern[idx] === 'DİNLENME' ? 'Rejenerasyon' : '~50-60 dk',
          blocks: getBlocksForType(pattern[idx]),
        };
    const key = `${calendar.planType}-W${activeWeek}-D${idx}`;
    return { dayName, idx, key, ...item };
  });

  const workoutCount = dayItems.filter((d) => d.type !== 'DİNLENME').length;
  const doneCount = dayItems.filter((d) => d.type !== 'DİNLENME' && calendar.completed[d.key]).length;
  const selectedDay = dayItems[calendar.selectedDayIdx] || dayItems[0];

  const weekOffset = (activeWeek - 1) * 7;
  let phaseText = 'BASE FAZI • 75% HACİM';
  let phaseBadgeClass = 'bg-wayfinding-green text-on-wayfinding-green';
  if (activeWeek > Math.round(maxWeeks * 0.67) && activeWeek < maxWeeks) {
    phaseText = 'PEAK FAZI • 100% HACİM';
    phaseBadgeClass = 'bg-light-error text-light-on-error';
  } else if (activeWeek === maxWeeks) {
    phaseText = 'TAPER FAZI • 55% HACİM';
    phaseBadgeClass = 'bg-light-tertiary text-light-on-tertiary';
  } else if (activeWeek > Math.round(maxWeeks * 0.33)) {
    phaseText = 'BUILD FAZI • 90% HACİM';
    phaseBadgeClass = 'bg-wayfinding-amber text-on-wayfinding-amber';
  }

  let milestoneLabel: string | null = null;
  if (activeWeek === 4) milestoneLabel = '4. HAFTA KİLOMETRE TAŞI • YARIM HYROX SİMÜLASYONU';
  else if (activeWeek === 8) milestoneLabel = '8. HAFTA KİLOMETRE TAŞI • YARIM HYROX PRO TESTİ';
  else if (activeWeek === 10) milestoneLabel = '10. HAFTA KİLOMETRE TAŞI • TAM HYROX TEST GÜNÜ';

  const toggleEquipChip = (key: string) => {
    setMissingEquipment((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key],
    );
  };

  const swapInfoText = missingEquipment.length
    ? `İkame Aktif: ${missingEquipment
        .map((k) => {
          const ruleKey = k === 'Sled' ? 'sled_push' : k.toLowerCase();
          const alt = EQUIPMENT_SWAPS[ruleKey];
          return alt ? `${k.toUpperCase()} → ${alt.title}` : k;
        })
        .join(' • ')}`
    : `Bloklar: ${selectedDay.blocks.slice(0, 3).join(' • ')}`;

  const startTodayInTimer = () => {
    let targetPreset: SessionKey = 'C';
    if (selectedDay.type.includes('KOŞU')) targetPreset = 'A';
    else if (selectedDay.type.includes('İSTASYON') || selectedDay.type.includes('KUVVET')) targetPreset = 'B';
    else if (selectedDay.type.includes('GRİP')) targetPreset = 'D';
    setTimerPreset(targetPreset);
    setRoute('timer');
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      {/* Today Focus Card */}
      <section className="rounded-md bg-light-inverse-surface text-light-inverse-on-surface border border-dark-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <div className="flex flex-wrap items-center gap-gutter-xs">
              <span className="px-gutter-sm py-gutter-xs rounded-sm bg-signal-yellow text-on-signal-yellow font-label text-label-sm">
                BUGÜN NE YAPACAĞIM?
              </span>
              <span className="px-gutter-sm py-gutter-xs rounded-sm bg-dark-surface-container border border-dark-outline-variant font-mono text-mono-sm text-dark-on-surface">
                {selectedDay.meta.toUpperCase()}
              </span>
              <span className="px-gutter-sm py-gutter-xs rounded-sm bg-wayfinding-green text-on-wayfinding-green font-label text-label-sm">
                SIFIR KARAR YORGUNLUĞU
              </span>
            </div>
            <h2 className="font-headline text-headline-md text-light-inverse-on-surface mt-gutter-xs">
              {selectedDay.type} — {selectedDay.title}
            </h2>
            <p className="font-body text-body-sm text-light-outline-variant">{swapInfoText}</p>
          </div>
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <button
              type="button"
              onClick={() => setSwapOpen((o) => !o)}
              className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-md rounded border border-dark-outline-variant bg-dark-surface-container text-dark-on-surface font-label text-label-lg hover:bg-dark-surface-container-high transition-colors whitespace-nowrap shrink-0"
            >
              <span className="material-symbols-outlined text-title-md text-signal-yellow" aria-hidden="true">
                swap_horiz
              </span>
              <span>Ekipman Değiştir</span>
            </button>
            <button
              type="button"
              onClick={startTodayInTimer}
              className="inline-flex items-center justify-center gap-gutter-xs px-gutter-lg py-gutter-md rounded bg-signal-yellow text-on-signal-yellow font-label text-label-lg hover:bg-light-secondary-container transition-colors whitespace-nowrap shrink-0"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                play_arrow
              </span>
              <span>Antrenmana Başla</span>
            </button>
          </div>
        </div>

        {swapOpen && (
          <div className="pt-gutter-sm border-t border-dark-outline-variant flex flex-wrap items-center justify-between gap-gutter-sm">
            <span className="font-body text-body-sm text-light-outline-variant">
              Salonda eksik ekipman varsa tek dokunuşla ikame et:
            </span>
            <div className="flex flex-wrap items-center gap-gutter-xs">
              {[
                { key: 'Sled', label: 'Sled Yok → Ağır Yürüyüş' },
                { key: 'SkiErg', label: 'SkiErg Yok → Band Pull-Down' },
                { key: 'RowErg', label: 'Row Yok → Shuttle Run' },
              ].map((chip) => {
                const active = missingEquipment.includes(chip.key);
                return (
                  <button
                    key={chip.key}
                    type="button"
                    onClick={() => toggleEquipChip(chip.key)}
                    className={`px-gutter-sm py-gutter-xs rounded border border-dark-outline-variant font-label text-label-sm transition-colors ${
                      active
                        ? 'bg-signal-yellow text-on-signal-yellow'
                        : 'bg-dark-surface-container text-dark-on-surface hover:bg-dark-surface-container-high'
                    }`}
                  >
                    {chip.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* Program Template Selector & Week Navigator */}
      <section className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg flex flex-col gap-gutter-md">
        <SafeImage
          src={HYROX_IMAGES.hyroxHeroGym}
          alt="HYROX Haftalık Antrenman Alanı"
          className="w-full h-28 object-cover rounded-md border border-light-outline-variant"
        />

        <div className="flex flex-wrap items-center justify-between gap-gutter-md pb-gutter-md border-b border-light-outline-variant">
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-light-on-surface-variant uppercase">
              Aktif Program Şablonu
            </span>
            <div className="flex flex-wrap items-center gap-gutter-xs">
              {(
                [
                  { id: 'SCHIPHOL', label: 'Schiphol Dinamik (12H)' },
                  { id: 'STARTER', label: 'HYROX Starter (12H)' },
                  { id: 'ACCELERATOR', label: 'HYROX Accelerator (12H)' },
                  { id: 'GORUCK', label: 'HYROX × GORUCK (8H)' },
                ] as { id: CalendarPlanType; label: string }[]
              ).map((plan) => {
                const active = calendar.planType === plan.id;
                return (
                  <button
                    key={plan.id}
                    type="button"
                    onClick={() =>
                      setCalendar((c) => ({ ...c, planType: plan.id, currentWeek: 1 }))
                    }
                    className={
                      active
                        ? 'px-gutter-md py-gutter-sm rounded bg-signal-yellow text-on-signal-yellow font-label text-label-lg transition-colors'
                        : 'px-gutter-md py-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-low text-light-on-surface font-label text-label-lg hover:bg-light-surface-container transition-colors'
                    }
                  >
                    {plan.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-gutter-md">
            <div className="flex flex-col items-end gap-gutter-xs">
              <span className="font-label text-label-sm text-light-on-surface-variant uppercase">
                Haftalık İlerleme
              </span>
              <span className="font-mono text-mono-md text-wayfinding-green tabular-nums">
                {doneCount} / {workoutCount} Tamamlandı
              </span>
            </div>
            <div className="flex items-center gap-gutter-xs bg-light-surface-container p-gutter-xs rounded border border-light-outline-variant">
              <button
                type="button"
                aria-label="Önceki Hafta"
                onClick={() =>
                  setCalendar((c) => ({ ...c, currentWeek: Math.max(1, activeWeek - 1) }))
                }
                className="w-9 h-9 rounded flex items-center justify-center bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface hover:bg-signal-yellow hover:text-on-signal-yellow transition-colors"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  chevron_left
                </span>
              </button>
              <div className="px-gutter-md text-center">
                <span className="font-mono text-mono-md text-light-on-surface tabular-nums whitespace-nowrap">
                  Hafta {activeWeek} / {maxWeeks}
                </span>
              </div>
              <button
                type="button"
                aria-label="Sonraki Hafta"
                onClick={() =>
                  setCalendar((c) => ({ ...c, currentWeek: Math.min(maxWeeks, activeWeek + 1) }))
                }
                className="w-9 h-9 rounded flex items-center justify-center bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface hover:bg-signal-yellow hover:text-on-signal-yellow transition-colors"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  chevron_right
                </span>
              </button>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-gutter-md">
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <span className={`px-gutter-md py-gutter-xs rounded-full font-label text-label-sm ${phaseBadgeClass}`}>
              {phaseText}
            </span>
            {milestoneLabel && (
              <span className="px-gutter-md py-gutter-xs rounded-full bg-signal-yellow text-on-signal-yellow font-label text-label-sm">
                {milestoneLabel}
              </span>
            )}
            <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
              {fmtDate(planner.startDate, weekOffset)} – {fmtDate(planner.startDate, weekOffset + 6)}
            </span>
          </div>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            {isGoruck
              ? 'HYROX × GORUCK 8 Haftalık Şablon (Koşu + Kuvvet + Ruck/İstasyon).'
              : isStarter
              ? 'HYROX Starter (12 Hafta) — İlk yarışını bitirmek için sürdürülebilir temel hacim.'
              : isAccel
              ? 'HYROX Accelerator (12 Hafta) — Compromised Run ve istasyon hızı odaklı performans bloğu.'
              : 'Schiphol Dinamik Modeli — Seviye ve kategori çarpanınıza göre ölçeklenir.'}
          </p>
        </div>
      </section>

      {/* 7-Day Calendar Grid */}
      <section aria-label="Haftalık Günler">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-gutter-md items-stretch">
          {dayItems.map((item) => {
            const isRest = item.type === 'DİNLENME';
            const isDone = !!calendar.completed[item.key];
            const isSelected = calendar.selectedDayIdx === item.idx;
            const borderCls = isSelected
              ? 'border-light-primary ring-2 ring-signal-yellow'
              : 'border-light-outline-variant';
            const badgeCls = isRest
              ? 'bg-light-surface-container text-light-on-surface-variant'
              : isDone
              ? 'bg-wayfinding-green text-on-wayfinding-green'
              : 'bg-signal-yellow text-on-signal-yellow';

            return (
              <article
                key={item.key}
                onClick={() => setCalendar((c) => ({ ...c, selectedDayIdx: item.idx }))}
                className={`cursor-pointer h-full rounded-md border ${borderCls} bg-light-surface-container-lowest p-gutter-md flex flex-col justify-between gap-gutter-md transition-colors`}
              >
                <div className="flex flex-col gap-gutter-sm">
                  <div className="flex items-center justify-between gap-gutter-xs">
                    <span className="font-label text-label-sm text-light-on-surface-variant uppercase">
                      {item.dayName}
                    </span>
                    <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                      {fmtDate(planner.startDate, weekOffset + item.idx)}
                    </span>
                  </div>
                  <span className={`inline-block self-start px-gutter-sm py-gutter-xs rounded-sm font-label text-label-sm ${badgeCls}`}>
                    {item.type}
                  </span>
                  <p className="font-title text-title-md text-light-on-surface">{item.title}</p>
                  <p className="font-body text-body-sm text-light-on-surface-variant">{item.meta}</p>
                </div>

                {!isRest ? (
                  <label
                    onClick={(e) => e.stopPropagation()}
                    className="pt-gutter-sm border-t border-light-outline-variant flex items-center gap-gutter-xs cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={isDone}
                      onChange={(e) =>
                        setCalendar((c) => ({
                          ...c,
                          completed: { ...c.completed, [item.key]: e.target.checked },
                        }))
                      }
                      className="rounded border-light-outline-variant text-wayfinding-green focus:ring-signal-yellow"
                    />
                    <span className="font-label text-label-sm text-light-on-surface">
                      {isDone ? 'Tamamlandı' : 'Tamamla'}
                    </span>
                  </label>
                ) : (
                  <div className="pt-gutter-sm border-t border-light-outline-variant font-body text-body-sm text-light-on-surface-variant">
                    Dinlenme Günü
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </section>

      {/* Selected Day Detail Inspector */}
      <section className="rounded-md bg-light-inverse-surface text-light-inverse-on-surface border border-dark-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
        <div className="flex flex-wrap items-center justify-between gap-gutter-md pb-gutter-sm border-b border-dark-outline-variant">
          <div className="flex items-center gap-gutter-sm">
            <span className="px-gutter-sm py-gutter-xs rounded-sm bg-signal-yellow text-on-signal-yellow font-label text-label-sm">
              {selectedDay.dayName.toUpperCase()}
            </span>
            <h2 className="font-headline text-headline-md text-light-inverse-on-surface">
              {selectedDay.type} — {selectedDay.title}
            </h2>
          </div>
          <span className="font-mono text-mono-sm text-signal-yellow">
            {selectedDay.meta.toUpperCase()}
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md items-stretch">
          {selectedDay.blocks.map((b, i) => (
            <div
              key={i}
              className="h-full rounded border border-dark-outline-variant bg-dark-surface-container p-gutter-md flex flex-col gap-gutter-xs"
            >
              <span className="font-mono text-mono-sm text-signal-yellow">BLOK 0{i + 1}</span>
              <p className="font-body text-body-md text-dark-on-surface">{b}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Complementary Daily Cards */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
        <article className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg flex flex-col gap-gutter-sm">
          <div className="flex items-center justify-between gap-gutter-sm pb-gutter-xs border-b border-light-outline-variant">
            <div className="flex items-center gap-gutter-xs">
              <span className="px-gutter-sm py-gutter-xs rounded-sm bg-wayfinding-green text-on-wayfinding-green font-label text-label-sm">
                TOPARLANMA
              </span>
              <h3 className="font-headline text-title-md text-light-on-surface">
                Mobilite &amp; Zihin (10 dk)
              </h3>
            </div>
            <span className="font-mono text-mono-sm text-light-on-surface-variant">10:00</span>
          </div>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Seans sonrası kalça fleksörü açma (2 dk), torasik rotasyon (3 dk) ve 4-7-8 kutu nefesi ile parasempatik toparlanma.
          </p>
        </article>

        <article className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg flex flex-col gap-gutter-sm">
          <div className="flex items-center justify-between gap-gutter-sm pb-gutter-xs border-b border-light-outline-variant">
            <div className="flex items-center gap-gutter-xs">
              <span className="px-gutter-sm py-gutter-xs rounded-sm bg-signal-yellow text-on-signal-yellow font-label text-label-sm">
                BESLENME
              </span>
              <h3 className="font-headline text-title-md text-light-on-surface">
                Yakıt &amp; Hidrasyon
              </h3>
            </div>
            <span className="font-mono text-mono-sm text-wayfinding-green">+500ml Elektrolit</span>
          </div>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Antrenman öncesi 40g hızlı karbonhidrat; seans sonrası 30g protein + 500ml sodyum/magnezyum destekli sıvı alımı.
          </p>
        </article>
      </section>

      {/* Coach-Assigned Extra Drill Logger */}
      <section className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg flex flex-col gap-gutter-md">
        <div className="flex flex-wrap items-center justify-between gap-gutter-sm pb-gutter-sm border-b border-light-outline-variant">
          <div className="flex items-center gap-gutter-sm">
            <span className="px-gutter-sm py-gutter-xs rounded-sm bg-signal-yellow text-on-signal-yellow font-label text-label-sm">
              ANTRENÖR ÖDEVİ
            </span>
            <h2 className="font-headline text-headline-md text-light-on-surface">
              Ders Dışı Egzersiz Kaydı
            </h2>
          </div>
          <span className="font-mono text-mono-sm text-wayfinding-green">Tek Linkle Senkronize</span>
        </div>

        <p className="font-title text-title-md text-light-on-surface">{extraAssignment.drill}</p>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-gutter-md items-end">
          <label className="flex flex-col gap-gutter-xs sm:col-span-2">
            <span className="font-label text-label-sm text-light-on-surface-variant uppercase">
              Gerçekleşen Ağırlık / Süre
            </span>
            <input
              type="text"
              value={extraInput}
              onChange={(e) => setExtraInput(e.target.value)}
              placeholder="Örn: 78 kg • 22 dk Zone 2 tamamlandı"
              className="w-full rounded border border-light-outline-variant bg-light-surface-container-low px-gutter-sm py-gutter-sm font-body text-body-sm focus:border-light-primary focus:ring-2 focus:ring-signal-yellow focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-light-on-surface-variant uppercase">
              RPE (1–10)
            </span>
            <input
              type="number"
              min={1}
              max={10}
              value={extraRpe}
              onChange={(e) => setExtraRpe(Number(e.target.value) || 7)}
              className="w-full rounded border border-light-outline-variant bg-light-surface-container-low px-gutter-sm py-gutter-sm font-mono text-mono-sm tabular-nums focus:border-light-primary focus:ring-2 focus:ring-signal-yellow focus:outline-none"
            />
          </label>
          <button
            type="button"
            onClick={() => {
              saveExtraAssignment(extraInput || 'Tamamlandı', extraRpe);
              setExtraSentToast(true);
            }}
            className="px-gutter-md py-gutter-sm rounded bg-wayfinding-green text-on-wayfinding-green font-label text-label-lg hover:opacity-90"
          >
            {extraSentToast || extraAssignment.completed ? 'Antrenöre İletildi ✓' : 'Sonucu Kaydet'}
          </button>
        </div>
      </section>
    </div>
  );
}
