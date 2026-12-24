import { ArrowLeftRight, ArrowRight, RotateCcw, ShoppingBag, Trophy } from 'lucide-react';
import { useState } from 'react';
import { ASSETS } from '../assets';
import { MISSIONS_TO_WIN, getWinner } from '../gameData';
import { POINT_VALUE_VND, formatVnd } from '../shopData';
import { PlayerState, RegionId, TradeProposal } from '../types';
import { AvatarPortrait } from './AvatarPortrait';
import { BrassCoin } from './BrassCoin';
import { CraftCardArt } from './CraftCardArt';

/* ---------- TRADE PROPOSAL BUILDER ---------- */
interface TradeBuilderModalProps {
  regionId: RegionId;
  proposer: PlayerState;
  opponents: PlayerState[];
  onClose: () => void;
  onSubmit: (proposal: TradeProposal) => void;
}

export function TradeBuilderModal({
  regionId,
  proposer,
  opponents,
  onClose,
  onSubmit,
}: TradeBuilderModalProps) {
  const initialOpponent = opponents.find((o) => o.hand.length > 0) || opponents[0];
  const [targetId, setTargetId] = useState<string>(initialOpponent?.id || '');
  const opponent = opponents.find((o) => o.id === targetId) || initialOpponent;
  const [offeredUid, setOfferedUid] = useState<string>(proposer.hand[0]?.uid || '');
  const [requestedUid, setRequestedUid] = useState<string>(opponent?.hand[0]?.uid || '');
  const [coinDelta, setCoinDelta] = useState<number>(0);

  const canSubmit = Boolean(opponent && offeredUid && requestedUid);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#060C14]/75 backdrop-blur-sm">
      <div className="w-full max-w-2xl rounded-2xl border border-[#DFB659]/45 bg-[#142336] text-[#F4EFE4] p-6 shadow-2xl fade-in-up space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-[#DFB659]/22">
          <div className="flex items-center gap-2">
            <ArrowLeftRight className="w-5 h-5 text-[#DFB659]" />
            <h3 className="font-display text-2xl font-bold text-[#F4EFE4]">
              Đề nghị trao đổi thẻ
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-sm text-[#B8C4D4] hover:text-white cursor-pointer"
          >
            Đóng
          </button>
        </div>

        {/* Opponent selector for 3-6 player games */}
        {opponents.length > 1 && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-[#CBD5E2]">Đổi với:</span>
            {opponents.map((op) => (
              <button
                key={op.id}
                type="button"
                disabled={op.hand.length === 0}
                onClick={() => {
                  setTargetId(op.id);
                  setRequestedUid(op.hand[0]?.uid || '');
                  setCoinDelta(0);
                }}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold border transition-colors cursor-pointer disabled:opacity-35 ${
                  opponent?.id === op.id
                    ? 'bg-[#DFB659] text-[#0D1827] border-[#FFF3C8]'
                    : 'bg-[#0E1B2B] text-[#F4EFE4] border-[#DFB659]/30'
                }`}
              >
                {op.name} ({op.hand.length})
              </button>
            ))}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <p className="text-xs font-semibold text-[#84D2AC] mb-2">
              Thẻ bạn đưa ra ({proposer.name}):
            </p>
            {proposer.hand.length === 0 ? (
              <p className="text-xs text-[#8FA0B6] italic py-4">Bạn chưa có thẻ nào.</p>
            ) : (
              <div className="grid grid-cols-2 gap-2 max-h-52 overflow-y-auto pr-1">
                {proposer.hand.map((c) => (
                  <CraftCardArt
                    key={c.uid}
                    craftId={c.craftId}
                    regionId={regionId}
                    selected={offeredUid === c.uid}
                    onClick={() => setOfferedUid(c.uid)}
                    actionLabel={offeredUid === c.uid ? 'Đang chọn' : 'Chọn đưa'}
                  />
                ))}
              </div>
            )}
          </div>

          <div>
            <p className="text-xs font-semibold text-[#98C2EC] mb-2">
              Thẻ bạn muốn nhận ({opponent?.name}):
            </p>
            {!opponent || opponent.hand.length === 0 ? (
              <p className="text-xs text-[#8FA0B6] italic py-4">Đối thủ chưa có thẻ nào.</p>
            ) : (
              <div className="grid grid-cols-2 gap-2 max-h-52 overflow-y-auto pr-1">
                {opponent.hand.map((c) => (
                  <CraftCardArt
                    key={c.uid}
                    craftId={c.craftId}
                    regionId={regionId}
                    selected={requestedUid === c.uid}
                    onClick={() => setRequestedUid(c.uid)}
                    actionLabel={requestedUid === c.uid ? 'Đang chọn' : 'Chọn đổi'}
                  />
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="rounded-xl bg-[#0E1B2B] border border-[#DFB659]/25 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <span className="text-xs font-semibold text-[#CBD5E2]">
            Bù trừ Ấn Hoa Sen (tùy chọn):
          </span>
          <div className="flex flex-wrap items-center gap-1.5">
            {[-2, -1, 0, 1, 2].map((val) => {
              const disabled =
                (val > 0 && proposer.coins < val) ||
                (val < 0 && (!opponent || opponent.coins < Math.abs(val)));
              return (
                <button
                  key={val}
                  type="button"
                  disabled={disabled}
                  onClick={() => setCoinDelta(val)}
                  className={`px-2.5 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer disabled:opacity-35 ${
                    coinDelta === val
                      ? 'bg-[#DFB659] text-[#0D1827]'
                      : 'bg-[#1D324C] border border-[#DFB659]/25 text-[#F4EFE4]'
                  }`}
                >
                  {val === 0
                    ? 'Không bù'
                    : val > 0
                      ? `Bạn bù +${val}`
                      : `Xin bù +${Math.abs(val)}`}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-lg border border-[#DFB659]/35 text-sm font-medium text-[#F4EFE4] hover:bg-[#1D324C] cursor-pointer"
          >
            Hủy
          </button>
          <button
            type="button"
            disabled={!canSubmit}
            onClick={() =>
              onSubmit({
                fromPlayerId: proposer.id,
                toPlayerId: opponent!.id,
                offeredCardUid: offeredUid,
                requestedCardUid: requestedUid,
                coinDelta,
              })
            }
            className="px-6 py-2.5 rounded-lg bg-[#DFB659] hover:bg-[#EACA7A] disabled:opacity-45 text-[#0D1827] text-sm font-bold cursor-pointer"
          >
            Gửi lời đề nghị
          </button>
        </div>
      </div>
    </div>
  );
}

/* ---------- INCOMING TRADE CONFIRMATION ---------- */
interface TradeReviewModalProps {
  regionId: RegionId;
  proposal: TradeProposal;
  proposer: PlayerState;
  opponent: PlayerState;
  onAccept: () => void;
  onReject: () => void;
}

export function TradeReviewModal({
  regionId,
  proposal,
  proposer,
  opponent,
  onAccept,
  onReject,
}: TradeReviewModalProps) {
  const offeredCard = proposer.hand.find((c) => c.uid === proposal.offeredCardUid);
  const requestedCard = opponent.hand.find((c) => c.uid === proposal.requestedCardUid);
  if (!offeredCard || !requestedCard) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#060C14]/75 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-2xl border border-[#DFB659]/45 bg-[#142336] text-[#F4EFE4] p-6 shadow-2xl fade-in-up space-y-4">
        <h3 className="font-display text-2xl font-bold text-[#F4EFE4] text-center">
          {opponent.name}, bạn có đồng ý đổi thẻ?
        </h3>
        <p className="text-sm text-[#B8C4D4] text-center">
          {proposer.name} đề nghị trao đổi thẻ cùng bạn:
        </p>

        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
          <div className="space-y-1 text-center">
            <span className="text-xs font-medium text-[#84D2AC]">Bạn nhận</span>
            <CraftCardArt craftId={offeredCard.craftId} regionId={regionId} />
          </div>
          <ArrowLeftRight className="w-5 h-5 text-[#DFB659]" />
          <div className="space-y-1 text-center">
            <span className="text-xs font-medium text-[#F4C2CF]">Bạn đưa</span>
            <CraftCardArt craftId={requestedCard.craftId} regionId={regionId} />
          </div>
        </div>

        {proposal.coinDelta !== 0 && (
          <p className="text-center text-sm font-semibold text-[#F3DC99]">
            {proposal.coinDelta > 0
              ? `${proposer.name} bù thêm cho bạn +${proposal.coinDelta} Ấn Hoa Sen`
              : `${proposer.name} đề nghị bạn bù thêm ${Math.abs(proposal.coinDelta)} Ấn Hoa Sen`}
          </p>
        )}

        <div className="flex items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={onReject}
            className="px-5 py-2.5 rounded-lg border border-[#DFB659]/35 bg-[#1D324C] hover:bg-[#253F5E] text-[#F4EFE4] text-sm font-semibold cursor-pointer"
          >
            Từ chối
          </button>
          <button
            type="button"
            onClick={onAccept}
            className="px-6 py-2.5 rounded-lg bg-[#3A7D5C] hover:bg-[#2F684C] text-[#FFFDF7] text-sm font-semibold cursor-pointer"
          >
            Đồng ý trao đổi
          </button>
        </div>
      </div>
    </div>
  );
}

/* ---------- VICTORY SCREEN ---------- */
interface VictoryModalProps {
  players: PlayerState[];
  earnedPoints: number;
  rewardClaimed: boolean;
  onClaimPointsAndShop: () => void;
  onPlayAgain: () => void;
  onBackHome: () => void;
}

export function VictoryModal({
  players,
  earnedPoints,
  rewardClaimed,
  onClaimPointsAndShop,
  onPlayAgain,
  onBackHome,
}: VictoryModalProps) {
  const winner = getWinner(players);
  const sorted = [...players].sort((a, b) => {
    if (b.coins !== a.coins) return b.coins - a.coins;
    return b.completedMissions.length - a.completedMissions.length;
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#060C14]/80 backdrop-blur-sm">
      <div className="w-full max-w-xl rounded-2xl overflow-hidden border border-[#DFB659]/55 bg-[#142336] text-[#F4EFE4] shadow-2xl fade-in-up">
        <div className="relative h-44 overflow-hidden">
          <img
            src={ASSETS.courtyard}
            alt="Lễ trao giải tại sân đình"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover opacity-55"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(13,24,39,0.52) 0%, rgba(20,35,54,0.94) 100%)',
            }}
          />
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-6">
            <Trophy className="w-10 h-10 text-[#F3DC99] mb-2" />
            <p className="text-xs text-[#DFB659] font-medium">Kết thúc hành trình du khảo</p>
            <h2 className="font-display text-3xl font-bold mt-1 text-[#F4EFE4]">
              Chúc mừng {winner.name}!
            </h2>
          </div>
        </div>

        <div className="p-5 space-y-4">
          <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
            {sorted.map((p, idx) => (
              <div
                key={p.id}
                className={`flex items-center justify-between px-3 py-2.5 rounded-xl border ${
                  idx === 0
                    ? 'bg-[#1E344F] border-[#DFB659]'
                    : 'bg-[#0E1B2B] border-[#DFB659]/25'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="font-mono font-bold text-sm text-[#DFB659] w-5 tabular-nums">
                    #{idx + 1}
                  </span>
                  <AvatarPortrait characterId={p.characterId} size="sm" />
                  <div className="min-w-0">
                    <div className="font-semibold text-sm text-[#F4EFE4] truncate">
                      {p.name}
                    </div>
                    <div className="text-xs text-[#B8C4D4]">
                      {p.completedMissions.length}/{MISSIONS_TO_WIN} nhiệm vụ · {p.hand.length} thẻ đang cầm
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 font-mono font-bold text-base text-[#F3DC99] tabular-nums shrink-0">
                  <BrassCoin size="sm" />
                  <span>{p.coins}</span>
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-xl bg-[#0E1B2B] border border-[#DFB659]/30 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div className="flex items-center gap-2.5">
              <BrassCoin size="sm" />
              <div>
                <div className="text-xs font-semibold text-[#F4EFE4]">
                  {rewardClaimed ? 'Đã cộng điểm tích lũy:' : 'Điểm thưởng ván này:'}{' '}
                  <span className="font-mono tabular-nums text-[#F3DC99]">
                    +{earnedPoints} Ấn Hoa Sen
                  </span>
                </div>
                <div className="text-[11px] text-[#B8C4D4]">
                  Quy đổi ưu đãi tới{' '}
                  <span className="font-mono tabular-nums text-[#84D2AC]">
                    {formatVnd(earnedPoints * POINT_VALUE_VND)}
                  </span>{' '}
                  tại gian hàng làng nghề
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 pt-1">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onBackHome}
                className="flex-1 sm:flex-initial px-4 py-2.5 rounded-lg border border-[#DFB659]/35 bg-[#1D324C] hover:bg-[#253F5E] text-[#F4EFE4] text-sm font-medium whitespace-nowrap cursor-pointer"
              >
                Trang chủ
              </button>
              <button
                type="button"
                onClick={onPlayAgain}
                className="flex-1 sm:flex-initial px-4 py-2.5 rounded-lg border border-[#DFB659]/35 bg-[#1D324C] hover:bg-[#253F5E] text-[#F4EFE4] text-sm font-medium inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Chơi lại</span>
              </button>
            </div>

            <button
              type="button"
              onClick={onClaimPointsAndShop}
              className="px-5 py-2.5 rounded-lg bg-[#DFB659] hover:bg-[#EACA7A] text-[#0D1827] text-sm font-bold inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>{rewardClaimed ? 'Xem sản phẩm' : 'Nhận điểm & Xem sản phẩm'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
