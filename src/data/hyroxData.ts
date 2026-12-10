import { IMAGE_ASSETS, IMAGES } from './images';
import type {
  AdminUser,
  AppNotification,
  AthleteLevel,
  AthleteRosterItem,
  AttendanceRecord,
  BagCheckItem,
  ClassGroup,
  CoachFolder,
  CoachNotification,
  CoachScreenId,
  CoachWorkout,
  DirectoryPerson,
  DivisionKey,
  DoublesShareRow,
  HyroxDivision,
  MobileScreenId,
  MobileSwapAlternative,
  N2NRelation,
  NavItem,
  NotificationItem,
  OfficialRace,
  PageHelpInfo,
  PageHelpSpec,
  QrConnection,
  RaceSegment,
  RulebookRow,
  StationChecklistItem,
  StationLibraryItem,
  TemplateItem,
  TimelineStep,
  TrainingPhase,
  VideoSubmission,
  WorkoutPreset,
} from '../types/hyrox';

export { IMAGE_ASSETS, IMAGES };

// ============================================================================
// 1. ATHLETE WEB DATA (10-Screen Planner, Calendar, Timer, Sim, Analytics)
// ============================================================================

export const LEVEL_MULT: Record<AthleteLevel, number> = {
  Beginner: 0.65,
  Intermediate: 0.85,
  Advanced: 1.0,
};

export const PHASE_MULT: Record<TrainingPhase, number> = {
  BASE: 0.75,
  BUILD: 0.9,
  PEAK: 1.0,
  TAPER: 0.55,
};

export const DAY_MATRIX: Record<3 | 4 | 5 | 6, string[]> = {
  3: ['KOŞU (Zone 2)', 'DİNLENME', 'GÜÇ + İSTASYON', 'DİNLENME', 'DİNLENME', 'COMPROMISED', 'DİNLENME'],
  4: ['KOŞU (Zone 2)', 'GÜÇ + İSTASYON', 'DİNLENME', 'COMPROMISED', 'GÜÇ + GRİP', 'DİNLENME', 'DİNLENME'],
  5: ['KOŞU (Zone 2)', 'GÜÇ + İSTASYON', 'AKTİF RECOVERY', 'COMPROMISED', 'GÜÇ + GRİP', 'UZUN KARIŞIK', 'DİNLENME'],
  6: ['KOŞU (Zone 2)', 'GÜÇ + İSTASYON', 'INTERVAL KOŞU', 'COMPROMISED', 'GÜÇ + GRİP', 'UZUN KARIŞIK', 'DİNLENME'],
};

export const SCHIPHOL_PATTERNS = DAY_MATRIX;

export interface HyroxStation {
  id: number;
  name: string;
  dist: string;
  menOpen: number;
  womenOpen: number;
  menPro: number;
  womenPro: number;
  mixed: number;
  tip: string;
}

export const STATIONS: HyroxStation[] = [
  { id: 1, name: 'SkiErg', dist: '1000m', menOpen: 0, womenOpen: 0, menPro: 0, womenPro: 0, mixed: 0, tip: 'Kalça hinge + güçlü kol çekişi | Hata: Sadece kolla çekip erken yorulmak' },
  { id: 2, name: 'Sled Push', dist: '50m (4x12.5m)', menOpen: 152, womenOpen: 102, menPro: 202, womenPro: 152, mixed: 152, tip: 'Kollar kilitli/yakın, alçak gövde, kısa hızlı adımlar | Hata: Beli bükmek' },
  { id: 3, name: 'Sled Pull', dist: '50m (4x12.5m)', menOpen: 103, womenOpen: 78, menPro: 153, womenPro: 103, mixed: 103, tip: 'Kalça düşük, geri adımla ağırlık aktarımı + el-üzerine-el çekiş | Hata: Sabit durup sadece biceps çekmek' },
  { id: 4, name: 'Burpee Broad Jump', dist: '80m', menOpen: 0, womenOpen: 0, menPro: 0, womenPro: 0, mixed: 0, tip: 'Nefes ritmi tut, elleri ayaklara yakın koy, kontrollü sıçra | Hata: İlk 30m sprint atmak' },
  { id: 5, name: 'Row', dist: '1000m', menOpen: 0, womenOpen: 0, menPro: 0, womenPro: 0, mixed: 0, tip: '%60 bacak itişi, %20 gövde, %20 kol çekişi (24-28 spm) | Hata: Damper 10 almak' },
  { id: 6, name: 'Farmers Carry', dist: '200m (2x KB)', menOpen: 24, womenOpen: 16, menPro: 32, womenPro: 24, mixed: 24, tip: 'Omuzlar geride, core sıkı, hızlı kısa adımlar | Hata: Omuzları öne düşürmek' },
  { id: 7, name: 'Sandbag Lunge', dist: '100m', menOpen: 20, womenOpen: 10, menPro: 30, womenPro: 20, mixed: 20, tip: 'Arka diz yere hafif dokunsun, gövde dik | Hata: Adımları çok dar/geniş atmak' },
  { id: 8, name: 'Wall Ball', dist: '100 reps (6/4-9/6 kg)', menOpen: 6, womenOpen: 4, menPro: 9, womenPro: 6, mixed: 6, tip: 'Tam paralel squat + kalça patlamasıyla hedefe atış (3.0m / 2.7m) | Hata: Yarım squat (no-rep)' },
];

export function getDivisionWeight(st: HyroxStation, div: HyroxDivision): number {
  if (div === 'Men Open' || div === 'Men Doubles') return st.menOpen;
  if (div === 'Women Open' || div === 'Women Doubles') return st.womenOpen;
  if (div === 'Men Pro') return st.menPro;
  if (div === 'Women Pro') return st.womenPro;
  return st.mixed;
}

export function getTrainingLoad(st: HyroxStation, div: HyroxDivision, level: AthleteLevel): string {
  const official = getDivisionWeight(st, div);
  if (official === 0) return 'BW / Erg';
  return `${Math.round(official * LEVEL_MULT[level])} kg`;
}

export function getStationCode(name: string): string {
  if (!name) return 'GYM';
  const n = name.toLowerCase();
  if (n.includes('ski')) return 'SKI';
  if (n.includes('push')) return 'PUSH';
  if (n.includes('pull')) return 'PULL';
  if (n.includes('burpee')) return 'BBJ';
  if (n.includes('row')) return 'ROW';
  if (n.includes('farmers')) return 'CARRY';
  if (n.includes('lunge')) return 'LUNGE';
  if (n.includes('wall')) return 'WB';
  if (n.includes('koşu')) return 'RUN';
  return 'GYM';
}

export interface SwapAlternative {
  key: 'skierg' | 'rowerg' | 'sled_push' | 'sled_pull' | 'wall_ball';
  chipKey: 'Sled' | 'SkiErg' | 'RowErg';
  title: string;
  conversion_ratio: string;
  load_guidance: string;
  voice_cue_note: string;
}

export const EQUIPMENT_SWAPS: Record<string, SwapAlternative> = {
  skierg: {
    key: 'skierg',
    chipKey: 'SkiErg',
    title: 'RowErg veya Yüksek Kablo / Bant Triceps-Lat Çekiş',
    conversion_ratio: '1000m SkiErg -> 1000m RowErg veya 4x45 sn yüksek tempo kablo/bant çekiş',
    load_guidance: 'Orta-yüksek direnç, gövde sabit ve kalçadan güç aktarımı',
    voice_cue_note: 'SkiErg yerine ikame hareket aktif.',
  },
  rowerg: {
    key: 'rowerg',
    chipKey: 'RowErg',
    title: 'SkiErg veya Kettlebell Swing + Tempo Koşu/Bisiklet',
    conversion_ratio: '1000m RowErg -> 1000m SkiErg veya 60 KB Swing + 400m koşu/2 dk statik bisiklet',
    load_guidance: 'Kalça menteşesi (hip hinge) net, alt sırta binmeden patlayıcı kalça uzatması',
    voice_cue_note: 'RowErg yerine ikame blok uygulanıyor.',
  },
  sled_push: {
    key: 'sled_push',
    chipKey: 'Sled',
    title: 'Ağır Dumbbell/Kettlebell Yürüyüşü + Duvar/Ağırlık İtişi',
    conversion_ratio: '50m Sled Push -> 4x15m ağır çift el taşıma/yürüyüş + 4x20 sn ağırlıklı push-up/plank itiş',
    load_guidance: 'Omuzlar aşağıda, karın duvarı gergin, küçük ve ritmik adımlar',
    voice_cue_note: 'Sled Push için salon ikamesi devrede.',
  },
  sled_pull: {
    key: 'sled_pull',
    chipKey: 'Sled',
    title: 'Ağır Bent-Over Row + Bant/Kablo Çekiş (Hand-over-Hand)',
    conversion_ratio: '50m Sled Pull -> 4x12 Bent-Over Row + 4x20 sn ip/kablo çekiş',
    load_guidance: 'Sırt düz, kürek kemikleri geride; çekişi kol yerine sırt ve bacak itişiyle destekle',
    voice_cue_note: 'Sled Pull için salon ikamesi devrede.',
  },
  wall_ball: {
    key: 'wall_ball',
    chipKey: 'Sled',
    title: 'Dumbbell/Kettlebell Thruster (veya Squat to Press)',
    conversion_ratio: '100 Wall Ball -> 4-5 parça halinde toplam 80-100 Thruster/Squat-to-Press',
    load_guidance: 'Kalça kırılımı tam (paralel/altı), squat çıkış ivmesiyle omuz üstüne tek akışta itiş',
    voice_cue_note: 'Wall Ball yerine Thruster ikamesi seçildi.',
  },
};

