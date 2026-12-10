import React, { useState } from 'react';
import { AppHeader } from '../../components/AppHeader';
import { SafeImg } from '../../components/SafeImg';
import { useHyrox } from '../../context/HyroxContext';
import { IMAGES, STATION_LIBRARY, WEEK_12_SESSION_STATIONS } from '../../data/hyroxData';
import type { CoachWorkout, WorkoutStation } from '../../types/hyrox';

export const WorkoutDesignerScreen: React.FC = () => {
  const {
    folders,
    workouts,
    activeFolderId,
    setActiveFolderId,
    addFolder,
    saveWorkout,
    activeTvWorkout,
    navigate,
    showToast,
  } = useHyrox();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [newFolderOpen, setNewFolderOpen] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [newFolderParent, setNewFolderParent] = useState('');

  const [title, setTitle] = useState(activeTvWorkout?.title || 'Akşam Engine & Sled 4×2');
  const [groupId, setGroupId] = useState(activeTvWorkout?.groupId ?? 'open-1900');
  const [durationMin, setDurationMin] = useState<number>(activeTvWorkout?.durationMin || 48);
  const [totalWeeks, setTotalWeeks] = useState<number>(activeTvWorkout?.totalWeeks || 1);
  const [brandName, setBrandName] = useState(
    activeTvWorkout?.brandName || 'COACH CAN • SCHIPHOL CLUB'
  );
  const [brandLogoUrl, setBrandLogoUrl] = useState(
    activeTvWorkout?.brandLogoUrl || IMAGES.coachCan
  );
  const [stationMode, setStationMode] = useState<'MULTI_STATION' | 'SINGLE'>(
    activeTvWorkout?.stationMode || 'MULTI_STATION'
  );
  const [rounds, setRounds] = useState<number>(activeTvWorkout?.rounds || 2);
  const [stations, setStations] = useState<WorkoutStation[]>(
    activeTvWorkout?.stations?.length
      ? activeTvWorkout.stations.map((s) => ({ ...s }))
      : [
          {
            name: 'SkiErg (1000m)',
            img: IMAGES.stationSkiergRow,
            icon: 'rowing',
            workSec: 60,
            restSec: 20,
            target: '500m Tempo',
          },
          {
            name: 'Sled Push (50m)',
            img: IMAGES.stationSledPush,
            icon: 'fitness_center',
            workSec: 50,
            restSec: 25,
            target: '152 kg',
          },
          {
            name: 'Burpee Broad Jump',
            img: IMAGES.stationBurpee,
            icon: 'directions_run',
            workSec: 45,
            restSec: 20,
            target: '40m',
          },
          {
            name: 'Wall Ball',
            img: IMAGES.stationWallBall,
            icon: 'sports_basketball',
            workSec: 60,
            restSec: 20,
            target: '25 Tekrar',
          },
        ]
  );
  const [saveMsg, setSaveMsg] = useState<string | null>(null);

  const rootFolders = folders.filter((f) => !f.parentId);
  const folderWorkouts = workouts.filter((w) => w.folderId === activeFolderId);

  const handleSaveFolder = () => {
    const trimmed = newFolderName.trim();
    if (!trimmed) return;
    addFolder(trimmed, newFolderParent || null);
    setNewFolderName('');
    setNewFolderOpen(false);
    showToast(`"${trimmed}" klasörü eklendi ✓`);
  };

  const handleLoadWorkout = (w: CoachWorkout) => {
    setTitle(w.title);
    setDurationMin(w.durationMin);
    setRounds(w.rounds);
    setStationMode(w.stationMode);
    setTotalWeeks(w.totalWeeks || 1);
    setGroupId(w.groupId || '');
    if (w.brandName) setBrandName(w.brandName);
    if (w.brandLogoUrl) setBrandLogoUrl(w.brandLogoUrl);
    setStations(w.stations.map((s) => ({ ...s })));
    setStep(3);
    showToast(`"${w.title}" TV posteri olarak yüklendi`);
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      if (typeof ev.target?.result === 'string') {
        setBrandLogoUrl(ev.target.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAddStation = () => {
    const nextLib = STATION_LIBRARY[stations.length % STATION_LIBRARY.length];
    setStations((prev) => [
      ...prev,
      {
        name: nextLib.name,
        img: nextLib.img,
        icon: nextLib.icon,
        workSec: nextLib.defaultWork,
        restSec: nextLib.defaultRest,
        target: nextLib.defaultTarget,
      },
    ]);
  };

  const handleLoad12WeekTemplate = () => {
    setTitle('Hafta 1: Motor & Kuvvet Temeli (Hafta 1)');
    setDurationMin(50);
    setStations(WEEK_12_SESSION_STATIONS.map((s) => ({ ...s })));
    showToast('12 Haftalık HYROX Hafta 1 şablonu yüklendi ✓');
  };

  const handleUpdateStation = (
    idx: number,
    field: 'name' | 'workSec' | 'restSec' | 'target',
    value: string
  ) => {
    setStations((prev) =>
      prev.map((st, i) => {
        if (i !== idx) return st;
        if (field === 'name') {
          const lib = STATION_LIBRARY.find((l) => l.name === value);
          if (lib) {
            return { ...st, name: lib.name, img: lib.img, icon: lib.icon };
          }
          return { ...st, name: value };
        }
        if (field === 'target') return { ...st, target: value };
        return { ...st, [field]: Number(value) || 0 };
      })
    );
  };

  const handleDeleteStation = (idx: number) => {
    if (stations.length <= 1) return;
    setStations((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSaveWorkout = (status: 'DRAFT' | 'PUBLISHED') => {
    saveWorkout(
      {
        folderId: activeFolderId,
        title: title.trim() || 'Yeni Ders',
        status,
        durationMin: Number(durationMin) || 45,
        rounds: Number(rounds) || 2,
        stationMode,
        totalWeeks: Number(totalWeeks) || 1,
        groupId,
        brandName: brandName.trim() || 'COACH CAN • SCHIPHOL CLUB',
        brandLogoUrl,
        stations: stations.map((s) => ({ ...s })),
      },
      false
    );
    setSaveMsg('Ders klasöre kaydedildi ve Canlı TV Posteri güncellendi ✓');
    showToast(
      status === 'PUBLISHED'
        ? 'Ders klasöre kaydedildi ve yayınlandı ✓'
        : 'Taslak klasöre kaydedildi ✓'
    );
  };

  const handleLaunchTv = () => {
    saveWorkout(
      {
        folderId: activeFolderId,
        title: title.trim() || 'HYROX Ders Planı',
        status: 'PUBLISHED',
        durationMin: Number(durationMin) || 45,
        rounds: Number(rounds) || 2,
        stationMode,
        totalWeeks: Number(totalWeeks) || 1,
        groupId,
        brandName: brandName.trim() || 'COACH CAN • SCHIPHOL CLUB',
        brandLogoUrl,
        stations: stations.map((s) => ({ ...s })),
      },
      true
    );
    navigate('live-tv', { tvMode: 'poster', tvRoomId: groupId || 'open-1900' });
  };

  const groupLabelMap: Record<string, string> = {
    'open-1900': 'AKŞAM 19:00 HYROX ENGINE (OPEN)',
    'pro-0700': 'SABAH 07:00 PRO YARIŞ TAKIMI',
    'doubles-wknd': 'HAFTA SONU DOUBLES HAZIRLIK',
  };
  const posterGroupTag = groupId ? groupLabelMap[groupId] || groupId.toUpperCase() : 'TASLAK / GENEL SALON';

  return (
    <div className="min-h-screen flex flex-col">
      <AppHeader
        rightActions={
          <>
            <button
              type="button"
              onClick={() => navigate('live-tv')}
              className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded bg-signal-yellow text-on-signal-yellow font-label text-label-sm cursor-pointer whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                tv
              </span>
              <span>Canlı Salon TV</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('coach-dashboard')}
              className="px-gutter-md py-gutter-xs rounded border border-dark-outline-variant bg-dark-surface-container text-dark-on-surface font-label text-label-sm cursor-pointer whitespace-nowrap"
            >
              Antrenör Paneline Dön
            </button>
          </>
        }
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-gutter-md lg:px-gutter-lg py-gutter-lg grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
        {/* LEFT SIDEBAR: Folder Tree & Saved Workouts */}
        <aside className="lg:col-span-4 rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between border-b border-light-outline-variant pb-gutter-sm">
            <div>
              <span className="px-gutter-sm py-gutter-xs rounded-sm bg-signal-yellow text-on-signal-yellow font-label text-label-sm">
                KLASÖR AĞACI
              </span>
              <h2 className="font-headline text-title-md text-light-on-surface mt-gutter-xs">
                Ders &amp; Takım Klasörlerim
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setNewFolderOpen((v) => !v)}
              className="px-gutter-sm py-gutter-xs rounded bg-light-inverse-surface text-signal-yellow font-label text-label-sm cursor-pointer whitespace-nowrap"
            >
              + Klasör
            </button>
          </div>

          {newFolderOpen && (
            <div className="rounded border border-light-outline-variant bg-light-surface-container-low p-gutter-sm flex flex-col gap-gutter-xs">
              <input
                type="text"
                value={newFolderName}
                onChange={(e) => setNewFolderName(e.target.value)}
                placeholder="Örn: Takım B / Sled Blokları"
                className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-gutter-sm py-gutter-xs font-body text-body-sm"
              />
              <select
                value={newFolderParent}
                onChange={(e) => setNewFolderParent(e.target.value)}
                className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-gutter-sm py-gutter-xs font-body text-body-sm"
              >
                <option value="">Ana Klasör (Kök)</option>
                {rootFolders.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.name}
                  </option>
                ))}
              </select>
              <div className="flex gap-gutter-xs">
                <button
                  type="button"
                  onClick={handleSaveFolder}
                  className="flex-1 py-gutter-xs rounded bg-wayfinding-green text-on-wayfinding-green font-label text-label-sm cursor-pointer"
                >
                  Klasör Ekle
                </button>
                <button
                  type="button"
                  onClick={() => setNewFolderOpen(false)}
                  className="px-gutter-sm py-gutter-xs rounded border border-light-outline-variant font-label text-label-sm cursor-pointer"
                >
                  İptal
                </button>
              </div>
            </div>
          )}

          {/* Folder Tree */}
          <div className="flex flex-col gap-gutter-xs" role="tree" aria-label="Antrenör Ders Klasörleri">
            {rootFolders.map((root) => {
              const isAct = root.id === activeFolderId;
              const children = folders.filter((c) => c.parentId === root.id);
              return (
                <React.Fragment key={root.id}>
                  <button
                    type="button"
                    onClick={() => setActiveFolderId(root.id)}
                    className={`w-full text-left px-gutter-sm py-gutter-xs rounded flex items-center justify-between cursor-pointer ${
                      isAct
                        ? 'bg-signal-yellow text-on-signal-yellow font-semibold'
                        : 'hover:bg-light-surface-container-low text-light-on-surface'
                    }`}
                  >
                    <span className="inline-flex items-center gap-gutter-xs font-body text-body-sm">
                      <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                        folder
                      </span>
                      {root.name}
                    </span>
                  </button>
                  {children.map((sub) => {
                    const subAct = sub.id === activeFolderId;
                    return (
                      <button
                        key={sub.id}
                        type="button"
                        onClick={() => setActiveFolderId(sub.id)}
                        className={`ml-gutter-md w-[calc(100%-1rem)] text-left px-gutter-sm py-gutter-xs rounded flex items-center justify-between cursor-pointer ${
                          subAct
                            ? 'bg-signal-yellow text-on-signal-yellow font-semibold'
                            : 'hover:bg-light-surface-container-low text-light-on-surface-variant'
                        }`}
                      >
                        <span className="inline-flex items-center gap-gutter-xs font-body text-body-sm">
                          <span
                            className="material-symbols-outlined text-title-md"
                            aria-hidden="true"
                          >
                            subdirectory_arrow_right
                          </span>
                          {sub.name}
                        </span>
                      </button>
                    );
                  })}
                </React.Fragment>
              );
            })}
          </div>

          {/* Saved Workouts in Active Folder */}
          <div className="pt-gutter-sm border-t border-light-outline-variant flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-sm text-light-on-surface-variant uppercase">
                Klasördeki Dersler (Taslak &amp; Hazır)
              </span>
              <span className="font-mono text-mono-sm text-light-on-surface tabular-nums">
                {folderWorkouts.length}
              </span>
            </div>
            <div className="flex flex-col gap-gutter-xs">
              {folderWorkouts.length === 0 ? (
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Bu klasörde henüz ders yok. Sağdan yeni ders tasarlayabilirsin.
                </p>
              ) : (
                folderWorkouts.map((w) => (
                  <div
                    key={w.id}
                    className="p-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-low flex flex-col gap-gutter-xs"
                  >
                    <div className="flex items-center justify-between gap-gutter-xs">
                      <span className="font-title text-title-md text-light-on-surface">
                        {w.title}
                      </span>
                      <span
                        className={`px-gutter-xs py-0.5 rounded-sm font-label text-label-sm shrink-0 ${
                          w.status === 'DRAFT'
                            ? 'bg-light-surface-container text-light-on-surface-variant'
                            : 'bg-wayfinding-green text-on-wayfinding-green'
                        }`}
                      >
                        {w.status === 'DRAFT' ? 'TASLAK' : 'HAZIR'}
                      </span>
                    </div>
                    <p className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                      {w.stations.length} İstasyon • {w.rounds} Tur • {w.durationMin} dk
                    </p>
                    <button
                      type="button"
                      onClick={() => handleLoadWorkout(w)}
                      className="w-full py-gutter-xs rounded bg-light-inverse-surface text-signal-yellow font-label text-label-sm cursor-pointer"
                    >
                      Bugün Bu Dersi Yap (Yükle &amp; Poster)
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </aside>

        {/* RIGHT WORKSPACE: 3-Step Coach Workout & Static TV Poster Wizard */}
        <section className="lg:col-span-8 flex flex-col gap-gutter-lg">
          <div className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex flex-wrap items-center justify-between gap-gutter-sm border-b border-light-outline-variant pb-gutter-sm">
              <div>
                <span className="px-gutter-sm py-gutter-xs rounded-sm bg-signal-yellow text-on-signal-yellow font-label text-label-sm">
                  DERS TASARIM SİHİRBAZI
                </span>
                <h2 className="font-headline text-headline-md text-light-on-surface mt-gutter-xs">
                  Haftalık / Günlük Ders &amp; TV Posteri Oluştur
                </h2>
              </div>
              <div className="flex items-center gap-gutter-xs" aria-label="Tasarım Adımları">
                {(
                  [
                    { num: 1, label: '1. Ders & Marka' },
                    { num: 2, label: '2. İstasyonlar' },
                    { num: 3, label: '3. TV Posteri' },
                  ] as const
                ).map((s) => (
                  <button
                    key={s.num}
                    type="button"
                    onClick={() => setStep(s.num)}
                    className={
                      step === s.num
                        ? 'px-gutter-sm py-gutter-xs rounded bg-signal-yellow text-on-signal-yellow font-label text-label-sm cursor-pointer whitespace-nowrap'
                        : s.num < step
                          ? 'px-gutter-sm py-gutter-xs rounded bg-wayfinding-green text-on-wayfinding-green font-label text-label-sm cursor-pointer whitespace-nowrap'
                          : 'px-gutter-sm py-gutter-xs rounded bg-light-surface-container-low text-light-on-surface-variant font-label text-label-sm cursor-pointer whitespace-nowrap'
                    }
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            {/* STEP 1 */}
            {step === 1 && (
              <div className="flex flex-col gap-gutter-md">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-sm text-light-on-surface-variant uppercase">
                      Ders / Plan Başlığı
                    </span>
                    <input
                      type="text"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      className="rounded border border-light-outline-variant bg-light-surface-container-low px-gutter-sm py-gutter-xs font-body text-body-sm"
                    />
                  </label>
                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-sm text-light-on-surface-variant uppercase">
                      Sınıf Ataması (İsteğe Bağlı)
                    </span>
                    <select
                      value={groupId}
                      onChange={(e) => setGroupId(e.target.value)}
                      className="rounded border border-light-outline-variant bg-light-surface-container-low px-gutter-sm py-gutter-xs font-body text-body-sm"
                    >
                      <option value="">Sınıfa Atama (Kişisel / Taslak Plan)</option>
                      <option value="open-1900">Akşam 19:00 HYROX Engine (Open)</option>
                      <option value="pro-0700">Sabah 07:00 Pro Yarış Takımı</option>
                      <option value="doubles-wknd">Hafta Sonu Doubles Hazırlık</option>
                    </select>
                  </label>
                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-sm text-light-on-surface-variant uppercase">
                      Ders Süresi (Dakika)
                    </span>
                    <input
                      type="number"
                      min={15}
                      max={150}
                      value={durationMin}
                      onChange={(e) => setDurationMin(Number(e.target.value))}
                      className="rounded border border-light-outline-variant bg-light-surface-container-low px-gutter-sm py-gutter-xs font-mono text-mono-sm"
                    />
                  </label>
                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-sm text-light-on-surface-variant uppercase">
                      Program Kapsamı (Hafta)
                    </span>
                    <select
                      value={String(totalWeeks)}
                      onChange={(e) => setTotalWeeks(Number(e.target.value))}
                      className="rounded border border-light-outline-variant bg-light-surface-container-low px-gutter-sm py-gutter-xs font-body text-body-sm"
                    >
                      <option value="1">Tek Ders (Günlük Seans)</option>
                      <option value="4">4 Haftalık Blok</option>
                      <option value="8">8 Haftalık Blok</option>
                      <option value="12">12 Haftalık Tam Program</option>
                    </select>
                  </label>
                </div>

                {/* Coach Brand & Logo Upload */}
                <div className="rounded border border-light-outline-variant bg-light-surface-container-low p-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
                  <div className="flex items-center gap-gutter-sm">
                    <SafeImg
                      src={brandLogoUrl}
                      alt="Antrenör / Salon Logosu"
                      className="w-12 h-12 rounded object-cover border border-light-outline-variant"
                    />
                    <div>
                      <span className="font-label text-label-sm text-light-on-surface-variant uppercase block">
                        TV Posterinde Görünecek Salon / Antrenör Adı
                      </span>
                      <input
                        type="text"
                        value={brandName}
                        onChange={(e) => setBrandName(e.target.value)}
                        className="mt-gutter-xs rounded border border-light-outline-variant bg-light-surface-container-lowest px-gutter-sm py-gutter-xs font-headline text-title-md"
                      />
                    </div>
                  </div>
                  <label className="cursor-pointer inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded bg-light-inverse-surface text-signal-yellow font-label text-label-sm">
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                      upload
                    </span>
                    <span>Özel Logo Yükle</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleLogoUpload}
                      className="hidden"
                    />
                  </label>
                </div>

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="px-gutter-lg py-gutter-sm rounded bg-signal-yellow text-on-signal-yellow font-label text-label-lg cursor-pointer"
                  >
                    İleri: İstasyon &amp; Tur Kurulumu →
                  </button>
                </div>
              </div>
            )}

            {/* STEP 2 */}
            {step === 2 && (
              <div className="flex flex-col gap-gutter-md">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-sm bg-light-surface-container-low p-gutter-sm rounded border border-light-outline-variant">
                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-sm text-light-on-surface-variant uppercase">
                      İstasyon Akış Modu
                    </span>
                    <select
                      value={stationMode}
                      onChange={(e) =>
                        setStationMode(e.target.value as 'MULTI_STATION' | 'SINGLE')
                      }
                      className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-gutter-sm py-gutter-xs font-body text-body-sm"
                    >
                      <option value="MULTI_STATION">Çoklu İstasyon (Aynı Anda İstasyonlar)</option>
                      <option value="SINGLE">Tek İstasyon Sıralı (Herkes Aynı Anda)</option>
                    </select>
                  </label>
                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-sm text-light-on-surface-variant uppercase">
                      Toplam Tur Sayısı
                    </span>
                    <input
                      type="number"
                      min={1}
                      max={12}
                      value={rounds}
                      onChange={(e) => setRounds(Number(e.target.value))}
                      className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-gutter-sm py-gutter-xs font-mono text-mono-sm"
                    />
                  </label>
                  <div className="flex items-end gap-gutter-xs">
                    <button
                      type="button"
                      onClick={handleAddStation}
                      className="flex-1 py-gutter-xs rounded bg-light-inverse-surface text-signal-yellow font-label text-label-sm cursor-pointer whitespace-nowrap"
                    >
                      + İstasyon Ekle
                    </button>
                    <button
                      type="button"
                      onClick={handleLoad12WeekTemplate}
                      className="px-gutter-sm py-gutter-xs rounded bg-signal-yellow text-on-signal-yellow font-label text-label-sm cursor-pointer whitespace-nowrap"
                    >
                      12H Şablon Çek
                    </button>
                  </div>
                </div>

                <div className="flex flex-col gap-gutter-sm">
                  {stations.map((st, idx) => (
                    <div
                      key={`${st.name}-${idx}`}
                      className="p-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-low grid grid-cols-1 sm:grid-cols-12 gap-gutter-sm items-center"
                    >
                      <div className="sm:col-span-4 flex items-center gap-gutter-sm">
                        <span className="font-mono text-mono-sm font-bold text-light-on-surface w-5">
                          {idx + 1}.
                        </span>
                        <SafeImg
                          src={st.img}
                          alt={st.name}
                          className="w-10 h-10 rounded object-cover border border-light-outline-variant shrink-0"
                        />
                        <select
                          value={
                            STATION_LIBRARY.some((l) => l.name === st.name)
                              ? st.name
                              : STATION_LIBRARY[0].name
                          }
                          onChange={(e) => handleUpdateStation(idx, 'name', e.target.value)}
                          className="flex-1 rounded border border-light-outline-variant bg-light-surface-container-lowest px-gutter-xs py-gutter-xs font-body text-body-sm"
                        >
                          {!STATION_LIBRARY.some((l) => l.name === st.name) && (
                            <option value={st.name}>{st.name}</option>
                          )}
                          {STATION_LIBRARY.map((lib) => (
                            <option key={lib.name} value={lib.name}>
                              {lib.name}
                            </option>
                          ))}
                        </select>
                      </div>
                      <label className="sm:col-span-2 flex flex-col">
                        <span className="font-label text-label-sm text-light-on-surface-variant">
                          Çalışma (sn)
                        </span>
                        <input
                          type="number"
                          value={st.workSec}
                          onChange={(e) => handleUpdateStation(idx, 'workSec', e.target.value)}
                          className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-gutter-xs py-gutter-xs font-mono text-mono-sm"
                        />
                      </label>
                      <label className="sm:col-span-2 flex flex-col">
                        <span className="font-label text-label-sm text-light-on-surface-variant">
                          Dinlenme (sn)
                        </span>
                        <input
                          type="number"
                          value={st.restSec}
                          onChange={(e) => handleUpdateStation(idx, 'restSec', e.target.value)}
                          className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-gutter-xs py-gutter-xs font-mono text-mono-sm"
                        />
                      </label>
                      <label className="sm:col-span-3 flex flex-col">
                        <span className="font-label text-label-sm text-light-on-surface-variant">
                          Hedef / Yük
                        </span>
                        <input
                          type="text"
                          value={st.target}
                          onChange={(e) => handleUpdateStation(idx, 'target', e.target.value)}
                          className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-gutter-xs py-gutter-xs font-body text-body-sm"
                        />
                      </label>
                      <div className="sm:col-span-1 flex justify-end">
                        <button
                          type="button"
                          onClick={() => handleDeleteStation(idx)}
                          aria-label="İstasyonu Sil"
                          className="p-gutter-xs rounded border border-light-outline-variant text-light-error hover:bg-light-error-container cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                            delete
                          </span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-between pt-gutter-xs">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="px-gutter-md py-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-low font-label text-label-sm cursor-pointer"
                  >
                    ← Geri
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep(3)}
                    className="px-gutter-lg py-gutter-sm rounded bg-signal-yellow text-on-signal-yellow font-label text-label-lg cursor-pointer"
                  >
                    İleri: Statik TV Posteri Üret →
                  </button>
                </div>
              </div>
            )}

            {/* STEP 3 */}
            {step === 3 && (
              <div className="flex flex-col gap-gutter-md">
                <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                  <div className="flex items-center gap-gutter-xs">
                    <button
                      type="button"
                      onClick={() => handleSaveWorkout('DRAFT')}
                      className="px-gutter-md py-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-low font-label text-label-sm cursor-pointer"
                    >
                      Taslak Olarak Kaydet
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSaveWorkout('PUBLISHED')}
                      className="px-gutter-md py-gutter-sm rounded bg-wayfinding-green text-on-wayfinding-green font-label text-label-sm cursor-pointer"
                    >
                      Klasöre Kaydet &amp; Yayınla ✓
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={handleLaunchTv}
                    className="inline-flex items-center gap-gutter-xs px-gutter-lg py-gutter-sm rounded bg-signal-yellow text-on-signal-yellow font-label text-label-lg cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                      tv
                    </span>
                    <span>Canlı TV Panosunda Aç</span>
                  </button>
                </div>

                {saveMsg && (
                  <span className="font-label text-label-sm text-wayfinding-green">{saveMsg}</span>
                )}

                {/* STATIC 16:9 HIGH-CONTRAST TV POSTER PREVIEW */}
                <div className="rounded-md bg-dark-background text-dark-on-background border-2 border-signal-yellow p-gutter-lg flex flex-col gap-gutter-md">
                  <div className="flex flex-wrap items-center justify-between gap-gutter-md border-b border-dark-outline-variant pb-gutter-md">
                    <div className="flex items-center gap-gutter-md">
                      <SafeImg
                        src={brandLogoUrl}
                        alt="Salon Logosu"
                        className="w-14 h-14 rounded object-cover border-2 border-signal-yellow shrink-0"
                      />
                      <div>
                        <span className="font-mono text-mono-sm text-signal-yellow uppercase tracking-wider block">
                          {brandName || 'COACH CAN • SCHIPHOL CLUB'}
                        </span>
                        <h3 className="font-headline text-headline-lg text-dark-on-surface">
                          {title || 'HYROX Ders Planı'}
                        </h3>
                      </div>
                    </div>
                    <div className="flex items-center gap-gutter-sm">
                      <div className="px-gutter-md py-gutter-xs rounded bg-dark-surface-container border border-dark-outline-variant text-center">
                        <span className="font-label text-label-sm text-dark-on-surface-variant block">
                          SÜRE
                        </span>
                        <span className="font-mono text-mono-lg text-signal-yellow font-bold tabular-nums">
                          {durationMin} DK
                        </span>
                      </div>
                      <div className="px-gutter-md py-gutter-xs rounded bg-signal-yellow text-on-signal-yellow text-center">
                        <span className="font-label text-label-sm block">TUR / AKIŞ</span>
                        <span className="font-mono text-mono-lg font-bold tabular-nums">
                          {rounds} TUR • {stationMode === 'SINGLE' ? 'TEK İSTASYON' : 'ÇOKLU'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                    {stations.map((st, idx) => (
                      <div
                        key={`${st.name}-${idx}`}
                        className="rounded bg-dark-surface-container border border-dark-outline-variant p-gutter-md flex items-center gap-gutter-md"
                      >
                        <div className="w-10 h-10 rounded-sm bg-signal-yellow text-on-signal-yellow font-mono text-mono-lg font-bold flex items-center justify-center shrink-0">
                          {idx + 1}
                        </div>
                        <SafeImg
                          src={st.img}
                          alt={st.name}
                          className="w-16 h-16 rounded object-cover border border-dark-outline-variant shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-gutter-xs">
                            <span
                              className="material-symbols-outlined text-title-md text-signal-yellow"
                              aria-hidden="true"
                            >
                              {st.icon || 'fitness_center'}
                            </span>
                            <h4 className="font-headline text-title-md text-dark-on-surface truncate">
                              {st.name}
                            </h4>
                          </div>
                          <p className="font-mono text-mono-sm text-signal-yellow mt-gutter-xs tabular-nums">
                            {st.workSec} sn ÇALIŞ • {st.restSec} sn DİNLEN
                          </p>
                          <p className="font-body text-body-sm text-dark-on-surface-variant">
                            {st.target}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="pt-gutter-sm border-t border-dark-outline-variant flex flex-wrap items-center justify-between gap-gutter-sm font-mono text-mono-sm text-dark-on-surface-variant">
                    <span>SCHIPHOL WAYFINDING TV POSTERİ • UZAKTAN OKUNABİLİR MOD</span>
                    <span className="text-signal-yellow">{posterGroupTag}</span>
                  </div>
                </div>

                <div className="flex justify-start">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="px-gutter-md py-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-low font-label text-label-sm cursor-pointer"
                  >
                    ← İstasyonlara Dön
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
};
