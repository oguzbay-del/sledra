// Unified types across Athlete Web (10 screens), Coach/Live TV/Admin Web (9 screens), and Mobile Companion (7 screens)

export type WorkspaceMode = 'athlete' | 'coach' | 'mobile';

// --- Athlete Web Routes (App #1) ---
export type AppRoute =
  | 'planner'
  | 'calendar'
  | 'timer'
  | 'simulation'
  | 'doubles'
  | 'analytics'
  | 'races'
  | 'rulebook'
  | 'notifications'
  | 'auth';

export type PlannerTab = 'setup' | 'weekly' | 'sessions' | 'stations' | 'tv' | 'manual';
export type AthleteLevel = 'Beginner' | 'Intermediate' | 'Advanced';
export type HyroxDivision =
  | 'Men Open'
  | 'Women Open'
  | 'Men Pro'
  | 'Women Pro'
  | 'Men Doubles'
  | 'Women Doubles'
  | 'Mixed Doubles';
export type TrainingPhase = 'BASE' | 'BUILD' | 'PEAK' | 'TAPER';
export type SessionKey = 'A' | 'B' | 'C' | 'D' | 'MANUEL';
export type CalendarPlanType = 'SCHIPHOL' | 'STARTER' | 'ACCELERATOR' | 'GORUCK';

export interface ManualRow {
  name: string;
  sets: string;
  dist: string;
  load: string;
  note: string;
}

export interface PlannerState {
  activeTab: PlannerTab;
  athleteName: string;
  level: AthleteLevel;
  division: HyroxDivision;
  totalWeeks: number;
  weeklyDays: 3 | 4 | 5 | 6;
  targetTimeMin: number;
  startDate: string;
  thresholdPace: number;
  previewPhase: TrainingPhase;
  tvSession: SessionKey;
  painNote: string;
  manual: {
    title: string;
    date: string;
    duration: number;
    rest: string;
    rows: ManualRow[];
  };
}

export interface CalendarState {
  planType: CalendarPlanType;
  currentWeek: number;
  selectedDayIdx: number;
  completed: Record<string, boolean>;
}

export interface CompletedWorkoutRecord {
  id: string;
  preset: SessionKey;
  elapsedSec: number;
  rpe: number;
  note: string;
  completedAt: string;
}

export interface OfficialRace {
  id: string;
  name: string;
  venue: string;
  date: string;
  days: number;
  wave: string;
  phase: string;
  taper: string;
  badge: string;
}

export interface DoublesShareRow {
  id: number;
  station: string;
  partnerAShare: string;
  partnerBShare: string;
  targetSplit: string;
}

export interface NotificationItem {
  id: string;
  type: 'homework' | 'video' | 'completed';
  badge: string;
  timeText: string;
  title: string;
  description: string;
  ctaLabel: string;
  ctaAction: 'quicklog' | 'video' | 'analytics';
  read: boolean;
  imageKey: 'sled' | 'wallball' | 'skierg';
}

export interface ExtraAssignmentState {
  drill: string;
  loggedResult: string;
  rpe: number;
  completed: boolean;
}

export interface AuthSessionState {
  signedIn: boolean;
  uid?: string;
  userName: string;
  userEmail: string;
  photoURL?: string;
  role: 'athlete' | 'coach';
  goal: string;
  raceName: string;
  raceDate: string;
  paceText: string;
  voiceEnabled: boolean;
  audioDucking: boolean;
  castModeDefault: boolean;
  isGuest: boolean;
}

// --- Coach / Live TV / Admin Web Routes (App #2) ---
export type CoachScreenId =
  | 'coach-dashboard'
  | 'workout-designer'
  | 'live-tv'
  | 'template-library'
  | 'group-management'
  | 'coach-athlete-matching'
  | 'attendance-makeup'
  | 'video-feedback'
  | 'admin-management';

export interface NavItem {
  id: CoachScreenId;
  label: string;
  section: string;
}

export interface PageHelpInfo {
  section: string;
  title: string;
  subtitle: string;
  summary: string;
  actions: string[];
  links: { label: string; target: CoachScreenId }[];
}

export interface AthleteRosterItem {
  id: string;
  name: string;
  div: string;
  plan: string;
  phase: TrainingPhase;
  comp: string;
  weak: string;
  shareUrl: string;
}

export interface ExtraAssignment {
  id: string;
  student: string;
  drill: string;
  createdAt: string;
}

export interface StationLibraryItem {
  name: string;
  img: string;
  icon: string;
  defaultWork: number;
  defaultRest: number;
  defaultTarget: string;
}

