import React, { useState } from 'react';
import { SafeImage } from '../../components/SafeImg';
import { useHyrox } from '../../context/HyroxContext';
import { I18N_LANGUAGES } from '../../data/hyroxData';
import { HYROX_IMAGES } from '../../data/images';
import type { HyroxDivision } from '../../types/hyrox';

type AuthStep = 'signedOut' | 'roleSelect' | 'onboarding' | 'signedIn';

export function AuthView() {
  const {
    lang,
    setLang,
    auth,
    setAuth,
    planner,
    setPlanner,
    missingEquipment,
    setMissingEquipment,
    setRoute,
    switchWorkspace,
    firebaseUser,
    cloudSyncActive,
    signInWithGoogle,
    signOutGoogle,
    setActiveAccountRole,
    showToast,
  } = useHyrox();

  const [step, setStep] = useState<AuthStep>(auth.signedIn || firebaseUser ? 'signedIn' : 'signedOut');
  const [obStep, setObStep] = useState<1 | 2 | 3 | 4>(1);
  const [pickedDays, setPickedDays] = useState<3 | 4 | 5 | 6>(planner.weeklyDays || 4);
  const [pickedGoal, setPickedGoal] = useState(auth.goal || 'First Timer (12H Starter)');
  const [catOption, setCatOption] = useState('Open Erkek');
  const [paceText, setPaceText] = useState(auth.paceText || '04:45 /km');
  const [raceName, setRaceName] = useState(auth.raceName || 'HYROX Amsterdam');
  const [raceDate, setRaceDate] = useState(auth.raceDate || '2027-03-14');
  const [prefVoice, setPrefVoice] = useState(auth.voiceEnabled);
  const [prefDucking, setPrefDucking] = useState(auth.audioDucking);
  const [prefCast, setPrefCast] = useState(auth.castModeDefault);
  const [googleLoading, setGoogleLoading] = useState(false);

  const activeLang = I18N_LANGUAGES.find((l) => l.code === lang) || I18N_LANGUAGES[0];

  const wizardStepNumber = step === 'signedOut' ? 1 : step === 'roleSelect' ? 2 : 3;

  const toggleEquip = (equipKey: string, checked: boolean) => {
    setMissingEquipment((prev) =>
      checked ? prev.filter((k) => k !== equipKey) : [...new Set([...prev, equipKey])]
    );
  };

  const mapCatToDivision = (c: string): HyroxDivision => {
    if (c === 'Open Kadın') return 'Women Open';
    if (c === 'Pro Erkek') return 'Men Pro';
    if (c === 'Pro Kadın') return 'Women Pro';
    if (c === 'Doubles') return 'Mixed Doubles';
    return 'Men Open';
  };

  const handleGoogleSignIn = async () => {
    setGoogleLoading(true);
    try {
      await signInWithGoogle();
      setStep('roleSelect');
    } catch {
      // Graceful fallback to local onboarding profile if popup blocked/cancelled
      setAuth((prev) => ({
        ...prev,
        userName: prev.userName || 'Ahmet Taner',
        userEmail: prev.userEmail || 'ahmet.taner@gmail.com',
        isGuest: false,
      }));
      showToast('Yerel profil ile kurulum devam ediyor');
      setStep('roleSelect');
    } finally {
      setGoogleLoading(false);
    }
  };

  const completeOnboarding = () => {
    const cleanPace = paceText.replace(/[^0-9.:]/g, '').replace(':', '.');
    const numericPace = Number.parseFloat(cleanPace) || planner.thresholdPace;
    setAuth((prev) => ({
      ...prev,
      signedIn: true,
      isGuest: false,
      goal: pickedGoal,
      raceName,
      raceDate,
      paceText,
      voiceEnabled: prefVoice,
      audioDucking: prefDucking,
      castModeDefault: prefCast,
    }));
    setPlanner((prev) => ({
      ...prev,
      athleteName: firebaseUser?.displayName || auth.userName || 'Ahmet Taner',
      weeklyDays: pickedDays,
      division: mapCatToDivision(catOption),
      thresholdPace: numericPace > 2.5 && numericPace < 9 ? numericPace : prev.thresholdPace,
    }));
    if (auth.role === 'coach') {
      setActiveAccountRole('COACH');
    } else {
      setActiveAccountRole('ATHLETE');
    }
    setStep('signedIn');
  };

  const handleSignOut = async () => {
    if (firebaseUser) {
      await signOutGoogle();
    } else {
      setAuth((prev) => ({ ...prev, signedIn: false }));
    }
    setStep('signedOut');
  };

  const displayName = firebaseUser?.displayName || auth.userName || 'Ahmet Taner';
  const displayEmail = firebaseUser?.email || auth.userEmail;
  const initials = displayName
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="flex flex-col gap-gutter-lg items-center">
      {/* Top Language & Cloud Sync Strip */}
      <div className="w-full max-w-2xl rounded-md border border-light-outline-variant bg-light-inverse-surface text-light-inverse-on-surface px-gutter-lg py-gutter-sm flex flex-wrap items-center justify-between gap-gutter-sm">
        <div className="flex items-center gap-gutter-sm">
          <span
            className={`px-gutter-sm py-0.5 rounded-sm font-mono text-mono-sm ${
              cloudSyncActive
                ? 'bg-wayfinding-green text-on-wayfinding-green'
                : 'bg-dark-surface-container text-signal-yellow'
            }`}
          >
            {cloudSyncActive ? 'FIREBASE BULUT SENKRON • AKTİF' : 'YEREL SENKRONİZASYON • 22 DİL'}
          </span>
        </div>
        <select
          aria-label="Dil Seçimi"
          value={lang}
          onChange={(e) => setLang(e.target.value)}
          className="rounded border border-dark-outline-variant bg-dark-surface-container text-dark-on-surface font-label text-label-sm px-gutter-sm py-gutter-xs"
        >
          {I18N_LANGUAGES.map((l) => (
            <option key={l.code} value={l.code}>
              {l.name}
            </option>
          ))}
        </select>
      </div>

      {/* Centered Auth Card */}
      <section className="w-full max-w-md rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-xl flex flex-col gap-gutter-lg">
        <SafeImage
          src={HYROX_IMAGES.hyroxHeroGym}
          alt="HYROX Antrenman Salonu"
          className="w-full h-36 object-cover rounded-md border border-light-outline-variant"
        />

        {step !== 'signedIn' && (
          <div
            className="grid grid-cols-3 gap-gutter-xs border-b border-light-outline-variant pb-gutter-md"
            aria-label="Giriş Sihirbazı Adımları"
          >
            {[
              { n: 1, label: '1. Giriş' },
              { n: 2, label: '2. Rol' },
              { n: 3, label: '3. Profil' },
            ].map((s) => (
              <div
                key={s.n}
                className={
                  s.n === wizardStepNumber
                    ? 'px-gutter-xs py-gutter-xs rounded bg-signal-yellow text-on-signal-yellow font-label text-label-sm text-center'
                    : s.n < wizardStepNumber
                    ? 'px-gutter-xs py-gutter-xs rounded bg-wayfinding-green text-on-wayfinding-green font-label text-label-sm text-center'
                    : 'px-gutter-xs py-gutter-xs rounded bg-light-surface-container-low text-light-on-surface-variant font-label text-label-sm text-center'
                }
              >
                {s.label}
              </div>
            ))}
          </div>
        )}

        {/* Step 1: Signed-Out */}
        {step === 'signedOut' && (
          <div className="flex flex-col gap-gutter-lg">
            <div className="flex flex-col gap-gutter-sm">
              <span className="self-start px-gutter-sm py-gutter-xs rounded-sm bg-signal-yellow text-on-signal-yellow font-label text-label-sm uppercase">
                ADIM 1 • SPORCU GİRİŞİ
              </span>
              <h2 className="font-headline text-headline-lg text-light-on-surface text-balance">
                {activeLang.loginTitle}
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                12 haftalık programını, istasyon ağırlıklarını ve tamamladığın seansları bulutta veya yerel profilinde kaydetmek için oturum aç.
              </p>
            </div>

            <div className="flex flex-col gap-gutter-sm">
              <button
                type="button"
                disabled={googleLoading}
                onClick={handleGoogleSignIn}
                className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-md rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-label text-label-lg hover:bg-light-surface-container transition-colors cursor-pointer"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"
                  />
                </svg>
                <span>{googleLoading ? 'Google Bağlanıyor...' : 'Google ile Giriş & Kuruluma Devam Et'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setAuth((prev) => ({
                    ...prev,
                    signedIn: true,
                    isGuest: true,
                    userName: 'Misafir Sporcu',
                    userEmail: 'yerel-oturum@hyrox-planner.local',
                    role: 'athlete',
                  }));
                  setStep('signedIn');
                }}
                className="w-full inline-flex items-center justify-center gap-gutter-xs px-gutter-lg py-gutter-sm rounded bg-signal-yellow text-on-signal-yellow font-label text-label-lg hover:bg-light-secondary-container transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  directions_run
                </span>
                <span>Misafir Sporcu Olarak Devam Et</span>
              </button>
            </div>

            <div className="pt-gutter-md border-t border-light-outline-variant grid grid-cols-3 gap-gutter-sm text-center">
              <div className="p-gutter-sm rounded bg-light-surface-container-low">
                <span className="font-mono text-mono-sm text-light-on-surface block">8</span>
                <span className="font-body text-body-sm text-light-on-surface-variant">İstasyon</span>
              </div>
              <div className="p-gutter-sm rounded bg-light-surface-container-low">
                <span className="font-mono text-mono-sm text-light-on-surface block">4</span>
                <span className="font-body text-body-sm text-light-on-surface-variant">Eğitim Fazı</span>
              </div>
              <div className="p-gutter-sm rounded bg-light-surface-container-low">
                <span className="font-mono text-mono-sm text-light-on-surface block">TV</span>
                <span className="font-body text-body-sm text-light-on-surface-variant">Salon Modu</span>
              </div>
            </div>
          </div>
        )}

        {/* Step 2: Role Select */}
        {step === 'roleSelect' && (
          <div className="flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between gap-gutter-sm">
              <span className="px-gutter-sm py-gutter-xs rounded-sm bg-signal-yellow text-on-signal-yellow font-label text-label-sm">
                ADIM 2 • ROL SEÇİMİ
              </span>
              <span className="font-mono text-mono-sm text-light-on-surface-variant">
                Profil Seçimi
              </span>
            </div>

            <div className="rounded border border-light-outline-variant bg-light-surface-container-low p-gutter-sm flex items-center gap-gutter-sm">
              <div className="w-10 h-10 rounded-full bg-light-inverse-surface text-signal-yellow flex items-center justify-center font-headline text-title-md">
                {initials}
              </div>
              <div>
                <p className="font-title text-title-md text-light-on-surface">{displayName}</p>
                <p className="font-body text-body-sm text-light-on-surface-variant">{displayEmail}</p>
              </div>
            </div>

            <div>
              <h2 className="font-headline text-headline-md text-light-on-surface">
                Hangi Rol ile Giriş Yapacaksın?
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant mt-gutter-xs">
                Rolünü seç; daha sonra üst platform menüsünden değiştirebilirsin.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-gutter-sm">
              <button
                type="button"
                onClick={() => setAuth((p) => ({ ...p, role: 'athlete' }))}
                className={`text-left p-gutter-md rounded-md flex items-start gap-gutter-sm cursor-pointer ${
                  auth.role === 'athlete'
                    ? 'border-2 border-light-inverse-surface bg-light-surface-container-lowest'
                    : 'border border-light-outline-variant bg-light-surface-container-low'
                }`}
              >
                <span
                  className="p-gutter-xs rounded bg-signal-yellow text-on-signal-yellow material-symbols-outlined text-title-md"
                  aria-hidden="true"
                >
                  directions_run
                </span>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className="font-headline text-title-md text-light-on-surface">
                      Sporcu Olarak Gir
                    </span>
                    {auth.role === 'athlete' && (
                      <span className="px-gutter-xs py-0.5 rounded-sm bg-signal-yellow text-on-signal-yellow font-label text-label-sm">
                        SEÇİLİ
                      </span>
                    )}
                  </div>
                  <p className="font-body text-body-sm text-light-on-surface-variant mt-gutter-xs">
                    Kendi antrenman planımı, takvimimi ve yarış hazırlığımı yöneteceğim.
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setAuth((p) => ({ ...p, role: 'coach' }))}
                className={`text-left p-gutter-md rounded-md flex items-start gap-gutter-sm cursor-pointer ${
                  auth.role === 'coach'
                    ? 'border-2 border-light-inverse-surface bg-light-surface-container-lowest'
                    : 'border border-light-outline-variant bg-light-surface-container-low'
                }`}
              >
                <span
                  className="p-gutter-xs rounded bg-light-inverse-surface text-signal-yellow material-symbols-outlined text-title-md"
                  aria-hidden="true"
                >
                  sports
                </span>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className="font-headline text-title-md text-light-on-surface">
                      Antrenör Olarak Gir
                    </span>
                    {auth.role === 'coach' && (
                      <span className="px-gutter-xs py-0.5 rounded-sm bg-signal-yellow text-on-signal-yellow font-label text-label-sm">
                        SEÇİLİ
                      </span>
                    )}
                  </div>
                  <p className="font-body text-body-sm text-light-on-surface-variant mt-gutter-xs">
                    Seans şablonları hazırlayıp TV ekranı ve zamanlayıcı akışını yöneteceğim.
                  </p>
                </div>
              </button>
            </div>

            <div className="flex items-center gap-gutter-sm">
              <button
                type="button"
                onClick={() => setStep('signedOut')}
                className="px-gutter-md py-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-low text-light-on-surface font-label text-label-sm cursor-pointer"
              >
                ← Geri
              </button>
              <button
                type="button"
                onClick={() => {
                  setObStep(1);
                  setStep('onboarding');
                }}
                className="flex-1 py-gutter-sm rounded bg-signal-yellow text-on-signal-yellow font-label text-label-lg hover:bg-light-secondary-container transition-colors cursor-pointer"
              >
                İleri: Atletik Profil →
              </button>
            </div>
          </div>
        )}

        {/* Step 3: 4-Step 60-Second Onboarding */}
        {step === 'onboarding' && (
          <div className="flex flex-col gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <div className="flex items-center justify-between gap-gutter-sm">
                <span className="px-gutter-sm py-gutter-xs rounded-sm bg-signal-yellow text-on-signal-yellow font-label text-label-sm">
                  60 SN KURULUM
                </span>
                <span className="font-mono text-mono-sm text-light-on-surface-variant">
                  ADIM {obStep} / 4
                </span>
              </div>
              <div className="grid grid-cols-4 gap-gutter-xs">
                {([1, 2, 3, 4] as const).map((s) => (
                  <button
                    key={s}
                    type="button"
                    aria-label={`Adım ${s}`}
                    onClick={() => setObStep(s)}
                    className={`h-2 rounded-full transition-colors cursor-pointer ${
                      s <= obStep ? 'bg-signal-yellow' : 'bg-light-surface-container'
                    }`}
                  />
                ))}
              </div>
            </div>

            {obStep === 1 && (
              <div className="flex flex-col gap-gutter-sm">
                <div>
                  <h2 className="font-headline text-headline-md text-light-on-surface">
                    Hedef &amp; Yarış Tarihi
                  </h2>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    Saat veya sensör gerekmez. Hedefini seç, varsa yarış tarihini gir.
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-gutter-xs">
                  {[
                    { id: 'First Timer (12H Starter)', title: 'İlk HYROX', sub: 'First Timer • Bitirme Odaklı' },
                    { id: 'Open Target (Sub 1:25)', title: 'Open Süre Hedefi', sub: 'Open Target • Sub 1:25' },
                    { id: 'Pro Prep (Sub 1:10)', title: 'Pro Hazırlık', sub: 'Pro Prep • Ağır İstasyon' },
                    { id: 'Engine Builder (Genel)', title: 'Hibrit Kondisyon', sub: 'Engine Builder • 12 Hafta' },
                  ].map((g) => (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => setPickedGoal(g.id)}
                      className={`text-left p-gutter-sm rounded cursor-pointer ${
                        pickedGoal === g.id
                          ? 'border-2 border-light-inverse-surface bg-light-surface-container-lowest'
                          : 'border border-light-outline-variant bg-light-surface-container-low'
                      }`}
                    >
                      <span className="font-title text-title-md text-light-on-surface block">
                        {g.title}
                      </span>
                      <span className="font-body text-body-sm text-light-on-surface-variant">
                        {g.sub}
                      </span>
                    </button>
                  ))}
                </div>
                <div className="grid grid-cols-2 gap-gutter-sm pt-gutter-xs">
                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-sm text-light-on-surface-variant uppercase">
                      Hedef Yarış
                    </span>
                    <select
                      value={raceName}
                      onChange={(e) => setRaceName(e.target.value)}
                      className="rounded border border-light-outline-variant bg-light-surface-container-low px-gutter-sm py-gutter-xs font-body text-body-sm"
                    >
                      <option value="HYROX Amsterdam">HYROX Amsterdam</option>
                      <option value="HYROX Londra">HYROX Londra</option>
                      <option value="HYROX Berlin">HYROX Berlin</option>
                      <option value="Standart 12H Blok">Tarih Yok (12H Blok)</option>
                    </select>
                  </label>
                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-sm text-light-on-surface-variant uppercase">
                      Yarış Tarihi (Ops.)
                    </span>
                    <input
                      type="date"
                      value={raceDate}
                      onChange={(e) => setRaceDate(e.target.value)}
                      className="rounded border border-light-outline-variant bg-light-surface-container-low px-gutter-sm py-gutter-xs font-mono text-mono-sm"
                    />
                  </label>
                </div>
              </div>
            )}

            {obStep === 2 && (
              <div className="flex flex-col gap-gutter-sm">
                <div>
                  <h2 className="font-headline text-headline-md text-light-on-surface">
                    Haftalık Gün &amp; Tempo Seviyesi
                  </h2>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    Haftada kaç gün antrenman yapabilirsin? 5K tempon hız bölgelerini belirler.
                  </p>
                </div>
                <div className="grid grid-cols-4 gap-gutter-xs">
                  {([3, 4, 5, 6] as const).map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setPickedDays(d)}
                      className={
                        pickedDays === d
                          ? 'py-gutter-sm rounded bg-signal-yellow text-on-signal-yellow font-mono text-mono-md cursor-pointer'
                          : 'py-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-low font-mono text-mono-md cursor-pointer'
                      }
                    >
                      {d} Gün
                    </button>
                  ))}
                </div>
                <div className="grid grid-cols-2 gap-gutter-sm">
                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-sm text-light-on-surface-variant uppercase">
                      Kategori
                    </span>
                    <select
                      value={catOption}
                      onChange={(e) => setCatOption(e.target.value)}
                      className="rounded border border-light-outline-variant bg-light-surface-container-low px-gutter-sm py-gutter-xs font-body text-body-sm"
                    >
                      <option value="Open Erkek">Open Erkek</option>
                      <option value="Open Kadın">Open Kadın</option>
                      <option value="Pro Erkek">Pro Erkek</option>
                      <option value="Pro Kadın">Pro Kadın</option>
                      <option value="Doubles">Doubles</option>
                    </select>
                  </label>
                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-sm text-light-on-surface-variant uppercase">
                      5K Tahmini Tempo
                    </span>
                    <input
                      type="text"
                      value={paceText}
                      onChange={(e) => setPaceText(e.target.value)}
                      className="rounded border border-light-outline-variant bg-light-surface-container-low px-gutter-sm py-gutter-xs font-mono text-mono-sm"
                    />
                  </label>
                </div>
              </div>
            )}

            {obStep === 3 && (
              <div className="flex flex-col gap-gutter-sm">
                <div>
                  <h2 className="font-headline text-headline-md text-light-on-surface">
                    Salon Ekipman Envanteri
                  </h2>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    Erişemediğin ekipmanları kapat; otomatik ikame kuralı anında atanır.
                  </p>
                </div>
                <div className="flex flex-col gap-gutter-xs">
                  {[
                    { key: 'SkiErg', label: 'SkiErg', hint: 'İkame → Band Pull-Down / Slam Ball' },
                    { key: 'RowErg', label: 'RowErg', hint: 'İkame → Shuttle Run / Burpee' },
                    { key: 'Sled', label: 'Sled Push & Pull', hint: 'İkame → Ağır Dumbbell Yürüyüşü / Bant İtişi' },
                    { key: 'WallBall', label: 'Wall Ball & Sandbag / KB', hint: 'İkame → Dumbbell Thruster & Lunge' },
                  ].map((eq) => {
                    const checked = !missingEquipment.includes(eq.key);
                    return (
                      <label
                        key={eq.key}
                        className="p-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-low flex items-center justify-between gap-gutter-sm cursor-pointer"
                      >
                        <div>
                          <span className="font-title text-title-md text-light-on-surface block">
                            {eq.label}
                          </span>
                          {!checked && (
                            <span className="font-mono text-mono-sm text-wayfinding-amber">
                              {eq.hint}
                            </span>
                          )}
                        </div>
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={(e) => toggleEquip(eq.key, e.target.checked)}
                          className="rounded text-wayfinding-green focus:ring-signal-yellow"
                        />
                      </label>
                    );
                  })}
                </div>
              </div>
            )}

            {obStep === 4 && (
              <div className="flex flex-col gap-gutter-sm">
                <div>
                  <h2 className="font-headline text-headline-md text-light-on-surface">
                    Ses &amp; Ekran Tercihi
                  </h2>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    Antrenman sırasında dokunmatik müdahaleyi sıfıra indir.
                  </p>
                </div>
                <div className="flex flex-col gap-gutter-xs">
                  <label className="p-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-low flex items-center justify-between cursor-pointer">
                    <span className="font-body text-body-sm text-light-on-surface">
                      Sesli Koçluk &amp; Son 5 sn Geri Sayım
                    </span>
                    <input
                      type="checkbox"
                      checked={prefVoice}
                      onChange={(e) => setPrefVoice(e.target.checked)}
                      className="rounded text-wayfinding-green focus:ring-signal-yellow"
                    />
                  </label>
                  <label className="p-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-low flex items-center justify-between cursor-pointer">
                    <span className="font-body text-body-sm text-light-on-surface">
                      Müzik Kısma (Audio Ducking)
                    </span>
                    <input
                      type="checkbox"
                      checked={prefDucking}
                      onChange={(e) => setPrefDucking(e.target.checked)}
                      className="rounded text-wayfinding-green focus:ring-signal-yellow"
                    />
                  </label>
                  <label className="p-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-low flex items-center justify-between cursor-pointer">
                    <span className="font-body text-body-sm text-light-on-surface">
                      Büyük Ekran / Tablet Yansıtma Modu
                    </span>
                    <input
                      type="checkbox"
                      checked={prefCast}
                      onChange={(e) => setPrefCast(e.target.checked)}
                      className="rounded text-wayfinding-green focus:ring-signal-yellow"
                    />
                  </label>
                </div>
              </div>
            )}

            <div className="flex items-center gap-gutter-sm pt-gutter-xs border-t border-light-outline-variant">
              <button
                type="button"
                onClick={() => (obStep > 1 ? setObStep((s) => (s - 1) as 1 | 2 | 3 | 4) : setStep('roleSelect'))}
                className="px-gutter-md py-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-low text-light-on-surface font-label text-label-sm cursor-pointer"
              >
                ← Geri
              </button>
              {obStep < 4 ? (
                <button
                  type="button"
                  onClick={() => setObStep((s) => (s + 1) as 1 | 2 | 3 | 4)}
                  className="flex-1 py-gutter-sm rounded bg-signal-yellow text-on-signal-yellow font-label text-label-lg cursor-pointer"
                >
                  İleri →
                </button>
              ) : (
                <button
                  type="button"
                  onClick={completeOnboarding}
                  className="flex-1 py-gutter-sm rounded bg-wayfinding-green text-on-wayfinding-green font-label text-label-lg cursor-pointer"
                >
                  Programımı Oluştur ✓
                </button>
              )}
            </div>
          </div>
        )}

        {/* Signed-In Summary */}
        {step === 'signedIn' && (
          <div className="flex flex-col gap-gutter-lg">
            <div className="flex items-center justify-between gap-gutter-sm">
              <span className="px-gutter-sm py-gutter-xs rounded-full bg-wayfinding-green text-on-wayfinding-green font-label text-label-sm">
                {cloudSyncActive ? 'GOOGLE BULUT BAĞLI ✓' : 'OTURUM AÇIK'}
              </span>
              <span className="px-gutter-sm py-gutter-xs rounded-sm bg-signal-yellow text-on-signal-yellow font-label text-label-sm">
                ROL: {auth.role === 'coach' ? 'ANTRENÖR' : 'SPORCU'}
              </span>
            </div>

            <div className="rounded border border-light-outline-variant bg-light-surface-container-low p-gutter-md flex items-center gap-gutter-md">
              <div className="w-12 h-12 rounded-full bg-signal-yellow text-on-signal-yellow flex items-center justify-center font-headline text-headline-md shrink-0">
                {initials}
              </div>
              <div>
                <p className="font-title text-title-md text-light-on-surface">{displayName}</p>
                <p className="font-body text-body-sm text-light-on-surface-variant">{displayEmail}</p>
                <p className="font-mono text-mono-sm text-light-on-surface mt-gutter-xs">
                  {auth.goal} • {planner.weeklyDays} Gün • {planner.division} • {auth.raceName}
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-gutter-sm">
              <div className="p-gutter-md rounded border border-light-outline-variant bg-light-surface-container-lowest flex items-center justify-between">
                <span className="font-body text-body-sm text-light-on-surface-variant">
                  Profil &amp; Bulut Senkronu
                </span>
                <span className="font-mono text-mono-sm text-wayfinding-green">
                  {cloudSyncActive ? 'Firebase Senkron' : 'Yerel Güncel'}
                </span>
              </div>

              <button
                type="button"
                onClick={() => setRoute('planner')}
                className="w-full inline-flex items-center justify-center gap-gutter-xs px-gutter-lg py-gutter-sm rounded bg-signal-yellow text-on-signal-yellow font-label text-label-lg hover:bg-light-secondary-container transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  directions_run
                </span>
                <span>Sporcu Çalışma Alanına Geç (Plan &amp; Takvim)</span>
              </button>

              {auth.role === 'coach' && (
                <button
                  type="button"
                  onClick={() => switchWorkspace('coach', 'coach-dashboard')}
                  className="w-full inline-flex items-center justify-center gap-gutter-xs px-gutter-lg py-gutter-sm rounded bg-light-inverse-surface text-light-inverse-on-surface font-label text-label-lg hover:opacity-90 transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    sports
                  </span>
                  <span>Antrenör &amp; Canlı TV Paneline Geç</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleSignOut}
                className="w-full inline-flex items-center justify-center gap-gutter-xs px-gutter-lg py-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-low text-light-on-surface font-label text-label-lg hover:bg-light-error-container hover:text-light-on-error-container transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  logout
                </span>
                <span>Oturumu Kapat</span>
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
