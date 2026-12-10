import React, { useEffect, useState } from 'react';
import { WORKSPACE_MODES } from '../../components/AppHeader';
import { SafeImg } from '../../components/SafeImg';
import { useHyrox } from '../../context/HyroxContext';
import { COACH_PAGE_HELP, IMAGES, TV_LIVE_BLOCKS } from '../../data/hyroxData';

function formatClock(sec: number): string {
  const m = Math.floor(sec / 60);
  const r = sec % 60;
  return `${m < 10 ? '0' + m : m}:${r < 10 ? '0' + r : r}`;
}

export const LiveTvScreen: React.FC = () => {
  const {
    workspaceMode,
    switchWorkspace,
    activeTvWorkout,
    tvMode,
    setTvMode,
    tvRoomId,
    liveRoomState,
    syncLiveRoomState,
    wsConnected,
    navigate,
    coachNotifications,
    markAllNotificationsRead,
    showToast,
  } = useHyrox();

  const [blockIdx, setBlockIdx] = useState(liveRoomState.currentBlockIndex || 0);
  const [running, setRunning] = useState(liveRoomState.status === 'running');
  const [secLeft, setSecLeft] = useState(liveRoomState.remainingSeconds || TV_LIVE_BLOCKS[0].sec);
  const [copiedLink, setCopiedLink] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);

  const currentBlock = TV_LIVE_BLOCKS[blockIdx % TV_LIVE_BLOCKS.length];
  const unreadCount = coachNotifications.filter((n) => !n.read).length;
  const helpInfo = COACH_PAGE_HELP['live-tv'];

  // Sync incoming remote WS / Firestore updates into local clock state
  useEffect(() => {
    setBlockIdx(liveRoomState.currentBlockIndex % TV_LIVE_BLOCKS.length);
    setRunning(liveRoomState.status === 'running');
    setSecLeft(liveRoomState.remainingSeconds);
  }, [
    liveRoomState.currentBlockIndex,
    liveRoomState.status,
    liveRoomState.remainingSeconds,
  ]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setSecLeft((prev) => {
        if (!running) return prev;
        return prev > 0 ? prev - 1 : 0;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [running]);

  const handleToggleRunning = () => {
    const nextRunning = !running;
    setRunning(nextRunning);
    syncLiveRoomState({
      status: nextRunning ? 'running' : 'paused',
      remainingSeconds: secLeft,
    });
  };

  const handleNextBlock = () => {
    const next = (blockIdx + 1) % TV_LIVE_BLOCKS.length;
    const nextBlock = TV_LIVE_BLOCKS[next];
    setBlockIdx(next);
    setSecLeft(nextBlock.sec);
    syncLiveRoomState({
      currentBlockIndex: next,
      remainingSeconds: nextBlock.sec,
      roundLabel: nextBlock.roundLabel,
      stationText: nextBlock.station,
      tempoText: nextBlock.tempo,
      spotifyTrack: nextBlock.track,
      bpm: Number.parseInt(nextBlock.bpm, 10) || 144,
    });
  };

  const handleCopyTvLink = () => {
    const url = `${window.location.origin}/?workspace=coach&room=${encodeURIComponent(tvRoomId)}&mode=${tvMode}`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(url).catch(() => {});
    }
    setCopiedLink(true);
    showToast('Canlı TV oda bağlantısı kopyalandı ✓');
    window.setTimeout(() => setCopiedLink(false), 2500);
  };

  return (
    <div className="bg-dark-background text-dark-on-background font-body min-h-screen flex flex-col">
      {/* Compact Top Exit & Platform Switcher Strip */}
      <div className="bg-dark-surface-container-lowest border-b border-dark-outline-variant">
        <div className="max-w-7xl mx-auto px-gutter-lg py-2 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => navigate('coach-dashboard')}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-signal-yellow text-on-signal-yellow font-label text-xs font-semibold cursor-pointer"
            >
              <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                arrow_back
              </span>
              <span>Antrenör Paneline Dön</span>
            </button>
            {WORKSPACE_MODES.map((m) => {
              const active = workspaceMode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() =>
                    m.id === 'coach' ? navigate('coach-dashboard') : switchWorkspace(m.id)
                  }
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-label font-semibold cursor-pointer ${
                    active
                      ? 'bg-dark-surface-container-high text-signal-yellow border border-signal-yellow/50'
                      : 'bg-dark-surface-container text-dark-on-surface-variant hover:text-dark-on-surface border border-dark-outline-variant'
                  }`}
                >
                  <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                    {m.icon}
                  </span>
                  <span>{m.label}</span>
                </button>
              );
            })}
          </div>
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded font-mono text-xs ${
              wsConnected
                ? 'bg-wayfinding-green/20 text-wayfinding-green border border-wayfinding-green/40'
                : 'bg-dark-surface-container text-dark-on-surface-variant border border-dark-outline-variant'
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                wsConnected ? 'bg-wayfinding-green' : 'bg-wayfinding-amber'
              }`}
            />
            <span>Oda: {tvRoomId} • {wsConnected ? 'WebSocket Canlı' : 'Yerel Senkron'}</span>
          </span>
        </div>
      </div>

      <div className="flex-1 flex flex-col justify-between p-gutter-lg gap-gutter-lg max-w-7xl w-full mx-auto">
        {/* TV Top Wayfinding Bar */}
        <header className="flex flex-wrap items-center justify-between gap-gutter-md border-b border-dark-outline-variant pb-gutter-md">
          <div className="flex items-center gap-gutter-md">
            <SafeImg
              src={activeTvWorkout?.brandLogoUrl || IMAGES.coachCan}
              alt="Antrenör / Salon Logosu"
              className="w-12 h-12 rounded object-cover border-2 border-signal-yellow shrink-0"
            />
            <div className="px-gutter-md py-gutter-xs rounded-sm bg-signal-yellow text-on-signal-yellow font-headline text-title-md whitespace-nowrap">
              {liveRoomState.brandName || 'COACH CAN • SALON TV'}
            </div>
            <div>
              <h1 className="font-headline text-headline-lg text-dark-on-surface">
                {tvMode === 'poster'
                  ? activeTvWorkout?.title || liveRoomState.workoutTitle
                  : liveRoomState.workoutTitle || 'SEANS B — EMOM ENGINE & SLED POWER'}
              </h1>
              <p className="font-body text-body-md text-dark-on-surface-variant">
                Grup: Open &amp; Pro Akşam Seansı • {activeTvWorkout?.rounds || liveRoomState.rounds || 2} Tur •{' '}
                {activeTvWorkout?.durationMin || liveRoomState.durationMin || 48} DK •{' '}
                {activeTvWorkout?.stationMode === 'SINGLE' ? 'Tek İstasyon' : 'Çoklu İstasyon'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-gutter-sm">
            <button
              type="button"
              onClick={() => setTvMode('live')}
              className={
                tvMode === 'live'
                  ? 'px-gutter-md py-gutter-xs rounded bg-signal-yellow text-on-signal-yellow font-label text-label-sm cursor-pointer'
                  : 'px-gutter-md py-gutter-xs rounded border border-dark-outline-variant bg-dark-surface-container text-dark-on-surface font-label text-label-sm cursor-pointer'
              }
            >
              Canlı Sayaç
            </button>
            <button
              type="button"
              onClick={() => setTvMode('poster')}
              className={
                tvMode === 'poster'
                  ? 'px-gutter-md py-gutter-xs rounded bg-signal-yellow text-on-signal-yellow font-label text-label-sm cursor-pointer'
                  : 'px-gutter-md py-gutter-xs rounded border border-dark-outline-variant bg-dark-surface-container text-dark-on-surface font-label text-label-sm cursor-pointer'
              }
            >
              Statik Poster
            </button>
            <button
              type="button"
              onClick={handleCopyTvLink}
              className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded border border-dark-outline-variant bg-dark-surface-container text-signal-yellow font-label text-label-sm hover:bg-dark-surface-container-high cursor-pointer"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                link
              </span>
              <span>{copiedLink ? 'TV Linki Kopyalandı ✓' : 'TV Linkini Kopyala'}</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('workout-designer')}
              className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded border border-dark-outline-variant bg-dark-surface-container text-dark-on-surface font-label text-label-sm hover:bg-dark-surface-container-high cursor-pointer"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                edit_note
              </span>
              <span>Ders Tasarla</span>
            </button>
            <button
              type="button"
              onClick={() => {
                markAllNotificationsRead();
                showToast(
                  coachNotifications[0]
                    ? `Son Bildirim: ${coachNotifications[0].title}`
                    : 'Yeni bildirim yok'
                );
              }}
              aria-label="Bildirimler"
              className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded bg-dark-surface-container border border-dark-outline-variant text-dark-on-surface font-label text-label-sm hover:bg-dark-surface-container-high cursor-pointer"
            >
              <span
                className="material-symbols-outlined text-title-md text-signal-yellow"
                aria-hidden="true"
              >
                notifications
              </span>
              <span className="px-gutter-xs rounded-full bg-signal-yellow text-on-signal-yellow font-mono text-mono-sm tabular-nums">
                {unreadCount > 0 ? unreadCount : coachNotifications.length}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setHelpOpen(true)}
              aria-label="Bu Sayfa Ne Yapar?"
              className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-dark-surface-container-high hover:bg-signal-yellow hover:text-on-signal-yellow border border-dark-outline-variant text-signal-yellow transition-colors cursor-pointer shrink-0"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                help
              </span>
            </button>
          </div>
        </header>

        {/* MODE 1: Giant Glanceable Timer & Active Station */}
        {tvMode === 'live' ? (
          <main className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch flex-1">
            {/* Left: Giant Countdown */}
            <section className="lg:col-span-7 bg-dark-surface-container border border-dark-outline-variant rounded-md p-gutter-xl flex flex-col justify-between gap-gutter-lg">
              <div className="flex items-center justify-between gap-gutter-sm">
                <span className="px-gutter-md py-gutter-xs rounded-sm bg-signal-yellow text-on-signal-yellow font-label text-label-lg">
                  {currentBlock.badge}
                </span>
                <span className="font-mono text-mono-md text-dark-on-surface-variant tabular-nums">
                  {liveRoomState.roundLabel || currentBlock.roundLabel}
                </span>
              </div>

              <div className="flex flex-col gap-gutter-sm">
                <div className="font-mono text-signal-yellow tabular-nums text-[72px] sm:text-[96px] leading-none font-bold">
                  {formatClock(secLeft)}
                </div>
                <h2 className="font-headline text-headline-lg text-dark-on-surface">
                  {liveRoomState.stationText || currentBlock.station}
                </h2>
                <p className="font-body text-body-md text-dark-on-surface-variant">
                  {liveRoomState.tempoText || currentBlock.tempo}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-gutter-sm pt-gutter-md border-t border-dark-outline-variant">
                <button
                  type="button"
                  onClick={handleToggleRunning}
                  className="inline-flex items-center gap-gutter-xs px-gutter-lg py-gutter-sm rounded bg-signal-yellow text-on-signal-yellow font-label text-label-lg cursor-pointer"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    {running ? 'pause' : 'play_arrow'}
                  </span>
                  <span>{running ? 'Duraklat' : 'Devam Et'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleNextBlock}
                  className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded border border-dark-outline-variant bg-dark-surface-container-high text-dark-on-surface font-label text-label-lg cursor-pointer"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    skip_next
                  </span>
                  <span>Sonraki Blok &amp; Şarkı</span>
                </button>
              </div>
            </section>

            {/* Right: Next Up Queue + Lane Summary */}
            <section className="lg:col-span-5 flex flex-col gap-gutter-lg">
              <div className="bg-dark-surface-container-low border border-dark-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
                <span className="font-label text-label-sm text-dark-on-surface-variant">
                  SIRADAKİ BLOKLAR
                </span>
                <div className="flex flex-col gap-gutter-sm">
                  <div className="p-gutter-md rounded bg-dark-surface-container border border-dark-outline-variant flex items-center justify-between">
                    <div>
                      <p className="font-headline text-title-md text-dark-on-surface">
                        Blok 3: Aktif Dinlenme
                      </p>
                      <p className="font-body text-body-sm text-dark-on-surface-variant">
                        Nabız Düşürme &amp; Su Molası • 98 BPM
                      </p>
                    </div>
                    <span className="font-mono text-mono-md text-dark-tertiary tabular-nums">
                      03:00
                    </span>
                  </div>
                  <div className="p-gutter-md rounded bg-dark-surface-container border border-dark-outline-variant flex items-center justify-between">
                    <div>
                      <p className="font-headline text-title-md text-dark-on-surface">
                        Blok 4: Wall Ball Finisher
                      </p>
                      <p className="font-body text-body-sm text-dark-on-surface-variant">
                        100 Tekrar For Time • 152 BPM
                      </p>
                    </div>
                    <span className="font-mono text-mono-md text-signal-yellow tabular-nums">
                      06:00
                    </span>
                  </div>
                </div>
              </div>

              <div className="bg-dark-surface-container-low border border-dark-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-sm flex-1">
                <span className="font-label text-label-sm text-dark-on-surface-variant">
                  ÖNDE GELEN SPORCULAR (CANLI)
                </span>
                <div className="grid grid-cols-2 gap-gutter-sm">
                  {[
                    { name: 'Ahmet T.', round: 'Tur 6', highlight: true },
                    { name: 'Zeynep K.', round: 'Tur 6', highlight: true },
                    { name: 'Mert Y.', round: 'Tur 5', highlight: false },
                    { name: 'Elif S.', round: 'Tur 5', highlight: false },
                  ].map((ath) => (
                    <div
                      key={ath.name}
                      className="p-gutter-sm rounded bg-dark-surface-container border border-dark-outline-variant flex items-center justify-between"
                    >
                      <span className="font-body text-body-md text-dark-on-surface">
                        {ath.name}
                      </span>
                      <span
                        className={`font-mono text-mono-sm tabular-nums ${
                          ath.highlight ? 'text-signal-yellow' : 'text-dark-on-surface-variant'
                        }`}
                      >
                        {ath.round}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </main>
        ) : (
          /* MODE 2: Static High-Contrast TV Poster */
          <section className="flex-1 rounded-md bg-dark-surface-container border-2 border-signal-yellow p-gutter-xl flex flex-col justify-between gap-gutter-lg">
            <div className="flex flex-wrap items-center justify-between gap-gutter-md border-b border-dark-outline-variant pb-gutter-md">
              <div>
                <span className="px-gutter-sm py-gutter-xs rounded-sm bg-signal-yellow text-on-signal-yellow font-label text-label-sm">
                  STATİK TV DERS POSTERİ •{' '}
                  {activeTvWorkout?.stationMode === 'SINGLE' ? 'TEK İSTASYON' : 'ÇOKLU İSTASYON'}
                </span>
                <h2 className="font-headline text-display-md text-dark-on-surface mt-gutter-xs">
                  {activeTvWorkout?.title || liveRoomState.workoutTitle}
                </h2>
              </div>
              <div className="flex items-center gap-gutter-md">
                <div className="px-gutter-lg py-gutter-sm rounded bg-dark-background border border-dark-outline-variant text-center">
                  <span className="font-label text-label-sm text-dark-on-surface-variant block">
                    TOPLAM SÜRE
                  </span>
                  <span className="font-mono text-mono-lg text-signal-yellow font-bold tabular-nums">
                    {activeTvWorkout?.durationMin || liveRoomState.durationMin || 48} DK
                  </span>
                </div>
                <div className="px-gutter-lg py-gutter-sm rounded bg-signal-yellow text-on-signal-yellow text-center">
                  <span className="font-label text-label-sm block">TUR SAYISI</span>
                  <span className="font-mono text-mono-lg font-bold tabular-nums">
                    {activeTvWorkout?.rounds || liveRoomState.rounds || 2} TUR
                  </span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md flex-1">
              {(activeTvWorkout?.stations || []).map((st, idx) => (
                <article
                  key={`${st.name}-${idx}`}
                  className="rounded-md bg-dark-background border border-dark-outline-variant p-gutter-md flex flex-col gap-gutter-sm"
                >
                  <div className="flex items-center justify-between gap-gutter-xs">
                    <span className="w-9 h-9 rounded-sm bg-signal-yellow text-on-signal-yellow font-mono text-mono-lg font-bold flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <span className="font-mono text-mono-sm text-signal-yellow tabular-nums">
                      {st.workSec} sn ÇALIŞ • {st.restSec} sn DİNLEN
                    </span>
                  </div>
                  <SafeImg
                    src={st.img}
                    alt={st.name}
                    className="w-full h-32 object-cover rounded border border-dark-outline-variant"
                  />
                  <h3 className="font-headline text-title-md text-dark-on-surface">{st.name}</h3>
                  <p className="font-body text-body-sm text-dark-on-surface-variant">{st.target}</p>
                </article>
              ))}
            </div>
          </section>
        )}

        {/* Spotify Now Playing & BPM Sync Footer */}
        <footer className="bg-dark-surface-container border border-dark-outline-variant rounded-md p-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-md">
            <SafeImg
              src={IMAGES.spotifyCover}
              alt="Spotify HYROX Sled Drive Albüm Kapağı"
              className="w-12 h-12 rounded object-cover border border-dark-outline-variant shrink-0"
            />
            <div>
              <p className="font-label text-label-sm text-dark-on-surface-variant">
                SPOTIFY SALON SENKRONİZASYONU • OTOMATİK BPM GEÇİŞİ AKTİF
              </p>
              <p className="font-headline text-title-md text-dark-on-surface">
                {liveRoomState.spotifyTrack || currentBlock.track}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-gutter-md">
            <span className="px-gutter-md py-gutter-xs rounded-sm bg-dark-surface-container-high border border-dark-outline-variant font-mono text-mono-md text-signal-yellow tabular-nums">
              {liveRoomState.bpm ? `${liveRoomState.bpm} BPM` : currentBlock.bpm}
            </span>
            <span className="font-mono text-mono-sm text-dark-on-surface-variant tabular-nums">
              Oda: {tvRoomId} • {wsConnected ? 'WebSocket Canlı' : 'Yerel Mod'}
            </span>
          </div>
        </footer>
      </div>

      {/* Help Modal for TV Screen */}
      {helpOpen && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setHelpOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center p-gutter-md bg-black/70"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-md border border-light-outline bg-light-surface-container-lowest text-light-on-surface shadow-xl overflow-hidden"
          >
            <div className="bg-light-inverse-surface text-light-inverse-on-surface px-gutter-lg py-gutter-md flex items-center justify-between">
              <h2 className="font-headline text-title-lg">{helpInfo.title}</h2>
              <button
                type="button"
                onClick={() => setHelpOpen(false)}
                aria-label="Kapat"
                className="p-1 rounded hover:bg-dark-surface-container-high cursor-pointer"
              >
                <span className="material-symbols-outlined" aria-hidden="true">
                  close
                </span>
              </button>
            </div>
            <div className="p-gutter-lg flex flex-col gap-gutter-md">
              <p className="font-body text-body-md">{helpInfo.summary}</p>
              <ul className="flex flex-col gap-2 font-body text-body-sm">
                {helpInfo.actions.map((a) => (
                  <li key={a} className="flex items-start gap-2">
                    <span
                      className="material-symbols-outlined text-[18px] text-wayfinding-green mt-0.5 shrink-0"
                      aria-hidden="true"
                    >
                      check_circle
                    </span>
                    <span>{a}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