export const GORUCK_WEEK = [
  { type: 'KOŞU + RUCK', title: 'Zone 2 Koşu & Rucking', meta: '40 dk • Hafif Ruck / Tempo', blocks: ['10 dk Dinamik Isınma', '30 dk Zone 2 Koşu', '15 dk Ruck Yürüyüşü', 'Kalça & Baldır Esnetme'] },
  { type: 'KUVVET (BARBELL)', title: 'Alt Vücut Kuvvet (Squat/RDL)', meta: '50 dk • 4x6-8 Tekrar', blocks: ['Back Squat 4x6', 'Romanian Deadlift 3x8', 'Walking Lunge 3x20m', 'Plank Hold 3x45 sn'] },
  { type: 'AKTİF RECOVERY', title: 'Mobilite & Ergo Teknik', meta: '30 dk • Düşük Nabız', blocks: ['1000m SkiErg Teknik', '1000m Row Teknik', 'Torasik Mobilite', 'Core Aktivasyon'] },
  { type: 'COMPROMISED', title: 'HYROX × GORUCK İstasyon', meta: '55 dk • Yarış Simülasyonu', blocks: ['3 Tur: 800m Koşu', '500m SkiErg / Row', '25m Sled Push', '30 Wall Ball'] },
  { type: 'KUVVET (ÜST + GRİP)', title: 'Üst Vücut & Taşıma', meta: '45 dk • Bench + Carry', blocks: ['Bench Press 4x8', 'Bent-Over Row 4x8', 'Farmers Carry 4x50m', 'Dead Hang 3x30 sn'] },
  { type: 'UZUN KOŞU', title: 'Dayanıklılık Koşusu', meta: '50-60 dk • Sabit Tempo', blocks: ['10 dk Isınma', '45 dk Aerobik Koşu', '4x100m Strides', 'Soğuma'] },
  { type: 'DİNLENME', title: 'Tam Dinlenme', meta: 'Rejenerasyon', blocks: ['Uyku & Hidrasyon', 'Hafif Yürüyüş (Opsiyonel)', 'Foam Roller', 'Haftalık Hazırlık'] },
];

export const RULEBOOK_DATA: Record<
  'open_men' | 'open_women' | 'pro_men' | 'pro_women' | 'doubles',
  { label: string; rows: [string, string, string, string][] }
> = {
  open_men: {
    label: 'MEN OPEN',
    rows: [
      ['1', 'SkiErg', '1000 m', 'Damper Serbest'],
      ['2', 'Sled Push', '4 × 12.5 m (50 m)', '152 kg (Kızak dahil)'],
      ['3', 'Sled Pull', '4 × 12.5 m (50 m)', '103 kg (Kızak dahil)'],
      ['4', 'Burpee Broad Jump', '80 m', 'Vücut Ağırlığı'],
      ['5', 'Rowing', '1000 m', 'Damper Serbest'],
      ['6', 'Farmers Carry', '200 m', '2 × 24 kg Kettlebell'],
      ['7', 'Sandbag Lunges', '100 m', '20 kg Sandbag'],
      ['8', 'Wall Balls', '100 Tekrar', '6 kg • 3.00 m Hedef'],
    ],
  },
  open_women: {
    label: 'WOMEN OPEN',
    rows: [
      ['1', 'SkiErg', '1000 m', 'Damper Serbest'],
      ['2', 'Sled Push', '4 × 12.5 m (50 m)', '102 kg (Kızak dahil)'],
      ['3', 'Sled Pull', '4 × 12.5 m (50 m)', '78 kg (Kızak dahil)'],
      ['4', 'Burpee Broad Jump', '80 m', 'Vücut Ağırlığı'],
      ['5', 'Rowing', '1000 m', 'Damper Serbest'],
      ['6', 'Farmers Carry', '200 m', '2 × 16 kg Kettlebell'],
      ['7', 'Sandbag Lunges', '100 m', '10 kg Sandbag'],
      ['8', 'Wall Balls', '100 Tekrar', '4 kg • 2.70 m Hedef'],
    ],
  },
  pro_men: {
    label: 'MEN PRO',
    rows: [
      ['1', 'SkiErg', '1000 m', 'Damper Serbest'],
      ['2', 'Sled Push', '4 × 12.5 m (50 m)', '202 kg (Kızak dahil)'],
      ['3', 'Sled Pull', '4 × 12.5 m (50 m)', '153 kg (Kızak dahil)'],
      ['4', 'Burpee Broad Jump', '80 m', 'Vücut Ağırlığı'],
      ['5', 'Rowing', '1000 m', 'Damper Serbest'],
      ['6', 'Farmers Carry', '200 m', '2 × 32 kg Kettlebell'],
      ['7', 'Sandbag Lunges', '100 m', '30 kg Sandbag'],
      ['8', 'Wall Balls', '100 Tekrar', '9 kg • 3.00 m Hedef'],
    ],
  },
  pro_women: {
    label: 'WOMEN PRO',
    rows: [
      ['1', 'SkiErg', '1000 m', 'Damper Serbest'],
      ['2', 'Sled Push', '4 × 12.5 m (50 m)', '152 kg (Kızak dahil)'],
      ['3', 'Sled Pull', '4 × 12.5 m (50 m)', '103 kg (Kızak dahil)'],
      ['4', 'Burpee Broad Jump', '80 m', 'Vücut Ağırlığı'],
      ['5', 'Rowing', '1000 m', 'Damper Serbest'],
      ['6', 'Farmers Carry', '200 m', '2 × 24 kg Kettlebell'],
      ['7', 'Sandbag Lunges', '100 m', '20 kg Sandbag'],
      ['8', 'Wall Balls', '100 Tekrar', '6 kg • 2.70 m Hedef'],
    ],
  },
  doubles: {
    label: 'DOUBLES (MIXED)',
    rows: [
      ['1', 'SkiErg', '1000 m (Paylaşımlı)', 'Damper Serbest'],
      ['2', 'Sled Push', '50 m (Paylaşımlı)', '152 kg (Kızak dahil)'],
      ['3', 'Sled Pull', '50 m (Paylaşımlı)', '103 kg (Kızak dahil)'],
      ['4', 'Burpee Broad Jump', '80 m (Paylaşımlı)', 'Vücut Ağırlığı'],
      ['5', 'Rowing', '1000 m (Paylaşımlı)', 'Damper Serbest'],
      ['6', 'Farmers Carry', '200 m (Paylaşımlı)', '2 × 24 kg Kettlebell'],
      ['7', 'Sandbag Lunges', '100 m (Paylaşımlı)', '20 kg Sandbag'],
      ['8', 'Wall Balls', '100 Tekrar (Paylaşımlı)', '6 kg • 3.00 m / 2.70 m'],
    ],
  },
};

export const SIMULATION_WEIGHTS: Record<
  'OPEN_M' | 'OPEN_W' | 'PRO_M' | 'PRO_W',
  { label: string; text: string }
> = {
  OPEN_M: { label: 'Open Erkek', text: 'Sled Push 152kg • Pull 103kg • Sandbag 20kg • Wall Ball 6kg' },
  OPEN_W: { label: 'Open Kadın', text: 'Sled Push 102kg • Pull 78kg • Sandbag 10kg • Wall Ball 4kg' },
  PRO_M: { label: 'Pro Erkek', text: 'Sled Push 202kg • Pull 153kg • Sandbag 30kg • Wall Ball 9kg' },
  PRO_W: { label: 'Pro Kadın', text: 'Sled Push 152kg • Pull 103kg • Sandbag 20kg • Wall Ball 6kg' },
};

export const SIMULATION_SEGMENTS = [
  { name: 'Koşu 1 (1000m)', target: '05:15', solo: 'Tek', doubles: 'Birlikte' },
  { name: 'SkiErg (1000m)', target: '04:05', solo: 'Tek', doubles: '500m / 500m' },
  { name: 'Koşu 2 (1000m)', target: '05:20', solo: 'Tek', doubles: 'Birlikte' },
  { name: 'Sled Push (50m)', target: '02:35', solo: 'Tek', doubles: '2x12.5m / 2x12.5m' },
  { name: 'Koşu 3 (1000m)', target: '05:25', solo: 'Tek', doubles: 'Birlikte' },
  { name: 'Sled Pull (50m)', target: '03:50', solo: 'Tek', doubles: '2x12.5m / 2x12.5m' },
  { name: 'Koşu 4 (1000m)', target: '05:25', solo: 'Tek', doubles: 'Birlikte' },
  { name: 'Burpee Broad Jump (80m)', target: '04:00', solo: 'Tek', doubles: '40m / 40m' },
  { name: 'Koşu 5 (1000m)', target: '05:30', solo: 'Tek', doubles: 'Birlikte' },
  { name: 'Row (1000m)', target: '04:00', solo: 'Tek', doubles: '500m / 500m' },
  { name: 'Koşu 6 (1000m)', target: '05:30', solo: 'Tek', doubles: 'Birlikte' },
  { name: 'Farmers Carry (200m)', target: '02:15', solo: 'Tek', doubles: '100m / 100m' },
  { name: 'Koşu 7 (1000m)', target: '05:35', solo: 'Tek', doubles: 'Birlikte' },
  { name: 'Sandbag Lunge (100m)', target: '04:10', solo: 'Tek', doubles: '50m / 50m' },
  { name: 'Koşu 8 (1000m)', target: '05:35', solo: 'Tek', doubles: 'Birlikte' },
  { name: 'Wall Ball (100 reps)', target: '04:50', solo: 'Tek', doubles: '25-25-25-25' },
];

