import { useCallback, useEffect, useState } from 'react';
import { AppHeader, WORKSPACE_MODES } from './components/AppHeader';
import { QuickLogScreen } from './components/QuickLogScreen';
import { QrConnectScreen } from './components/QrConnectScreen';
import { RaceCardScreen } from './components/RaceCardScreen';
import { RaceSimulationScreen } from './components/RaceSimulationScreen';
import { RulebookScreen } from './components/RulebookScreen';
import { SalonCompanionScreen } from './components/SalonCompanionScreen';
import {
  HelpModal as MobileHelpModal,
  MobileBottomNav,
  AppHeader as MobileHeader,
  NotificationsModal as MobileNotificationsModal,
} from './components/ShellChrome';
import { WorkoutTimerScreen } from './components/WorkoutTimerScreen';
import { useHyrox } from './context/HyroxContext';
import {
  INITIAL_BAG_ITEMS,
  INITIAL_COMPANION_ITEMS,
  INITIAL_MOBILE_NOTIFICATIONS,
  INITIAL_TIMELINE,
  WORKOUT_PRESETS,
} from './data/hyroxData';
import type {
  BagCheckItem,
  CoachNotification,
  QrConnection,
  QuickLogEntry,
  ScreenId,
  StationChecklistItem,
  TimelineStep,
} from './types';

// Athlete Web (10 Screens)
import { AnalyticsView } from './views/athlete/AnalyticsView';
import { AuthView } from './views/athlete/AuthView';
import { CalendarView } from './views/athlete/CalendarView';
import { DoublesPartnerView } from './views/athlete/DoublesPartnerView';
import { NotificationsView } from './views/athlete/NotificationsView';
import { PlannerView } from './views/athlete/PlannerView';
import { RaceCalendarView } from './views/athlete/RaceCalendarView';
import { RaceSimulationView } from './views/athlete/RaceSimulationView';
import { RulebookView } from './views/athlete/RulebookView';
import { TimerView } from './views/athlete/TimerView';

// Coach / Live TV / Admin Web (9 Screens)
import { AdminManagementScreen } from './views/coach/AdminManagementScreen';
import { AttendanceMakeupScreen } from './views/coach/AttendanceMakeupScreen';
import { CoachDashboardScreen } from './views/coach/CoachDashboardScreen';
import { GroupManagementScreen } from './views/coach/GroupManagementScreen';
import { LiveTvScreen } from './views/coach/LiveTvScreen';
import { MatchingScreen } from './views/coach/MatchingScreen';
import { TemplateLibraryScreen } from './views/coach/TemplateLibraryScreen';
import { VideoFeedbackScreen } from './views/coach/VideoFeedbackScreen';
import { WorkoutDesignerScreen } from './views/coach/WorkoutDesignerScreen';

const MOBILE_STORAGE_KEY = 'ams_hyrox_companion_v1';

interface MobilePersistedState {
  sessionTitle: string;
  selectedFolder: string;
  selectedWorkout: string;
  companionItems: StationChecklistItem[];
  companionRpe: number;
  timeline: TimelineStep[];
  bagItems: BagCheckItem[];
  notifications: CoachNotification[];
  qrConnections: QrConnection[];
}

function loadMobileState(): MobilePersistedState {
  try {
    const raw = window.localStorage.getItem(MOBILE_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<MobilePersistedState>;
      return {
        sessionTitle: parsed.sessionTitle || 'SEANS B • GÜÇ + İSTASYON',
        selectedFolder: parsed.selectedFolder || 'f-root-1',
        selectedWorkout: parsed.selectedWorkout || 'w-1',
        companionItems: parsed.companionItems || INITIAL_COMPANION_ITEMS,
        companionRpe: parsed.companionRpe || 7,
        timeline: parsed.timeline || INITIAL_TIMELINE,
        bagItems: parsed.bagItems || INITIAL_BAG_ITEMS,
        notifications: parsed.notifications || INITIAL_MOBILE_NOTIFICATIONS,
        qrConnections: parsed.qrConnections || [],
      };
    }
  } catch {
    // ignore storage errors
  }
  return {
    sessionTitle: 'SEANS B • GÜÇ + İSTASYON',
    selectedFolder: 'f-root-1',
    selectedWorkout: 'w-1',
    companionItems: INITIAL_COMPANION_ITEMS,
    companionRpe: 7,
    timeline: INITIAL_TIMELINE,
    bagItems: INITIAL_BAG_ITEMS,
    notifications: INITIAL_MOBILE_NOTIFICATIONS,
    qrConnections: [],
  };
}