export interface WorkoutStation {
  name: string;
  img: string;
  icon: string;
  workSec: number;
  restSec: number;
  target: string;
}

export interface CoachFolder {
  id: string;
  name: string;
  parentId: string | null;
}

export interface CoachWorkout {
  id: string;
  folderId: string;
  title: string;
  status: 'DRAFT' | 'PUBLISHED';
  durationMin: number;
  rounds: number;
  stationMode: 'MULTI_STATION' | 'SINGLE';
  totalWeeks: number;
  groupId: string;
  brandName?: string;
  brandLogoUrl?: string;
  stations: WorkoutStation[];
}

export interface ClassGroup {
  id: string;
  badgeText: string;
  badgeTone: 'yellow' | 'green' | 'teal';
  memberCountText: string;
  name: string;
  focus?: string;
  bpm?: string;
  slug: string;
  waText: string;
}

export type ConnectionStatus = 'NONE' | 'SENT' | 'INCOMING' | 'CONNECTED';

export interface DirectoryPerson {
  id: string;
  name: string;
  role: 'COACH' | 'ATHLETE' | 'FRIEND';
  roleLabel: string;
  city: string;
  code: string;
  img: string;
  status: ConnectionStatus;
}

export type AttendanceStatus = 'PRESENT' | 'ABSENT' | 'LATE';

export interface AttendanceRecord {
  id: string;
  name: string;
  avatar?: string;
  status: AttendanceStatus;
  makeupNote?: string;
}

export interface VideoNote {
  id: string;
  timeSec: number;
  timeLabel: string;
  text: string;
  tone: 'green' | 'yellow';
}

export interface VideoSubmission {
  id: string;
  tabLabel: string;
  badgeLabel: string;
  title: string;
  durationSec: number;
  durationLabel: string;
  currentSec: number;
  img: string;
  notes: VideoNote[];
}

export type UserRole = 'ATHLETE' | 'COACH' | 'BOTH';

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  initial: string;
  role: UserRole;
}

export interface N2NRelation {
  id: string;
  coach: string;
  athlete: string;
  type: string;
  status: 'APPROVED' | 'PENDING';
}

export interface AppNotification {
  id: string;
  title: string;
  body: string;
  target: string;
  createdAt: string;
  read: boolean;
  linkScreen?: CoachScreenId;
}

export interface TemplateItem {
  id: string;
  badge: string;
  badgeTone: 'yellow' | 'amber' | 'green';
  title: string;
  description: string;
  img: string;
  primaryLabel: string;
  primaryScreen?: CoachScreenId;
  secondaryLabel: string;
  secondaryAction: 'assign-group' | 'send-athlete' | 'load-designer';
  stations: WorkoutStation[];
  durationMin: number;
  rounds: number;
}

// --- Mobile Companion Routes (App #3) ---
export type MobileScreenId =
  | 'companion'
  | 'timer'
  | 'simulation'
  | 'race-card'
  | 'rulebook'
  | 'quick-log'
  | 'qr-connect';

export interface StationChecklistItem {
  id: string;
  name: string;
  detail: string;
  done: boolean;
}

export interface WorkoutPreset {
  id: string;
  folderId: string;
  label: string;
  title: string;
  items: StationChecklistItem[];
}

export interface MobileSwapAlternative {
  id: string;
  title: string;
  conversionRatio: string;
  loadGuidance: string;
  voiceCueNote: string;
}

export interface RaceSegment {
  id: number;
  name: string;
  target: string;
  share: string;
  zone: string;
}

export type DivisionKey = 'open_men' | 'open_women' | 'pro_men' | 'doubles';

export interface RulebookRow {
  station: string;
  standard: string;
  detail: string;
}

export interface QuickLogEntry {
  id: string;
  assignmentTitle: string;
  result: string;
  rpe: number;
  note: string;
  createdAt: string;
}

export interface TimelineStep {
  id: string;
  time: string;
  label: string;
  status: 'TAMAM' | 'SIRADA' | 'BEKLİYOR';
}

export interface BagCheckItem {
  id: string;
  label: string;
  checked: boolean;
}

export interface CoachNotification {
  id: string;
  title: string;
  message: string;
  time: string;
  unread: boolean;
  targetScreen: MobileScreenId;
  actionLabel: string;
}

export interface PageHelpSpec {
  section: string;
  title: string;
  summary: string;
  actions: string[];
  links: { label: string; screen: MobileScreenId }[];
}

export interface QrConnection {
  code: string;
  name: string;
  subtitle: string;
  avatar: string;
  role: 'Antrenör' | 'Sporcu' | 'Arkadaş';
  connected: boolean;
}
