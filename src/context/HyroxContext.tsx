import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import type { LiveRoomState, LiveWsClientMessage, LiveWsServerMessage } from '../../shared/apiContract';
import { auth, db, googleProvider, handleFirestoreError, OperationType } from '../firebase';
import {
  INITIAL_ADMIN_USERS,
  INITIAL_ATTENDANCE,
  INITIAL_COACH_NOTIFICATIONS,
  INITIAL_DOUBLES_SHARES,
  INITIAL_FOLDERS,
  INITIAL_GROUPS,
  INITIAL_NOTIFICATIONS,
  INITIAL_PEOPLE,
  INITIAL_RACES,
  INITIAL_RELATIONS,
  INITIAL_ROSTER,
  INITIAL_VIDEOS,
  INITIAL_WORKOUTS,
  TV_LIVE_BLOCKS,
} from '../data/hyroxData';
import type {
  AdminUser,
  AppNotification,
  AppRoute,
  AthleteRosterItem,
  AttendanceRecord,
  AttendanceStatus,
  AuthSessionState,
  CalendarState,
  ClassGroup,
  CoachFolder,
  CoachScreenId,
  CoachWorkout,
  CompletedWorkoutRecord,
  DirectoryPerson,
  DoublesShareRow,
  ExtraAssignment,
  ExtraAssignmentState,
  MobileScreenId,
  N2NRelation,
  NotificationItem,
  OfficialRace,
  PlannerState,
  QuickLogEntry,
  SessionKey,
  UserRole,
  VideoSubmission,
  WorkspaceMode,
} from '../types/hyrox';

const DEFAULT_PLANNER_STATE: PlannerState = {
  activeTab: 'setup',
  athleteName: 'Athlete',
  level: 'Beginner',
  division: 'Men Open',
  totalWeeks: 12,
  weeklyDays: 4,
  targetTimeMin: 90,
  startDate: '2026-12-14',
  thresholdPace: 5.0,
  previewPhase: 'BUILD',
  tvSession: 'B',
  painNote: 'Sol diz hafif yük hassasiyeti',
  manual: {
    title: 'ÖZEL HYROX KARMA SEANS',
    date: '2026-12-15',
    duration: 55,
    rest: 'Setler arası 90 sn • İstasyon geçişi 60 sn',
    rows: [
      { name: 'SkiErg', sets: '3 set', dist: '500m', load: 'Damper 6', note: 'Negatif split, 60 sn dinlenme' },
      { name: 'Sled Push', sets: '4 set', dist: '25m', load: '120 kg', note: 'Hızlı ayak değişimi, alçak tutuş' },
      { name: 'Wall Ball', sets: '4 set', dist: '25 tekrar', load: '6 kg', note: 'Kesintisiz setler, 45 sn dinlenme' },
      { name: 'Row', sets: '3 set', dist: '500m', load: '1:55 / 500m', note: '26 spm sabit tempo' },
      { name: 'Farmers Carry', sets: '3 set', dist: '100m', load: '2x24 kg', note: 'Dönüşte bırakmadan devam' },
    ],
  },
};

const DEFAULT_CALENDAR_STATE: CalendarState = {
  planType: 'SCHIPHOL',
  currentWeek: 1,
  selectedDayIdx: 0,
  completed: {},
};

const DEFAULT_AUTH_STATE: AuthSessionState = {
  signedIn: false,
  userName: 'Ahmet Taner',
  userEmail: 'ahmet.taner@gmail.com',
  role: 'athlete',
  goal: 'First Timer (12H Starter)',
  raceName: 'HYROX Amsterdam',
  raceDate: '2027-03-14',
  paceText: '04:45 /km',
  voiceEnabled: true,
  audioDucking: true,
  castModeDefault: false,
  isGuest: false,
};

const DEFAULT_EXTRA_ASSIGNMENT: ExtraAssignmentState = {
  drill: 'Ders Dışı: 4×25m Sled Pull + 20 dk Zone 2',
  loggedResult: '',
  rpe: 7,
  completed: false,
};

function createDefaultLiveRoom(roomId = 'open-1900'): LiveRoomState {
  const firstWorkout = INITIAL_WORKOUTS[0];
  const block0 = TV_LIVE_BLOCKS[0];
  return {
    roomId,
    workoutTitle: firstWorkout.title,
    groupLabel: 'Grup: Open & Pro Akşam Seansı • 2 Tur • 48 DK • Çoklu İstasyon',
    mode: 'EMOM',
    status: 'running',
    remainingSeconds: block0.sec,
    currentBlockIndex: 0,
    roundLabel: block0.roundLabel,
    stationText: block0.station,
    tempoText: block0.tempo,
    spotifyTrack: block0.track,
    bpm: 144,
    posterStations: firstWorkout.stations.map((s) => ({
      name: s.name,
      icon: s.icon,
      workSec: s.workSec,
      restSec: s.restSec,
      target: s.target,
    })),
    rounds: firstWorkout.rounds,
    durationMin: firstWorkout.durationMin,
    brandName: firstWorkout.brandName,
    updatedAtIso: new Date().toISOString(),
  };
}

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    if (Array.isArray(fallback)) {
      return (Array.isArray(parsed) ? parsed : fallback) as T;
    }
    if (typeof fallback === 'object' && fallback !== null) {
      return { ...fallback, ...parsed };
    }
    return parsed as T;
  } catch {
    return fallback;
  }
}

