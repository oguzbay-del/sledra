export type WorkspaceMode = 'athlete' | 'coach' | 'mobile';

export type LiveTimerMode = 'FOR_TIME' | 'AMRAP' | 'EMOM' | 'TABATA';

export type LiveRoomStatus = 'idle' | 'running' | 'paused';

export interface LiveStationBlock {
  name: string;
  icon: string;
  workSec: number;
  restSec: number;
  target: string;
}

export interface LiveRoomState {
  roomId: string;
  workoutTitle: string;
  groupLabel: string;
  mode: LiveTimerMode;
  status: LiveRoomStatus;
  remainingSeconds: number;
  currentBlockIndex: number;
  roundLabel: string;
  stationText: string;
  tempoText: string;
  spotifyTrack: string;
  bpm: number;
  posterStations: LiveStationBlock[];
  rounds: number;
  durationMin: number;
  brandName?: string;
  updatedAtIso: string;
}

export type LiveWsClientMessage =
  | { type: 'JOIN_ROOM'; roomId: string }
  | { type: 'SYNC_STATE'; roomId: string; state: Partial<LiveRoomState> }
  | { type: 'PING' };

export type LiveWsServerMessage =
  | { type: 'ROOM_STATE'; roomId: string; state: LiveRoomState }
  | { type: 'PONG'; serverTime: string };
