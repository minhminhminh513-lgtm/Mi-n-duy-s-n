import { BookOpen, Clock, Gift, RefreshCw, ShieldAlert, ShoppingBag, X } from 'lucide-react';
import { ASSETS } from '../assets';
import {
  JUNCTION_CARD_COST,
  QUIZ_QUESTIONS,
  RAIN_SKIP_COST,
  WRONG_QUIZ_PENALTY,
} from '../gameData';
import { REGIONS } from '../regions';
import { ActiveEncounter, CollectibleCard, MissionCard, RegionId } from '../types';
import { BrassCoin } from './BrassCoin';
import { CraftCardArt } from './CraftCardArt';
import { LotusLogo } from './LotusLogo';

interface EncounterModalsProps {
  regionId: RegionId;
  encounter: ActiveEncounter | null;
  activePlayerCoins: number;
  activePlayerMission: MissionCard;
  marketCards: CollectibleCard[];
  blindDeckCount: number;
  isBotTurn: boolean;
  onUseHandbook: () => void;
  onCloseHandbook: () => void;
  onAnswerQuiz: (optionIdx: number) => void;
  onPickMarketReward: (cardUid: string) => void;
  onPickBlindBagReward: () => void;
  onCloseCraftAfterAnswer: () => void;
  onResolveEventAction: (payToSkipRain?: boolean) => void;
  onPickEventGift: (cardUid: string) => void;
  onJunctionChooseBuy: () => void;
  onJunctionBuyCard: (cardUid: string) => void;
  onJunctionSwapMission: () => void;
  onJunctionSkip: () => void;
  onAcknowledgeSkipNotice: () => void;
}

