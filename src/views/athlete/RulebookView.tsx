import React, { useState } from 'react';
import { SafeImage } from '../../components/SafeImg';
import { useHyrox } from '../../context/HyroxContext';
import { RULEBOOK_DATA } from '../../data/hyroxData';
import { HYROX_IMAGES } from '../../data/images';

type RuleDivisionKey = keyof typeof RULEBOOK_DATA;

const STATION_CARDS = [
  { img: HYROX_IMAGES.stationSkiergRow, title: '1 & 5. Ski/Row', alt: 'SkiErg ve Rowing' },
  { img: HYROX_IMAGES.stationSledPush, title: '2. Sled Push', alt: 'Sled Push' },
  { img: HYROX_IMAGES.stationSledPull, title: '3. Sled Pull', alt: 'Sled Pull' },
  { img: HYROX_IMAGES.stationBurpeeBroadJump, title: '4. Burpee BJ', alt: 'Burpee Broad Jump' },
  { img: HYROX_IMAGES.stationFarmersCarry, title: '6. Farmers', alt: 'Farmers Carry' },
  { img: HYROX_IMAGES.stationSandbagLunges, title: '7. Sandbag', alt: 'Sandbag Lunges' },
  { img: HYROX_IMAGES.stationWallBall, title: '8. Wall Ball', alt: 'Wall Balls' },
  { img: HYROX_IMAGES.stationRoxzoneRun, title: '1km Roxzone', alt: '1000m Koşu ve Roxzone' },
];

