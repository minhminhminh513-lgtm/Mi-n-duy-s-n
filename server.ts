import express from 'express';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { WebSocket, WebSocketServer } from 'ws';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

interface RoomMember {
  id: string;
  name: string;
  characterId: string;
  isBot: boolean;
  ready: boolean;
  isHost: boolean;
  connected: boolean;
}

interface RoomState {
  code: string;
  isPublic: boolean;
  regionId: 'bac' | 'trung' | 'nam' | 'tay';
  maxPlayers: number;
  status: 'lobby' | 'playing';
  members: RoomMember[];
  hostId: string;
  createdAt: number;
  gameSnapshot: unknown | null;
}

const CHARACTER_POOL = [
  'tho_gom',
  'nghe_nhan_lua',
  'tho_non',
  'hoa_si_tranh',
  'tho_duc_dong',
  'tho_may_tre',
  'tho_den_long',
  'tho_moc',
  'tho_kim_hoan',
  'tho_tra',
  'tho_son_mai',
  'tho_det_chieu',
  'tho_theu',
  'tho_banh',
  'tho_trong',
];

const rooms = new Map<string, RoomState>();
const socketMeta = new Map<WebSocket, { roomCode: string; memberId: string }>();

function generateRoomCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  for (let tries = 0; tries < 50; tries++) {
    let code = '';
    for (let i = 0; i < 6; i++) {
      code += chars[Math.floor(Math.random() * chars.length)];
    }
    if (!rooms.has(code)) return code;
  }
  return Math.random().toString(36).slice(2, 8).toUpperCase();
}

function sanitizeName(raw: unknown, fallback: string): string {
  if (typeof raw !== 'string') return fallback;
  const trimmed = raw.trim().slice(0, 18);
  return trimmed.length > 0 ? trimmed : fallback;
}

function pickAvailableCharacter(room: RoomState, preferred?: string): string {
  const used = new Set(room.members.map((m) => m.characterId));
  if (preferred && CHARACTER_POOL.includes(preferred) && !used.has(preferred)) {
    return preferred;
  }
  return CHARACTER_POOL.find((id) => !used.has(id)) || CHARACTER_POOL[0];
}

function getRoomSockets(code: string): WebSocket[] {
  const list: WebSocket[] = [];
  for (const [ws, meta] of socketMeta.entries()) {
    if (meta.roomCode === code && ws.readyState === WebSocket.OPEN) {
      list.push(ws);
    }
  }
  return list;
}

function broadcastRoom(code: string, payload: Record<string, unknown>, exclude?: WebSocket) {
  const encoded = JSON.stringify(payload);
  for (const client of getRoomSockets(code)) {
    if (exclude && client === exclude) continue;
    client.send(encoded);
  }
}

function sendJson(ws: WebSocket, payload: Record<string, unknown>) {
  if (ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(payload));
  }
}

function leaveCurrentRoom(ws: WebSocket) {
  const meta = socketMeta.get(ws);
  if (!meta) return;
  socketMeta.delete(ws);

  const room = rooms.get(meta.roomCode);
  if (!room) return;

  const member = room.members.find((m) => m.id === meta.memberId);
  if (member) {
    if (room.status === 'lobby') {
      room.members = room.members.filter((m) => m.id !== meta.memberId);
    } else {
      member.connected = false;
    }
  }

  const remainingConnected = room.members.filter((m) => !m.isBot && m.connected);
  if (remainingConnected.length === 0) {
    rooms.delete(meta.roomCode);
    return;
  }

  if (room.hostId === meta.memberId) {
    const nextHost = remainingConnected[0];
    if (nextHost) {
      room.hostId = nextHost.id;
      room.members.forEach((m) => {
        m.isHost = m.id === nextHost.id;
      });
    }
  }

  broadcastRoom(room.code, { type: 'room_update', room });
}

function listPublicRooms() {
  const result: {
    code: string;
    regionId: RoomState['regionId'];
    playerCount: number;
    maxPlayers: number;
    hostName: string;
  }[] = [];

  for (const room of rooms.values()) {
    if (!room.isPublic || room.status !== 'lobby') continue;
    if (room.members.length >= room.maxPlayers) continue;
    const host = room.members.find((m) => m.isHost);
    result.push({
      code: room.code,
      regionId: room.regionId,
      playerCount: room.members.length,
      maxPlayers: room.maxPlayers,
      hostName: host?.name || 'Chủ phòng',
    });
  }
  return result;
}