export function EncounterModals({
  regionId,
  encounter,
  activePlayerCoins,
  activePlayerMission,
  marketCards,
  blindDeckCount,
  isBotTurn,
  onUseHandbook,
  onCloseHandbook,
  onAnswerQuiz,
  onPickMarketReward,
  onPickBlindBagReward,
  onCloseCraftAfterAnswer,
  onResolveEventAction,
  onPickEventGift,
  onJunctionChooseBuy,
  onJunctionBuyCard,
  onJunctionSwapMission,
  onJunctionSkip,
  onAcknowledgeSkipNotice,
}: EncounterModalsProps) {
  if (!encounter) return null;

  /* ---------- CRAFT VILLAGE FIRST-PERSON ENCOUNTER ---------- */
  if (encounter.kind === 'craft') {
    const craft = REGIONS[regionId].crafts[encounter.craftId];
    const sceneUrl = ASSETS[craft.artisanSceneKey];
    const q = encounter.question;
    const isAnswered = encounter.answeredIndex !== null;

    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 md:p-6 bg-[#060C14]/78 backdrop-blur-sm">
        <div className="relative w-full max-w-4xl max-h-[92vh] overflow-y-auto rounded-2xl border border-[#DFB659]/45 shadow-2xl bg-[#142336] text-[#F4EFE4] fade-in-up">
          {/* Artisan scene header */}
          <div className="relative h-48 md:h-60 w-full overflow-hidden">
            <img
              src={sceneUrl}
              alt={`${craft.artisanName} tại ${craft.name}`}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
              style={{ objectPosition: '50% 28%' }}
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  'linear-gradient(180deg, rgba(13,24,39,0.22) 0%, rgba(13,24,39,0.48) 55%, rgba(20,35,54,0.96) 100%)',
              }}
            />

            {!isAnswered && (
              <div
                className={`absolute top-4 right-4 px-3 py-1.5 rounded-lg glass-panel font-mono tabular-nums text-sm font-bold flex items-center gap-1.5 ${
                  encounter.timeLeft <= 6 ? 'text-[#F498A8] border-[#D87A90]' : 'text-[#F3DC99]'
                }`}
              >
                <Clock className="w-4 h-4" />
                <span>{encounter.timeLeft}s</span>
              </div>
            )}

            <div className="absolute bottom-4 left-5 right-5 flex flex-col sm:flex-row sm:items-end justify-between gap-2 text-[#F4EFE4]">
              <div>
                <p className="text-xs text-[#DFB659] font-medium">
                  Thẻ Câu Hỏi Làng Nghề · {craft.province}
                </p>
                <h2 className="font-display text-2xl md:text-3xl font-bold leading-tight">
                  {craft.name}
                </h2>
                <p className="text-xs md:text-sm text-[#CBD5E2] mt-0.5">
                  {craft.artisanName} — {craft.artisanTitle}
                </p>
              </div>
              {encounter.usedHandbook && (
                <div className="text-xs font-medium text-[#F3DC99] bg-[#0D1827]/75 border border-[#DFB659]/40 px-2.5 py-1 rounded-md self-start sm:self-auto">
                  Đã dùng Sổ tay (đúng +1 Ấn)
                </div>
              )}
            </div>
          </div>

          <div className="p-5 md:p-6">
            {encounter.awaitingRewardPick ? (
              <div className="space-y-4">
                <div className="rounded-xl bg-[#3A7D5C]/20 border border-[#6CC49B]/40 p-4">
                  <h3 className="font-display text-xl font-bold text-[#84D2AC]">
                    Xuất sắc! Bạn nhận +2 Ấn Hoa Sen và 1 Thẻ Bộ Sưu Tập
                  </h3>
                  <p className="text-sm text-[#CBD5E2] mt-1">{q.explanation}</p>
                </div>

                <div>
                  <p className="text-sm font-semibold text-[#F4EFE4] mb-3">
                    Chọn 1 thẻ đang mở ở Chợ Di Sản hoặc mở Túi Mù ngẫu nhiên:
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {marketCards.map((c) => (
                      <CraftCardArt
                        key={c.uid}
                        craftId={c.craftId}
                        regionId={regionId}
                        onClick={isBotTurn ? undefined : () => onPickMarketReward(c.uid)}
                        actionLabel="Chọn thẻ này"
                      />
                    ))}
                    <button
                      type="button"
                      disabled={isBotTurn || blindDeckCount === 0}
                      onClick={onPickBlindBagReward}
                      className="h-[112px] rounded-lg border-2 border-dashed border-[#DFB659]/70 bg-[#1D3552] hover:bg-[#254266] text-[#F4EFE4] p-3 flex flex-col items-center justify-center text-center transition-colors cursor-pointer disabled:opacity-45"
                    >
                      <Gift className="w-6 h-6 text-[#F3DC99] mb-1.5" />
                      <span className="text-xs font-semibold">Mở túi mù</span>
                      <span className="text-[11px] text-[#B8C4D4] mt-0.5 tabular-nums">
                        Còn {blindDeckCount} lá
                      </span>
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                <div className={encounter.handbookOpen ? 'lg:col-span-2' : 'lg:col-span-3'}>
                  <div className="rounded-xl border border-[#DFB659]/30 bg-[#0E1B2B] p-4 md:p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                      <span className="text-xs font-semibold text-[#DFB659]">
                        Thử thách kiến thức nghệ nhân
                      </span>
                      {!isAnswered && !encounter.usedHandbook && !isBotTurn && (
                        <button
                          type="button"
                          onClick={onUseHandbook}
                          className="px-3 py-1.5 rounded-md bg-[#1D324C] hover:bg-[#264161] border border-[#DFB659]/45 text-[#F3DC99] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                        >
                          <BookOpen className="w-3.5 h-3.5" />
                          <span>Xin cứu trợ Sổ tay</span>
                        </button>
                      )}
                      {!isAnswered && encounter.usedHandbook && !encounter.handbookOpen && !isBotTurn && (
                        <button
                          type="button"
                          onClick={onUseHandbook}
                          className="px-3 py-1.5 rounded-md bg-[#1D324C] border border-[#DFB659]/45 text-[#F3DC99] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <BookOpen className="w-3.5 h-3.5" />
                          <span>Mở lại Sổ tay</span>
                        </button>
                      )}
                    </div>

                    <h3 className="text-base md:text-lg font-semibold text-[#F4EFE4] leading-snug">
                      {q.question}
                    </h3>

                    <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {q.options.map((opt, idx) => {
                        const isPicked = encounter.answeredIndex === idx;
                        const isCorrectOpt = q.correctIndex === idx;
                        let styleClass =
                          'bg-[#182B42] hover:bg-[#223B58] border-[#DFB659]/25 text-[#F4EFE4]';
                        if (isAnswered) {
                          if (isCorrectOpt) {
                            styleClass =
                              'bg-[#3A7D5C] border-[#6CC49B] text-[#FFFDF7] font-semibold';
                          } else if (isPicked) {
                            styleClass =
                              'bg-[#A33642] border-[#E88B98] text-[#FFFDF7] font-semibold';
                          } else {
                            styleClass = 'bg-[#122033]/60 border-[#283E58] text-[#8FA0B6]';
                          }
                        }

                        return (
                          <button
                            key={idx}
                            type="button"
                            disabled={isAnswered || isBotTurn}
                            onClick={() => onAnswerQuiz(idx)}
                            className={`text-left px-4 py-3 rounded-lg border text-sm transition-all duration-150 flex items-start gap-2.5 ${styleClass} ${
                              !isAnswered && !isBotTurn ? 'cursor-pointer' : 'cursor-default'
                            }`}
                          >
                            <span className="font-mono font-bold shrink-0 text-[#F3DC99]">
                              {String.fromCharCode(65 + idx)}.
                            </span>
                            <span>{opt}</span>
                          </button>
                        );
                      })}
                    </div>

                    {!isAnswered && !encounter.usedHandbook && (
                      <p className="mt-3 text-xs text-[#9FB0C4]">
                        Tự trả lời đúng: <strong className="text-[#84D2AC]">+2 Ấn Hoa Sen & 1 Thẻ Bộ Sưu Tập</strong> · Dùng Sổ tay đúng: <strong className="text-[#F3DC99]">+1 Ấn Hoa Sen</strong>
                      </p>
                    )}
                  </div>

                  {isAnswered && (
                    <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl p-4 bg-[#101F32] border border-[#DFB659]/30">
                      <div>
                        <p
                          className={`text-sm font-bold ${
                            encounter.isCorrect ? 'text-[#84D2AC]' : 'text-[#F498A8]'
                          }`}
                        >
                          {encounter.isCorrect
                            ? 'Trả lời đúng với Sổ tay! Bạn nhận +1 Ấn Hoa Sen.'
                            : encounter.answeredIndex === -1
                              ? `Hết giờ! Không nhận thưởng và trừ ${WRONG_QUIZ_PENALTY} Ấn Hoa Sen (nếu có).`
                              : `Chưa chính xác! Trừ ${WRONG_QUIZ_PENALTY} Ấn Hoa Sen (nếu có).`}
                        </p>
                        <p className="text-sm text-[#CBD5E2] mt-1">{q.explanation}</p>
                      </div>
                      {!isBotTurn && (
                        <button
                          type="button"
                          onClick={onCloseCraftAfterAnswer}
                          className="px-5 py-2.5 rounded-lg bg-[#DFB659] hover:bg-[#EACA7A] text-[#0D1827] text-sm font-bold shrink-0 cursor-pointer"
                        >
                          Tiếp tục
                        </button>
                      )}
                    </div>
                  )}
                </div>

                {encounter.handbookOpen && (
                  <aside className="rounded-xl border border-[#DFB659]/40 bg-[#0E1B2B] p-4 flex flex-col max-h-[340px] overflow-y-auto">
                    <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-[#DFB659]/25">
                      <div className="flex items-center gap-1.5 text-sm font-bold text-[#F3DC99]">
                        <BookOpen className="w-4 h-4" />
                        <span>Sổ tay Làng nghề Miền Bắc</span>
                      </div>
                      <button
                        type="button"
                        onClick={onCloseHandbook}
                        className="p-1 text-[#B8C4D4] hover:text-white cursor-pointer"
                        aria-label="Đóng sổ tay"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="space-y-3 text-xs leading-relaxed text-[#CBD5E2]">
                      {[...(REGIONS[regionId].extraQuestions || []), ...QUIZ_QUESTIONS]
                        .filter((item) => item.craftId === encounter.craftId)
                        .map((entry) => (
                          <div
                            key={entry.id}
                            className="p-2.5 rounded-lg bg-[#16273C] border border-[#DFB659]/20"
                          >
                            <div className="font-semibold text-[#F4EFE4] mb-1">
                              {entry.handbookTitle}
                            </div>
                            <p>{entry.handbookExcerpt}</p>
                          </div>
                        ))}
                    </div>
                  </aside>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  /* ---------- EVENT CARD ENCOUNTER (LOTUS) ---------- */
  if (encounter.kind === 'event') {
    const ev = encounter.card;
    const isRain = ev.effect === 'mountain_rain';
    const isGift = ev.effect === 'artisan_gift';

    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#060C14]/78 backdrop-blur-sm">
        <div className="w-full max-w-xl rounded-2xl overflow-hidden border border-[#DFB659]/50 bg-[#142336] text-[#F4EFE4] shadow-2xl fade-in-up">
          <div className="relative h-40 overflow-hidden">
            <img
              src={ASSETS.courtyard}
              alt="Khung cảnh lễ hội làng quê"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover opacity-60"
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  'linear-gradient(180deg, rgba(13,24,39,0.45) 0%, rgba(20,35,54,0.96) 100%)',
              }}
            />
            <div className="absolute bottom-4 left-5 right-5 flex items-end gap-3 text-[#F4EFE4]">
              <div className="w-11 h-11 rounded-full bg-[#101F32] border border-[#DFB659] flex items-center justify-center shrink-0">
                <LotusLogo className="w-7 h-7" />
              </div>
              <div>
                <p className="text-xs font-medium text-[#F4C2CF]">
                  Thẻ Sự Kiện Hoa Sen
                  {encounter.chainDepth > 0 ? ' · Sự kiện nối tiếp' : ''}
                </p>
                <h2 className="font-display text-2xl font-bold mt-0.5">{ev.title}</h2>
              </div>
            </div>
          </div>

          <div className="p-6 space-y-4">
            <p className="text-sm italic text-[#B8C4D4] leading-relaxed">
              “{ev.flavorText}”
            </p>
            <div className="rounded-lg bg-[#D87A90]/15 border border-[#D87A90]/35 p-3.5 text-sm font-semibold text-[#F4C2CF] flex items-start gap-2.5">
              <LotusLogo className="w-5 h-5 shrink-0 mt-0.5" />
              <span>{ev.description}</span>
            </div>

            {isGift && encounter.awaitingGiftPick ? (
              <div>
                <p className="text-xs font-semibold text-[#F4EFE4] mb-2.5">
                  Chọn miễn phí 1 Thẻ Bộ Sưu Tập tại Chợ Di Sản:
                </p>
                <div className="grid grid-cols-3 gap-2.5">
                  {marketCards.map((c) => (
                    <CraftCardArt
                      key={c.uid}
                      craftId={c.craftId}
                      regionId={regionId}
                      onClick={isBotTurn ? undefined : () => onPickEventGift(c.uid)}
                      actionLabel="Nhận miễn phí"
                    />
                  ))}
                </div>
              </div>
            ) : isRain && !isBotTurn ? (
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => onResolveEventAction(false)}
                  className="px-4 py-2.5 rounded-lg border border-[#DFB659]/35 bg-[#1D324C] hover:bg-[#253F5E] text-[#F4EFE4] text-sm font-medium cursor-pointer"
                >
                  Chấp nhận mất lượt sau
                </button>
                <button
                  type="button"
                  disabled={activePlayerCoins < RAIN_SKIP_COST}
                  onClick={() => onResolveEventAction(true)}
                  className="px-5 py-2.5 rounded-lg bg-[#DFB659] hover:bg-[#EACA7A] disabled:opacity-45 text-[#0D1827] text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <BrassCoin size="sm" />
                  <span>Trả {RAIN_SKIP_COST} Ấn thuê xe vượt đèo</span>
                </button>
              </div>
            ) : !isBotTurn ? (
              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  onClick={() => onResolveEventAction(false)}
                  className="px-6 py-2.5 rounded-lg bg-[#DFB659] hover:bg-[#EACA7A] text-[#0D1827] text-sm font-bold cursor-pointer"
                >
                  {ev.effect === 'tour_group' ? 'Tự đi thêm 3 bước' : 'Đồng ý'}
                </button>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    );
  }

  /* ---------- JUNCTION STATION ---------- */
  if (encounter.kind === 'junction') {
    const canBuy = activePlayerCoins >= JUNCTION_CARD_COST && marketCards.length > 0;
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#060C14]/78 backdrop-blur-sm">
        <div className="w-full max-w-xl rounded-2xl overflow-hidden border border-[#DFB659]/50 bg-[#142336] text-[#F4EFE4] shadow-2xl fade-in-up">
          <div className="relative h-36 overflow-hidden">
            <img
              src={ASSETS.gate}
              alt="Trạm giao thoa làng cổ"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover opacity-55"
              style={{ objectPosition: '50% 45%' }}
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  'linear-gradient(180deg, rgba(13,24,39,0.42) 0%, rgba(20,35,54,0.96) 100%)',
              }}
            />
            <div className="absolute bottom-3.5 left-5 right-5 text-[#F4EFE4]">
              <p className="text-xs font-medium text-[#DFB659]">Trạm Giao Thoa · Tùy chọn</p>
              <h2 className="font-display text-2xl font-bold">
                Dừng chân giao thương tại ngã rẽ
              </h2>
            </div>
          </div>

          <div className="p-6 space-y-4">
            {encounter.mode === 'choose' ? (
              <>
                <p className="text-sm text-[#CBD5E2]">
                  Bạn có thể chọn <strong>1 trong 2</strong> hành động dưới đây hoặc bỏ qua để sang lượt tiếp theo:
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    disabled={!canBuy || isBotTurn}
                    onClick={onJunctionChooseBuy}
                    className="text-left p-4 rounded-xl border border-[#6CC49B]/35 bg-[#122633] hover:bg-[#193342] disabled:opacity-45 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-2 font-semibold text-sm text-[#84D2AC] mb-1">
                      <ShoppingBag className="w-4 h-4" />
                      <span>Mua 1 Thẻ Bộ Sưu Tập</span>
                    </div>
                    <p className="text-xs text-[#CBD5E2] leading-relaxed">
                      Trả <strong>{JUNCTION_CARD_COST} Ấn Hoa Sen</strong> để lấy 1 lá đang mở tại Chợ Di Sản.
                    </p>
                    <p className="text-[11px] font-mono tabular-nums text-[#F3DC99] mt-2">
                      Bạn đang có {activePlayerCoins} Ấn
                    </p>
                  </button>

                  <button
                    type="button"
                    disabled={isBotTurn}
                    onClick={onJunctionSwapMission}
                    className="text-left p-4 rounded-xl border border-[#DFB659]/40 bg-[#1B2B40] hover:bg-[#243852] disabled:opacity-45 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-2 font-semibold text-sm text-[#F3DC99] mb-1">
                      <RefreshCw className="w-4 h-4" />
                      <span>Đổi Nhiệm Vụ bí mật</span>
                    </div>
                    <p className="text-xs text-[#CBD5E2] leading-relaxed">
                      Bỏ lá “{activePlayerMission.title}” xuống đáy chồng bài và rút nhiệm vụ mới.
                    </p>
                  </button>
                </div>

                {!isBotTurn && (
                  <div className="flex justify-end pt-1">
                    <button
                      type="button"
                      onClick={onJunctionSkip}
                      className="px-5 py-2 rounded-lg border border-[#DFB659]/35 bg-[#1D324C] hover:bg-[#253F5E] text-[#F4EFE4] text-sm font-medium cursor-pointer"
                    >
                      Bỏ qua
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div className="space-y-3">
                <p className="text-sm font-semibold text-[#F4EFE4]">
                  Chọn 1 thẻ để mua ({JUNCTION_CARD_COST} Ấn Hoa Sen):
                </p>
                <div className="grid grid-cols-3 gap-2.5">
                  {marketCards.map((c) => (
                    <CraftCardArt
                      key={c.uid}
                      craftId={c.craftId}
                      regionId={regionId}
                      onClick={() => onJunctionBuyCard(c.uid)}
                      actionLabel={`Mua (-${JUNCTION_CARD_COST} Ấn)`}
                    />
                  ))}
                </div>
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={onJunctionSkip}
                    className="px-4 py-2 rounded-lg border border-[#DFB659]/35 text-sm text-[#CBD5E2] hover:text-white cursor-pointer"
                  >
                    Hủy & Bỏ qua
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  /* ---------- SKIP TURN NOTICE ---------- */
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#060C14]/75 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl border border-[#DFB659]/45 bg-[#142336] text-[#F4EFE4] p-6 shadow-2xl text-center space-y-4 fade-in-up">
        <ShieldAlert className="w-10 h-10 text-[#E598AB] mx-auto" />
        <h3 className="font-display text-2xl font-bold text-[#F4EFE4]">
          Tạm nghỉ một lượt
        </h3>
        <p className="text-sm text-[#CBD5E2] leading-relaxed">{encounter.reason}</p>
        {!isBotTurn && (
          <button
            type="button"
            onClick={onAcknowledgeSkipNotice}
            className="px-6 py-2.5 rounded-lg bg-[#DFB659] hover:bg-[#EACA7A] text-[#0D1827] text-sm font-bold cursor-pointer"
          >
            Chuyển lượt
          </button>
        )}
      </div>
    </div>
  );
}