export interface HyroxContextValue {
  // Top-level Unified Navigation
  workspaceMode: WorkspaceMode;
  setWorkspaceMode: (mode: WorkspaceMode) => void;
  switchWorkspace: (mode: WorkspaceMode, screen?: AppRoute | CoachScreenId | MobileScreenId) => void;

  // Firebase Auth & Cloud Status
  authReady: boolean;
  firebaseUser: User | null;
  cloudSyncActive: boolean;
  signInWithGoogle: () => Promise<void>;
  signOutGoogle: () => Promise<void>;

  // Athlete Web (10 Screens)
  route: AppRoute;
  setRoute: (r: AppRoute) => void;
  lang: string;
  setLang: (l: string) => void;
  planner: PlannerState;
  setPlanner: React.Dispatch<React.SetStateAction<PlannerState>>;
  resetPlanner: () => void;
  calendar: CalendarState;
  setCalendar: React.Dispatch<React.SetStateAction<CalendarState>>;
  missingEquipment: string[];
  setMissingEquipment: React.Dispatch<React.SetStateAction<string[]>>;
  completedWorkouts: CompletedWorkoutRecord[];
  logCompletedWorkout: (preset: SessionKey, elapsedSec: number, rpe: number, note: string) => void;
  races: OfficialRace[];
  activeRaceId: string;
  setActiveRaceId: (id: string) => void;
  addRace: (race: OfficialRace) => void;
  applyRaceToPlanner: (race: OfficialRace) => void;
  doublesShares: DoublesShareRow[];
  updateDoublesShare: (id: number, field: 'partnerAShare' | 'partnerBShare' | 'targetSplit', value: string) => void;
  notifications: NotificationItem[];
  markNotificationRead: (id: string) => void;
  unreadCount: number;
  extraAssignment: ExtraAssignmentState;
  saveExtraAssignment: (loggedResult: string, rpe: number) => void;
  auth: AuthSessionState;
  setAuth: React.Dispatch<React.SetStateAction<AuthSessionState>>;
  timerPreset: SessionKey;
  setTimerPreset: (p: SessionKey) => void;

  // Coach / Live TV / Admin Web (9 Screens)
  activeScreen: CoachScreenId;
  navigate: (screen: CoachScreenId, opts?: { tvMode?: 'live' | 'poster'; tvRoomId?: string }) => void;
  activeAccountRole: 'COACH' | 'ADMIN' | 'ATHLETE';
  setActiveAccountRole: (role: 'COACH' | 'ADMIN' | 'ATHLETE') => void;
  toastMessage: string | null;
  showToast: (msg: string) => void;
  roster: AthleteRosterItem[];
  assignments: ExtraAssignment[];
  addExtraAssignment: (student: string, drill: string) => void;
  folders: CoachFolder[];
  activeFolderId: string;
  setActiveFolderId: (id: string) => void;
  addFolder: (name: string, parentId: string | null) => void;
  workouts: CoachWorkout[];
  saveWorkout: (workout: Omit<CoachWorkout, 'id'>, launchToTv?: boolean) => CoachWorkout;
  activeTvWorkout: CoachWorkout;
  setActiveTvWorkout: (workout: CoachWorkout) => void;
  tvMode: 'live' | 'poster';
  setTvMode: (mode: 'live' | 'poster') => void;
  tvRoomId: string;
  liveRoomState: LiveRoomState;
  syncLiveRoomState: (patch: Partial<LiveRoomState>) => void;
  wsConnected: boolean;
  groups: ClassGroup[];
  addGroup: (group: Omit<ClassGroup, 'id'>) => void;
  people: DirectoryPerson[];
  updatePersonStatus: (id: string, status: DirectoryPerson['status']) => void;
  attendance: AttendanceRecord[];
  updateAttendanceStatus: (id: string, status: AttendanceStatus) => void;
  saveAttendanceAndSendMakeups: () => void;
  autoMakeupEnabled: boolean;
  setAutoMakeupEnabled: (val: boolean) => void;
  quietHours: string;
  setQuietHours: (val: string) => void;
  videos: VideoSubmission[];
  updateVideoCurrentSec: (videoId: string, sec: number) => void;
  addVideoNote: (videoId: string, timeSec: number, text: string) => void;
  adminUsers: AdminUser[];
  updateAdminUserRole: (userId: string, role: UserRole) => void;
  relations: N2NRelation[];
  coachNotifications: AppNotification[];
  broadcastNotification: (target: string, title: string, body: string, linkScreen?: CoachScreenId) => void;
  markAllNotificationsRead: () => void;

  // Mobile Companion (7 Screens)
  mobileScreen: MobileScreenId;
  setMobileScreen: (s: MobileScreenId) => void;
  quickLogs: QuickLogEntry[];
  addQuickLog: (entry: QuickLogEntry) => void;
}

const HyroxContext = createContext<HyroxContextValue | null>(null);

