import 'dotenv/config';
import express from 'express';
import http from 'http';
import path from 'path';
import fs from 'fs';
import { WebSocketServer, WebSocket } from 'ws';
import type {
  LiveRoomState,
  LiveRoomStatus,
  LiveStationBlock,
  LiveTimerMode,
  LiveWsClientMessage,
  LiveWsServerMessage,
} from './shared/apiContract.ts';

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

const VALID_MODES = new Set<LiveTimerMode>(['FOR_TIME', 'AMRAP', 'EMOM', 'TABATA']);
const VALID_STATUSES = new Set<LiveRoomStatus>(['idle', 'running', 'paused']);
const ROOM_ID_RE = /^[a-zA-Z0-9_-]{1,64}$/;

const DEFAULT_POSTER_STATIONS: LiveStationBlock[] = [
  { name: 'SkiErg (1000m)', icon: 'rowing', workSec: 60, restSec: 20, target: '500m Tempo • Damper 6' },
  { name: 'Sled Push (50m)', icon: 'fitness_center', workSec: 50, restSec: 25, target: '152 kg • Alçak Tutuş' },
  { name: 'Burpee Broad Jump', icon: 'directions_run', workSec: 45, restSec: 20, target: '40m • Ritmik Nefes' },
  { name: 'Wall Ball', icon: 'sports_basketball', workSec: 60, restSec: 20, target: '6/9 kg • Tam Paralel Squat' },
];

const WORKOUT_PRESETS = [
  {
    id: 'w-1',
    title: 'Akşam Engine & Sled 4×2',
    groupLabel: 'Grup: Open & Pro Akşam Seansı • 2 Tur • 48 DK • Çoklu İstasyon',
    mode: 'EMOM' as LiveTimerMode,
    durationMin: 48,
    rounds: 2,
    bpm: 144,
    spotifyTrack: 'HYROX Amsterdam • 144 BPM Pace Mix',
    stations: DEFAULT_POSTER_STATIONS,
  },
  {
    id: 'w-2',
    title: 'Sabah Pro Ağır Sled & Carry',
    groupLabel: 'Grup: Sabah 07:00 Pro Takımı • 3 Tur • 40 DK • Tekli İstasyon',
    mode: 'AMRAP' as LiveTimerMode,
    durationMin: 40,
    rounds: 3,
    bpm: 138,
    spotifyTrack: 'Schiphol Engine Warm-Up • 138 BPM',
    stations: [
      { name: 'Sled Push (50m)', icon: 'fitness_center', workSec: 45, restSec: 30, target: '202 kg Pro' },
      { name: 'Sled Pull (50m)', icon: 'cable', workSec: 45, restSec: 30, target: '153 kg Pro' },
      { name: 'Farmers Carry', icon: 'luggage', workSec: 60, restSec: 20, target: '2×32 kg' },
    ],
  },
  {
    id: 'w-3',
    title: 'Tam 8 İstasyon Yarış Simülasyonu',
    groupLabel: 'Grup: Hafta Sonu Simülasyon • 1 Tur • 65 DK • 8 İstasyon',
    mode: 'FOR_TIME' as LiveTimerMode,
    durationMin: 65,
    rounds: 1,
    bpm: 150,
    spotifyTrack: 'Roxzone Sprint Peak • 150 BPM',
    stations: [
      { name: 'SkiErg (1000m)', icon: 'rowing', workSec: 60, restSec: 20, target: '1000m / Damper 6' },
      { name: 'Sled Push (50m)', icon: 'fitness_center', workSec: 50, restSec: 25, target: '152 kg • Alçak Tutuş' },
      { name: 'Sled Pull (50m)', icon: 'cable', workSec: 50, restSec: 25, target: '103 kg • El Üstüne El' },
      { name: 'Burpee Broad Jump', icon: 'directions_run', workSec: 45, restSec: 20, target: '40m • Ritmik Nefes' },
      { name: 'Row (1000m)', icon: 'rowing', workSec: 60, restSec: 20, target: '26 spm Sabit Split' },
      { name: 'Farmers Carry', icon: 'luggage', workSec: 45, restSec: 15, target: '2×24 kg • Dik Postür' },
      { name: 'Sandbag Lunge', icon: 'accessibility_new', workSec: 50, restSec: 20, target: '20 kg • 90° Diz' },
      { name: 'Wall Ball', icon: 'sports_basketball', workSec: 60, restSec: 20, target: '6/9 kg • Tam Squat' },
    ],
  },
];

function createSeedRoom(roomId: string): LiveRoomState {
  return {
    roomId,
    workoutTitle: 'Akşam Engine & Sled 4×2',
    groupLabel: 'Grup: Open & Pro Akşam Seansı • 2 Tur • 48 DK • Çoklu İstasyon',
    mode: 'EMOM',
    status: 'running',
    remainingSeconds: 60,
    currentBlockIndex: 0,
    roundLabel: 'TUR 1 / 2 • İSTASYON 1 / 4',
    stationText: 'ŞİMDİ: SkiErg (500m) + 12 Burpee Broad Jump',
    tempoText: '1:50/500m pace hedefle • Yüksek dirsek çekişi',
    spotifyTrack: 'HYROX Amsterdam • 144 BPM Pace Mix',
    bpm: 144,
    posterStations: DEFAULT_POSTER_STATIONS,
    rounds: 2,
    durationMin: 48,
    brandName: 'COACH CAN • SCHIPHOL CLUB',
    updatedAtIso: new Date().toISOString(),
  };
}