export const INITIAL_RACES: OfficialRace[] = [
  { id: 'ams', name: 'HYROX Amsterdam 2027', venue: 'RAI Amsterdam • Hall 1-4', date: '18 OCAK 2027', days: 42, wave: 'Men Open • Start Wave: 10:30 CET', phase: 'BUILD (Hafta 6/10)', taper: '04 OCAK 2027', badge: 'AMSTERDAM • 42 GÜN' },
  { id: 'ist', name: 'HYROX İstanbul 2027', venue: 'İstanbul Fuar Merkezi • Hall 9', date: '14 ŞUBAT 2027', days: 69, wave: 'Men Open • Start Wave: 11:10 TRT', phase: 'BASE (Hafta 3/10)', taper: '31 OCAK 2027', badge: 'İSTANBUL • 69 GÜN' },
  { id: 'ber', name: 'HYROX Berlin 2027', venue: 'Messe Berlin • Süd', date: '21 MART 2027', days: 104, wave: 'Pro / Open • Start Wave: 09:40 CET', phase: 'BASE (Hafta 1/12)', taper: '07 MART 2027', badge: 'BERLİN • 104 GÜN' },
  { id: 'lon', name: 'HYROX Londra Olympia', venue: 'Olympia London • Grand Hall', date: '11 NİSAN 2027', days: 125, wave: 'Doubles • Start Wave: 13:20 GMT', phase: 'HAZIRLIK ÖNCESİ', taper: '28 MART 2027', badge: 'LONDRA • 125 GÜN' },
];

export const INITIAL_DOUBLES_SHARES: DoublesShareRow[] = [
  { id: 1, station: '1. SkiErg (1000m)', partnerAShare: '400m', partnerBShare: '600m', targetSplit: '03:35' },
  { id: 2, station: '2. Sled Push (50m)', partnerAShare: '37.5m', partnerBShare: '12.5m', targetSplit: '02:10' },
  { id: 3, station: '3. Sled Pull (50m)', partnerAShare: '25m', partnerBShare: '25m', targetSplit: '02:45' },
  { id: 4, station: '4. Burpee Broad Jump (80m)', partnerAShare: '30m', partnerBShare: '50m', targetSplit: '03:15' },
  { id: 5, station: '5. Rowing (1000m)', partnerAShare: '400m', partnerBShare: '600m', targetSplit: '03:30' },
  { id: 6, station: '6. Farmers Carry (200m)', partnerAShare: '120m', partnerBShare: '80m', targetSplit: '01:55' },
  { id: 7, station: '7. Sandbag Lunges (100m)', partnerAShare: '50m', partnerBShare: '50m', targetSplit: '03:40' },
  { id: 8, station: '8. Wall Balls (100)', partnerAShare: '60 tekrar', partnerBShare: '40 tekrar', targetSplit: '03:20' },
];

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif-1',
    type: 'homework',
    badge: 'DERS DIŞI ÖDEV • YENİ',
    timeText: 'Son Tarih: Yarın 21:00',
    title: '4×25m Sled Pull + 20 dk Zone 2 Koşu',
    description: 'Antrenör Notu: Ağırlığı 102 kg sabit tut, koşuda nabzı 145 bpm altında koru. Spotify "Zone 2 Engine" listesi eklendi.',
    ctaLabel: "15 Sn'de Kayıt Gir",
    ctaAction: 'quicklog',
    read: false,
    imageKey: 'sled',
  },
  {
    id: 'notif-2',
    type: 'video',
    badge: 'VİDEO GERİ BİLDİRİM',
    timeText: '2 saat önce',
    title: 'Wall Ball Form Videosu (00:34 Düzeltme)',
    description: 'Antrenör: "Çömelme derinliği harika, topu karşılarken dirsekleri gövdeye biraz daha yakın tut."',
    ctaLabel: 'Videoyu İncele',
    ctaAction: 'video',
    read: false,
    imageKey: 'wallball',
  },
  {
    id: 'notif-3',
    type: 'completed',
    badge: 'TAMAMLANDI',
    timeText: 'Dün 19:40',
    title: '1000m SkiErg Split Testi — Kayıt Onaylandı',
    description: 'Girilen Sonuç: 03:54 • RPE 8/10 • Profil PR arşivine işlendi.',
    ctaLabel: "PR'ı Gör",
    ctaAction: 'analytics',
    read: true,
    imageKey: 'skierg',
  },
];

export interface I18nEntry {
  code: string;
  name: string;
  loginTitle: string;
  studentBtn: string;
  coachBtn: string;
}

export const I18N_LANGUAGES: I18nEntry[] = [
  { code: 'tr', name: 'TR • Türkçe', loginTitle: 'Antrenman Planına Bağlan', studentBtn: 'Öğrenci Self-Servis', coachBtn: 'Antrenör Paneli' },
  { code: 'en', name: 'EN • English (UK/US/AU/CA/SG/ZA)', loginTitle: 'Connect to Training Plan', studentBtn: 'Student Self-Service', coachBtn: 'Coach Console' },
  { code: 'de', name: 'DE • Deutsch (DE/AT/CH)', loginTitle: 'Mit Trainingsplan verbinden', studentBtn: 'Athleten Self-Service', coachBtn: 'Coach-Konsole' },
  { code: 'nl', name: 'NL • Nederlands (NL/BE)', loginTitle: 'Verbind met Trainingsschema', studentBtn: 'Atleet Self-Service', coachBtn: 'Coachpaneel' },
  { code: 'fr', name: 'FR • Français (FR/BE/CH)', loginTitle: 'Accéder au Plan d’Entraînement', studentBtn: 'Athlète Self-Service', coachBtn: 'Console Coach' },
  { code: 'es', name: 'ES • Español (ES/MX/AR/CL)', loginTitle: 'Conectar al Plan de Entrenamiento', studentBtn: 'Atleta Self-Service', coachBtn: 'Panel Coach' },
  { code: 'it', name: 'IT • Italiano (IT)', loginTitle: 'Connetti al Piano di Allenamento', studentBtn: 'Atleta Self-Service', coachBtn: 'Console Coach' },
  { code: 'pl', name: 'PL • Polski (PL)', loginTitle: 'Połącz z Planem Treningowym', studentBtn: 'Zawodnik Self-Service', coachBtn: 'Panel Trenera' },
  { code: 'pt', name: 'PT • Português (PT/BR)', loginTitle: 'Conectar ao Plano de Treino', studentBtn: 'Atleta Self-Service', coachBtn: 'Painel do Treinador' },
  { code: 'sv', name: 'SV • Svenska (SE)', loginTitle: 'Anslut till Träningsplan', studentBtn: 'Atlet Self-Service', coachBtn: 'Coachpanel' },
  { code: 'da', name: 'DA • Dansk (DK)', loginTitle: 'Forbind til Træningsplan', studentBtn: 'Atlet Self-Service', coachBtn: 'Trænerpanel' },
  { code: 'nb', name: 'NB • Norsk (NO)', loginTitle: 'Koble til Treningsplan', studentBtn: 'Utøver Self-Service', coachBtn: 'Trenerpanel' },
  { code: 'fi', name: 'FI • Suomi (FI)', loginTitle: 'Yhdistä Harjoitusohjelmaan', studentBtn: 'Urheilija Self-Service', coachBtn: 'Valmentajapaneeli' },
  { code: 'zh', name: 'ZH • 中文 (CN/HK/TW)', loginTitle: '连接训练计划', studentBtn: '运动员自助端', coachBtn: '教练控制台' },
  { code: 'ja', name: 'JA • 日本語 (JP)', loginTitle: 'トレーニングプランに接続', studentBtn: 'アスリート セルフサービス', coachBtn: 'コーチ管理画面' },
  { code: 'ko', name: 'KO • 한국어 (KR)', loginTitle: '트레이닝 플랜 연결', studentBtn: '선수 셀프 서비스', coachBtn: '코치 대시보드' },
  { code: 'ar', name: 'AR • العربية (UAE/EG)', loginTitle: 'الاتصال بخطة التدريب', studentBtn: 'الخدمة الذاتية للرياضي', coachBtn: 'لوحة المدرب' },
  { code: 'th', name: 'TH • ไทย (TH)', loginTitle: 'เชื่อมต่อแผนการฝึกซ้อม', studentBtn: 'นักกีฬา Self-Service', coachBtn: 'แผงควบคุมโค้ช' },
  { code: 'vi', name: 'VI • Tiếng Việt (VN)', loginTitle: 'Kết nối Kế hoạch Tập luyện', studentBtn: 'Vận động viên Tự phục vụ', coachBtn: 'Bảng điều khiển HLV' },
  { code: 'id', name: 'ID • Bahasa (ID/MY)', loginTitle: 'Hubungkan ke Rencana Latihan', studentBtn: 'Atlet Self-Service', coachBtn: 'Panel Pelatih' },
  { code: 'el', name: 'EL • Ελληνικά (GR)', loginTitle: 'Σύνδεση με το Πλάνο Προπόνησης', studentBtn: 'Αθλητής Self-Service', coachBtn: 'Πίνακας Προπονητή' },
  { code: 'hu', name: 'HU • Magyar (HU)', loginTitle: 'Csatlakozás az Edzéstervhez', studentBtn: 'Sportoló Self-Service', coachBtn: 'Edzői Vezérlőpult' },
];

// ============================================================================
// 2. COACH / LIVE TV / ADMIN WEB DATA (9-Screen Management Suite)
// ============================================================================

export const NAV_ITEMS: NavItem[] = [
  { id: 'coach-dashboard', label: 'Antrenör Paneli', section: 'Antrenör & Salon' },
  { id: 'workout-designer', label: 'Ders & Poster', section: 'Antrenör & Salon' },
  { id: 'live-tv', label: 'Canlı TV', section: 'Antrenör & Salon' },
  { id: 'template-library', label: 'Şablonlar', section: 'Antrenör & Salon' },
  { id: 'attendance-makeup', label: 'Yoklama & Telafi', section: 'Antrenör & Salon' },
  { id: 'video-feedback', label: 'Video Analiz', section: 'Antrenör & Salon' },
  { id: 'group-management', label: 'Sınıflar', section: 'Sınıf & Admin Yönetimi' },
  { id: 'coach-athlete-matching', label: 'Arama & QR', section: 'Sınıf & Admin Yönetimi' },
  { id: 'admin-management', label: 'Admin', section: 'Sınıf & Admin Yönetimi' },
];