async function bootstrap() {
  const app = express();
  app.use(express.json());

  app.get('/api/rooms', (_req, res) => {
    res.json({ rooms: listPublicRooms() });
  });

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, activeRooms: rooms.size });
  });

  const server = http.createServer(app);
  const wss = new WebSocketServer({ server, path: '/ws' });

  wss.on('connection', (ws) => {
    ws.on('message', (rawData) => {
      let msg: Record<string, unknown>;
      try {
        msg = JSON.parse(rawData.toString());
      } catch {
        return;
      }

      const type = String(msg.type || '');

      if (type === 'create_room') {
        leaveCurrentRoom(ws);
        const memberId = typeof msg.memberId === 'string' && msg.memberId.length > 0
          ? msg.memberId.slice(0, 48)
          : `m_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
        const code = generateRoomCode();
        const regionId = (['bac', 'trung', 'nam', 'tay'].includes(String(msg.regionId))
          ? String(msg.regionId)
          : 'bac') as RoomState['regionId'];
        const maxPlayers = Math.min(6, Math.max(2, Number(msg.maxPlayers) || 6));
        const isPublic = Boolean(msg.isPublic);

        const member: RoomMember = {
          id: memberId,
          name: sanitizeName(msg.name, 'Chủ phòng'),
          characterId: CHARACTER_POOL.includes(String(msg.characterId))
            ? String(msg.characterId)
            : CHARACTER_POOL[0],
          isBot: false,
          ready: false,
          isHost: true,
          connected: true,
        };

        const room: RoomState = {
          code,
          isPublic,
          regionId,
          maxPlayers,
          status: 'lobby',
          members: [member],
          hostId: memberId,
          createdAt: Date.now(),
          gameSnapshot: null,
        };

        rooms.set(code, room);
        socketMeta.set(ws, { roomCode: code, memberId });
        sendJson(ws, { type: 'room_joined', room, selfId: memberId });
        return;
      }

      if (type === 'join_room' || type === 'quick_match') {
        leaveCurrentRoom(ws);
        const memberId = typeof msg.memberId === 'string' && msg.memberId.length > 0
          ? msg.memberId.slice(0, 48)
          : `m_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

        let targetRoom: RoomState | undefined;

        if (type === 'quick_match') {
          for (const candidate of rooms.values()) {
            if (
              candidate.isPublic &&
              candidate.status === 'lobby' &&
              candidate.members.length < candidate.maxPlayers
            ) {
              targetRoom = candidate;
              break;
            }
          }
          if (!targetRoom) {
            // Auto-create a public room waiting for others
            const code = generateRoomCode();
            const member: RoomMember = {
              id: memberId,
              name: sanitizeName(msg.name, 'Nghệ nhân 1'),
              characterId: pickAvailableCharacter(
                { code, isPublic: true, regionId: 'bac', maxPlayers: 6, status: 'lobby', members: [], hostId: memberId, createdAt: Date.now(), gameSnapshot: null },
                typeof msg.characterId === 'string' ? msg.characterId : undefined,
              ),
              isBot: false,
              ready: false,
              isHost: true,
              connected: true,
            };
            const regionId = (['bac', 'trung', 'nam', 'tay'].includes(String(msg.regionId))
              ? String(msg.regionId)
              : 'bac') as RoomState['regionId'];
            targetRoom = {
              code,
              isPublic: true,
              regionId,
              maxPlayers: 6,
              status: 'lobby',
              members: [member],
              hostId: memberId,
              createdAt: Date.now(),
              gameSnapshot: null,
            };
            rooms.set(code, targetRoom);
            socketMeta.set(ws, { roomCode: code, memberId });
            sendJson(ws, { type: 'room_joined', room: targetRoom, selfId: memberId, matchedNew: true });
            return;
          }
        } else {
          const code = String(msg.code || '').trim().toUpperCase();
          targetRoom = rooms.get(code);
          if (!targetRoom) {
            sendJson(ws, { type: 'room_error', message: `Không tìm thấy phòng có mã "${code}".` });
            return;
          }
        }

        const existing = targetRoom.members.find((m) => m.id === memberId);
        if (existing) {
          existing.connected = true;
          socketMeta.set(ws, { roomCode: targetRoom.code, memberId });
          sendJson(ws, { type: 'room_joined', room: targetRoom, selfId: memberId });
          broadcastRoom(targetRoom.code, { type: 'room_update', room: targetRoom }, ws);
          return;
        }

        if (targetRoom.status !== 'lobby') {
          sendJson(ws, { type: 'room_error', message: 'Phòng này đang diễn ra ván chơi rồi.' });
          return;
        }

        if (targetRoom.members.length >= targetRoom.maxPlayers) {
          sendJson(ws, { type: 'room_error', message: 'Phòng đã đủ tối đa người chơi.' });
          return;
        }

        const chosenChar = pickAvailableCharacter(
          targetRoom,
          typeof msg.characterId === 'string' ? msg.characterId : undefined,
        );
        const newMember: RoomMember = {
          id: memberId,
          name: sanitizeName(msg.name, `Người chơi ${targetRoom.members.length + 1}`),
          characterId: chosenChar,
          isBot: false,
          ready: false,
          isHost: false,
          connected: true,
        };
        targetRoom.members.push(newMember);
        socketMeta.set(ws, { roomCode: targetRoom.code, memberId });
        sendJson(ws, { type: 'room_joined', room: targetRoom, selfId: memberId });
        broadcastRoom(targetRoom.code, { type: 'room_update', room: targetRoom }, ws);
        return;
      }

      if (type === 'leave_room') {
        leaveCurrentRoom(ws);
        sendJson(ws, { type: 'room_left' });
        return;
      }

      const meta = socketMeta.get(ws);
      if (!meta) return;
      const room = rooms.get(meta.roomCode);
      if (!room) return;

      if (type === 'update_member') {
        const target = room.members.find((m) => m.id === meta.memberId);
        if (!target) return;

        if (typeof msg.name === 'string') {
          target.name = sanitizeName(msg.name, target.name);
        }
        if (typeof msg.characterId === 'string' && CHARACTER_POOL.includes(msg.characterId)) {
          const taken = room.members.some(
            (m) => m.id !== target.id && m.characterId === msg.characterId,
          );
          if (!taken) {
            target.characterId = msg.characterId;
          }
        }
        if (typeof msg.ready === 'boolean') {
          target.ready = msg.ready;
        }
        broadcastRoom(room.code, { type: 'room_update', room });
        return;
      }

      if (type === 'set_region') {
        if (room.hostId !== meta.memberId) return;
        const r = String(msg.regionId);
        if (['bac', 'trung', 'nam', 'tay'].includes(r)) {
          room.regionId = r as RoomState['regionId'];
          broadcastRoom(room.code, { type: 'room_update', room });
        }
        return;
      }

      if (type === 'add_bot') {
        if (room.hostId !== meta.memberId || room.status !== 'lobby') return;
        if (room.members.length >= room.maxPlayers) return;
        const botId = `bot_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`;
        room.members.push({
          id: botId,
          name: `Máy ${room.members.length + 1}`,
          characterId: pickAvailableCharacter(room),
          isBot: true,
          ready: true,
          isHost: false,
          connected: true,
        });
        broadcastRoom(room.code, { type: 'room_update', room });
        return;
      }

      if (type === 'remove_bot') {
        if (room.hostId !== meta.memberId || room.status !== 'lobby') return;
        const botId = String(msg.botId || '');
        room.members = room.members.filter((m) => !(m.isBot && m.id === botId));
        broadcastRoom(room.code, { type: 'room_update', room });
        return;
      }

      if (type === 'start_game') {
        if (room.hostId !== meta.memberId) return;
        if (room.members.length < 2) {
          sendJson(ws, { type: 'room_error', message: 'Cần tối thiểu 2 người (hoặc thêm Máy) để bắt đầu!' });
          return;
        }
        room.status = 'playing';
        room.gameSnapshot = msg.snapshot ?? null;
        broadcastRoom(room.code, {
          type: 'game_started',
          room,
          snapshot: room.gameSnapshot,
        });
        return;
      }

      if (type === 'sync_state') {
        // Relay authoritative turn state snapshot to all other members in this room
        room.gameSnapshot = msg.snapshot ?? room.gameSnapshot;
        broadcastRoom(
          room.code,
          { type: 'state_synced', snapshot: msg.snapshot, fromId: meta.memberId },
          ws,
        );
      }
    });

    ws.on('close', () => {
      leaveCurrentRoom(ws);
    });
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.join(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`Miền Duy Sản server running on http://localhost:${PORT}`);
  });
}

bootstrap().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