const liveRooms = new Map<string, LiveRoomState>([
  ['open-1900', createSeedRoom('open-1900')],
  ['pro-0700', { ...createSeedRoom('pro-0700'), workoutTitle: 'Sabah Pro Ağır Sled & Carry', bpm: 138 }],
  ['doubles-wknd', { ...createSeedRoom('doubles-wknd'), workoutTitle: 'Hafta Sonu Doubles Hazırlık', bpm: 146 }],
]);

const roomSubscribers = new Map<string, Set<WebSocket>>();
const clientRoomMap = new Map<WebSocket, string>();

function sanitizeRoomId(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  return ROOM_ID_RE.test(trimmed) ? trimmed : null;
}

function getOrSeedRoom(roomId: string): LiveRoomState {
  const existing = liveRooms.get(roomId);
  if (existing) return existing;
  const seeded = createSeedRoom(roomId);
  liveRooms.set(roomId, seeded);
  return seeded;
}

function clampInt(value: unknown, fallback: number, min: number, max: number): number {
  const num = Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(min, Math.min(max, Math.round(num)));
}

function sanitizeText(value: unknown, fallback: string, maxLen: number): string {
  if (typeof value !== 'string') return fallback;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed.slice(0, maxLen) : fallback;
}

function sanitizeStations(value: unknown, fallback: LiveStationBlock[]): LiveStationBlock[] {
  if (!Array.isArray(value) || value.length === 0) return fallback;
  return value.slice(0, 16).map((item, idx) => {
    const rec = (typeof item === 'object' && item !== null ? item : {}) as Record<string, unknown>;
    return {
      name: sanitizeText(rec.name, `İstasyon ${idx + 1}`, 80),
      icon: sanitizeText(rec.icon, 'fitness_center', 40),
      workSec: clampInt(rec.workSec, 45, 5, 3600),
      restSec: clampInt(rec.restSec, 20, 0, 1200),
      target: sanitizeText(rec.target, 'Tempo Hedefi', 100),
    };
  });
}

function mergeRoomPatch(current: LiveRoomState, patch: Partial<LiveRoomState>): LiveRoomState {
  const mode = patch.mode && VALID_MODES.has(patch.mode) ? patch.mode : current.mode;
  const status = patch.status && VALID_STATUSES.has(patch.status) ? patch.status : current.status;
  return {
    roomId: current.roomId,
    workoutTitle: sanitizeText(patch.workoutTitle, current.workoutTitle, 100),
    groupLabel: sanitizeText(patch.groupLabel, current.groupLabel, 140),
    mode,
    status,
    remainingSeconds: clampInt(patch.remainingSeconds, current.remainingSeconds, 0, 7200),
    currentBlockIndex: clampInt(patch.currentBlockIndex, current.currentBlockIndex, 0, 50),
    roundLabel: sanitizeText(patch.roundLabel, current.roundLabel, 80),
    stationText: sanitizeText(patch.stationText, current.stationText, 140),
    tempoText: sanitizeText(patch.tempoText, current.tempoText, 160),
    spotifyTrack: sanitizeText(patch.spotifyTrack, current.spotifyTrack, 120),
    bpm: clampInt(patch.bpm, current.bpm, 40, 240),
    posterStations: sanitizeStations(patch.posterStations, current.posterStations),
    rounds: clampInt(patch.rounds, current.rounds, 1, 24),
    durationMin: clampInt(patch.durationMin, current.durationMin, 5, 240),
    brandName: sanitizeText(patch.brandName, current.brandName || 'AMS • HYROX', 80),
    updatedAtIso: new Date().toISOString(),
  };
}

function broadcastRoomState(roomId: string, state: LiveRoomState, excludeSocket?: WebSocket): void {
  const subs = roomSubscribers.get(roomId);
  if (!subs || subs.size === 0) return;
  const payload: LiveWsServerMessage = {
    type: 'ROOM_STATE',
    roomId,
    state,
  };
  const json = JSON.stringify(payload);
  for (const client of subs) {
    if (client !== excludeSocket && client.readyState === WebSocket.OPEN) {
      client.send(json);
    }
  }
}

function attachClientToRoom(ws: WebSocket, roomId: string): void {
  const prevRoom = clientRoomMap.get(ws);
  if (prevRoom && prevRoom !== roomId) {
    roomSubscribers.get(prevRoom)?.delete(ws);
  }
  clientRoomMap.set(ws, roomId);
  let subs = roomSubscribers.get(roomId);
  if (!subs) {
    subs = new Set<WebSocket>();
    roomSubscribers.set(roomId, subs);
  }
  subs.add(ws);
}

function detachClient(ws: WebSocket): void {
  const roomId = clientRoomMap.get(ws);
  if (roomId) {
    roomSubscribers.get(roomId)?.delete(ws);
    clientRoomMap.delete(ws);
  }
}