export const COACH_PAGE_HELP: Record<CoachScreenId, PageHelpInfo> = {
  'coach-dashboard': {
    section: 'Antrenör & Salon',
    title: 'Antrenör Yönetim Paneli',
    subtitle: 'Çoklu Sporcu Takibi, Ders Dışı Egzersiz Atama & Tek Link Paylaşımı',
    summary:
      'Tüm sporcularının haftalık uyumunu, riskli yük durumlarını, yaklaşan dersleri ve ders dışı ödev atamalarını tek merkezden yönetir.',
    actions: [
      'Sporcu seçerek ders dışı ekstra egzersiz ata ve WhatsApp üzerinden paylaş.',
      'Sporcu listesinde arama yap, zayıf istasyonları ve haftalık uyumu incele.',
      'Ders Tasarlayıcı, Canlı TV, Yoklama ve Video İnceleme ekranlarına tek tıkla geç.',
    ],
    links: [
      { label: 'Ders & TV Tasarlayıcı', target: 'workout-designer' },
      { label: 'Canlı Salon TV', target: 'live-tv' },
      { label: 'Yoklama & Telafi', target: 'attendance-makeup' },
    ],
  },
  'workout-designer': {
    section: 'Antrenör & Salon',
    title: 'Antrenör Ders & TV Posteri Tasarlayıcı',
    subtitle: 'Klasör Ağacı • Sınırsız İstasyon & Tur Kurulumu • Uzaktan Okunabilir Statik TV Posteri',
    summary:
      'Grup dersleri için klasörlü antrenman blokları oluşturur, 12 haftalık şablon çeker ve Canlı Salon TV panosunu anında günceller.',
    actions: [
      'Sol klasör ağacından yeni klasör/alt klasör oluştur ve kayıtlı dersleri yükle.',
      '3 adımlı sihirbazda marka logosu, istasyon çalışma/dinlenme süreleri ve tur sayısını düzenle.',
      'Tasarladığın dersi klasöre kaydet ve tek tıkla Canlı Salon TV panosunda yayınla.',
    ],
    links: [
      { label: 'Canlı Salon TV', target: 'live-tv' },
      { label: 'Şablon Kütüphanesi', target: 'template-library' },
    ],
  },
  'live-tv': {
    section: 'Antrenör & Salon',
    title: 'Canlı Salon TV & Statik Poster',
    subtitle: 'Grup: Open & Pro Akşam Seansı • 2 Tur • 48 DK • Çoklu İstasyon',
    summary:
      'Salon ekranında sporcuların uzaktan rahatça okuyabileceği dev kronometre, istasyon rotasyonu, statik poster ve Spotify BPM senkronizasyonunu gösterir.',
    actions: [
      'Canlı Sayaç ve Statik Poster görünümleri arasında anında geçiş yap.',
      'Kronometreyi duraklat/devam ettir veya sonraki blok & Spotify şarkısına geç.',
      'Oda bağlantısını kopyalayarak salon ekranına veya sporcu cihazlarına paylaş.',
    ],
    links: [
      { label: 'Ders Tasarlayıcı', target: 'workout-designer' },
      { label: 'Yoklama & Telafi', target: 'attendance-makeup' },
    ],
  },
  'template-library': {
    section: 'Antrenör & Salon',
    title: 'HYROX Şablon & Ödev Kütüphanesi',
    subtitle: 'GORUCK 8 Haftalık Planlar • İstasyon Drilleri • Spotify Playlist Eşleşmeleri',
    summary:
      'Hazır HYROX ders şablonlarını, Compromised Running setlerini ve ödev paketlerini saklayıp gruplara veya Ders Tasarlayıcıya aktarmanı sağlar.',
    actions: [
      'Hazır şablonu doğrudan Ders Tasarlayıcıya veya kişisel plana aktar.',
      'Tek tıkla sınıfa veya seçili sporcuya ders dışı ödev olarak gönder.',
    ],
    links: [
      { label: 'Ders Tasarlayıcı', target: 'workout-designer' },
      { label: 'Antrenör Paneli', target: 'coach-dashboard' },
    ],
  },
  'group-management': {
    section: 'Sınıf & Admin Yönetimi',
    title: 'Sınıf, Grup & Kalıcı Davet Yönetimi',
    subtitle: 'Open, Pro ve Doubles Grupları • Tek Seferlik Kalıcı Öğrenci Bağlantısı',
    summary:
      'Antrenman gruplarını, kategori odaklarını, Spotify BPM profillerini ve kalıcı WhatsApp/QR davet bağlantılarını yönetir.',
    actions: [
      '3 adımlı sihirbazla yeni Open, Pro veya Doubles sınıfı oluştur.',
      'Oluşturulan sınıflar için kalıcı davet linki ve WhatsApp metni kopyala.',
    ],
    links: [
      { label: 'Arama & QR Davet', target: 'coach-athlete-matching' },
      { label: 'Antrenör Paneli', target: 'coach-dashboard' },
    ],
  },
  'coach-athlete-matching': {
    section: 'Sınıf & Admin Yönetimi',
    title: 'Arama, QR & Karşılıklı Davet Merkezi',
    subtitle: 'Antrenör, Sporcu veya Arkadaş Ekle • Sistem İçi + WhatsApp Davet + QR Kod • N:N Çoklu Bağlantı',
    summary:
      'Sporcular ile antrenörlerin birbirini bulmasını, davet göndermesini ve N:N eşleşme taleplerini onaylamasını sağlar.',
    actions: [
      'Rol filtreleri ve isim/şehir/kod aramasıyla kullanıcı bulup davet gönder.',
      'Gelen davetleri kabul veya reddet; onaylı N:N bağlantıları yönet.',
    ],
    links: [
      { label: 'Sınıf & Grup Yönetimi', target: 'group-management' },
      { label: 'Admin Merkezi', target: 'admin-management' },
    ],
  },
  'attendance-makeup': {
    section: 'Antrenör & Salon',
    title: 'Ders Yoklama & Otomatik Telafi Atama',
    subtitle: 'Katılmayan Sporcuya Tek Dokunuşla Ders Dışı Telafi Ödevi + Bildirim',
    summary:
      'Salon derslerinin yoklamasını alır ve derse katılamayan sporculara otomatik veya manuel telafi antrenmanı atar.',
    actions: [
      'Sporcuların durumunu Derste, Geç Kaldı veya Gelmedi • Telafi olarak değiştir.',
      'Otomatik telafi tetikleyicisini ve sessiz saat korumasını yapılandır.',
    ],
    links: [
      { label: 'Sınıf & Grup Yönetimi', target: 'group-management' },
      { label: 'Antrenör Paneli', target: 'coach-dashboard' },
    ],
  },
  'video-feedback': {
    section: 'Antrenör & Salon',
    title: 'İstasyon Form & Video Geri Bildirim',
    subtitle: 'Ders Dışı Yüklenen Videolara Saniye Damgalı Antrenör Düzeltmesi',
    summary:
      'Sporcuların yüklediği Wall Ball veya Sandbag Lunge videolarını zaman damgalı teknik notlarla değerlendirir.',
    actions: [
      'Video zaman çizelgesinde gezerek belirli saniyelere atla.',
      'Yeni saniye damgalı teknik düzeltme notu yazıp öğrenciye bildirim gönder.',
    ],
    links: [
      { label: 'Antrenör Paneli', target: 'coach-dashboard' },
      { label: 'Şablon Kütüphanesi', target: 'template-library' },
    ],
  },
  'admin-management': {
    section: 'Sınıf & Admin Yönetimi',
    title: 'Sistem Admin — N:N İlişki, Sınıf & Duyuru Merkezi',
    subtitle: 'Karşılıklı Onaylı Çoklu Bağlantılar (Admin Onayı Gerekmez) • Tüm Ekranlara Duyuru Yayını',
    summary:
      'Tüm kulüp kullanıcılarını, rol yetkilerini, N:N sporcu-antrenör ilişkilerini ve sistem geneli duyuru yayınlarını merkezi olarak yönetir.',
    actions: [
      'Kullanıcı rolleri arasında (Sporcu, Antrenör, Çift Rol) anında geçiş yap.',
      'N:N ilişkileri aktif/bekliyor durumuna göre filtrele ve denetle.',
      'Hedef kitle seçerek tüm kullanıcıların üst bildirim ziline duyuru gönder.',
    ],
    links: [
      { label: 'Arama & QR Davet', target: 'coach-athlete-matching' },
      { label: 'Antrenör Paneli', target: 'coach-dashboard' },
    ],
  },
};

export const STATION_LIBRARY: StationLibraryItem[] = [
  { name: 'SkiErg (1000m)', img: IMAGES.stationSkiergRow, icon: 'rowing', defaultWork: 60, defaultRest: 20, defaultTarget: '1000m / Damper 6' },
  { name: 'Sled Push (50m)', img: IMAGES.stationSledPush, icon: 'fitness_center', defaultWork: 50, defaultRest: 25, defaultTarget: '152 kg • Alçak Tutuş' },
  { name: 'Sled Pull (50m)', img: IMAGES.stationSledPull, icon: 'cable', defaultWork: 50, defaultRest: 25, defaultTarget: '103 kg • El Üstüne El' },
  { name: 'Burpee Broad Jump', img: IMAGES.stationBurpee, icon: 'directions_run', defaultWork: 45, defaultRest: 20, defaultTarget: '40m • Ritmik Nefes' },
  { name: 'Row (1000m)', img: IMAGES.stationSkiergRow, icon: 'rowing', defaultWork: 60, defaultRest: 20, defaultTarget: '26 spm Sabit Split' },
  { name: 'Farmers Carry', img: IMAGES.stationFarmers, icon: 'luggage', defaultWork: 45, defaultRest: 15, defaultTarget: '2×24 kg • Dik Postür' },
  { name: 'Sandbag Lunge', img: IMAGES.stationSandbag, icon: 'accessibility_new', defaultWork: 50, defaultRest: 20, defaultTarget: '20 kg • 90° Diz' },
  { name: 'Wall Ball', img: IMAGES.stationWallBall, icon: 'sports_basketball', defaultWork: 60, defaultRest: 20, defaultTarget: '6/9 kg • Tam Squat' },
];

