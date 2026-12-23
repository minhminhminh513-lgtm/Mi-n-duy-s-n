import {
  Bot,
  Check,
  CheckCircle2,
  Copy,
  KeyRound,
  LogOut,
  Plus,
  QrCode,
  RefreshCw,
  Shuffle,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { CHARACTERS, getCharacterById } from '../gameData';
import { REGION_LIST, REGIONS } from '../regions';
import { PublicRoomSummary, RegionId, RoomSnapshot } from '../types';
import { CHIBI_ACCENT_MAP, ChibiPawn3D } from './ChibiPawn3D';
import { QrCodeCard } from './QrCodeModal';

interface RoomLobbyModalProps {
  open: boolean;
  onClose: () => void;
  selfId: string;
  playerName: string;
  playerCharacterId: string;
  regionId: RegionId;
  room: RoomSnapshot | null;
  roomError: string | null;
  publicRooms: PublicRoomSummary[];
  onRefreshPublicRooms: () => void;
  onCreateRoom: (isPublic: boolean) => void;
  onJoinRoom: (code: string) => void;
  onQuickMatch: () => void;
  onLeaveRoom: () => void;
  onUpdateSelf: (patch: { name?: string; characterId?: string; ready?: boolean }) => void;
  onSetRegion: (regionId: RegionId) => void;
  onAddBot: () => void;
  onRemoveBot: (botId: string) => void;
  onStartRoomMatch: () => void;
  initialJoinCode?: string;
  onOpenQr?: () => void;
}

export function RoomLobbyModal({
  open,
  onClose,
  selfId,
  playerName,
  playerCharacterId,
  regionId,
  room,
  roomError,
  publicRooms,
  onRefreshPublicRooms,
  onCreateRoom,
  onJoinRoom,
  onQuickMatch,
  onLeaveRoom,
  onUpdateSelf,
  onSetRegion,
  onAddBot,
  onRemoveBot,
  onStartRoomMatch,
  initialJoinCode,
  onOpenQr,
}: RoomLobbyModalProps) {
  const [joinCode, setJoinCode] = useState(initialJoinCode || '');
  const [copied, setCopied] = useState(false);
  const [showQr, setShowQr] = useState(true);

  useEffect(() => {
    if (initialJoinCode) {
      setJoinCode(initialJoinCode.toUpperCase().slice(0, 6));
    }
  }, [initialJoinCode]);

  useEffect(() => {
    if (open && !room) {
      onRefreshPublicRooms();
    }
  }, [open, room, onRefreshPublicRooms]);

  if (!open) return null;

  const isHost = Boolean(room && room.hostId === selfId);
  const selfMember = room?.members.find((m) => m.id === selfId);

  const handleCopyCode = () => {
    if (!room) return;
    try {
      navigator.clipboard?.writeText(room.code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard may be restricted in iframe
    }
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-3 sm:p-5 bg-[#050B14]/82 backdrop-blur-md">
      <div className="w-full max-w-3xl max-h-[92vh] overflow-y-auto rounded-2xl border-2 border-[#FFE066]/75 bg-[#0D1A2B] text-[#F4EFE4] shadow-[0_24px_70px_rgba(0,0,0,0.85)] fade-in-up">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#DFB659]/30 bg-[#081321]">
          <div className="flex items-center gap-2.5">
            <Users className="w-5 h-5 text-[#FFE066]" />
            <div>
              <h2 className="font-display text-xl font-black text-[#FFE89A]">
                {room ? `Phòng ${room.isPublic ? 'Ghép Nhanh' : 'Nhóm Riêng'} · ${room.code}` : 'Chơi Ghép Phòng & Nhóm Có Mã'}
              </h2>
              <p className="text-[11px] text-[#B8C4D4]">
                {room
                  ? 'Chia sẻ mã phòng để bạn bè nhập vào chơi cùng nhau theo thời gian thực'
                  : 'Tạo phòng nhóm lấy mã riêng, nhập mã bạn bè hoặc ghép phòng công khai'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-white/10 text-[#CBD5E2] hover:text-white cursor-pointer"
            aria-label="Đóng"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-5">
          {roomError && (
            <div className="px-4 py-2.5 rounded-xl bg-[#7A1822]/75 border border-[#FF6B81] text-xs font-semibold text-[#FFE0E5]">
              {roomError}
            </div>
          )}

          {!room ? (
            <>
              {/* 3 Main Actions */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <button
                  type="button"
                  onClick={() => onCreateRoom(false)}
                  className="rounded-xl p-4 border-2 border-[#FFE066] bg-[#162C47] hover:bg-[#1E3B5E] text-left transition-all cursor-pointer flex flex-col gap-2 shadow-lg"
                >
                  <div className="w-9 h-9 rounded-lg bg-[#FFE066]/20 flex items-center justify-center">
                    <Plus className="w-5 h-5 text-[#FFE066]" />
                  </div>
                  <div className="font-display text-base font-bold text-[#FFE89A]">
                    Tạo phòng nhóm
                  </div>
                  <p className="text-[11px] text-[#CBD5E2] leading-snug">
                    Sinh mã phòng 6 ký tự riêng để gửi cho nhóm bạn cùng vào.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={onQuickMatch}
                  className="rounded-xl p-4 border-2 border-[#3DF5B8] bg-[#0F3B2E] hover:bg-[#165240] text-left transition-all cursor-pointer flex flex-col gap-2 shadow-lg"
                >
                  <div className="w-9 h-9 rounded-lg bg-[#3DF5B8]/20 flex items-center justify-center">
                    <Shuffle className="w-5 h-5 text-[#3DF5B8]" />
                  </div>
                  <div className="font-display text-base font-bold text-[#8CFFD7]">
                    Ghép phòng nhanh
                  </div>
                  <p className="text-[11px] text-[#DCEEE7] leading-snug">
                    Tự ghép vào phòng công khai đang chờ người hoặc mở phòng mới.
                  </p>
                </button>

                <div className="rounded-xl p-4 border-2 border-[#58B6FF] bg-[#102E52] flex flex-col gap-2 shadow-lg">
                  <div className="w-9 h-9 rounded-lg bg-[#58B6FF]/20 flex items-center justify-center">
                    <KeyRound className="w-5 h-5 text-[#7BD3FF]" />
                  </div>
                  <div className="font-display text-base font-bold text-[#A5D8FF]">
                    Nhập mã phòng
                  </div>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (joinCode.trim().length >= 4) onJoinRoom(joinCode.trim().toUpperCase());
                    }}
                    className="flex items-center gap-1.5"
                  >
                    <input
                      type="text"
                      value={joinCode}
                      onChange={(e) => setJoinCode(e.target.value.toUpperCase().slice(0, 6))}
                      placeholder="VD: MD84K2"
                      maxLength={6}
                      className="w-full min-w-0 px-2.5 py-1.5 rounded-lg bg-[#07111F] border border-[#58B6FF]/60 font-mono text-xs font-bold tracking-widest text-[#FFE89A] uppercase focus:outline-none focus:ring-2 focus:ring-[#58B6FF]"
                    />
                    <button
                      type="submit"
                      disabled={joinCode.trim().length < 4}
                      className="px-3 py-1.5 rounded-lg bg-[#58B6FF] disabled:opacity-40 text-[#07111F] text-xs font-black cursor-pointer shrink-0"
                    >
                      Vào
                    </button>
                  </form>
                </div>
              </div>

              {/* Open Public Rooms List */}
              <div className="rounded-xl border border-[#DFB659]/30 bg-[#0A1626] p-4 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#FFE89A]">
                    Phòng ghép công khai đang mở ({publicRooms.length})
                  </span>
                  <button
                    type="button"
                    onClick={onRefreshPublicRooms}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded bg-[#14253B] hover:bg-[#1E3654] text-[10px] font-semibold text-[#CBD5E2] cursor-pointer"
                  >
                    <RefreshCw className="w-3 h-3" />
                    <span>Làm mới</span>
                  </button>
                </div>
                {publicRooms.length === 0 ? (
                  <p className="text-xs text-[#8FA0B6] py-3 text-center">
                    Chưa có phòng công khai nào đang chờ — bấm &ldquo;Ghép phòng nhanh&rdquo; để mở phòng đầu tiên!
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {publicRooms.map((pr) => (
                      <div
                        key={pr.code}
                        className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-[#12243B] border border-[#DFB659]/25"
                      >
                        <div className="min-w-0">
                          <div className="font-mono text-xs font-black text-[#FFE066]">
                            {pr.code} · {REGIONS[pr.regionId].shortLabel}
                          </div>
                          <div className="text-[10px] text-[#CBD5E2] truncate">
                            Chủ: {pr.hostName} ({pr.playerCount}/{pr.maxPlayers})
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => onJoinRoom(pr.code)}
                          className="px-3 py-1 rounded-md bg-[#3DF5B8] text-[#07111F] text-[11px] font-black cursor-pointer shrink-0"
                        >
                          Ghép vào
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#9FB0C4] pt-1">
                <span>
                  Tên của bạn: <strong className="text-[#FFE89A]">{playerName}</strong> · Nhân vật:{' '}
                  <strong className="text-[#FFE89A]">{getCharacterById(playerCharacterId).name}</strong>
                </span>
                <div className="flex items-center gap-2">
                  {onOpenQr && (
                    <button
                      type="button"
                      onClick={onOpenQr}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#102E52] hover:bg-[#194473] border border-[#FFE066]/55 text-[#FFE89A] font-bold cursor-pointer"
                    >
                      <QrCode className="w-3.5 h-3.5 text-[#FFE066]" />
                      <span>Mã QR trò chơi</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2 rounded-lg bg-[#182E49] hover:bg-[#223F63] text-[#FFFDF5] font-semibold cursor-pointer"
                  >
                    Chơi ngay cùng máy
                  </button>
                </div>
              </div>
            </>
          ) : (
            /* INSIDE AN ACTIVE ROOM LOBBY */
            <div className="space-y-4">
              {/* Big Copyable Room Code Banner + Scannable QR Code */}
              <div className="p-4 rounded-xl bg-[#081321] border-2 border-[#FFE066] space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <span className="text-[11px] font-semibold text-[#B8C4D4]">
                      MÃ PHÒNG CỦA NHÓM (gửi mã hoặc quét QR để vào ngay)
                    </span>
                    <div className="font-mono text-3xl font-black tracking-[0.22em] text-[#FFE066] mt-0.5">
                      {room.code}
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setShowQr((v) => !v)}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border text-xs font-bold cursor-pointer transition-colors ${
                        showQr
                          ? 'bg-[#102E52] border-[#FFE066] text-[#FFE89A]'
                          : 'bg-[#14253B] border-[#58B6FF]/55 text-[#A5D8FF]'
                      }`}
                    >
                      <QrCode className="w-4 h-4" />
                      <span>{showQr ? 'Ẩn QR' : 'Hiện QR'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleCopyCode}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#FFE066] text-[#0D1827] text-xs font-black cursor-pointer"
                    >
                      {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                      <span>{copied ? 'Đã sao chép!' : 'Sao chép mã'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={onLeaveRoom}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#4A141E] border border-[#FF6B81]/50 text-[#FFD4DB] text-xs font-bold cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Rời phòng</span>
                    </button>
                  </div>
                </div>

                {showQr && (
                  <div className="pt-3 border-t border-[#DFB659]/25 flex flex-col sm:flex-row items-center gap-4 justify-center">
                    <QrCodeCard
                      url={`${window.location.origin}${window.location.pathname}?room=${encodeURIComponent(room.code)}`}
                      roomCode={room.code}
                      size={156}
                      compact
                      label="Quét mã QR vào phòng"
                      sublabel="Mở camera điện thoại quét để vào thẳng phòng nhóm này."
                    />
                  </div>
                )}
              </div>

              {/* Host Region Selector */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-bold text-[#FFE89A] mr-1">Bản đồ:</span>
                  {REGION_LIST.map((reg) => (
                    <button
                      key={reg.id}
                      type="button"
                      disabled={!isHost}
                      onClick={() => onSetRegion(reg.id)}
                      className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors ${
                        (room.regionId || regionId) === reg.id
                          ? 'bg-[#FFE066] text-[#0D1827]'
                          : 'bg-[#13253C] text-[#CBD5E2]'
                      } ${isHost ? 'cursor-pointer hover:opacity-90' : 'cursor-default opacity-85'}`}
                    >
                      {reg.label}
                    </button>
                  ))}
                </div>

                {isHost && room.members.length < room.maxPlayers && (
                  <button
                    type="button"
                    onClick={onAddBot}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1A3554] border border-[#58B6FF]/60 text-[#A5D8FF] text-xs font-bold cursor-pointer"
                  >
                    <Bot className="w-3.5 h-3.5" />
                    <span>+ Thêm Máy</span>
                  </button>
                )}
              </div>

              {/* Live Connected Members */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {room.members.map((m) => {
                  const accent = CHIBI_ACCENT_MAP[m.characterId] || '#FFE066';
                  const char = getCharacterById(m.characterId);
                  const isMe = m.id === selfId;
                  return (
                    <div
                      key={m.id}
                      className="rounded-xl p-3 border-2 bg-[#12243A] flex flex-col items-center relative"
                      style={{ borderColor: isMe ? '#FFE066' : `${accent}88` }}
                    >
                      {m.isHost && (
                        <span className="absolute top-1.5 left-1.5 px-1.5 py-[1px] rounded bg-[#FFE066] text-[#0D1827] text-[8px] font-black">
                          Chủ phòng
                        </span>
                      )}
                      {isHost && m.isBot && (
                        <button
                          type="button"
                          onClick={() => onRemoveBot(m.id)}
                          className="absolute top-1.5 right-1.5 p-1 rounded hover:bg-[#5E1A24] text-[#FF8599] cursor-pointer"
                          title="Xóa Máy"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      )}
                      <ChibiPawn3D characterId={m.characterId} size="sm" active={m.ready || isMe} />
                      <div className="text-xs font-black text-[#FFFDF5] truncate w-full text-center mt-1">
                        {m.name} {isMe ? '(bạn)' : ''}
                      </div>
                      <div className="text-[10px] text-[#9FB0C4] truncate w-full text-center">
                        {char.name}
                      </div>
                      <span
                        className={`mt-1 px-2 py-[1px] rounded-full text-[9px] font-bold ${
                          m.ready || m.isHost
                            ? 'bg-[#0B3B2B] text-[#8CFFD7]'
                            : 'bg-[#25364C] text-[#CBD5E2]'
                        }`}
                      >
                        {m.isHost ? 'Sẵn sàng mở ván' : m.ready ? '✓ Sẵn sàng' : 'Đang chọn...'}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Self quick rename & artisan swap inside lobby */}
              {selfMember && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 p-3 rounded-xl bg-[#0A1626] border border-[#DFB659]/30">
                  <input
                    type="text"
                    value={selfMember.name}
                    onChange={(e) => onUpdateSelf({ name: e.target.value })}
                    maxLength={18}
                    placeholder="Đổi tên của bạn..."
                    className="px-3 py-1.5 rounded-lg bg-[#112238] border border-[#DFB659]/45 text-xs font-bold text-[#FFFDF5] focus:outline-none focus:ring-1 focus:ring-[#FFE066]"
                  />
                  <select
                    value={selfMember.characterId}
                    onChange={(e) => onUpdateSelf({ characterId: e.target.value })}
                    className="px-3 py-1.5 rounded-lg bg-[#112238] border border-[#DFB659]/45 text-xs font-bold text-[#FFE89A] cursor-pointer"
                  >
                    {CHARACTERS.map((c) => {
                      const taken = room.members.some(
                        (m) => m.id !== selfId && m.characterId === c.id,
                      );
                      return (
                        <option key={c.id} value={c.id} disabled={taken}>
                          {c.name} {taken ? '(đã chọn)' : ''}
                        </option>
                      );
                    })}
                  </select>
                </div>
              )}

              {/* Start or Ready CTA */}
              <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-[#DFB659]/25">
                {!isHost ? (
                  <button
                    type="button"
                    onClick={() => onUpdateSelf({ ready: !selfMember?.ready })}
                    className="px-7 py-2.5 rounded-xl font-black text-sm text-[#0D1827] inline-flex items-center gap-2 cursor-pointer"
                    style={{
                      background: selfMember?.ready
                        ? 'linear-gradient(180deg, #6FFFC9 0%, #24C98C 100%)'
                        : 'linear-gradient(180deg, #FFE89A 0%, #DFB659 100%)',
                    }}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{selfMember?.ready ? 'Đã sẵn sàng!' : 'Sẵn sàng'}</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={room.members.length < 2}
                    onClick={onStartRoomMatch}
                    className="px-8 py-2.5 rounded-xl font-display font-black text-sm text-[#0D1827] border-2 border-[#FFF8D6] disabled:opacity-45 cursor-pointer"
                    style={{
                      background: 'linear-gradient(180deg, #6FFFC9 0%, #24C98C 100%)',
                    }}
                  >
                    BẮT ĐẦU VÁN ONLINE ({room.members.length} NGƯỜI)
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