export const HyroxProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Determine initial mode/screen from URL query params (e.g. ?mode=live&room=open-1900)
  const [workspaceMode, setWorkspaceMode] = useState<WorkspaceMode>(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const modeParam = params.get('mode');
      const wsParam = params.get('workspace');
      if (wsParam === 'coach' || modeParam === 'live' || modeParam === 'poster') return 'coach';
      if (wsParam === 'mobile') return 'mobile';
    } catch {
      // ignore
    }
    return readStorage<WorkspaceMode>('hyrox_unified_workspace_v1', 'athlete');
  });

  // Firebase Auth State
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);

  // Athlete Web States
  const [route, setRoute] = useState<AppRoute>('planner');
  const [lang, setLangState] = useState<string>(() => readStorage('hyrox_lang_v1', 'tr'));
  const [planner, setPlanner] = useState<PlannerState>(() =>
    readStorage('hyrox_schiphol_state_v1', DEFAULT_PLANNER_STATE)
  );
  const [calendar, setCalendar] = useState<CalendarState>(() =>
    readStorage('hyrox_calendar_v1', DEFAULT_CALENDAR_STATE)
  );
  const [missingEquipment, setMissingEquipment] = useState<string[]>(() =>
    readStorage('hyrox_missing_equipment_v1', [])
  );
  const [completedWorkouts, setCompletedWorkouts] = useState<CompletedWorkoutRecord[]>(() =>
    readStorage('hyrox_completed_workouts_v1', [])
  );
  const [races, setRaces] = useState<OfficialRace[]>(() =>
    readStorage('hyrox_official_races_v1', INITIAL_RACES)
  );
  const [activeRaceId, setActiveRaceId] = useState<string>(() =>
    readStorage('hyrox_active_race_id_v1', 'ams')
  );
  const [doublesShares, setDoublesShares] = useState<DoublesShareRow[]>(() =>
    readStorage('hyrox_doubles_shares_v1', INITIAL_DOUBLES_SHARES)
  );
  const [notifications, setNotifications] = useState<NotificationItem[]>(() =>
    readStorage('hyrox_notifications_v1', INITIAL_NOTIFICATIONS)
  );
  const [extraAssignment, setExtraAssignment] = useState<ExtraAssignmentState>(() =>
    readStorage('hyrox_extra_assignment_v1', DEFAULT_EXTRA_ASSIGNMENT)
  );
  const [authState, setAuthState] = useState<AuthSessionState>(() =>
    readStorage('hyrox_auth_session_v1', DEFAULT_AUTH_STATE)
  );
  const [timerPreset, setTimerPreset] = useState<SessionKey>('C');

  // Coach / Live TV / Admin States
  const [activeScreen, setActiveScreen] = useState<CoachScreenId>(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      if (params.get('room') || params.get('mode') === 'live' || params.get('mode') === 'poster') {
        return 'live-tv';
      }
    } catch {
      // ignore
    }
    return 'coach-dashboard';
  });
  const [activeAccountRole, setActiveAccountRoleState] = useState<'COACH' | 'ADMIN' | 'ATHLETE'>('COACH');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [roster] = useState<AthleteRosterItem[]>(INITIAL_ROSTER);
  const [assignments, setAssignments] = useState<ExtraAssignment[]>(() =>
    readStorage('hyrox_coach_assignments_v1', [])
  );
  const [folders, setFolders] = useState<CoachFolder[]>(() =>
    readStorage('hyrox_coach_folders_v1', INITIAL_FOLDERS)
  );
  const [activeFolderId, setActiveFolderId] = useState<string>('f-root-1');
  const [workouts, setWorkouts] = useState<CoachWorkout[]>(() =>
    readStorage('hyrox_coach_workouts_v1', INITIAL_WORKOUTS)
  );
  const [activeTvWorkout, setActiveTvWorkout] = useState<CoachWorkout>(() => INITIAL_WORKOUTS[0]);
  const [tvMode, setTvMode] = useState<'live' | 'poster'>(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      if (params.get('mode') === 'poster') return 'poster';
    } catch {
      // ignore
    }
    return 'live';
  });
  const [tvRoomId, setTvRoomId] = useState<string>(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      return params.get('room') || 'open-1900';
    } catch {
      return 'open-1900';
    }
  });
  const [liveRoomState, setLiveRoomState] = useState<LiveRoomState>(() =>
    createDefaultLiveRoom('open-1900')
  );
  const [wsConnected, setWsConnected] = useState(false);

  const [groups, setGroups] = useState<ClassGroup[]>(() =>
    readStorage('hyrox_coach_groups_v1', INITIAL_GROUPS)
  );
  const [people, setPeople] = useState<DirectoryPerson[]>(() =>
    readStorage('hyrox_coach_people_v1', INITIAL_PEOPLE)
  );
  const [attendance, setAttendance] = useState<AttendanceRecord[]>(() =>
    readStorage('hyrox_coach_attendance_v1', INITIAL_ATTENDANCE)
  );
  const [autoMakeupEnabled, setAutoMakeupEnabled] = useState<boolean>(true);
  const [quietHours, setQuietHours] = useState<string>('22:00 – 07:30');
  const [videos, setVideos] = useState<VideoSubmission[]>(() =>
    readStorage('hyrox_coach_videos_v1', INITIAL_VIDEOS)
  );
  const [adminUsers, setAdminUsers] = useState<AdminUser[]>(() =>
    readStorage('hyrox_admin_users_v1', INITIAL_ADMIN_USERS)
  );
  const [relations] = useState<N2NRelation[]>(INITIAL_RELATIONS);
  const [coachNotifications, setCoachNotifications] = useState<AppNotification[]>(() =>
    readStorage('hyrox_coach_notifs_v1', INITIAL_COACH_NOTIFICATIONS)
  );

  // Mobile Companion States
  const [mobileScreen, setMobileScreen] = useState<MobileScreenId>('companion');
  const [quickLogs, setQuickLogs] = useState<QuickLogEntry[]>(() =>
    readStorage('hyrox_mobile_quicklogs_v1', [
      {
        id: 'ql-seed-1',
        assignmentTitle: '4×25m Sled Pull + 20 dk Zone 2',
        result: '102 kg • 22:15',
        rpe: 8,
        note: 'İkinci sette tutuş stabil kaldı.',
        createdAt: 'Dün 19:40',
      },
    ])
  );

  const wsRef = useRef<WebSocket | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3200);
  }, []);

  // Persist local cache states
  useEffect(() => {
    try {
      localStorage.setItem('hyrox_unified_workspace_v1', JSON.stringify(workspaceMode));
      localStorage.setItem('hyrox_lang_v1', JSON.stringify(lang));
      localStorage.setItem('hyrox_schiphol_state_v1', JSON.stringify(planner));
      localStorage.setItem('hyrox_calendar_v1', JSON.stringify(calendar));
      localStorage.setItem('hyrox_missing_equipment_v1', JSON.stringify(missingEquipment));
      localStorage.setItem('hyrox_completed_workouts_v1', JSON.stringify(completedWorkouts));
      localStorage.setItem('hyrox_official_races_v1', JSON.stringify(races));
      localStorage.setItem('hyrox_active_race_id_v1', JSON.stringify(activeRaceId));
      localStorage.setItem('hyrox_doubles_shares_v1', JSON.stringify(doublesShares));
      localStorage.setItem('hyrox_notifications_v1', JSON.stringify(notifications));
      localStorage.setItem('hyrox_extra_assignment_v1', JSON.stringify(extraAssignment));
      localStorage.setItem('hyrox_auth_session_v1', JSON.stringify(authState));
      localStorage.setItem('hyrox_coach_assignments_v1', JSON.stringify(assignments));
      localStorage.setItem('hyrox_coach_folders_v1', JSON.stringify(folders));
      localStorage.setItem('hyrox_coach_workouts_v1', JSON.stringify(workouts));
      localStorage.setItem('hyrox_coach_groups_v1', JSON.stringify(groups));
      localStorage.setItem('hyrox_coach_people_v1', JSON.stringify(people));
      localStorage.setItem('hyrox_coach_attendance_v1', JSON.stringify(attendance));
      localStorage.setItem('hyrox_coach_videos_v1', JSON.stringify(videos));
      localStorage.setItem('hyrox_admin_users_v1', JSON.stringify(adminUsers));
      localStorage.setItem('hyrox_coach_notifs_v1', JSON.stringify(coachNotifications));
      localStorage.setItem('hyrox_mobile_quicklogs_v1', JSON.stringify(quickLogs));
    } catch {
      // ignore quota errors
    }
  }, [
    workspaceMode,
    lang,
    planner,
    calendar,
    missingEquipment,
    completedWorkouts,
    races,
    activeRaceId,
    doublesShares,
    notifications,
    extraAssignment,
    authState,
    assignments,
    folders,
    workouts,
    groups,
    people,
    attendance,
    videos,
    adminUsers,
    coachNotifications,
    quickLogs,
  ]);

  // Firebase Auth listener + initial profile/data sync (strictly gated on authReady + verified uid)
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      setAuthReady(true);

      if (!user) return;

      setAuthState((prev) => ({
        ...prev,
        signedIn: true,
        uid: user.uid,
        userName: user.displayName || prev.userName,
        userEmail: user.email || prev.userEmail,
        photoURL: user.photoURL || undefined,
        isGuest: false,
      }));

      if (!user.emailVerified) return;

      const userPath = `users/${user.uid}`;
      try {
        const userSnap = await getDoc(doc(db, 'users', user.uid));
        if (!userSnap.exists()) {
          await setDoc(doc(db, 'users', user.uid), {
            uid: user.uid,
            displayName: (user.displayName || 'AMS Sporcu').slice(0, 80),
            role: 'ATHLETE',
            clubName: 'AMS • Schiphol HYROX',
            targetDivision: planner.division,
            qrCode: `HYX-${user.uid.slice(0, 8).toUpperCase()}`,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }

        const privRef = doc(db, 'users', user.uid, 'private', 'info');
        const privSnap = await getDoc(privRef);
        if (!privSnap.exists()) {
          await setDoc(privRef, {
            uid: user.uid,
            email: (user.email || 'user@example.com').slice(0, 160),
            locale: lang.slice(0, 16),
            restingHr: 54,
            maxHr: 186,
            updatedAt: serverTimestamp(),
          });
        }
      } catch (err) {
        console.warn('Profil senkronizasyonu atlandı:', err);
      }

      // One-time load of user's saved quickLogs & plans
      try {
        const itemsQuery = query(collection(db, 'users', user.uid, 'items'), limit(50));
        const itemsSnap = await getDocs(itemsQuery);
        if (!itemsSnap.empty) {
          const loadedLogs: QuickLogEntry[] = [];
          itemsSnap.forEach((docSnap) => {
            const d = docSnap.data();
            if (d.kind === 'quick-log') {
              loadedLogs.push({
                id: docSnap.id,
                assignmentTitle: String(d.title || ''),
                result: String(d.detail || ''),
                rpe: Number(d.rpe || 7),
                note: String(d.meta || ''),
                createdAt: 'Bulut Senkron',
              });
            }
          });
          if (loadedLogs.length > 0) {
            setQuickLogs((prev) => {
              const ids = new Set(prev.map((x) => x.id));
              const merged = [...loadedLogs.filter((l) => !ids.has(l.id)), ...prev];
              return merged.slice(0, 30);
            });
          }
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.LIST, `${userPath}/items`);
      }
    });

    return () => unsub();
  }, []);

  // Firestore real-time listener ONLY for Live TV session when authenticated
  const verifiedUid = authReady && firebaseUser?.emailVerified ? firebaseUser.uid : null;
  useEffect(() => {
    if (!verifiedUid) return;
    const roomPath = `liveSessions/${tvRoomId}`;
    const unsub = onSnapshot(
      doc(db, 'liveSessions', tvRoomId),
      (snap) => {
        if (!snap.exists()) return;
        const d = snap.data();
        setLiveRoomState((prev) => ({
          ...prev,
          workoutTitle: String(d.workoutTitle || prev.workoutTitle),
          mode: (d.mode as LiveRoomState['mode']) || prev.mode,
          status: (d.status as LiveRoomState['status']) || prev.status,
          remainingSeconds: Number(d.remainingSeconds ?? prev.remainingSeconds),
          currentBlockIndex: Number(d.currentBlockIndex ?? prev.currentBlockIndex),
          spotifyTrack: String(d.spotifyTrack || prev.spotifyTrack),
          bpm: Number(d.bpm ?? prev.bpm),
        }));
      },
      (err) => {
        handleFirestoreError(err, OperationType.GET, roomPath);
      }
    );
    return () => unsub();
  }, [verifiedUid, tvRoomId]);

  // Express WebSocket connection for real-time Live TV sync across devices/tabs
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${proto}//${window.location.host}/ws/live-tv?roomId=${encodeURIComponent(tvRoomId)}`;
    let socket: WebSocket | null = null;
    let closed = false;

    try {
      socket = new WebSocket(wsUrl);
      wsRef.current = socket;

      socket.onopen = () => {
        if (closed) return;
        setWsConnected(true);
        const joinMsg: LiveWsClientMessage = { type: 'JOIN_ROOM', roomId: tvRoomId };
        socket?.send(JSON.stringify(joinMsg));
      };

      socket.onmessage = (event) => {
        try {
          const msg = JSON.parse(String(event.data)) as LiveWsServerMessage;
          if (msg.type === 'ROOM_STATE' && msg.roomId === tvRoomId && msg.state) {
            setLiveRoomState(msg.state);
          }
        } catch {
          // ignore malformed messages
        }
      };

      socket.onclose = () => {
        if (!closed) setWsConnected(false);
      };

      socket.onerror = () => {
        if (!closed) setWsConnected(false);
      };
    } catch {
      setWsConnected(false);
    }

    return () => {
      closed = true;
      setWsConnected(false);
      if (socket && socket.readyState === WebSocket.OPEN) {
        socket.close();
      }
      wsRef.current = null;
    };
  }, [tvRoomId]);

  // BroadcastChannel fallback for instant static poster sync across browser tabs
  useEffect(() => {
    if (typeof BroadcastChannel === 'undefined') return;
    const ch = new BroadcastChannel('hyrox_tv_sync');
    ch.onmessage = (ev) => {
      if (ev.data?.type === 'POSTER_UPDATE' && ev.data.payload) {
        setActiveTvWorkout(ev.data.payload);
        setTvMode('poster');
      }
    };
    return () => ch.close();
  }, []);

  const syncLiveRoomState = useCallback(
    (patch: Partial<LiveRoomState>) => {
      setLiveRoomState((prev) => {
        const next: LiveRoomState = {
          ...prev,
          ...patch,
          updatedAtIso: new Date().toISOString(),
        };
        if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
          const msg: LiveWsClientMessage = { type: 'SYNC_STATE', roomId: tvRoomId, state: next };
          wsRef.current.send(JSON.stringify(msg));
        }
        return next;
      });

      if (verifiedUid) {
        const ref = doc(db, 'liveSessions', tvRoomId);
        void setDoc(
          ref,
          {
            coachId: verifiedUid,
            workoutTitle: (patch.workoutTitle ?? liveRoomState.workoutTitle).slice(0, 100),
            mode: patch.mode ?? liveRoomState.mode,
            status: patch.status ?? liveRoomState.status,
            remainingSeconds: Math.max(0, Math.min(7200, patch.remainingSeconds ?? liveRoomState.remainingSeconds)),
            currentBlockIndex: Math.max(0, Math.min(50, patch.currentBlockIndex ?? liveRoomState.currentBlockIndex)),
            spotifyTrack: (patch.spotifyTrack ?? liveRoomState.spotifyTrack).slice(0, 120),
            bpm: Math.max(40, Math.min(240, patch.bpm ?? liveRoomState.bpm)),
            updatedAt: serverTimestamp(),
          },
          { merge: true }
        ).catch((err) => {
          console.warn('Firestore LiveSession güncelleme uyarısı:', err);
        });
      }
    },
    [tvRoomId, verifiedUid, liveRoomState]
  );

  const signInWithGoogle = async () => {
    const result = await signInWithPopup(auth, googleProvider);
    const u = result.user;
    setAuthState((prev) => ({
      ...prev,
      signedIn: true,
      uid: u.uid,
      userName: u.displayName || prev.userName,
      userEmail: u.email || prev.userEmail,
      photoURL: u.photoURL || undefined,
      isGuest: false,
    }));
    showToast(`${u.displayName || u.email} ile Google hesabı bağlandı ✓`);
  };

  const signOutGoogle = async () => {
    await signOut(auth);
    setAuthState((prev) => ({ ...prev, signedIn: false, uid: undefined, photoURL: undefined }));
    showToast('Oturum kapatıldı');
  };

  const switchWorkspace = (
    mode: WorkspaceMode,
    screen?: AppRoute | CoachScreenId | MobileScreenId
  ) => {
    setWorkspaceMode(mode);
    if (mode === 'athlete' && screen) {
      setRoute(screen as AppRoute);
    } else if (mode === 'coach' && screen) {
      setActiveScreen(screen as CoachScreenId);
    } else if (mode === 'mobile' && screen) {
      setMobileScreen(screen as MobileScreenId);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const setLang = (l: string) => setLangState(l);

  const resetPlanner = () => {
    setPlanner(JSON.parse(JSON.stringify(DEFAULT_PLANNER_STATE)));
  };

  const logCompletedWorkout = (preset: SessionKey, elapsedSec: number, rpe: number, note: string) => {
    const entry: CompletedWorkoutRecord = {
      id: 'wo-' + Date.now(),
      preset,
      elapsedSec,
      rpe,
      note,
      completedAt: new Date().toISOString(),
    };
    setCompletedWorkouts((prev) => [entry, ...prev].slice(0, 30));
    const key = `${calendar.planType}-W${calendar.currentWeek}-D${calendar.selectedDayIdx}`;
    setCalendar((prev) => ({
      ...prev,
      completed: { ...prev.completed, [key]: true },
    }));

    if (verifiedUid) {
      const itemId = `plan-${Date.now()}`;
      void setDoc(doc(db, 'users', verifiedUid, 'items', itemId), {
        ownerId: verifiedUid,
        kind: 'quick-log',
        title: `Zamanlayıcı Seansı (${preset})`,
        detail: `${Math.floor(elapsedSec / 60)} dk ${elapsedSec % 60} sn`,
        unread: false,
        rpe: Math.max(1, Math.min(10, rpe)),
        meta: note.slice(0, 200),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      }).catch((err) => handleFirestoreError(err, OperationType.CREATE, `users/${verifiedUid}/items/${itemId}`));
    }
  };

  const addRace = (race: OfficialRace) => {
    setRaces((prev) => [...prev, race]);
    setActiveRaceId(race.id);
  };

  const applyRaceToPlanner = (race: OfficialRace) => {
    const weeks = Math.max(4, Math.min(16, Math.ceil(race.days / 7)));
    setPlanner((prev) => ({
      ...prev,
      totalWeeks: weeks,
      previewPhase: race.days <= 14 ? 'TAPER' : race.days <= 42 ? 'BUILD' : 'BASE',
    }));
  };

  const updateDoublesShare = (
    id: number,
    field: 'partnerAShare' | 'partnerBShare' | 'targetSplit',
    value: string
  ) => {
    setDoublesShares((prev) => prev.map((row) => (row.id === id ? { ...row, [field]: value } : row)));
  };

  const markNotificationRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  const addQuickLog = (entry: QuickLogEntry) => {
    setQuickLogs((prev) => [entry, ...prev].slice(0, 30));
    setExtraAssignment((prev) => ({
      ...prev,
      loggedResult: entry.result,
      rpe: entry.rpe,
      completed: true,
    }));
    const notif: AppNotification = {
      id: 'notif-' + Date.now(),
      type: undefined as never,
      title: `Hızlı Kayıt Alındı: ${authState.userName}`,
      body: `${entry.assignmentTitle} • ${entry.result} • RPE ${entry.rpe}/10`,
      target: 'Antrenör',
      createdAt: 'Şimdi',
      read: false,
      linkScreen: 'coach-dashboard',
    } as AppNotification;
    setCoachNotifications((prev) => [notif, ...prev]);

    if (verifiedUid) {
      const logId = `ql-${Date.now()}`;
      void setDoc(doc(db, 'users', verifiedUid, 'items', logId), {
        ownerId: verifiedUid,
        kind: 'quick-log',
        title: entry.assignmentTitle.slice(0, 120),
        detail: entry.result.slice(0, 400),
        unread: false,
        rpe: Math.max(1, Math.min(10, entry.rpe)),
        meta: entry.note.slice(0, 200),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      }).catch((err) => handleFirestoreError(err, OperationType.CREATE, `users/${verifiedUid}/items/${logId}`));
    }
  };

  const saveExtraAssignment = (loggedResult: string, rpe: number) => {
    const finalResult = loggedResult || 'Tamamlandı';
    addQuickLog({
      id: 'ql-' + Date.now(),
      assignmentTitle: extraAssignment.drill,
      result: finalResult,
      rpe,
      note: 'Sporcu hızlı kayıt akışından gönderildi',
      createdAt: 'Şimdi',
    });
    setNotifications((prev) => prev.map((n) => (n.id === 'notif-1' ? { ...n, read: true } : n)));
  };

  const navigate = (
    screen: CoachScreenId,
    opts?: { tvMode?: 'live' | 'poster'; tvRoomId?: string }
  ) => {
    setWorkspaceMode('coach');
    setActiveScreen(screen);
    if (opts?.tvMode) setTvMode(opts.tvMode);
    if (opts?.tvRoomId) setTvRoomId(opts.tvRoomId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const setActiveAccountRole = (role: 'COACH' | 'ADMIN' | 'ATHLETE') => {
    setActiveAccountRoleState(role);
    if (role === 'ATHLETE') {
      setWorkspaceMode('athlete');
    } else if (workspaceMode === 'athlete') {
      setWorkspaceMode('coach');
    }
    showToast(
      role === 'ADMIN'
        ? 'Admin görünümüne geçildi'
        : role === 'COACH'
          ? 'Antrenör görünümüne geçildi'
          : 'Sporcu görünümüne geçildi'
    );
  };

  // Cross-workspace bridge: Coach assigns Extra Drill -> updates Coach + Athlete + Mobile!
  const addExtraAssignment = (student: string, drill: string) => {
    const entry: ExtraAssignment = {
      id: 'asg-' + Date.now(),
      student,
      drill,
      createdAt: 'Şimdi',
    };
    setAssignments((prev) => [entry, ...prev]);

    const coachNotif: AppNotification = {
      id: 'notif-c-' + Date.now(),
      title: `Ders Dışı Ödev: ${student}`,
      body: `"${drill}" tek seferlik davet linkiyle paylaşıldı.`,
      target: student,
      createdAt: 'Şimdi',
      read: false,
      linkScreen: 'coach-dashboard',
    };
    setCoachNotifications((prev) => [coachNotif, ...prev]);

    // Sync directly to Athlete Notifications & Extra Assignment state!
    setExtraAssignment({
      drill: `Ders Dışı (${student}): ${drill}`,
      loggedResult: '',
      rpe: 7,
      completed: false,
    });
    const athleteNotif: NotificationItem = {
      id: 'notif-a-' + Date.now(),
      type: 'homework',
      badge: 'YENİ ANTRENÖR ÖDEVİ',
      timeText: 'Şimdi',
      title: drill,
      description: `${student} için antrenör tarafından ders dışı ekstra egzersiz olarak atandı.`,
      ctaLabel: "15 Sn'de Kayıt Gir",
      ctaAction: 'quicklog',
      read: false,
      imageKey: 'sled',
    };
    setNotifications((prev) => [athleteNotif, ...prev]);
  };

  const addFolder = (name: string, parentId: string | null) => {
    const newId = 'f-' + Date.now();
    setFolders((prev) => [...prev, { id: newId, name, parentId }]);
    setActiveFolderId(newId);
  };

  const saveWorkout = (workoutData: Omit<CoachWorkout, 'id'>, launchToTv = false): CoachWorkout => {
    const created: CoachWorkout = {
      ...workoutData,
      id: 'w-' + Date.now(),
    };
    setWorkouts((prev) => [created, ...prev]);
    setActiveTvWorkout(created);
    const nextRoomId = created.groupId || tvRoomId;
    if (created.groupId) setTvRoomId(created.groupId);
    if (launchToTv) setTvMode('poster');

    // Sync to Express WebSocket & Firestore LiveSession
    syncLiveRoomState({
      roomId: nextRoomId,
      workoutTitle: created.title,
      rounds: created.rounds,
      durationMin: created.durationMin,
      brandName: created.brandName,
      posterStations: created.stations.map((s) => ({
        name: s.name,
        icon: s.icon,
        workSec: s.workSec,
        restSec: s.restSec,
        target: s.target,
      })),
    });

    if (verifiedUid) {
      const wId = created.id.replace(/[^a-zA-Z0-9_-]/g, '');
      void setDoc(doc(db, 'workouts', wId), {
        ownerId: verifiedUid,
        title: created.title.slice(0, 100),
        folderId: created.folderId.slice(0, 64),
        targetGroup: (created.groupId || 'open-1900').slice(0, 80),
        totalDurationMin: Math.max(1, Math.min(300, created.durationMin)),
        isPosterReady: created.status === 'PUBLISHED',
        blockLabels: created.stations.slice(0, 24).map((s) => `${s.name} (${s.workSec}s/${s.restSec}s)`),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      }).catch((err) => handleFirestoreError(err, OperationType.CREATE, `workouts/${wId}`));
    }

    if (typeof BroadcastChannel !== 'undefined') {
      try {
        const ch = new BroadcastChannel('hyrox_tv_sync');
        ch.postMessage({ type: 'POSTER_UPDATE', payload: created });
        ch.close();
      } catch {
        // ignore
      }
    }
    return created;
  };

  const addGroup = (groupData: Omit<ClassGroup, 'id'>) => {
    const created: ClassGroup = { ...groupData, id: 'g-' + Date.now() };
    setGroups((prev) => [created, ...prev]);
    if (verifiedUid) {
      const gId = created.id.replace(/[^a-zA-Z0-9_-]/g, '');
      void setDoc(doc(db, 'groups', gId), {
        coachId: verifiedUid,
        name: created.name.slice(0, 80),
        schedule: (created.focus || 'HYROX Engine').slice(0, 80),
        slug: created.slug.split('/').pop()?.replace(/[^a-zA-Z0-9_-]/g, '') || gId,
        memberCount: 1,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      }).catch((err) => handleFirestoreError(err, OperationType.CREATE, `groups/${gId}`));
    }
  };

  const updatePersonStatus = (id: string, status: DirectoryPerson['status']) => {
    setPeople((prev) => prev.map((p) => (p.id === id ? { ...p, status } : p)));
  };

  const updateAttendanceStatus = (id: string, status: AttendanceStatus) => {
    setAttendance((prev) =>
      prev.map((rec) =>
        rec.id === id
          ? {
              ...rec,
              status,
              makeupNote:
                status === 'ABSENT'
                  ? rec.makeupNote || 'Otomatik Ödev: 35 dk Compromised Run + Wall Ball 100'
                  : undefined,
            }
          : rec
      )
    );
  };

  const saveAttendanceAndSendMakeups = () => {
    const absentAthletes = attendance.filter((a) => a.status === 'ABSENT');
    if (absentAthletes.length > 0 && autoMakeupEnabled) {
      const names = absentAthletes.map((a) => a.name).join(', ');
      const notif: AppNotification = {
        id: 'notif-c-' + Date.now(),
        title: `Telafi Ödevi Gönderildi (${absentAthletes.length} Sporcu)`,
        body: `${names} için 48 saatlik bireysel telafi seansı atandı (${quietHours} sessiz saat korumalı).`,
        target: names,
        createdAt: 'Şimdi',
        read: false,
        linkScreen: 'attendance-makeup',
      };
      setCoachNotifications((prev) => [notif, ...prev]);
      showToast(`Yoklama kaydedildi. ${names} için telafi ödevi gönderildi ✓`);
    } else {
      showToast('Yoklama listesi başarıyla kaydedildi ✓');
    }
  };

  const updateVideoCurrentSec = (videoId: string, sec: number) => {
    setVideos((prev) => prev.map((v) => (v.id === videoId ? { ...v, currentSec: sec } : v)));
  };

  const addVideoNote = (videoId: string, timeSec: number, text: string) => {
    const m = Math.floor(timeSec / 60);
    const s = timeSec % 60;
    const timeLabel = `${m < 10 ? '0' + m : m}:${s < 10 ? '0' + s : s}`;
    const targetVideo = videos.find((v) => v.id === videoId);
    const notif: AppNotification = {
      id: 'notif-c-' + Date.now(),
      title: `Yeni Form Notu (${timeLabel})`,
      body: `${targetVideo?.badgeLabel || 'İstasyon'}: "${text}"`,
      target: 'Sporcu',
      createdAt: 'Şimdi',
      read: false,
      linkScreen: 'video-feedback',
    };
    setVideos((prev) =>
      prev.map((v) =>
        v.id === videoId
          ? {
              ...v,
              notes: [
                ...v.notes,
                { id: 'vn-' + Date.now(), timeSec, timeLabel, text, tone: 'yellow' as const },
              ].sort((a, b) => a.timeSec - b.timeSec),
            }
          : v
      )
    );
    setCoachNotifications((prev) => [notif, ...prev]);
    setNotifications((prev) => [
      {
        id: 'notif-av-' + Date.now(),
        type: 'video',
        badge: 'VİDEO GERİ BİLDİRİM • YENİ',
        timeText: 'Şimdi',
        title: `${targetVideo?.title || 'İstasyon Form'} (${timeLabel})`,
        description: `Antrenör: "${text}"`,
        ctaLabel: 'Videoyu İncele',
        ctaAction: 'video',
        read: false,
        imageKey: 'wallball',
      },
      ...prev,
    ]);
    showToast(`${timeLabel} teknik notu öğrenciye iletildi ✓`);
  };

  const updateAdminUserRole = (userId: string, role: UserRole) => {
    setAdminUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, role } : u)));
  };

  const broadcastNotification = (
    target: string,
    title: string,
    body: string,
    linkScreen?: CoachScreenId
  ) => {
    const notif: AppNotification = {
      id: 'notif-c-' + Date.now(),
      title,
      body,
      target,
      createdAt: 'Şimdi',
      read: false,
      linkScreen,
    };
    setCoachNotifications((prev) => [notif, ...prev]);
    setNotifications((prev) => [
      {
        id: 'notif-ab-' + Date.now(),
        type: 'homework',
        badge: `DUYURU • ${target.toUpperCase()}`,
        timeText: 'Şimdi',
        title,
        description: body,
        ctaLabel: "15 Sn'de Kayıt Gir",
        ctaAction: 'quicklog',
        read: false,
        imageKey: 'sled',
      },
      ...prev,
    ]);
  };

  const markAllNotificationsRead = () => {
    setCoachNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const unreadCount =
    notifications.filter((n) => !n.read).length +
    coachNotifications.filter((n) => !n.read).length;

  return (
    <HyroxContext.Provider
      value={{
        workspaceMode,
        setWorkspaceMode,
        switchWorkspace,
        authReady,
        firebaseUser,
        cloudSyncActive: Boolean(verifiedUid),
        signInWithGoogle,
        signOutGoogle,
        route,
        setRoute,
        lang,
        setLang,
        planner,
        setPlanner,
        resetPlanner,
        calendar,
        setCalendar,
        missingEquipment,
        setMissingEquipment,
        completedWorkouts,
        logCompletedWorkout,
        races,
        activeRaceId,
        setActiveRaceId,
        addRace,
        applyRaceToPlanner,
        doublesShares,
        updateDoublesShare,
        notifications,
        markNotificationRead,
        unreadCount,
        extraAssignment,
        saveExtraAssignment,
        auth: authState,
        setAuth: setAuthState,
        timerPreset,
        setTimerPreset,
        activeScreen,
        navigate,
        activeAccountRole,
        setActiveAccountRole,
        toastMessage,
        showToast,
        roster,
        assignments,
        addExtraAssignment,
        folders,
        activeFolderId,
        setActiveFolderId,
        addFolder,
        workouts,
        saveWorkout,
        activeTvWorkout,
        setActiveTvWorkout,
        tvMode,
        setTvMode,
        tvRoomId,
        liveRoomState,
        syncLiveRoomState,
        wsConnected,
        groups,
        addGroup,
        people,
        updatePersonStatus,
        attendance,
        updateAttendanceStatus,
        saveAttendanceAndSendMakeups,
        autoMakeupEnabled,
        setAutoMakeupEnabled,
        quietHours,
        setQuietHours,
        videos,
        updateVideoCurrentSec,
        addVideoNote,
        adminUsers,
        updateAdminUserRole,
        relations,
        coachNotifications,
        broadcastNotification,
        markAllNotificationsRead,
        mobileScreen,
        setMobileScreen,
        quickLogs,
        addQuickLog,
      }}
    >
      {children}
    </HyroxContext.Provider>
  );
};

export function useHyrox(): HyroxContextValue {
  const ctx = useContext(HyroxContext);
  if (!ctx) throw new Error('useHyrox must be used within HyroxProvider');
  return ctx;
}
