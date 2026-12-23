import { Eye, EyeOff, CheckCircle2, ScrollText } from 'lucide-react';
import { MISSIONS_TO_WIN, canFulfillMission, countCardsByCraft } from '../gameData';
import { REGIONS } from '../regions';
import { PlayerState, RegionId } from '../types';
import { AvatarPortrait } from './AvatarPortrait';
import { BrassCoin } from './BrassCoin';

interface PlayerPanelProps {
  regionId: RegionId;
  player: PlayerState;
  isActive: boolean;
  isPvpMode: boolean;
  compact?: boolean;
  missionRevealed: boolean;
  onToggleMissionReveal: () => void;
  canCompleteMission: boolean;
  onCompleteMission: () => void;
}

export function PlayerPanel({
  regionId,
  player,
  isActive,
  isPvpMode,
  compact = false,
  missionRevealed,
  onToggleMissionReveal,
  canCompleteMission,
  onCompleteMission,
}: PlayerPanelProps) {
  const regionCrafts = REGIONS[regionId].crafts;
  const counts = countCardsByCraft(player.hand);
  const ready = canFulfillMission(player.hand, player.currentMission);
  const showSecret = player.isBot ? false : isPvpMode ? missionRevealed : true;

  /* Compact roster row when displaying 3–6 players in the sidebar */
  if (compact) {
    return (
      <section className="glass-panel-soft rounded-lg px-2.5 py-2 flex items-center justify-between gap-2 border border-[#DFB659]/22">
        <div className="flex items-center gap-2 min-w-0">
          <AvatarPortrait characterId={player.characterId} size="xs" />
          <div className="min-w-0">
            <div className="flex items-center gap-1">
              <span className="text-xs font-semibold text-[#F4EFE4] truncate">
                {player.name}
              </span>
              {player.isBot && (
                <span className="text-[9px] text-[#9FB0C4]">· Máy</span>
              )}
            </div>
            <div className="text-[10px] text-[#B8C4D4] tabular-nums truncate">
              {player.completedMissions.length}/{MISSIONS_TO_WIN} NV · {player.hand.length} thẻ
              {player.skipNextTurn ? ' · Trú mưa' : ''}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <BrassCoin size="sm" />
          <span className="font-mono font-bold text-sm text-[#F3DC99] tabular-nums">
            {player.coins}
          </span>
        </div>
      </section>
    );
  }

  return (
    <section
      className={`glass-panel rounded-xl p-3.5 transition-all duration-200 flex flex-col gap-2.5 ${
        isActive ? 'ring-2 ring-[#DFB659] border-[#DFB659]/75' : 'opacity-85'
      }`}
    >
      {/* Header row */}
      <div className="flex items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <AvatarPortrait characterId={player.characterId} size="sm" />
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <h3 className="font-semibold text-sm text-[#F4EFE4] truncate">
                {player.name}
              </h3>
              {player.isBot && (
                <span className="text-[10px] font-medium text-[#9FB0C4]">· Máy</span>
              )}
            </div>
            <p className="text-[11px] text-[#B8C4D4] tabular-nums">
              {isActive ? 'Đang đến lượt' : 'Chờ lượt'} · {player.completedMissions.length}/{MISSIONS_TO_WIN} nhiệm vụ
            </p>
          </div>
        </div>

        {/* Brass Ấn Hoa Sen counter */}
        <div className="flex items-center gap-1.5 shrink-0">
          <BrassCoin size="sm" />
          <span className="font-mono font-bold text-base text-[#F3DC99] tabular-nums">
            {player.coins}
          </span>
        </div>
      </div>

      {/* Skip warning */}
      {player.skipNextTurn && (
        <div className="text-[11px] font-medium text-[#F4C2CF] bg-[#D87A90]/15 border border-[#D87A90]/35 rounded-md px-2.5 py-1.5">
          Trú mưa: sẽ mất lượt kế tiếp
        </div>
      )}

      {/* Hand cards summary */}
      <div>
        <div className="flex items-center justify-between text-[11px] text-[#B8C4D4] mb-1">
          <span className="font-medium text-[#84D2AC]">
            Bộ sưu tập ({player.hand.length})
          </span>
        </div>
        {player.hand.length === 0 ? (
          <p className="text-[11px] text-[#8FA0B6] italic">Chưa có thẻ sản phẩm nào</p>
        ) : (
          <div className="flex flex-wrap gap-1.5">
            {Object.entries(counts)
              .filter(([, qty]) => qty > 0)
              .map(([craftId, qty]) => {
                const info = regionCrafts[craftId as keyof typeof regionCrafts];
                return (
                  <span
                    key={craftId}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#0E1B2B]/90 border border-[#DFB659]/30 text-[11px] font-medium text-[#F4EFE4]"
                  >
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: info.color }}
                    />
                    <span className="truncate max-w-[105px]">{info.name}</span>
                    <span className="font-mono font-bold text-[#F3DC99]">×{qty}</span>
                  </span>
                );
              })}
          </div>
        )}
      </div>

      {/* Secret Mission card */}
      <div className="rounded-lg border border-[#DFB659]/35 bg-[#101E30]/90 p-2.5">
        <div className="flex items-center justify-between gap-2 mb-1">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#DFB659]">
            <ScrollText className="w-3.5 h-3.5" />
            <span>Nhiệm vụ bí mật</span>
          </div>
          {!player.isBot && isPvpMode && (
            <button
              type="button"
              onClick={onToggleMissionReveal}
              className="text-[11px] text-[#F3DC99] hover:text-white inline-flex items-center gap-1 cursor-pointer"
            >
              {missionRevealed ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              <span>{missionRevealed ? 'Ẩn' : 'Xem'}</span>
            </button>
          )}
        </div>

        {showSecret ? (
          <>
            <div className="text-xs font-semibold text-[#F4EFE4]">
              {player.currentMission.title}
            </div>
            <div className="mt-1.5 space-y-1">
              {player.currentMission.requirements.map((req) => {
                const info = regionCrafts[req.craftId];
                const have = counts[req.craftId] || 0;
                const met = have >= req.count;
                return (
                  <div
                    key={req.craftId}
                    className="flex items-center justify-between text-[11px]"
                  >
                    <span className={met ? 'text-[#84D2AC] font-semibold' : 'text-[#CBD5E2]'}>
                      {info.name}
                    </span>
                    <span
                      className={`font-mono font-bold tabular-nums ${
                        met ? 'text-[#84D2AC]' : 'text-[#DFB659]'
                      }`}
                    >
                      {Math.min(have, req.count)}/{req.count}
                    </span>
                  </div>
                );
              })}
            </div>
            {isActive && ready && canCompleteMission && (
              <button
                type="button"
                onClick={onCompleteMission}
                className="mt-2.5 w-full py-1.5 px-3 rounded-md bg-[#3A7D5C] hover:bg-[#2F684C] text-[#FFFDF7] text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Hoàn thành nhiệm vụ (+3 Ấn)</span>
              </button>
            )}
          </>
        ) : (
          <p className="text-[11px] italic text-[#8FA0B6]">
            {player.isBot
              ? 'Nhiệm vụ của máy đang được úp kín'
              : 'Đang ẩn để tránh đối thủ nhìn thấy'}
          </p>
        )}
      </div>

      {/* Completed mission trophies */}
      {player.completedMissions.length > 0 && (
        <div className="pt-1 border-t border-[#DFB659]/20">
          <div className="text-[10px] font-medium text-[#DFB659] mb-1">
            Thành tích đã lật ngửa
          </div>
          <div className="space-y-0.5">
            {player.completedMissions.map((m) => (
              <div
                key={m.id}
                className="text-[11px] text-[#84D2AC] font-medium flex items-center gap-1.5 truncate"
              >
                <CheckCircle2 className="w-3 h-3 shrink-0" />
                <span className="truncate">{m.title}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
