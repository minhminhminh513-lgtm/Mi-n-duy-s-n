import { useCallback, useEffect, useRef, useState } from 'react';
import { MatchSyncSnapshot, PublicRoomSummary, RegionId, RoomSnapshot } from '../types';

function getOrCreateMemberId(): string {
  try {
    const key = 'mds_member_id';
    const existing = window.sessionStorage.getItem(key);
    if (existing) return existing;
    const fresh = `p_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    window.sessionStorage.setItem(key, fresh);
    return fresh;
  } catch {
    return `p_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  }
}

interface UseRoomSocketOptions {
  onGameStarted?: (room: RoomSnapshot, snapshot: MatchSyncSnapshot | null) => void;
  onStateSynced?: (snapshot: MatchSyncSnapshot) => void;
  onError?: (message: string) => void;
}

export function useRoomSocket(options: UseRoomSocketOptions) {
  const wsRef = useRef<WebSocket | null>(null);
  const memberIdRef = useRef<string>(getOrCreateMemberId());
  const callbacksRef = useRef(options);
  callbacksRef.current = options;

  const [connected, setConnected] = useState(false);
  const [room, setRoom] = useState<RoomSnapshot | null>(null);
  const [publicRooms, setPublicRooms] = useState<PublicRoomSummary[]>([]);
  const [roomError, setRoomError] = useState<string | null>(null);

  const connect = useCallback(() => {
    if (wsRef.current && (wsRef.current.readyState === WebSocket.OPEN || wsRef.current.readyState === WebSocket.CONNECTING)) {
      return wsRef.current;
    }
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const ws = new WebSocket(`${protocol}//${window.location.host}/ws`);
    wsRef.current = ws;

    ws.onopen = () => {
      setConnected(true);
    };

    ws.onmessage = (event) => {
      let data: Record<string, unknown>;
      try {
        data = JSON.parse(String(event.data));
      } catch {
        return;
      }

      if (data.type === 'room_joined' || data.type === 'room_update') {
        setRoom(data.room as RoomSnapshot);
        setRoomError(null);
      } else if (data.type === 'room_left') {
        setRoom(null);
      } else if (data.type === 'room_error') {
        const msg = String(data.message || 'Không thể vào phòng.');
        setRoomError(msg);
        callbacksRef.current.onError?.(msg);
      } else if (data.type === 'game_started') {
        const nextRoom = data.room as RoomSnapshot;
        setRoom(nextRoom);
        callbacksRef.current.onGameStarted?.(
          nextRoom,
          (data.snapshot as MatchSyncSnapshot) || null,
        );
      } else if (data.type === 'state_synced') {
        if (data.snapshot) {
          callbacksRef.current.onStateSynced?.(data.snapshot as MatchSyncSnapshot);
        }
      }
    };

    ws.onclose = () => {
      setConnected(false);
      wsRef.current = null;
    };

    return ws;
  }, []);

  const send = useCallback(
    (payload: Record<string, unknown>) => {
      const ws = connect();
      const raw = JSON.stringify({ ...payload, memberId: memberIdRef.current });
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(raw);
      } else {
        ws.addEventListener(
          'open',
          () => {
            if (ws.readyState === WebSocket.OPEN) ws.send(raw);
          },
          { once: true },
        );
      }
    },
    [connect],
  );

  const refreshPublicRooms = useCallback(async () => {
    try {
      const res = await fetch('/api/rooms');
      if (!res.ok) return;
      const json = (await res.json()) as { rooms?: PublicRoomSummary[] };
      setPublicRooms(json.rooms || []);
    } catch {
      // Ignore transient network errors when refreshing list
    }
  }, []);

  useEffect(() => {
    return () => {
      wsRef.current?.close();
    };
  }, []);

  return {
    connected,
    selfId: memberIdRef.current,
    room,
    roomError,
    setRoomError,
    publicRooms,
    refreshPublicRooms,
    createRoom: (args: {
      name: string;
      characterId: string;
      regionId: RegionId;
      isPublic: boolean;
      maxPlayers?: number;
    }) => send({ type: 'create_room', ...args }),
    joinRoom: (args: { code: string; name: string; characterId: string }) =>
      send({ type: 'join_room', ...args }),
    quickMatch: (args: { name: string; characterId: string; regionId: RegionId }) =>
      send({ type: 'quick_match', ...args }),
    leaveRoom: () => {
      send({ type: 'leave_room' });
      setRoom(null);
    },
    updateMember: (patch: { name?: string; characterId?: string; ready?: boolean }) =>
      send({ type: 'update_member', ...patch }),
    setRoomRegion: (regionId: RegionId) => send({ type: 'set_region', regionId }),
    addBotToRoom: () => send({ type: 'add_bot' }),
    removeBotFromRoom: (botId: string) => send({ type: 'remove_bot', botId }),
    startRoomGame: (snapshot: MatchSyncSnapshot) => send({ type: 'start_game', snapshot }),
    syncMatchState: (snapshot: MatchSyncSnapshot) => send({ type: 'sync_state', snapshot }),
  };
}
