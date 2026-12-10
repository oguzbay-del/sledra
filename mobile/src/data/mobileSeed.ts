export interface NativeStationItem {
  id: string;
  code: string;
  name: string;
  target: string;
  swapTitle: string;
}

export const NATIVE_STATIONS: NativeStationItem[] = [
  { id: '1', code: 'SKI', name: 'SkiErg 1000m', target: 'Damper 6 • 1:50/500m', swapTitle: 'RowErg 1000m veya Band Çekiş' },
  { id: '2', code: 'PUSH', name: 'Sled Push 50m', target: '152 kg • Alçak Tutuş', swapTitle: 'Ağır Çift El Taşıma + Duvar İtiş' },
  { id: '3', code: 'PULL', name: 'Sled Pull 50m', target: '103 kg • El Üstüne El', swapTitle: 'Bent-Over Row + Kablo Çekiş' },
  { id: '4', code: 'BBJ', name: 'Burpee Broad Jump 80m', target: 'Ritmik Nefes', swapTitle: 'Step-Up + Box Jump' },
  { id: '5', code: 'ROW', name: 'Row 1000m', target: '26 spm Sabit Split', swapTitle: 'SkiErg veya 60 KB Swing' },
  { id: '6', code: 'CARRY', name: 'Farmers Carry 200m', target: '2×24 kg • Dik Postür', swapTitle: 'Tek Kol Suitcase Carry' },
  { id: '7', code: 'LUNGE', name: 'Sandbag Lunge 100m', target: '20 kg • 90° Diz', swapTitle: 'Dumbbell Walking Lunge' },
  { id: '8', code: 'WB', name: 'Wall Ball 100 tekrar', target: '6/9 kg • Tam Squat', swapTitle: 'Dumbbell Thruster (80-100)' },
];

export const TIMER_PRESETS = [
  { id: 'A', label: 'A • Güç + İstasyon', seconds: 50 * 60 },
  { id: 'B', label: 'B • Compromised', seconds: 45 * 60 },
  { id: 'C', label: 'C • İstasyon Blok', seconds: 60 },
  { id: 'D', label: 'D • Sled & Carry', seconds: 35 * 60 },
  { id: 'E', label: 'E • Zone 2 Tempo', seconds: 40 * 60 },
];

export const RULEBOOK_DIVISIONS = [
  { id: 'men-open', label: 'Men Open', sledPush: '152 kg', sledPull: '103 kg', farmers: '2×24 kg', sandbag: '20 kg', wallBall: '6 kg (3.0m)' },
  { id: 'women-open', label: 'Women Open', sledPush: '102 kg', sledPull: '78 kg', farmers: '2×16 kg', sandbag: '10 kg', wallBall: '4 kg (2.7m)' },
  { id: 'men-pro', label: 'Men Pro', sledPush: '202 kg', sledPull: '153 kg', farmers: '2×32 kg', sandbag: '30 kg', wallBall: '9 kg (3.0m)' },
  { id: 'women-pro', label: 'Women Pro', sledPush: '152 kg', sledPull: '103 kg', farmers: '2×24 kg', sandbag: '20 kg', wallBall: '6 kg (2.7m)' },
];