export function RulebookView() {
  const { setRoute } = useHyrox();
  const [activeDiv, setActiveDiv] = useState<RuleDivisionKey>('open_men');
  const [formGuideOpen, setFormGuideOpen] = useState(false);

  const data = RULEBOOK_DATA[activeDiv];

  return (
    <div className="flex flex-col gap-gutter-lg">
      {/* Category Selector + Visual Banner */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
        <div className="lg:col-span-8 rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg flex flex-col justify-between gap-gutter-md">
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
            <div>
              <h2 className="font-headline text-headline-md text-light-on-surface">
                Kategoriye Göre Resmi Ağırlıklar
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Kızak ağırlıklarına kızak şasesi (~27 kg) dahildir. Kategoriyi seçerek tüm istasyonları filtrele.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setRoute('simulation')}
              className="px-gutter-md py-gutter-xs rounded bg-signal-yellow text-on-signal-yellow font-label text-label-sm hover:bg-light-secondary-container whitespace-nowrap shrink-0 cursor-pointer"
            >
              Simülasyonda Dene
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-gutter-xs">
            {(
              [
                { id: 'open_men' as RuleDivisionKey, label: 'Men Open' },
                { id: 'open_women' as RuleDivisionKey, label: 'Women Open' },
                { id: 'pro_men' as RuleDivisionKey, label: 'Men Pro' },
                { id: 'pro_women' as RuleDivisionKey, label: 'Women Pro' },
                { id: 'doubles' as RuleDivisionKey, label: 'Doubles (Mixed)' },
              ] as const
            ).map((btn) => {
              const active = activeDiv === btn.id;
              return (
                <button
                  key={btn.id}
                  type="button"
                  onClick={() => setActiveDiv(btn.id)}
                  className={
                    active
                      ? 'px-gutter-md py-gutter-xs rounded bg-signal-yellow text-on-signal-yellow font-label text-label-sm whitespace-nowrap shrink-0 cursor-pointer'
                      : 'px-gutter-md py-gutter-xs rounded border border-light-outline-variant bg-light-surface-container-low text-light-on-surface font-label text-label-sm hover:bg-light-surface-container whitespace-nowrap shrink-0 cursor-pointer'
                  }
                >
                  {btn.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-4 relative rounded-md overflow-hidden border border-light-outline-variant min-h-40">
          <SafeImage
            src={HYROX_IMAGES.stationWallBall}
            alt="Wall Ball Standartları ve Hedef Yüksekliği"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-dark-background/90 via-dark-background/30 to-transparent flex flex-col justify-end p-gutter-md">
            <span className="w-fit px-gutter-sm py-gutter-xs rounded-sm bg-signal-yellow text-on-signal-yellow font-label text-label-sm">
              KRİTİK STANDART
            </span>
            <p className="font-headline text-title-md text-dark-on-surface mt-gutter-xs">
              Wall Ball: 3.00m / 2.70m Hedef &amp; Tam Squat
            </p>
          </div>
        </div>
      </section>

      {/* 8-Station Visual Reference Strip */}
      <section className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-gutter-sm">
        {STATION_CARDS.map((card) => (
          <div
            key={card.title}
            className="rounded border border-light-outline-variant overflow-hidden bg-light-surface-container-lowest"
          >
            <SafeImage src={card.img} alt={card.alt} className="w-full h-20 object-cover" />
            <p className="px-gutter-xs py-1 font-label text-label-sm text-light-on-surface truncate">
              {card.title}
            </p>
          </div>
        ))}
      </section>

      {/* Bottom Split: Official Table + No-Rep & Penalty Guide */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
        <section className="lg:col-span-7 rounded-md border border-light-outline-variant bg-light-surface-container-lowest overflow-hidden">
          <div className="px-gutter-lg py-gutter-md border-b border-light-outline-variant flex items-center justify-between">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              8 İstasyon Resmi Standartları
            </h2>
            <span className="font-mono text-mono-sm text-wayfinding-green font-bold">
              {data.label}
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-light-inverse-surface text-light-inverse-on-surface">
                <tr>
                  <th className="px-gutter-md py-gutter-sm font-label text-label-sm uppercase">#</th>
                  <th className="px-gutter-md py-gutter-sm font-label text-label-sm uppercase">
                    İstasyon
                  </th>
                  <th className="px-gutter-md py-gutter-sm font-label text-label-sm uppercase">
                    Mesafe / Tekrar
                  </th>
                  <th className="px-gutter-md py-gutter-sm font-label text-label-sm uppercase">
                    Resmi Ağırlık / Hedef
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant font-body text-body-sm">
                {data.rows.map((r) => (
                  <tr key={r[0]} className="hover:bg-light-surface-container-low">
                    <td className="px-gutter-md py-gutter-sm font-mono text-mono-sm tabular-nums">
                      {r[0]}
                    </td>
                    <td className="px-gutter-md py-gutter-sm font-title text-title-md text-light-on-surface">
                      {r[1]}
                    </td>
                    <td className="px-gutter-md py-gutter-sm font-body text-body-sm text-light-on-surface-variant">
                      {r[2]}
                    </td>
                    <td className="px-gutter-md py-gutter-sm font-mono text-mono-sm text-light-on-surface font-bold tabular-nums">
                      {r[3]}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <aside className="lg:col-span-5 rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between gap-gutter-sm pb-gutter-sm border-b border-light-outline-variant">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              No-Rep &amp; Zaman Cezaları
            </h2>
            <button
              type="button"
              onClick={() => setFormGuideOpen(true)}
              className="font-label text-label-sm text-light-primary hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              Form Videoları →
            </button>
          </div>

          <div className="flex flex-col gap-gutter-sm">
            <div className="p-gutter-md rounded border border-light-outline-variant bg-light-error-container flex flex-col gap-gutter-xs">
              <div className="flex items-center justify-between gap-gutter-sm">
                <span className="font-title text-title-md text-light-on-error-container">
                  Eksik Koşu Turu
                </span>
                <span className="px-gutter-sm py-gutter-xs rounded-sm bg-light-error text-light-on-error font-mono text-mono-sm whitespace-nowrap shrink-0">
                  +3 DK CEZA
                </span>
              </div>
              <p className="font-body text-body-sm text-light-on-error-container">
                Her 1000m koşuda geçiş matından doğru tur sayısıyla geçilmezse bitiş süresine otomatik eklenir.
              </p>
            </div>

            <div className="p-gutter-md rounded border border-light-outline-variant bg-light-surface-container-low flex flex-col gap-gutter-xs">
              <div className="flex items-center justify-between gap-gutter-sm">
                <span className="font-title text-title-md text-light-on-surface">
                  Sled Push &amp; Pull Çizgi İhlali
                </span>
                <span className="px-gutter-sm py-gutter-xs rounded-sm font-mono text-mono-sm text-wayfinding-amber font-bold whitespace-nowrap shrink-0">
                  +15 SN / UYARI
                </span>
              </div>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Kızak şasesi dönüş çizgisini tamamen geçmeden yön değiştirilemez; Sled Pull&apos;da sporcu kutu dışına çıkamaz.
              </p>
            </div>

            <div className="p-gutter-md rounded border border-light-outline-variant bg-light-surface-container-low flex flex-col gap-gutter-xs">
              <div className="flex items-center justify-between gap-gutter-sm">
                <span className="font-title text-title-md text-light-on-surface">
                  Wall Ball &amp; Burpee No-Rep
                </span>
                <span className="px-gutter-sm py-gutter-xs rounded-sm font-mono text-mono-sm text-wayfinding-amber font-bold whitespace-nowrap shrink-0">
                  TEKRAR SAYILMAZ
                </span>
              </div>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Kalça diz hizasının altına inmezse veya top hedef daireye değmezse hakem tekrarı saymaz. Burpee&apos;de eller ayak çizgisini geçemez.
              </p>
            </div>
          </div>
        </aside>
      </div>

      {/* Movement Standards & Coach Form Cue Modal */}
      {formGuideOpen && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setFormGuideOpen(false);
          }}
          className="fixed inset-0 z-50 flex items-center justify-center p-gutter-md bg-black/60 backdrop-blur-xs"
        >
          <div className="w-full max-w-lg rounded-md border border-light-outline bg-light-surface-container-lowest text-light-on-surface shadow-xl overflow-hidden">
            <div className="bg-light-inverse-surface text-light-inverse-on-surface px-gutter-lg py-gutter-md flex items-center justify-between">
              <div className="flex items-center gap-gutter-sm">
                <span className="material-symbols-outlined text-signal-yellow">videocam</span>
                <div>
                  <span className="block font-label text-label-sm text-dark-on-surface-variant">
                    RESMİ HAKEM KRİTERLERİ
                  </span>
                  <h3 className="font-headline text-title-lg text-light-inverse-on-surface">
                    Hareket Standartları &amp; Form İncelemesi
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setFormGuideOpen(false)}
                className="p-1 rounded hover:bg-dark-surface-container-high text-light-inverse-on-surface cursor-pointer"
                aria-label="Kapat"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <div className="p-gutter-lg flex flex-col gap-gutter-sm">
              <div className="p-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant">
                <p className="font-headline text-title-md text-light-on-surface">
                  Wall Ball (#8) • 00:34 Kontrol Noktası
                </p>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Kalça diz hizasının altına inmeli ve top hedef merkezine tam temas etmelidir.
                </p>
              </div>
              <div className="p-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant">
                <p className="font-headline text-title-md text-light-on-surface">
                  Burpee Broad Jump (#4)
                </p>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Göğüs zemine değdikten sonra eller en fazla bir ayak boyu geride konumlanabilir; tek ayak sıçrayış yasaktır.
                </p>
              </div>
              <div className="p-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant">
                <p className="font-headline text-title-md text-light-on-surface">
                  Sandbag Lunge (#7)
                </p>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Arka diz her adımda zemine net temas etmeli ve tam kalça açılımı tamamlanmalıdır.
                </p>
              </div>
              <div className="pt-gutter-sm flex items-center justify-end gap-gutter-sm">
                <button
                  type="button"
                  onClick={() => {
                    setFormGuideOpen(false);
                    setRoute('notifications');
                  }}
                  className="px-gutter-md py-gutter-sm rounded bg-signal-yellow text-on-signal-yellow font-label text-label-sm cursor-pointer"
                >
                  Antrenör Form Yorumuna Git →
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