export const WEEK_12_SESSION_STATIONS = [
  { name: 'Dinamik Mobilite & Aktivasyon', img: IMAGES.stationRoxzone, icon: 'self_improvement', workSec: 300, restSec: 30, target: 'Kalça & Torasik Mobilite • RPE 5' },
  { name: '1000m Eşik Koşu (Kompromize)', img: IMAGES.stationRoxzone, icon: 'directions_run', workSec: 270, restSec: 60, target: '1000m • RPE 7' },
  { name: 'Sled Push (50m)', img: IMAGES.stationSledPush, icon: 'fitness_center', workSec: 90, restSec: 45, target: '152 kg • Yarış Ağırlığı' },
  { name: 'SkiErg (1000m)', img: IMAGES.stationSkiergRow, icon: 'rowing', workSec: 240, restSec: 30, target: '1000m • RPE 7' },
  { name: 'Wall Ball', img: IMAGES.stationWallBall, icon: 'sports_basketball', workSec: 180, restSec: 30, target: '75 tekrar • Derin Squat' },
];

export const INITIAL_ROSTER: AthleteRosterItem[] = [
  { id: 'ath-1', name: 'Ahmet Taner', div: 'Men Open', plan: 'Schiphol 12H', phase: 'BUILD', comp: '92%', weak: 'Wall Ball (#8)', shareUrl: 'https://hyrox.app/athlete/ahmet-taner-12w' },
  { id: 'ath-2', name: 'Zeynep Kaya', div: 'Women Open', plan: 'HYROX × GORUCK 8H', phase: 'PEAK', comp: '96%', weak: 'Sled Pull (#3)', shareUrl: 'https://hyrox.app/athlete/zeynep-kaya-8w' },
  { id: 'ath-3', name: 'Mert Demir', div: 'Men Pro', plan: 'Schiphol 16H', phase: 'BASE', comp: '84%', weak: 'Sandbag Lunge (#7)', shareUrl: 'https://hyrox.app/athlete/mert-demir-16w' },
  { id: 'ath-4', name: 'Elif & Can', div: 'Mixed Doubles', plan: 'Schiphol 12H', phase: 'BUILD', comp: '89%', weak: 'Burpee Broad Jump (#4)', shareUrl: 'https://hyrox.app/athlete/elif-can-doubles' },
  { id: 'ath-5', name: 'Burak Yılmaz', div: 'Men Open', plan: 'HYROX × GORUCK 8H', phase: 'TAPER', comp: '100%', weak: '—', shareUrl: 'https://hyrox.app/athlete/burak-yilmaz-taper' },
];

export const INITIAL_FOLDERS: CoachFolder[] = [
  { id: 'f-root-1', name: 'Takım A — Yarış Grubu', parentId: null },
  { id: 'f-sub-1', name: 'Sled & Güç Blokları', parentId: 'f-root-1' },
  { id: 'f-root-2', name: 'Sabah 07:00 Pro Sınıfı', parentId: null },
  { id: 'f-root-3', name: 'Open Akşam Dersleri', parentId: null },
];

export const INITIAL_WORKOUTS: CoachWorkout[] = [
  {
    id: 'w-1',
    folderId: 'f-root-1',
    title: 'Akşam Engine & Sled 4×2',
    status: 'PUBLISHED',
    durationMin: 48,
    rounds: 2,
    stationMode: 'MULTI_STATION',
    totalWeeks: 1,
    groupId: 'open-1900',
    brandName: 'COACH CAN • SCHIPHOL CLUB',
    brandLogoUrl: IMAGES.coachCan,
    stations: [
      { name: 'SkiErg (1000m)', img: IMAGES.stationSkiergRow, icon: 'rowing', workSec: 60, restSec: 20, target: '500m Tempo • Damper 6' },
      { name: 'Sled Push (50m)', img: IMAGES.stationSledPush, icon: 'fitness_center', workSec: 50, restSec: 25, target: '152 kg • Alçak Tutuş' },
      { name: 'Burpee Broad Jump', img: IMAGES.stationBurpee, icon: 'directions_run', workSec: 45, restSec: 20, target: '40m • Ritmik Nefes' },
      { name: 'Wall Ball', img: IMAGES.stationWallBall, icon: 'sports_basketball', workSec: 60, restSec: 20, target: '6/9 kg • Tam Paralel Squat' },
    ],
  },
  {
    id: 'w-2',
    folderId: 'f-sub-1',
    title: 'Ağır Sled & Carry (Taslak)',
    status: 'DRAFT',
    durationMin: 40,
    rounds: 3,
    stationMode: 'SINGLE',
    totalWeeks: 4,
    groupId: '',
    brandName: 'COACH CAN • SCHIPHOL CLUB',
    brandLogoUrl: IMAGES.coachCan,
    stations: [
      { name: 'Sled Push (50m)', img: IMAGES.stationSledPush, icon: 'fitness_center', workSec: 45, restSec: 30, target: '202 kg Pro' },
      { name: 'Sled Pull (50m)', img: IMAGES.stationSledPull, icon: 'cable', workSec: 45, restSec: 30, target: '153 kg Pro' },
      { name: 'Farmers Carry', img: IMAGES.stationFarmers, icon: 'luggage', workSec: 60, restSec: 20, target: '2×32 kg' },
    ],
  },
  {
    id: 'w-3',
    folderId: 'f-root-3',
    title: 'Tam 8 İstasyon Simülasyon',
    status: 'PUBLISHED',
    durationMin: 65,
    rounds: 1,
    stationMode: 'MULTI_STATION',
    totalWeeks: 8,
    groupId: 'open-1900',
    brandName: 'COACH CAN • SCHIPHOL CLUB',
    brandLogoUrl: IMAGES.coachCan,
    stations: STATION_LIBRARY.map((s) => ({
      name: s.name,
      img: s.img,
      icon: s.icon,
      workSec: s.defaultWork,
      restSec: s.defaultRest,
      target: s.defaultTarget,
    })),
  },
];

export const INITIAL_GROUPS: ClassGroup[] = [
  {
    id: 'g-1',
    badgeText: 'OPEN GRUBU • ANTRENÖR',
    badgeTone: 'yellow',
    memberCountText: '14 Sporcu',
    name: 'Akşam 19:00 HYROX Engine',
    slug: 'hyrox.app/join/open-1900',
    waText: 'Akşam 19:00 HYROX grubu kalıcı linkin: https://hyrox.app/join/open-1900',
  },
  {
    id: 'g-2',
    badgeText: 'PRO GRUBU • ANTRENÖR',
    badgeTone: 'green',
    memberCountText: '8 Sporcu',
    name: 'Sabah 07:00 Pro Yarış Takımı',
    slug: 'hyrox.app/join/pro-0700',
    waText: 'Sabah 07:00 Pro grubu kalıcı linkin: https://hyrox.app/join/pro-0700',
  },
  {
    id: 'g-3',
    badgeText: 'DOUBLES • ANTRENÖR',
    badgeTone: 'teal',
    memberCountText: '6 Çift (12)',
    name: 'Hafta Sonu Doubles Hazırlık',
    slug: 'hyrox.app/join/doubles-wknd',
    waText: 'Doubles grubu kalıcı linkin: https://hyrox.app/join/doubles-wknd',
  },
];

export const INITIAL_PEOPLE: DirectoryPerson[] = [
  { id: 'c1', name: 'Kaan Demir', role: 'COACH', roleLabel: 'ANTRENÖR', city: 'İstanbul • HYROX Pro Koç', code: 'HYX-KAAN-PRO', img: IMAGES.coachCan, status: 'CONNECTED' },
  { id: 'c2', name: 'Ece Arslan', role: 'COACH', roleLabel: 'ANTRENÖR', city: 'Amsterdam • Endurance & Doubles', code: 'HYX-ECE-AMS', img: IMAGES.athleteZeynep, status: 'NONE' },
  { id: 'a1', name: 'Zeynep Kaya', role: 'FRIEND', roleLabel: 'ARKADAŞ / DOUBLES', city: 'İstanbul • Women Open', code: 'HYX-ZEYNEP-09', img: IMAGES.athleteZeynep, status: 'INCOMING' },
  { id: 'a2', name: 'Mert Yılmaz', role: 'ATHLETE', roleLabel: 'SPORCU', city: 'Berlin • Men Open', code: 'HYX-MERT-22', img: IMAGES.athleteAhmet, status: 'SENT' },
];

export const INITIAL_ATTENDANCE: AttendanceRecord[] = [
  { id: 'att-1', name: 'Ahmet Taner', avatar: IMAGES.athleteAhmet, status: 'PRESENT' },
  { id: 'att-2', name: 'Zeynep Kaya', avatar: IMAGES.athleteZeynep, status: 'PRESENT' },
  { id: 'att-3', name: 'Caner Demir', status: 'ABSENT', makeupNote: 'Otomatik Ödev: 35 dk Compromised Run + Wall Ball 100' },
];