function MobileCompanionWorkspace() {
  const {
    workspaceMode,
    switchWorkspace,
    mobileScreen,
    setMobileScreen,
    quickLogs,
    addQuickLog,
    cloudSyncActive,
    firebaseUser,
    signInWithGoogle,
    signOutGoogle,
    wsConnected,
  } = useHyrox();

  const [mState, setMState] = useState<MobilePersistedState>(loadMobileState);
  const [sessionSaved, setSessionSaved] = useState(false);
  const [timerStatusBadge, setTimerStatusBadge] = useState<string>('EMOM • IDLE');
  const [notifOpen, setNotifOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(MOBILE_STORAGE_KEY, JSON.stringify(mState));
    } catch {
      // ignore storage quota errors
    }
  }, [mState]);

  const navigateMobile = useCallback(
    (screen: ScreenId) => {
      setMobileScreen(screen);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [setMobileScreen]
  );

  const unreadCount = mState.notifications.filter((n) => n.unread).length;

  const handleLoadLesson = () => {
    const preset = WORKOUT_PRESETS[mState.selectedWorkout] || WORKOUT_PRESETS['w-1'];
    setSessionSaved(false);
    setMState((prev) => ({
      ...prev,
      sessionTitle: preset.title,
      companionItems: preset.items.map((it) => ({ ...it })),
    }));
  };

  const handleToggleItem = (id: string) => {
    setSessionSaved(false);
    setMState((prev) => ({
      ...prev,
      companionItems: prev.companionItems.map((it) =>
        it.id === id ? { ...it, done: !it.done } : it
      ),
    }));
  };

  const handleSaveSession = (elapsedSeconds: number) => {
    setSessionSaved(true);
    const min = Math.floor(elapsedSeconds / 60);
    const sec = elapsedSeconds % 60;
    const formatted = `${String(min).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
    const entry: QuickLogEntry = {
      id: `sess-${Date.now()}`,
      assignmentTitle: mState.sessionTitle,
      result: `${mState.companionItems.filter((i) => i.done).length}/${mState.companionItems.length} blok • ${formatted}`,
      rpe: mState.companionRpe,
      note: 'Salon Modu üzerinden tamamlandı',
      createdAt: new Date().toISOString(),
    };
    addQuickLog(entry);
  };

  const handleCycleTimeline = (id: string) => {
    const order: TimelineStep['status'][] = ['TAMAM', 'SIRADA', 'BEKLİYOR'];
    setMState((prev) => ({
      ...prev,
      timeline: prev.timeline.map((step) => {
        if (step.id !== id) return step;
        const nextIdx = (order.indexOf(step.status) + 1) % order.length;
        return { ...step, status: order[nextIdx] };
      }),
    }));
  };

  const handleToggleBagItem = (id: string) => {
    setMState((prev) => ({
      ...prev,
      bagItems: prev.bagItems.map((item) =>
        item.id === id ? { ...item, checked: !item.checked } : item
      ),
    }));
  };

  const handleMarkAllRead = () => {
    setMState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, unread: false })),
    }));
  };

  const handleOpenNotificationTarget = (id: string, targetScreen: ScreenId) => {
    setMobileScreen(targetScreen);
    setMState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.id === id ? { ...n, unread: false } : n
      ),
    }));
    setNotifOpen(false);
  };

  const handleConnectUser = (conn: QrConnection) => {
    setMState((prev) => {
      const exists = prev.qrConnections.some((c) => c.code === conn.code);
      const nextConns = exists
        ? prev.qrConnections.map((c) => (c.code === conn.code ? conn : c))
        : [conn, ...prev.qrConnections];
      return { ...prev, qrConnections: nextConns };
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-light-background text-light-on-background">
      {/* Top Unified Platform Bar */}
      <div className="bg-dark-surface-container-lowest border-b border-dark-outline-variant">
        <div className="max-w-7xl mx-auto px-4 lg:px-6 py-1.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Platform Modu">
            <span className="font-label text-[10px] uppercase tracking-wider text-dark-on-surface-variant mr-1 hidden sm:inline">
              PLATFORM MODU:
            </span>
            {WORKSPACE_MODES.map((m) => {
              const active = workspaceMode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => switchWorkspace(m.id)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-label font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-signal-yellow text-on-signal-yellow'
                      : 'bg-dark-surface-container text-dark-on-surface hover:bg-dark-surface-container-high border border-dark-outline-variant'
                  }`}
                >
                  <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                    {m.icon}
                  </span>
                  <span>{m.label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            {wsConnected && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-wayfinding-green/20 border border-wayfinding-green/40 text-wayfinding-green font-mono text-[11px] whitespace-nowrap">
                <span className="w-1.5 h-1.5 rounded-full bg-wayfinding-green" />
                <span>WS Canlı</span>
              </span>
            )}
            <button
              type="button"
              onClick={() => (firebaseUser ? void signOutGoogle() : void signInWithGoogle())}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-label font-semibold border transition-colors whitespace-nowrap cursor-pointer ${
                cloudSyncActive
                  ? 'bg-wayfinding-green/20 border-wayfinding-green text-wayfinding-green'
                  : 'bg-dark-surface-container border-dark-outline-variant text-dark-on-surface hover:border-signal-yellow'
              }`}
            >
              <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                {cloudSyncActive ? 'cloud_done' : 'login'}
              </span>
              <span>
                {firebaseUser
                  ? firebaseUser.displayName?.split(' ')[0] || 'Google Bağlı'
                  : 'Google Giriş'}
              </span>
            </button>
          </div>
        </div>
      </div>

      <MobileHeader
        activeScreen={mobileScreen}
        onNavigate={navigateMobile}
        unreadCount={unreadCount}
        onOpenNotifications={() => setNotifOpen(true)}
        onOpenHelp={() => setHelpOpen(true)}
        timerModeBadge={mobileScreen === 'timer' ? timerStatusBadge : undefined}
      />

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 lg:px-6 py-4 lg:py-6 pb-20 lg:pb-8">
        {mobileScreen === 'companion' && (
          <SalonCompanionScreen
            sessionTitle={mState.sessionTitle}
            items={mState.companionItems}
            selectedFolder={mState.selectedFolder}
            selectedWorkout={mState.selectedWorkout}
            rpe={mState.companionRpe}
            sessionSaved={sessionSaved}
            onSelectFolder={(folderId) =>
              setMState((prev) => ({ ...prev, selectedFolder: folderId }))
            }
            onSelectWorkout={(workoutId) =>
              setMState((prev) => ({ ...prev, selectedWorkout: workoutId }))
            }
            onLoadLesson={handleLoadLesson}
            onToggleItem={handleToggleItem}
            onChangeRpe={(val) => {
              setSessionSaved(false);
              setMState((prev) => ({ ...prev, companionRpe: val }));
            }}
            onSaveSession={handleSaveSession}
            onNavigate={navigateMobile}
          />
        )}

        {mobileScreen === 'timer' && (
          <WorkoutTimerScreen
            onStatusChange={setTimerStatusBadge}
            onCompleteWorkout={(rpe, mode, round) => {
              addQuickLog({
                id: `timer-${Date.now()}`,
                assignmentTitle: `Saha Zamanlayıcı (${mode})`,
                result: `${round} / 16 Tur`,
                rpe,
                note: 'Saha kronometresi ile kaydedildi',
                createdAt: new Date().toISOString(),
              });
            }}
            onNavigate={navigateMobile}
          />
        )}

        {mobileScreen === 'simulation' && (
          <RaceSimulationScreen onNavigate={navigateMobile} />
        )}

        {mobileScreen === 'race-card' && (
          <RaceCardScreen
            timeline={mState.timeline}
            bagItems={mState.bagItems}
            onCycleTimelineStatus={handleCycleTimeline}
            onToggleBagItem={handleToggleBagItem}
            onNavigate={navigateMobile}
          />
        )}

        {mobileScreen === 'rulebook' && <RulebookScreen onNavigate={navigateMobile} />}

        {mobileScreen === 'quick-log' && (
          <QuickLogScreen
            logs={quickLogs}
            onSubmitLog={(entry) => {
              addQuickLog({
                ...entry,
                id: `ql-${Date.now()}`,
                createdAt: new Date().toISOString(),
              });
            }}
          />
        )}

        {mobileScreen === 'qr-connect' && (
          <QrConnectScreen
            connections={mState.qrConnections}
            onConnectUser={handleConnectUser}
          />
        )}
      </main>

      <MobileBottomNav activeScreen={mobileScreen} onNavigate={navigateMobile} />

      <MobileNotificationsModal
        open={notifOpen}
        onClose={() => setNotifOpen(false)}
        notifications={mState.notifications}
        onMarkAllRead={handleMarkAllRead}
        onOpenTarget={handleOpenNotificationTarget}
      />

      <MobileHelpModal
        open={helpOpen}
        onClose={() => setHelpOpen(false)}
        activeScreen={mobileScreen}
        onNavigate={navigateMobile}
      />
    </div>
  );
}

export default function App() {
  const { workspaceMode, route, activeScreen, toastMessage } = useHyrox();

  return (
    <div className="min-h-screen flex flex-col bg-light-background text-light-on-background">
      {/* Workspace 1: Athlete Web (10 Screens) */}
      {workspaceMode === 'athlete' && (
        <>
          <AppHeader />
          <main className="flex-1 max-w-7xl w-full mx-auto px-gutter-md lg:px-gutter-lg py-gutter-lg">
            {route === 'planner' && <PlannerView />}
            {route === 'calendar' && <CalendarView />}
            {route === 'timer' && <TimerView />}
            {route === 'simulation' && <RaceSimulationView />}
            {route === 'doubles' && <DoublesPartnerView />}
            {route === 'analytics' && <AnalyticsView />}
            {route === 'races' && <RaceCalendarView />}
            {route === 'rulebook' && <RulebookView />}
            {route === 'notifications' && <NotificationsView />}
            {route === 'auth' && <AuthView />}
          </main>
          <footer className="border-t border-light-outline-variant bg-light-surface-container-low py-gutter-md">
            <div className="max-w-7xl mx-auto px-gutter-md lg:px-gutter-lg flex flex-wrap items-center justify-between gap-gutter-sm font-mono text-mono-sm text-light-on-surface-variant">
              <span>AMS • HYROX AKILLI YARIŞ &amp; ANTRENMAN PLATFORMU</span>
              <span>Schiphol Wayfinding Edition • Web + Salon TV + Native Mobil</span>
            </div>
          </footer>
        </>
      )}

      {/* Workspace 2: Coach / Live TV / Admin Web (9 Screens) */}
      {workspaceMode === 'coach' && (
        <>
          {activeScreen === 'coach-dashboard' && <CoachDashboardScreen />}
          {activeScreen === 'workout-designer' && <WorkoutDesignerScreen />}
          {activeScreen === 'live-tv' && <LiveTvScreen />}
          {activeScreen === 'template-library' && <TemplateLibraryScreen />}
          {activeScreen === 'group-management' && <GroupManagementScreen />}
          {activeScreen === 'coach-athlete-matching' && <MatchingScreen />}
          {activeScreen === 'attendance-makeup' && <AttendanceMakeupScreen />}
          {activeScreen === 'video-feedback' && <VideoFeedbackScreen />}
          {activeScreen === 'admin-management' && <AdminManagementScreen />}
        </>
      )}

      {/* Workspace 3: Mobile Companion Web (7 Screens) */}
      {workspaceMode === 'mobile' && <MobileCompanionWorkspace />}

      {/* Global Toast Banner */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-50 px-gutter-lg py-gutter-sm rounded-md bg-light-inverse-surface text-signal-yellow border border-signal-yellow shadow-xl font-label text-label-lg"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