async function startServer(): Promise<void> {
  const app = express();
  app.set('trust proxy', true);
  app.use(express.json({ limit: '256kb' }));

  // Allow native Expo mobile & web preview clients to call API endpoints cleanly
  app.use((req, res, next) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    if (req.method === 'OPTIONS') {
      res.status(204).end();
      return;
    }
    next();
  });

  // --------------------------------------------------------------------------
  // REST API Endpoints (Shared by Web SPA & Expo Native Mobile)
  // --------------------------------------------------------------------------
  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      service: 'ams-hyrox-api',
      roomsCount: liveRooms.size,
      wsClients: clientRoomMap.size,
      serverTime: new Date().toISOString(),
    });
  });

  app.get('/api/workouts/presets', (_req, res) => {
    res.json({
      ok: true,
      workouts: WORKOUT_PRESETS,
      races: [
        { id: 'ams', name: 'HYROX Amsterdam', city: 'RAI Amsterdam', date: '2027-03-14', category: 'Indoor Major' },
        { id: 'ist', name: 'HYROX Istanbul', city: 'Tüyap / IFM', date: '2027-02-21', category: 'Regional' },
        { id: 'ber', name: 'HYROX Berlin', city: 'Messe Berlin', date: '2027-04-18', category: 'European Open' },
      ],
    });
  });

  app.get('/api/live-rooms/:roomId', (req, res) => {
    const roomId = sanitizeRoomId(req.params.roomId);
    if (!roomId) {
      res.status(400).json({ ok: false, error: 'Geçersiz oda kodu.' });
      return;
    }
    const state = getOrSeedRoom(roomId);
    res.json({ ok: true, state });
  });

  app.post('/api/live-rooms/:roomId', (req, res) => {
    const roomId = sanitizeRoomId(req.params.roomId);
    if (!roomId) {
      res.status(400).json({ ok: false, error: 'Geçersiz oda kodu.' });
      return;
    }
    const body = (typeof req.body === 'object' && req.body !== null ? req.body : {}) as Partial<LiveRoomState>;
    const current = getOrSeedRoom(roomId);
    const updated = mergeRoomPatch(current, body);
    liveRooms.set(roomId, updated);
    broadcastRoomState(roomId, updated);
    res.json({ ok: true, state: updated });
  });

  // --------------------------------------------------------------------------
  // HTTP + WebSocket Server
  // --------------------------------------------------------------------------
  const server = http.createServer(app);
  const wss = new WebSocketServer({ server, path: '/ws/live-tv' });

  wss.on('connection', (ws, req) => {
    try {
      const reqUrl = new URL(req.url || '/ws/live-tv', `http://${req.headers.host || 'localhost'}`);
      const initialRoom = sanitizeRoomId(reqUrl.searchParams.get('roomId')) || 'open-1900';
      attachClientToRoom(ws, initialRoom);
      const state = getOrSeedRoom(initialRoom);
      const initialMsg: LiveWsServerMessage = {
        type: 'ROOM_STATE',
        roomId: initialRoom,
        state,
      };
      ws.send(JSON.stringify(initialMsg));
    } catch {
      attachClientToRoom(ws, 'open-1900');
    }

    ws.on('message', (rawData) => {
      try {
        const parsed = JSON.parse(rawData.toString()) as LiveWsClientMessage;
        if (parsed.type === 'PING') {
          const pong: LiveWsServerMessage = {
            type: 'PONG',
            serverTime: new Date().toISOString(),
          };
          ws.send(JSON.stringify(pong));
          return;
        }

        if (parsed.type === 'JOIN_ROOM') {
          const roomId = sanitizeRoomId(parsed.roomId);
          if (!roomId) return;
          attachClientToRoom(ws, roomId);
          const state = getOrSeedRoom(roomId);
          const msg: LiveWsServerMessage = {
            type: 'ROOM_STATE',
            roomId,
            state,
          };
          ws.send(JSON.stringify(msg));
          return;
        }

        if (parsed.type === 'SYNC_STATE') {
          const roomId = sanitizeRoomId(parsed.roomId);
          if (!roomId || !parsed.state || typeof parsed.state !== 'object') return;
          const current = getOrSeedRoom(roomId);
          const updated = mergeRoomPatch(current, parsed.state);
          liveRooms.set(roomId, updated);
          broadcastRoomState(roomId, updated, ws);
        }
      } catch {
        // Ignore invalid JSON payloads safely
      }
    });

    ws.on('close', () => {
      detachClient(ws);
    });

    ws.on('error', () => {
      detachClient(ws);
    });
  });

  // --------------------------------------------------------------------------
  // Vite Dev Middleware vs Static Production Build
  // --------------------------------------------------------------------------
  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    const indexHtml = path.join(distDir, 'index.html');
    app.use(express.static(distDir));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api/') || req.path.startsWith('/ws/')) {
        next();
        return;
      }
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build çıktı dosyası bulunamadı.');
      }
    });
  }

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`AMS HYROX server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Server startup failed:', err);
  process.exit(1);
});