export const INITIAL_VIDEOS: VideoSubmission[] = [
  {
    id: 'vid-1',
    tabLabel: 'Wall Ball • Ahmet',
    badgeLabel: 'WALL BALL • AHMET TANER',
    title: 'Wall Ball 6 kg — Ders Dışı Form Kaydı',
    durationSec: 72,
    durationLabel: '01:12',
    currentSec: 34,
    img: IMAGES.stationWallBall,
    notes: [
      { id: 'vn-1', timeSec: 14, timeLabel: '00:14', text: 'Çömelme derinliği standartlara uygun, topuklar yerde sabit.', tone: 'green' },
      { id: 'vn-2', timeSec: 34, timeLabel: '00:34', text: 'Topu karşılarken dirsekleri gövdeye biraz daha yakın tut; omuz yorgunluğunu azaltır.', tone: 'yellow' },
    ],
  },
  {
    id: 'vid-2',
    tabLabel: 'Sandbag • Zeynep',
    badgeLabel: 'SANDBAG LUNGE • ZEYNEP KAYA',
    title: 'Sandbag Lunge 10 kg — Form Kontrolü',
    durationSec: 58,
    durationLabel: '00:58',
    currentSec: 22,
    img: IMAGES.formFeedbackLunges,
    notes: [
      { id: 'vn-3', timeSec: 12, timeLabel: '00:12', text: 'Gövde dik ve kum torbası omuzlara dengeli yerleşmiş.', tone: 'green' },
      { id: 'vn-4', timeSec: 22, timeLabel: '00:22', text: 'Arka diz zemine temas ederken adımı çok daraltma; kalça çizgisini koru.', tone: 'yellow' },
    ],
  },
];

export const INITIAL_ADMIN_USERS: AdminUser[] = [
  { id: 'u1', name: 'Ahmet Taner', email: 'ahmet.taner@gmail.com', initial: 'Sporcu', role: 'ATHLETE' },
  { id: 'u2', name: 'Kaan Demir', email: 'kaan.demir@gmail.com', initial: 'Antrenör', role: 'COACH' },
  { id: 'u3', name: 'Ece Arslan', email: 'ece.arslan@gmail.com', initial: 'Antrenör', role: 'BOTH' },
  { id: 'u4', name: 'Zeynep Kaya', email: 'zeynep.kaya@gmail.com', initial: 'Sporcu', role: 'ATHLETE' },
];

export const INITIAL_RELATIONS: N2NRelation[] = [
  { id: 'rel-1', coach: 'Kaan Demir • Akşam 19:00 Engine', athlete: 'Ahmet Taner', type: 'QR + Sınıf (N:N)', status: 'APPROVED' },
  { id: 'rel-2', coach: 'Ece Arslan • Hafta Sonu Doubles', athlete: 'Ahmet Taner', type: 'Çoklu Sınıf (N:N)', status: 'APPROVED' },
  { id: 'rel-3', coach: 'Kaan Demir • Pro Takım', athlete: 'Zeynep Kaya', type: 'WhatsApp Davet', status: 'PENDING' },
  { id: 'rel-4', coach: 'Ece Arslan • Hafta Sonu Doubles', athlete: 'Mert Yılmaz', type: 'Karşılıklı Onay', status: 'APPROVED' },
];

export const INITIAL_COACH_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'notif-c1',
    title: 'Yeni Video Form Kaydı: Ahmet Taner',
    body: 'Wall Ball 6 kg ders dışı form videosu zaman damgalı inceleme bekliyor.',
    target: 'Antrenör',
    createdAt: '12 dk önce',
    read: false,
    linkScreen: 'video-feedback',
  },
  {
    id: 'notif-c2',
    title: 'Otomatik Telafi Ödevi Oluşturuldu',
    body: 'Akşam 19:00 seansına katılamayan Caner Demir için 35 dk Compromised Run atandı.',
    target: 'Tüm Antrenörler',
    createdAt: '45 dk önce',
    read: false,
    linkScreen: 'attendance-makeup',
  },
];

export const TEMPLATE_LIBRARY_ITEMS: TemplateItem[] = [
  {
    id: 'tpl-goruck',
    badge: 'HAZIR PROGRAM • 8 HAFTA',
    badgeTone: 'yellow',
    title: 'HYROX × GORUCK 8-Week Engine',
    description: 'Haftada 5 gün dayanıklılık ve rucking tabanlı yarış hazırlık şablonu. Spotify: 138 BPM Engine Mix.',
    img: IMAGES.heroGym,
    primaryLabel: 'Öğrenci Self-Servis: Takvimime Ekle',
    secondaryLabel: 'Antrenör: Sınıfa Ata',
    secondaryAction: 'assign-group',
    durationMin: 55,
    rounds: 3,
    stations: [
      { name: 'SkiErg (1000m)', img: IMAGES.stationSkiergRow, icon: 'rowing', workSec: 90, restSec: 30, target: '500m • 138 BPM Engine' },
      { name: 'Farmers Carry', img: IMAGES.stationFarmers, icon: 'luggage', workSec: 60, restSec: 20, target: '2×24 kg + 20 kg Ruck' },
      { name: 'Sandbag Lunge', img: IMAGES.stationSandbag, icon: 'accessibility_new', workSec: 60, restSec: 20, target: '20 kg • 50m' },
    ],
  },
  {
    id: 'tpl-makeup',
    badge: 'DERS DIŞI TELAFİ',
    badgeTone: 'amber',
    title: 'Compromised Run + Wall Ball 100',
    description: 'Kaçırılan dersler için 35 dakikalık bireysel telafi paketi. Spotify: 146 BPM Sprint.',
    img: IMAGES.stationWallBall,
    primaryLabel: 'Öğrenci Self-Servis: Hemen Uygula',
    secondaryLabel: 'Antrenör: Öğrenciye Gönder',
    secondaryAction: 'send-athlete',
    durationMin: 35,
    rounds: 2,
    stations: [
      { name: 'Burpee Broad Jump', img: IMAGES.stationBurpee, icon: 'directions_run', workSec: 60, restSec: 20, target: '40m + 400m Koşu' },
      { name: 'Wall Ball', img: IMAGES.stationWallBall, icon: 'sports_basketball', workSec: 120, restSec: 30, target: '100 Tekrar • 6/9 kg' },
    ],
  },
  {
    id: 'tpl-sled',
    badge: 'İSTASYON DRİLİ',
    badgeTone: 'green',
    title: 'Sled Push & Pull Güç Protokolü',
    description: '6×25m ağır kızak itme/çekme + 90 sn dinlenme EMOM bloğu. Spotify: 142 BPM Heavy.',
    img: IMAGES.stationSledPush,
    primaryLabel: 'Öğrenci Self-Servis: Kendi Planıma Ekle',
    secondaryLabel: 'Ders Tasarlayıcıda Aç',
    secondaryAction: 'load-designer',
    durationMin: 42,
    rounds: 6,
    stations: [
      { name: 'Sled Push (50m)', img: IMAGES.stationSledPush, icon: 'fitness_center', workSec: 45, restSec: 90, target: '25m Ağır Kızak İtme' },
      { name: 'Sled Pull (50m)', img: IMAGES.stationSledPull, icon: 'cable', workSec: 45, restSec: 90, target: '25m El Üstüne El Çekme' },
    ],
  },
];

export const TV_LIVE_BLOCKS = [
  {
    badge: 'BLOK 2 / 4 • ANA İSTASYON (EMOM 16 DK)',
    roundLabel: 'TUR 06 / 16',
    station: 'Sled Push 2×25m @ 152 kg + 400m Koşu',
    tempo: 'Hedef Tempo: 4.45 dk/km • Geçiş Süresi Maksimum 15 sn',
    sec: 42,
    track: 'Till I Collapse — Eminem • Playlist: HYROX Sled Drive',
    bpm: '144 BPM',
  },
  {
    badge: 'BLOK 3 / 4 • AKTİF DİNLENME',
    roundLabel: 'TUR 07 / 16',
    station: 'Nabız Düşürme & Su Molası',
    tempo: 'Burundan Kontrollü Nefes • İstasyonlara Yerleşim',
    sec: 180,
    track: 'Weightless — Marconi Union • Playlist: Recovery Pulse',
    bpm: '98 BPM',
  },
  {
    badge: 'BLOK 4 / 4 • WALL BALL FINISHER',
    roundLabel: 'TUR 16 / 16',
    station: '100 Tekrar Wall Ball @ 6/9 kg',
    tempo: 'Tam Paralel Squat • Hedef Süre: 06:00 Altı',
    sec: 360,
    track: 'Sandstorm — Darude • Playlist: Peak Finisher 150+',
    bpm: '152 BPM',
  },
];

// ============================================================================
// 3. MOBILE COMPANION DATA (7-Screen Gym Companion)
// ============================================================================

export const COACH_FOLDERS = [
  { id: 'f-root-1', label: 'Takım A' },
  { id: 'f-sub-1', label: 'Sled & Güç' },
  { id: 'f-root-3', label: 'Open Akşam' },
];

export const INITIAL_COMPANION_ITEMS: StationChecklistItem[] = [
  { id: 'def-1', name: '1. Goblet Squat', detail: '4 set • 8-10 tekrar • 16 kg', done: false },
  { id: 'def-2', name: '2. Sled Push (#2)', detail: '4 set • 23m • 99 kg', done: false },
  { id: 'def-3', name: '3. Sled Pull (#3)', detail: '4 set • 23m • 67 kg', done: false },
  { id: 'def-4', name: '4. Wall Ball (#8)', detail: '3 set • 23 tekrar • 4 kg', done: false },
];

