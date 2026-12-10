import type { LiveRoomState, LiveWsClientMessage, LiveWsServerMessage } from '../../../shared/apiContract';

export const DEFAULT_API_BASE_URL =
  process.env.EXPO_PUBLIC_API_URL ||
  'https://ais-dev-5lgk2hzurpnomit6kjg2qw-727332714357.europe-west3.run.app';

export async function fetchLiveRoom(roomId: string, baseUrl = DEFAULT_API_BASE_URL): Promise<LiveRoomState | null> {
  try {
    const res = await fetch(`${baseUrl}/api/live-rooms/${encodeURIComponent(roomId)}`);
    if (!res.ok) return null;
    const json = (await res.json()) as { ok: boolean; state?: LiveRoomState };
    return json.ok && json.state ? json.state : null;
  } catch {
    return null;
  }
}

export async function updateLiveRoom(
  roomId: string,
  patch: Partial<LiveRoomState>,
  baseUrl = DEFAULT_API_BASE_URL
): Promise<LiveRoomState | null> {
  try {
    const res = await fetch(`${baseUrl}/api/live-rooms/${encodeURIComponent(roomId)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch),
    });
    if (!res.ok) return null;
    const json = (await res.json()) as { ok: boolean; state?: LiveRoomState };
    return json.ok && json.state ? json.state : null;
  } catch {
    return null;
  }
}

export function connectLiveRoomSocket(
  roomId: string,
  onState: (state: LiveRoomState) => void,
  onStatus?: (connected: boolean) => void,
  baseUrl = DEFAULT_API_BASE_URL
): { close: () => void; sendSync: (patch: Partial<LiveRoomState>) => void } {
  const wsBase = baseUrl.replace(/^http/, 'ws');
  const ws = new WebSocket(`${wsBase}/ws/live-tv?roomId=${encodeURIComponent(roomId)}`);

  ws.onopen = () => {
    onStatus?.(true);
    const join: LiveWsClientMessage = { type: 'JOIN_ROOM', roomId };
    ws.send(JSON.stringify(join));
  };

  ws.onmessage = (event) => {
    try {
      const msg = JSON.parse(String(event.data)) as LiveWsServerMessage;
      if (msg.type === 'ROOM_STATE' && msg.roomId === roomId && msg.state) {
        onState(msg.state);
      }
    } catch {
      // ignore malformed payloads
    }
  };

  ws.onclose = () => onStatus?.(false);
  ws.onerror = () => onStatus?.(false);

  return {
    close: () => ws.close(),
    sendSync: (patch: Partial<LiveRoomState>) => {
      if (ws.readyState === WebSocket.OPEN) {
        const msg: LiveWsClientMessage = { type: 'SYNC_STATE', roomId, state: patch };
        ws.send(JSON.stringify(msg));
      }
    },
  };
}