export const WORKOUT_PRESETS: Record<string, WorkoutPreset> = {
  'w-1': {
    id: 'w-1',
    folderId: 'f-root-1',
    label: 'Engine & Sled 4×2',
    title: 'ENGINE & SLED 4×2',
    items: [
      { id: 'w1-1', name: '1. SkiErg (1000m)', detail: '60 sn çalış • 20 sn dinlen • 2 Tur', done: false },
      { id: 'w1-2', name: '2. Sled Push (50m)', detail: '50 sn çalış • 25 sn dinlen • 152 kg', done: false },
      { id: 'w1-3', name: '3. Burpee Broad Jump', detail: '45 sn çalış • 20 sn dinlen • 40m', done: false },
      { id: 'w1-4', name: '4. Wall Ball', detail: '60 sn çalış • 20 sn dinlen • 25 Tekrar', done: false },
    ],
  },
  'w-2': {
    id: 'w-2',
    folderId: 'f-sub-1',
    label: 'Ağır Sled 3×3',
    title: 'AĞIR SLED 3×3',
    items: [
      { id: 'w2-1', name: '1. Sled Push (50m)', detail: '45 sn çalış • 30 sn dinlen • 202 kg', done: false },
      { id: 'w2-2', name: '2. Sled Pull (50m)', detail: '45 sn çalış • 30 sn dinlen • 153 kg', done: false },
      { id: 'w2-3', name: '3. Farmers Carry', detail: '60 sn çalış • 20 sn dinlen • 2×32 kg', done: false },
    ],
  },
  'w-3': {
    id: 'w-3',
    folderId: 'f-root-3',
    label: '8 İstasyon Sim.',
    title: '8 İSTASYON SİMÜLASYON',
    items: [
      { id: 'w3-1', name: '1. SkiErg (1000m)', detail: '60 sn çalış • 20 sn dinlen', done: false },
      { id: 'w3-2', name: '2. Sled Push (50m)', detail: '50 sn çalış • 25 sn dinlen', done: false },
      { id: 'w3-3', name: '3. Sled Pull (50m)', detail: '50 sn çalış • 25 sn dinlen', done: false },
      { id: 'w3-4', name: '4. Wall Ball (100)', detail: '60 sn çalış • 20 sn dinlen', done: false },
    ],
  },
};

export const EQUIPMENT_SWAP_RULES: Record<string, MobileSwapAlternative> = {
  skierg: {
    id: 'swap_ski_to_row_or_cable',
    title: 'RowErg veya Yüksek Kablo / Bant Triceps-Lat Çekiş',
    conversionRatio: '1000m SkiErg → 1000m RowErg veya 4×45 sn kablo/bant çekiş',
    loadGuidance: 'Orta-yüksek direnç, gövde sabit ve kalçadan güç aktarımı',
    voiceCueNote: 'SkiErg yerine ikame hareket aktif.',
  },
  sled_push: {
    id: 'swap_sled_push_to_iso_hold_and_step',
    title: 'Ağır Dumbbell/Kettlebell Yürüyüşü + İtiş',
    conversionRatio: '50m Sled Push → 4×15m ağır taşıma + 4×20 sn ağırlıklı itiş',
    loadGuidance: 'Omuzlar aşağıda, karın duvarı gergin, küçük ve ritmik adımlar',
    voiceCueNote: 'Sled Push için salon ikamesi devrede.',
  },
};

export const RACE_SEGMENTS: RaceSegment[] = [
  { id: 1, name: 'Koşu 1 (1000m)', target: '05:15', share: 'Birlikte', zone: 'RUN TRACK' },
  { id: 2, name: 'SkiErg (1000m)', target: '04:05', share: '500m / 500m', zone: 'ROXZONE 1' },
  { id: 3, name: 'Koşu 2 (1000m)', target: '05:20', share: 'Birlikte', zone: 'RUN TRACK' },
  { id: 4, name: 'Sled Push (50m)', target: '02:35', share: '2×12.5m / 2×12.5m', zone: 'ROXZONE 2' },
  { id: 5, name: 'Koşu 3 (1000m)', target: '05:25', share: 'Birlikte', zone: 'RUN TRACK' },
  { id: 6, name: 'Sled Pull (50m)', target: '03:50', share: '2×12.5m / 2×12.5m', zone: 'ROXZONE 3' },
  { id: 7, name: 'Koşu 4 (1000m)', target: '05:25', share: 'Birlikte', zone: 'RUN TRACK' },
  { id: 8, name: 'Burpee Broad Jump (80m)', target: '04:10', share: '40m / 40m', zone: 'ROXZONE 4' },
  { id: 9, name: 'Koşu 5 (1000m)', target: '05:30', share: 'Birlikte', zone: 'RUN TRACK' },
  { id: 10, name: 'RowErg (1000m)', target: '04:15', share: '500m / 500m', zone: 'ROXZONE 5' },
  { id: 11, name: 'Koşu 6 (1000m)', target: '05:30', share: 'Birlikte', zone: 'RUN TRACK' },
  { id: 12, name: 'Farmers Carry (200m)', target: '02:15', share: '100m / 100m', zone: 'ROXZONE 6' },
  { id: 13, name: 'Koşu 7 (1000m)', target: '05:35', share: 'Birlikte', zone: 'RUN TRACK' },
  { id: 14, name: 'Sandbag Lunge (100m)', target: '04:20', share: '50m / 50m', zone: 'ROXZONE 7' },
  { id: 15, name: 'Koşu 8 (1000m)', target: '05:35', share: 'Birlikte', zone: 'RUN TRACK' },
  { id: 16, name: 'Wall Balls (100×)', target: '05:10', share: '50 / 50', zone: 'ROXZONE 8' },
];

export const DIVISION_LABELS: Record<DivisionKey, string> = {
  open_men: 'Men Open',
  open_women: 'Women Open',
  pro_men: 'Men Pro',
  doubles: 'Doubles',
};

export const RULEBOOK_DIVISIONS: Record<DivisionKey, RulebookRow[]> = {
  open_men: [
    { station: '1. SkiErg (1000m)', standard: 'Standart', detail: 'Damper serbest; 1000m tamamlanmadan çıkılamaz' },
    { station: '2. Sled Push (50m)', standard: '152 kg', detail: '4 × 12.5m; kızak çizgiyi tamamen geçmeli' },
    { station: '3. Sled Pull (50m)', standard: '103 kg', detail: '4 × 12.5m; kutu dışına adım atmak yasaktır' },
    { station: '4. Burpee Broad Jump (80m)', standard: '80 m', detail: 'Göğüs yere temas, çift ayak sıçrama zorunlu' },
    { station: '5. RowErg (1000m)', standard: 'Standart', detail: 'Ekran 1000m göstermeden ayak kayışı açılamaz' },
    { station: '6. Farmers Carry (200m)', standard: '2 × 24 kg', detail: 'Kettlebell yere bırakılabilir; fırlatılamaz' },
    { station: '7. Sandbag Lunge (100m)', standard: '20 kg', detail: 'Arka diz yere hafifçe dokunmalı, tam kalça açılımı' },
    { station: '8. Wall Balls (100×)', standard: '6 kg • 3.00 m', detail: 'Tam squat derinliği ve hedef merkez teması şart' },
  ],
  open_women: [
    { station: '1. SkiErg (1000m)', standard: 'Standart', detail: 'Damper serbest; 1000m tamamlanmadan çıkılamaz' },
    { station: '2. Sled Push (50m)', standard: '102 kg', detail: '4 × 12.5m; kızak çizgiyi tamamen geçmeli' },
    { station: '3. Sled Pull (50m)', standard: '78 kg', detail: '4 × 12.5m; kutu dışına adım atmak yasaktır' },
    { station: '4. Burpee Broad Jump (80m)', standard: '80 m', detail: 'Göğüs yere temas, çift ayak sıçrama zorunlu' },
    { station: '5. RowErg (1000m)', standard: 'Standart', detail: 'Ekran 1000m göstermeden ayak kayışı açılamaz' },
    { station: '6. Farmers Carry (200m)', standard: '2 × 16 kg', detail: 'Kettlebell yere bırakılabilir; fırlatılamaz' },
    { station: '7. Sandbag Lunge (100m)', standard: '10 kg', detail: 'Arka diz yere hafifçe dokunmalı, tam kalça açılımı' },
    { station: '8. Wall Balls (100×)', standard: '4 kg • 2.70 m', detail: 'Tam squat derinliği ve hedef merkez teması şart' },
  ],
  pro_men: [
    { station: '1. SkiErg (1000m)', standard: 'Standart', detail: 'Damper serbest; 1000m tamamlanmadan çıkılamaz' },
    { station: '2. Sled Push (50m)', standard: '202 kg', detail: '4 × 12.5m; kızak çizgiyi tamamen geçmeli' },
    { station: '3. Sled Pull (50m)', standard: '153 kg', detail: '4 × 12.5m; kutu dışına adım atmak yasaktır' },
    { station: '4. Burpee Broad Jump (80m)', standard: '80 m', detail: 'Göğüs yere temas, çift ayak sıçrama zorunlu' },
    { station: '5. RowErg (1000m)', standard: 'Standart', detail: 'Ekran 1000m göstermeden ayak kayışı açılamaz' },
    { station: '6. Farmers Carry (200m)', standard: '2 × 32 kg', detail: 'Kettlebell yere bırakılabilir; fırlatılamaz' },
    { station: '7. Sandbag Lunge (100m)', standard: '30 kg', detail: 'Arka diz yere hafifçe dokunmalı, tam kalça açılımı' },
    { station: '8. Wall Balls (100×)', standard: '9 kg • 3.00 m', detail: 'Tam squat derinliği ve hedef merkez teması şart' },
  ],
  doubles: [
    { station: '1. SkiErg (Paylaşımlı)', standard: '1000 m', detail: 'Partnerler serbest tekrar/mesafe bölebilir' },
    { station: '2. Sled Push (Paylaşımlı)', standard: '152 kg', detail: 'İstasyon içinde her dönüşte partner değişebilir' },
    { station: '3. Sled Pull (Paylaşımlı)', standard: '103 kg', detail: 'Çalışmayan partner güvenlik çizgisi gerisinde bekler' },
    { station: '4. Burpee Broad Jump (Paylaşımlı)', standard: '80 m', detail: 'Koşular birlikte; istasyon sırayla paylaşılır' },
    { station: '5. RowErg (Paylaşımlı)', standard: '1000 m', detail: 'Ekran sıfırlanmaz, devamlı toplam metre sayılır' },
    { station: '6. Farmers Carry (Paylaşımlı)', standard: '2 × 24 kg', detail: 'Devir teslimde kettlebell kontrolle bırakılır' },
    { station: '7. Sandbag Lunge (Paylaşımlı)', standard: '20 kg', detail: 'Çanta omuzdan omuza düşürülmeden devredilir' },
    { station: '8. Wall Balls (Paylaşımlı)', standard: '6 kg • 3.00 / 2.70 m', detail: 'Toplam 100 geçerli tekrar tamamlanmalıdır' },
  ],
};

export const INITIAL_TIMELINE: TimelineStep[] = [
  { id: 't1', time: '08:30', label: 'Hafif Kahvaltı + 500 ml Elektrolit', status: 'TAMAM' },
  { id: 't2', time: '10:05', label: 'Warmup Alanı (10 dk Zone 2 + Mobilite)', status: 'SIRADA' },
  { id: 't3', time: '10:25', label: 'Start Tüneli & Kafein Jeli', status: 'BEKLİYOR' },
];

export const INITIAL_BAG_ITEMS: BagCheckItem[] = [
  { id: 'b1', label: 'Yarış Çipi & Kimlik', checked: true },
  { id: 'b2', label: 'Yüksek Tutuşlu Koşu Ayakkabısı', checked: true },
  { id: 'b3', label: 'Bileklik & Magnezyum / Jel', checked: false },
];

export const INITIAL_MOBILE_NOTIFICATIONS: CoachNotification[] = [
  {
    id: 'n1',
    title: 'Yeni Ders Dışı Ödev Atandı',
    message: 'Baş Antrenör Zeynep: 4×25m Sled Pull + 20 dk Zone 2 ödevini 15 sn içinde kaydet.',
    time: '12 dk önce',
    unread: true,
    targetScreen: 'quick-log',
    actionLabel: 'Hızlı Kayda Git',
  },
  {
    id: 'n2',
    title: 'Salon EMOM Akışı Hazır',
    message: 'Bugünkü Engine & Sled 4×2 bloğu zamanlayıcıya yüklendi. Ekipman ikamesi aktif.',
    time: '1 saat önce',
    unread: true,
    targetScreen: 'timer',
    actionLabel: 'Zamanlayıcıyı Aç',
  },
];

export const DEMO_QR_CODES: Record<string, QrConnection> = {
  'HYX-ZEYNEP-2027': {
    code: 'HYX-ZEYNEP-2027',
    name: 'Zeynep Demir',
    subtitle: 'AMS • Baş Antrenör & Pro Sporcu',
    avatar: IMAGE_ASSETS.avatarZeynep,
    role: 'Antrenör',
    connected: false,
  },
  'HYX-MEHMET-2027': {
    code: 'HYX-MEHMET-2027',
    name: 'Mehmet Kaya',
    subtitle: 'AMS • Doubles Partneri & Men Open',
    avatar: IMAGE_ASSETS.avatarAhmet,
    role: 'Arkadaş',
    connected: false,
  },
};

export const SCREEN_META: Record<
  MobileScreenId,
  {
    navLabel: string;
    kicker: string;
    title: string;
    badge?: string;
    backTo?: MobileScreenId;
  }
> = {
  companion: { navLabel: 'Salon', kicker: 'AMS • HYROX', title: 'Salon Modu', badge: 'BUILD' },
  timer: { navLabel: 'Zamanlayıcı', kicker: 'AMS • SAHA ZAMANLAYICI', title: 'Egzersiz Zamanlayıcı', backTo: 'companion' },
  simulation: { navLabel: 'Simülasyon', kicker: 'AMS • 16 SEGMENT', title: 'Yarış Simülasyonu', backTo: 'race-card' },
  'race-card': { navLabel: 'Yarış Kartı', kicker: 'HYROX AMSTERDAM • WAVE 10:40', title: 'Yarış Günü Cep Kartı', backTo: 'companion' },
  rulebook: { navLabel: 'Kural Kitabı', kicker: 'AMS • SAHA REHBERİ', title: 'HYROX Kural Kitabı', badge: '2027', backTo: 'race-card' },
  'quick-log': { navLabel: 'Hızlı Kayıt', kicker: 'TEK LİNK • DERS DIŞI ÖDEV', title: '15 Sn Hızlı Kayıt', badge: 'AKTİF', backTo: 'companion' },
  'qr-connect': { navLabel: 'QR & Davet', kicker: 'AMS • N:N BAĞLANTI', title: 'QR & Davet', backTo: 'companion' },
};

export const PAGE_HELP: Record<MobileScreenId, PageHelpSpec> = {
  companion: {
    section: 'Öğrenci Günlük Akışı',
    title: 'Mobil Salon Companion',
    summary: 'Salondaki akışa cep telefonundan eşlik etmeni, hızlı ders seçimini, istasyon kontrol listesini ve RPE kaydını yönetmeni sağlar.',
    actions: [
      'Antrenör hızlı seçiminden günün dersini ve istasyon sırasını yükle.',
      'Canlı kronometreyi başlatıp tamamladığın istasyonlara dokun.',
      'Ders dışı hızlı kayıt, zamanlayıcı veya QR ekranına tek dokunuşla geç.',
    ],
    links: [
      { label: 'Ders Dışı Hızlı Kayıt', screen: 'quick-log' },
      { label: 'Egzersiz Zamanlayıcı', screen: 'timer' },
    ],
  },
  timer: {
    section: 'Öğrenci Günlük Akışı',
    title: 'Egzersiz Zamanlayıcı (Mobil)',
    summary: 'EMOM, 40/20 İnterval ve Kronometre modlarında sesli koçluk ve ekipman ikamesi sunan saha kronometresidir.',
    actions: [
      'Rehberli Form ve Büyük Sesli Sayaç görünümleri arasında geçiş yap.',
      'Eksik ekipman varsa "Ekipman Yok → İkame Et" ile alternatif istasyona geç.',
      'Seans bitiminde RPE puanını girip tek dokunuşla kaydet.',
    ],
    links: [
      { label: 'Mobil Salon Companion', screen: 'companion' },
      { label: 'Kural Kitabı', screen: 'rulebook' },
    ],
  },
  simulation: {
    section: 'Yarış & Analitik',
    title: 'Yarış Simülasyonu (Mobil)',
    summary: '8 × 1000m koşu ve 8 HYROX istasyon geçişini Solo veya Doubles formatında tek dokunuşla split olarak kaydeder.',
    actions: [
      'Solo veya Doubles modunu seçerek istasyon paylaşım planını gör.',
      'Her koşu ve Roxzone istasyonunda "Split Kaydet" ile süreni mühürle.',
    ],
    links: [
      { label: 'Yarış Günü Cep Kartı', screen: 'race-card' },
      { label: 'Kural Kitabı', screen: 'rulebook' },
    ],
  },
  'race-card': {
    section: 'Yarış & Analitik',
    title: 'Yarış Günü Cep Kartı',
    summary: 'Yarış sabahı dalga saati, hedef koşu hızı, Roxzone parkur planı ve çanta kontrol listesini tek bakışta sunar.',
    actions: [
      'Isınma ve beslenme zaman çizelgesi adımlarının durumunu güncelle.',
      'Yarış çipi, ayakkabı ve jel kontrol listesini tamamla.',
    ],
    links: [
      { label: 'Yarış Simülasyonu', screen: 'simulation' },
      { label: 'Kural Kitabı', screen: 'rulebook' },
    ],
  },
  rulebook: {
    section: 'Yarış & Analitik',
    title: 'HYROX Kural Kitabı (Mobil)',
    summary: '2026/2027 sezonu resmi HYROX kategori ağırlıklarını, hareket standartlarını ve +3 dk koşu turu cezasını gösterir.',
    actions: [
      'Men Open, Women Open, Men Pro veya Doubles kategorisini seçerek ağırlıkları filtrele.',
      'Her istasyonun resmi mesafe ve no-rep kriterlerini kontrol et.',
    ],
    links: [
      { label: 'Yarış Günü Cep Kartı', screen: 'race-card' },
      { label: 'Yarış Simülasyonu', screen: 'simulation' },
    ],
  },
  'quick-log': {
    section: 'Öğrenci Günlük Akışı',
    title: 'Ders Dışı Hızlı Kayıt',
    summary: 'Antrenörünün atadığı ders dışı koşu, ergometre veya sled çalışmasını 15 saniyede kaydedip antrenör paneline iletir.',
    actions: [
      'Gerçekleşen ağırlık/süre değerini ve RPE (6–10) skorunu seç.',
      'Opsiyonel kısa not ekleyerek kaydı antrenöre gönder.',
    ],
    links: [
      { label: 'Salon Moduna Dön', screen: 'companion' },
      { label: 'Egzersiz Zamanlayıcı', screen: 'timer' },
    ],
  },
  'qr-connect': {
    section: 'Sınıf & Admin Yönetimi',
    title: 'Mobil QR Oluştur, Okut & Davet',
    summary: 'Salonda yan yana iken QR kod veya davet kodu ile sporcu-antrenör ya da doubles partner bağlantısını saniyeler içinde kurar.',
    actions: [
      'Paylaşım rolünü (Sporcu, Arkadaş, Antrenör) seçerek kişisel QR kodunu göster veya WhatsApp linki paylaş.',
      'QR Okut sekmesinden demo tarama yap ya da davet kodu girerek N:N bağlantıyı onayla.',
    ],
    links: [
      { label: 'Salon Moduna Dön', screen: 'companion' },
      { label: 'Yarış Simülasyonu', screen: 'simulation' },
    ],
  },
};
