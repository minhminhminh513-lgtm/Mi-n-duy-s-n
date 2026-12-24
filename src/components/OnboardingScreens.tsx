import {
  ArrowLeft,
  ArrowRight,
  Bot,
  CheckCircle2,
  Clock,
  Compass,
  Dices,
  Flame,
  Pencil,
  QrCode,
  ShoppingBag,
  Sparkles,
  Trophy,
  User,
  Users,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { ASSETS } from '../assets';
import {
  CHARACTERS,
  CHAR_SELECT_SECONDS,
  DICE_TURN_SECONDS,
  JUNCTION_CARD_COST,
  MISSIONS_TO_WIN,
  QUIZ_SECONDS,
  RAIN_SKIP_COST,
  WRONG_QUIZ_PENALTY,
  getCharacterById,
} from '../gameData';
import { REGION_LIST } from '../regions';
import { PlayerSlotConfig, RegionId } from '../types';
import { CharacterStage360 } from './CharacterStage360';
import { CHIBI_ACCENT_MAP, ChibiPawn3D } from './ChibiPawn3D';

/* ---------- SCREEN 1: RAZOR-SHARP SCULPTED PLAQUE OPENING (NO CHARACTERS!) ---------- */
interface HomeScreenProps {
  onStart: () => void;
  onOpenRooms?: () => void;
  onOpenQr?: () => void;
  onOpenShop?: () => void;
}

const GOLD_EMBERS = [
  { left: '8%', bottom: '12%', delay: '0s', size: 6 },
  { left: '16%', bottom: '22%', delay: '1.1s', size: 4 },
  { left: '26%', bottom: '8%', delay: '2.4s', size: 7 },
  { left: '38%', bottom: '18%', delay: '0.7s', size: 5 },
  { left: '52%', bottom: '10%', delay: '1.8s', size: 6 },
  { left: '64%', bottom: '24%', delay: '2.9s', size: 4 },
  { left: '74%', bottom: '14%', delay: '0.4s', size: 7 },
  { left: '83%', bottom: '20%', delay: '1.5s', size: 5 },
  { left: '92%', bottom: '11%', delay: '2.2s', size: 6 },
];

export function HomeScreen({ onStart, onOpenRooms, onOpenQr, onOpenShop }: HomeScreenProps) {
  const [heroIdx, setHeroIdx] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setHeroIdx((i) => (i + 1) % REGION_LIST.length);
    }, 5200);
    return () => window.clearInterval(id);
  }, []);

  const currentRegion = REGION_LIST[heroIdx];

  return (
    <div className="relative min-h-screen w-full overflow-hidden flex flex-col items-center justify-center bg-[#08111D]">
      {REGION_LIST.map((reg, idx) => (
        <img
          key={reg.id}
          src={ASSETS[reg.mapAssetKey]}
          alt={reg.label}
          referrerPolicy="no-referrer"
          className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-[1400ms] ease-in-out select-none pointer-events-none ${
            idx === heroIdx ? 'opacity-100 hero-pan-zoom' : 'opacity-0'
          }`}
        />
      ))}

      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 50% 44%, rgba(6,13,24,0.22) 0%, rgba(6,13,24,0.52) 56%, rgba(4,10,19,0.88) 100%)',
        }}
      />
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(180deg, rgba(6,13,24,0.62) 0%, rgba(6,13,24,0.24) 38%, rgba(6,13,24,0.82) 100%)',
        }}
      />

      <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
        {GOLD_EMBERS.map((e, i) => (
          <span
            key={i}
            className="gold-ember absolute rounded-full"
            style={{
              left: e.left,
              bottom: e.bottom,
              width: e.size,
              height: e.size,
              animationDelay: e.delay,
              background: 'radial-gradient(circle, #FFF8C9 0%, #DFB659 65%, transparent 100%)',
              boxShadow: '0 0 12px rgba(255,214,110,0.9)',
            }}
          />
        ))}
      </div>

      {/* Pure-Exploration Monumental Crest Centerpiece — ZERO Characters */}
      <main className="relative z-10 w-full max-w-4xl px-5 text-center flex flex-col items-center">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#091524]/90 border-2 border-[#FFE066]/85 shadow-[0_6px_22px_rgba(0,0,0,0.6)] mb-5 fade-in-up">
          <Compass className="w-4 h-4 text-[#FFE066]" />
          <span className="text-[11px] md:text-xs font-bold tracking-[0.18em] uppercase text-[#FFF3C4]">
            40 Làng Nghề · 15 Nghệ Nhân · Bốn Miền Việt Nam
          </span>
        </div>

        {/* Sculpted Deep-Navy Lacquer & Double-Gold Filigree Title Plaque */}
        <div className="relative px-7 sm:px-12 md:px-16 py-6 sm:py-8 rounded-2xl bg-[#07111F]/92 border-[3px] border-[#F3C85A] shadow-[0_20px_60px_rgba(0,0,0,0.86),0_0_52px_rgba(243,200,90,0.34)]">
          <div className="absolute inset-2 rounded-xl border border-[#FFE89A]/50 pointer-events-none" />
          <span className="absolute -top-1.5 -left-1.5 w-3.5 h-3.5 rotate-45 bg-[#FFE066] border border-[#07111F] shadow" />
          <span className="absolute -top-1.5 -right-1.5 w-3.5 h-3.5 rotate-45 bg-[#FFE066] border border-[#07111F] shadow" />
          <span className="absolute -bottom-1.5 -left-1.5 w-3.5 h-3.5 rotate-45 bg-[#FFE066] border border-[#07111F] shadow" />
          <span className="absolute -bottom-1.5 -right-1.5 w-3.5 h-3.5 rotate-45 bg-[#FFE066] border border-[#07111F] shadow" />

          <h1
            className="relative font-display text-4xl sm:text-6xl md:text-[82px] font-black tracking-[0.04em] leading-[1.05] text-[#FFE89A]"
            style={{
              textShadow:
                '0 3px 0 #7C4F08, 0 6px 0 #3E2300, 0 14px 28px rgba(0,0,0,0.95)',
            }}
          >
            MIỀN DUY SẢN
          </h1>

          <div className="mt-4 flex items-center justify-center gap-3 w-full max-w-md mx-auto">
            <span className="h-[2px] flex-1 bg-gradient-to-r from-transparent via-[#FFE066] to-[#FFE066]" />
            <Sparkles className="w-4 h-4 text-[#FFE066]" />
            <span className="text-[11px] font-bold tracking-[0.22em] uppercase text-[#FFFDF2] whitespace-nowrap">
              Khám Phá Đất Việt
            </span>
            <Sparkles className="w-4 h-4 text-[#FFE066]" />
            <span className="h-[2px] flex-1 bg-gradient-to-l from-transparent via-[#FFE066] to-[#FFE066]" />
          </div>
        </div>

        <p className="mt-5 px-5 py-2.5 rounded-xl bg-[#07111F]/76 border border-[#DFB659]/35 text-sm sm:text-base md:text-[17px] text-[#FFFDF5] font-medium max-w-2xl leading-relaxed shadow-xl">
          Bước vào bản đồ tràn màn hình của 40 làng nghề bốn miền — tự chọn trong 15 nghệ nhân quay 360°, tung đôi xúc xắc đa sắc và chinh phục {MISSIONS_TO_WIN} nhiệm vụ di sản đầy kịch tính!
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onStart}
            className="btn-shimmer px-10 py-4 rounded-xl text-[#FFFDF5] font-display font-black text-lg md:text-xl tracking-wide shadow-[0_14px_40px_rgba(200,45,45,0.58)] border-2 border-[#FFE89A] active:scale-[0.97] transition-transform inline-flex items-center gap-3 cursor-pointer"
            style={{
              background: 'linear-gradient(180deg, #E23B3B 0%, #B31E26 58%, #831118 100%)',
            }}
          >
            <span>KHÁM PHÁ NGAY</span>
            <ArrowRight className="w-5 h-5 text-[#FFE89A]" />
          </button>
          {onOpenRooms && (
            <button
              type="button"
              onClick={onOpenRooms}
              className="px-6 py-4 rounded-xl bg-[#091A2E]/92 hover:bg-[#132E4E] text-[#FFE89A] font-display font-bold text-base md:text-lg border-2 border-[#58B6FF] shadow-[0_10px_28px_rgba(0,0,0,0.6)] active:scale-[0.97] transition-all inline-flex items-center gap-2 cursor-pointer"
            >
              <Users className="w-5 h-5 text-[#58B6FF]" />
              <span>Phòng nhóm / Ghép trận</span>
            </button>
          )}
          {onOpenQr && (
            <button
              type="button"
              onClick={onOpenQr}
              className="px-5 py-4 rounded-xl bg-[#091A2E]/92 hover:bg-[#132E4E] text-[#FFE89A] font-display font-bold text-base md:text-lg border-2 border-[#FFE066]/80 shadow-[0_10px_28px_rgba(0,0,0,0.6)] active:scale-[0.97] transition-all inline-flex items-center gap-2 cursor-pointer"
              title="Hiện mã QR để quét mở trò chơi"
            >
              <QrCode className="w-5 h-5 text-[#FFE066]" />
              <span>Mã QR</span>
            </button>
          )}
          {onOpenShop && (
            <button
              type="button"
              onClick={onOpenShop}
              className="px-5 py-4 rounded-xl bg-[#091A2E]/92 hover:bg-[#132E4E] text-[#FFE89A] font-display font-bold text-base md:text-lg border-2 border-[#DFB659]/75 shadow-[0_10px_28px_rgba(0,0,0,0.6)] active:scale-[0.97] transition-all inline-flex items-center gap-2 cursor-pointer"
              title="Xem gian hàng sản phẩm làng nghề"
            >
              <ShoppingBag className="w-5 h-5 text-[#DFB659]" />
              <span>Gian hàng</span>
            </button>
          )}
        </div>

        <div className="mt-10 w-full max-w-3xl">
          <p className="text-[11px] font-bold tracking-wider uppercase text-[#FFE89A] mb-2.5 drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]">
            Đang chiêm ngưỡng: {currentRegion.label} — {currentRegion.tagline}
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {REGION_LIST.map((reg, idx) => {
              const active = idx === heroIdx;
              return (
                <button
                  key={reg.id}
                  type="button"
                  onClick={() => setHeroIdx(idx)}
                  className={`relative rounded-xl overflow-hidden h-16 border-2 text-left transition-all cursor-pointer ${
                    active
                      ? 'border-[#FFE066] ring-2 ring-[#FFE066]/75 scale-[1.04] shadow-[0_8px_24px_rgba(0,0,0,0.72)]'
                      : 'border-[#F3DC99]/40 opacity-80 hover:opacity-100'
                  }`}
                >
                  <img
                    src={ASSETS[reg.mapAssetKey]}
                    alt={reg.label}
                    referrerPolicy="no-referrer"
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                  <div
                    className="absolute inset-0"
                    style={{
                      background:
                        'linear-gradient(180deg, rgba(10,18,30,0.12) 0%, rgba(10,18,30,0.86) 100%)',
                    }}
                  />
                  <div className="relative z-10 h-full flex items-end justify-between p-2">
                    <span className="font-display text-xs font-bold text-[#FFF6D6]">
                      {reg.label}
                    </span>
                    <span className="text-[9px] font-mono font-bold text-[#FFE066]">
                      10 làng
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </main>
    </div>
  );
}

/* ---------- SCREEN 2: VIBRANT COLOR-CODED RULES & CHALLENGES ---------- */
interface RulesScreenProps {
  onBack: () => void;
  onContinue: () => void;
}

const RULE_STEPS = [
  {
    num: 'Ô 01 · Chọn 20s & Xúc xắc đôi',
    title: '15 Nghệ nhân 360° & 2 Xúc xắc lớn',
    icon: Dices,
    bgStyle: 'linear-gradient(155deg, #10427A 0%, #0A2547 100%)',
    borderColor: '#58B6FF',
    accent: '#7BD3FF',
    pillBg: 'rgba(88, 182, 255, 0.2)',
    badges: ['15 nhân vật 3D', `Chọn ${CHAR_SELECT_SECONDS}s/người`, `Tung ${DICE_TURN_SECONDS}s`],
    points: [
      `Mỗi người tự chọn 1 trong 15 nghệ nhân quay 360° và đổi tên riêng — giới hạn ${CHAR_SELECT_SECONDS} giây mỗi lượt chọn.`,
      `Đến lượt ai, 2 xúc xắc 3D cỡ lớn đa sắc (Ngà Vàng, Ngọc Bích, Sơn Mài, Men Lam) hiện lên cùng lúc! Hết ${DICE_TURN_SECONDS}s tự tung.`,
      'Nhân vật bước đi chậm rãi rõ từng nhịp nhảy để cả nhóm dễ theo dõi từng ngôi làng trên bản đồ toàn màn hình.',
    ],
  },
  {
    num: 'Ô 02 · Thử thách kịch tính',
    title: 'Mức phạt cao & Đua chiến thuật',
    icon: Flame,
    bgStyle: 'linear-gradient(155deg, #7D1B3B 0%, #480C22 100%)',
    borderColor: '#FF6B98',
    accent: '#FFA3C0',
    pillBg: 'rgba(255, 107, 152, 0.22)',
    badges: [`${QUIZ_SECONDS}s trả lời`, `Sai -${WRONG_QUIZ_PENALTY} Ấn`, `Mưa -${RAIN_SKIP_COST} Ấn`],
    points: [
      `Ô Làng Nghề (10 làng/miền): Chỉ có ${QUIZ_SECONDS}s suy nghĩ! Đúng +2 Ấn & 1 Thẻ; mở Sổ tay +1 Ấn; sai hoặc hết giờ trừ ${WRONG_QUIZ_PENALTY} Ấn.`,
      `Ô Sự Kiện Hoa Sen: Mùa lễ hội (+1 Ấn cho tất cả), đi thêm 3 bước, quà nghệ nhân, hoặc mưa rừng (trả ${RAIN_SKIP_COST} Ấn để vượt đèo).`,
      `Ô Trạm Giao Thoa: Trả ${JUNCTION_CARD_COST} Ấn mua thẻ Chợ Di Sản hoặc đổi sang Thẻ Nhiệm Vụ mới.`,
    ],
  },
  {
    num: 'Ô 03 · Chặng đua ~10+ phút',
    title: `${MISSIONS_TO_WIN} Nhiệm vụ & 28 Bộ khó`,
    icon: Trophy,
    bgStyle: 'linear-gradient(155deg, #0D5C43 0%, #073224 100%)',
    borderColor: '#3DF5B8',
    accent: '#8CFFD7',
    pillBg: 'rgba(61, 245, 184, 0.2)',
    badges: [`${MISSIONS_TO_WIN} nhiệm vụ`, '28 bộ khó', '~10+ phút/ván'],
    points: [
      '28 nhiệm vụ phủ đều 10 làng nghề mỗi miền (từ bộ 3 lá đến bộ 5 lá cực khó), buộc người chơi phải tính toán dài hơi.',
      'Trước khi tung xúc xắc có thể thương lượng đổi thẻ trực tiếp với đối thủ để săn mảnh ghép còn thiếu.',
      `Hoàn thành ${MISSIONS_TO_WIN} nhiệm vụ trước để kết thúc cuộc đua dài hơi; nhiều Ấn Hoa Sen nhất lên ngôi vô địch!`,
    ],
  },
];

export function RulesScreen({ onBack, onContinue }: RulesScreenProps) {
  return (
    <div className="relative min-h-screen w-full overflow-hidden flex flex-col justify-center py-10 px-4 md:px-8 bg-[#0D1827]">
      <img
        src={ASSETS.courtyard}
        alt="Sân đình cổ Việt Nam rợp nắng ấm"
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover opacity-52"
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(10,20,34,0.72) 0%, rgba(10,20,34,0.58) 50%, rgba(10,20,34,0.88) 100%)',
        }}
      />

      <div className="relative z-10 w-full max-w-6xl mx-auto fade-in-up">
        <div className="text-center mb-7">
          <div className="inline-block rounded-2xl px-8 py-4 bg-[#091524]/92 border-2 border-[#FFE066] shadow-[0_14px_40px_rgba(0,0,0,0.65)]">
            <h2 className="font-display text-3xl md:text-4xl font-black text-[#FFE89A] tracking-wide">
              Luật Chơi &amp; Thử Thách Sống Động
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch">
          {RULE_STEPS.map((step) => {
            const Icon = step.icon;
            return (
              <section
                key={step.num}
                className="rounded-2xl p-6 flex flex-col justify-between border-2 shadow-[0_18px_40px_rgba(0,0,0,0.6)] transition-transform duration-200 hover:-translate-y-1"
                style={{
                  background: step.bgStyle,
                  borderColor: step.borderColor,
                }}
              >
                <div>
                  <div className="flex items-center justify-between mb-3.5 pb-3 border-b border-white/20">
                    <span
                      className="text-xs font-black tracking-wider uppercase"
                      style={{ color: step.accent }}
                    >
                      {step.num}
                    </span>
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center border border-white/30 shadow-md"
                      style={{ backgroundColor: step.pillBg }}
                    >
                      <Icon className="w-5 h-5" style={{ color: step.accent }} />
                    </div>
                  </div>

                  <h3 className="font-display text-2xl font-black text-[#FFFDF7] mb-3 leading-tight">
                    {step.title}
                  </h3>

                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {step.badges.map((b) => (
                      <span
                        key={b}
                        className="px-2.5 py-0.5 rounded-md text-[11px] font-bold text-[#FFFDF7] border border-white/30"
                        style={{ backgroundColor: step.pillBg }}
                      >
                        {b}
                      </span>
                    ))}
                  </div>

                  <ul className="space-y-3 text-[14px] leading-relaxed text-[#F5F7FA]">
                    {step.points.map((pt, idx) => (
                      <li key={idx} className="flex items-start gap-2.5">
                        <span
                          className="mt-1.5 w-2 h-2 rounded-full shrink-0 shadow"
                          style={{ backgroundColor: step.accent }}
                        />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </section>
            );
          })}
        </div>

        <div className="mt-8 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="px-6 py-3 rounded-xl bg-[#0C192A]/90 border border-[#DFB659]/50 hover:bg-[#192F4A] text-[#F4EFE4] font-semibold text-sm transition-colors inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Trang mở đầu</span>
          </button>
          <button
            type="button"
            onClick={onContinue}
            className="px-9 py-3.5 rounded-xl text-[#0D1827] font-display font-black text-base shadow-[0_10px_30px_rgba(223,182,89,0.55)] border-2 border-[#FFF8D6] hover:scale-[1.03] active:scale-[0.98] transition-all inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
            style={{
              background: 'linear-gradient(180deg, #FFE89A 0%, #DFB659 100%)',
            }}
          >
            <span>CHỌN 15 NGHỆ NHÂN 360°</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

/* ---------- SCREEN 3: SEQUENTIAL 20s-PER-PLAYER 360° STAGE (15 ARTISANS + RENAME) ---------- */
interface CharacterSetupScreenProps {
  regionId: RegionId;
  onRegionChange: (r: RegionId) => void;
  playerCount: number;
  onPlayerCountChange: (count: number) => void;
  slots: PlayerSlotConfig[];
  onUpdateSlot: (index: number, patch: Partial<PlayerSlotConfig>) => void;
  onBack: () => void;
  onEnterGame: () => void;
  onOpenRooms?: () => void;
  activeRoomCode?: string | null;
}

export function CharacterSetupScreen({
  regionId,
  onRegionChange,
  playerCount,
  onPlayerCountChange,
  slots,
  onUpdateSlot,
  onBack,
  onEnterGame,
  onOpenRooms,
  activeRoomCode,
}: CharacterSetupScreenProps) {
  const activeSlots = slots.slice(0, playerCount);
  const [focusedPlayerIdx, setFocusedPlayerIdx] = useState(0);
  const [lockedIndices, setLockedIndices] = useState<number[]>([]);
  const [pickTimer, setPickTimer] = useState(CHAR_SELECT_SECONDS);
  const [spinBurstKey, setSpinBurstKey] = useState(0);

  const safeIdx = Math.min(focusedPlayerIdx, activeSlots.length - 1);
  const focusedSlot = activeSlots[safeIdx];
  const focusedChar = getCharacterById(focusedSlot.characterId);
  const focusedAccent = CHIBI_ACCENT_MAP[focusedSlot.characterId] || '#FFE066';
  const allLocked = activeSlots.every((_, i) => lockedIndices.includes(i));
  const isCurrentLocked = lockedIndices.includes(safeIdx);

  const takenByOthers = new Set(
    activeSlots.filter((_, i) => i !== safeIdx).map((s) => s.characterId),
  );

  // Reset locks cleanly if player count changes
  useEffect(() => {
    setLockedIndices((prev) => prev.filter((i) => i < playerCount));
    setFocusedPlayerIdx((prev) => Math.min(prev, playerCount - 1));
    setPickTimer(CHAR_SELECT_SECONDS);
  }, [playerCount]);

  // Lock current player and smoothly advance to next unlocked player
  const lockAndAdvance = (idxToLock: number) => {
    setLockedIndices((prev) => {
      const next = prev.includes(idxToLock) ? prev : [...prev, idxToLock];
      const nextOpen = activeSlots.findIndex((_, i) => !next.includes(i));
      if (nextOpen !== -1) {
        setFocusedPlayerIdx(nextOpen);
        setSpinBurstKey((k) => k + 1);
        setPickTimer(CHAR_SELECT_SECONDS);
      }
      return next;
    });
  };

  // Sequential 20s countdown per player while choosing
  useEffect(() => {
    if (allLocked || isCurrentLocked) return;
    setPickTimer(CHAR_SELECT_SECONDS);
    const id = window.setInterval(() => {
      setPickTimer((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [safeIdx, allLocked, isCurrentLocked]);

  useEffect(() => {
    if (!allLocked && !isCurrentLocked && pickTimer === 0) {
      lockAndAdvance(safeIdx);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pickTimer, allLocked, isCurrentLocked, safeIdx]);

  const handlePickCharacter = (charId: string) => {
    if (takenByOthers.has(charId)) return;
    onUpdateSlot(safeIdx, { characterId: charId });
    setSpinBurstKey((k) => k + 1);
    // Unlock this player briefly so they can confirm or rename before locking
    setLockedIndices((prev) => prev.filter((i) => i !== safeIdx));
  };

  const handleFocusPlayer = (idx: number) => {
    setFocusedPlayerIdx(idx);
    setSpinBurstKey((k) => k + 1);
    setPickTimer(CHAR_SELECT_SECONDS);
  };

  const urgentPick = !allLocked && !isCurrentLocked && pickTimer <= 5;

  return (
    <div className="relative min-h-screen w-full overflow-hidden flex flex-col justify-center py-3.5 px-3 md:px-5 bg-[#07111F]">
      <img
        src={ASSETS[REGION_LIST.find((r) => r.id === regionId)?.mapAssetKey || 'aerial']}
        alt="Bản đồ vùng miền đã chọn"
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover opacity-30"
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(7,17,31,0.78) 0%, rgba(7,17,31,0.74) 55%, rgba(7,17,31,0.92) 100%)',
        }}
      />

      <div className="relative z-10 w-full max-w-[1520px] mx-auto fade-in-up">
        <div className="bg-[#0C192A]/95 shadow-[0_14px_34px_rgba(4,10,18,0.52)] text-[#F4EFE4] rounded-2xl p-3 md:p-4 space-y-3 border-2 border-[#DFB659]/55">
          {/* Header + Sequential 20s Status + Player Count */}
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-2.5 pb-3 border-b border-[#DFB659]/25">
            <div className="flex flex-wrap items-center gap-3">
              <div>
                <h2 className="font-display text-xl md:text-2xl font-black text-[#FFE89A]">
                  Miền Duy Sản · Sân Khấu 15 Nghệ Nhân 360°
                </h2>
                <p className="text-[11px] text-[#CBD5E2] mt-0.5">
                  Ai chơi người đó chọn nhân vật, đổi tên &amp; xoay 360° — mỗi lượt chọn tối đa {CHAR_SELECT_SECONDS} giây
                </p>
              </div>
              {!allLocked ? (
                <div
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border-2 text-xs font-black tabular-nums shadow ${
                    urgentPick
                      ? 'bg-[#C92A2A] border-[#FFD4D8] text-white animate-pulse'
                      : 'bg-[#0C1D33] border-[#FFE066] text-[#FFE066]'
                  }`}
                >
                  <Clock className="w-3.5 h-3.5" />
                  <span>
                    Lượt Người {safeIdx + 1}: còn {pickTimer}s
                  </span>
                </div>
              ) : (
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border-2 border-[#3DF5B8] bg-[#0B3B2B] text-[#8CFFD7] text-xs font-black">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Tất cả đã khóa nhân vật!</span>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2 self-start lg:self-auto">
              {onOpenRooms && (
                <button
                  type="button"
                  onClick={onOpenRooms}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#102F52] hover:bg-[#194473] border border-[#58B6FF]/80 text-[#A5D8FF] text-xs font-bold cursor-pointer"
                >
                  <Users className="w-3.5 h-3.5" />
                  <span>{activeRoomCode ? `Phòng ${activeRoomCode}` : 'Phòng / Nhập mã'}</span>
                </button>
              )}
              <span className="text-xs font-semibold text-[#FFE066] whitespace-nowrap">
                Số người chơi:
              </span>
              <div className="inline-flex items-center p-1 rounded-lg bg-[#081321] border border-[#DFB659]/40">
                {[2, 3, 4, 5, 6].map((cnt) => (
                  <button
                    key={cnt}
                    type="button"
                    onClick={() => onPlayerCountChange(cnt)}
                    className={`w-8 h-7 rounded text-xs font-bold transition-all cursor-pointer tabular-nums ${
                      playerCount === cnt
                        ? 'bg-[#FFE066] text-[#0D1827] shadow-sm'
                        : 'text-[#B8C4D4] hover:text-[#F4EFE4]'
                    }`}
                  >
                    {cnt}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* 4-Region Selector */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
            {REGION_LIST.map((reg) => {
              const active = regionId === reg.id;
              return (
                <button
                  key={reg.id}
                  type="button"
                  onClick={() => onRegionChange(reg.id)}
                  className={`group relative rounded-xl overflow-hidden border-2 text-left h-16 transition-all cursor-pointer ${
                    active
                      ? 'border-[#FFE066] ring-2 ring-[#FFE066]/70 shadow-lg scale-[1.02]'
                      : 'border-[#DFB659]/25 opacity-78 hover:opacity-100'
                  }`}
                >
                  <img
                    src={ASSETS[reg.mapAssetKey]}
                    alt={reg.label}
                    referrerPolicy="no-referrer"
                    className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <div
                    className="absolute inset-0"
                    style={{
                      background:
                        'linear-gradient(180deg, rgba(8,16,28,0.12) 0%, rgba(8,16,28,0.88) 100%)',
                    }}
                  />
                  <div className="relative z-10 h-full flex items-end justify-between p-2">
                    <span className="font-display text-sm font-bold text-[#FFE89A] leading-tight">
                      {reg.label}
                    </span>
                    <span className="text-[9px] font-mono font-bold text-[#FFFDF2] bg-[#0D1827]/75 px-1.5 py-[1px] rounded">
                      10 làng
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* HUGE GRAND 360° TURNTABLE STAGE + 15 ARTISAN SELECTOR GRID */}
          <div className="grid grid-cols-1 lg:grid-cols-[1.35fr_1fr] gap-4 items-stretch">
            {/* BIG CENTRAL 360° SPINNING STAGE PEDESTAL */}
            <div
              className="relative rounded-2xl border-2 overflow-hidden flex flex-col items-center justify-between p-2.5 sm:p-3 min-h-[540px]"
              style={{
                borderColor: focusedAccent,
                background:
                  'radial-gradient(circle at 50% 42%, rgba(30,54,88,0.94) 0%, rgba(7,15,28,0.99) 78%)',
                boxShadow: `inset 0 0 80px ${focusedAccent}38, 0 18px 46px rgba(0,0,0,0.72)`,
              }}
            >
              {/* Progress bar for 20s turn */}
              {!isCurrentLocked && !allLocked && (
                <div className="absolute top-0 left-0 right-0 h-2 bg-[#0A1422] z-20">
                  <div
                    className="h-full transition-all duration-1000 linear"
                    style={{
                      width: `${(pickTimer / CHAR_SELECT_SECONDS) * 100}%`,
                      backgroundColor: urgentPick ? '#FF4E50' : focusedAccent,
                    }}
                  />
                </div>
              )}

              {/* Top stage bar */}
              <div className="relative z-10 w-full flex items-center justify-between gap-2 pt-1.5">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="px-3 py-1 rounded-lg text-xs font-black text-[#0D1827] shrink-0 shadow"
                    style={{ backgroundColor: focusedAccent }}
                  >
                    Sân khấu · Lượt Người {safeIdx + 1} chọn
                  </span>
                  {isCurrentLocked && (
                    <span className="px-2 py-0.5 rounded bg-[#0B3B2B] text-[#8CFFD7] text-[10px] font-bold">
                      Đã khóa
                    </span>
                  )}
                </div>
                <span className="text-[11px] font-mono font-bold text-[#FFE89A] shrink-0">
                  {CHAR_SELECT_SECONDS}s / người
                </span>
              </div>

              {/* TRUE 360° INTERACTIVE 3D CHARACTER + GRAND DOUBLE-TIER STAGE PEDESTAL */}
              <div className="relative z-10 w-full flex-1 flex items-center justify-center my-1">
                <CharacterStage360
                  characterId={focusedSlot.characterId}
                  accentColor={focusedAccent}
                  resetKey={`${safeIdx}_${spinBurstKey}`}
                />
              </div>

              {/* Character Name / Rename Input / Human-Bot / Confirm Button */}
              <div className="relative z-10 w-full space-y-2 pt-2 border-t border-white/15">
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <h3
                      className="font-display text-lg font-black leading-tight"
                      style={{ color: focusedAccent }}
                    >
                      {focusedChar.name}
                    </h3>
                    <p className="text-[11px] text-[#DCE4EE] truncate">
                      Cầm: <strong className="text-[#FFE89A]">{focusedChar.heldItem}</strong>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onUpdateSlot(safeIdx, { isBot: !focusedSlot.isBot })}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer border transition-colors shrink-0 ${
                      focusedSlot.isBot
                        ? 'bg-[#203854] border-[#6FA3D6]/60 text-[#B8D9FA]'
                        : 'bg-[#FFE066] border-[#FFF8D6] text-[#0D1827]'
                    }`}
                  >
                    {focusedSlot.isBot ? <Bot className="w-3.5 h-3.5" /> : <User className="w-3.5 h-3.5" />}
                    <span>{focusedSlot.isBot ? 'Máy' : 'Người'}</span>
                  </button>
                </div>

                <label className="relative block">
                  <Pencil className="w-3.5 h-3.5 text-[#FFE066] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={focusedSlot.name}
                    onChange={(e) => onUpdateSlot(safeIdx, { name: e.target.value })}
                    maxLength={18}
                    placeholder={`Đổi tên nhân vật Người ${safeIdx + 1}...`}
                    aria-label="Đổi tên nhân vật"
                    className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-[#081321] border border-[#DFB659]/55 text-xs font-bold text-[#FFFDF5] focus:outline-none focus:ring-2 focus:ring-[#FFE066]"
                  />
                </label>

                <button
                  type="button"
                  onClick={() => lockAndAdvance(safeIdx)}
                  className="w-full py-2 rounded-lg text-xs font-black tracking-wide text-[#0D1827] border border-[#FFF8D6] shadow cursor-pointer inline-flex items-center justify-center gap-1.5 transition-transform active:scale-[0.98]"
                  style={{
                    background: isCurrentLocked
                      ? 'linear-gradient(180deg, #6FFFC9 0%, #24C98C 100%)'
                      : 'linear-gradient(180deg, #FFE89A 0%, #DFB659 100%)',
                  }}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>
                    {isCurrentLocked
                      ? `Đã khóa Người ${safeIdx + 1} · Chọn người tiếp`
                      : `Xác nhận Người ${safeIdx + 1} (${pickTimer}s)`}
                  </span>
                </button>
              </div>
            </div>

            {/* ALL 15 ROTATING 3D ARTISANS GRID (5 × 3 on desktop) */}
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold text-[#FFE89A]">
                  15 Nghệ nhân 3D (chạm nhân vật để quay 360° &amp; chọn cho Người {safeIdx + 1}):
                </p>
                <span className="text-[10px] font-mono text-[#9FB0C4]">
                  {CHARACTERS.length} nhân vật
                </span>
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 flex-1">
                {CHARACTERS.map((char) => {
                  const isMine = focusedSlot.characterId === char.id;
                  const takenBy = activeSlots.findIndex(
                    (s, i) => i !== safeIdx && s.characterId === char.id,
                  );
                  const isTaken = takenBy !== -1;
                  return (
                    <button
                      key={char.id}
                      type="button"
                      disabled={isTaken}
                      onClick={() => handlePickCharacter(char.id)}
                      className={`relative rounded-xl border-2 p-1.5 flex flex-col items-center justify-between transition-all ${
                        isMine
                          ? 'bg-[#17304D] scale-[1.03] shadow-lg cursor-pointer'
                          : isTaken
                            ? 'bg-[#0A1422]/60 opacity-40 cursor-not-allowed'
                            : 'bg-[#0E1E32]/92 hover:bg-[#193250] hover:scale-[1.03] cursor-pointer'
                      }`}
                      style={{
                        borderColor: isMine ? char.accentColor : `${char.accentColor}66`,
                        boxShadow: isMine ? `0 0 18px ${char.accentColor}66` : undefined,
                      }}
                    >
                      {isMine && (
                        <span
                          className="absolute -top-1.5 -right-1.5 px-1.5 py-[1px] rounded-full text-[8px] font-black text-[#0D1827]"
                          style={{ backgroundColor: char.accentColor }}
                        >
                          360°
                        </span>
                      )}
                      {isTaken && (
                        <span className="absolute top-1 left-1 px-1 rounded bg-[#07111F]/90 text-[8px] font-bold text-[#B8C4D4]">
                          N{takenBy + 1}
                        </span>
                      )}
                      <ChibiPawn3D characterId={char.id} size="xs" active={isMine} />
                      <div className="text-center mt-0.5 w-full">
                        <div className="text-[10px] font-bold text-[#FFFDF5] leading-tight truncate">
                          {char.name}
                        </div>
                        <div className="text-[8px] text-[#B8C4D4] truncate">
                          {char.heldItem}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* COMPACT MINI PODIUM STRIP UNDERNEATH */}
          <div className="pt-2 border-t border-[#DFB659]/22">
            <p className="text-[11px] font-bold text-[#FFE066] mb-1.5">
              Bục nhỏ các người chơi ({playerCount} người — chạm vào để chọn lại / đổi tên):
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2">
              {activeSlots.map((slot, idx) => {
                const isFocused = idx === safeIdx;
                const locked = lockedIndices.includes(idx);
                const accent = CHIBI_ACCENT_MAP[slot.characterId] || '#FFE066';
                const char = getCharacterById(slot.characterId);
                return (
                  <button
                    key={slot.id}
                    type="button"
                    onClick={() => handleFocusPlayer(idx)}
                    className={`rounded-xl p-1.5 border-2 flex flex-col items-center transition-all cursor-pointer relative ${
                      isFocused
                        ? 'bg-[#17304D] scale-[1.03] shadow-lg'
                        : 'bg-[#0C192A]/85 hover:bg-[#152840] opacity-88 hover:opacity-100'
                    }`}
                    style={{
                      borderColor: isFocused ? '#FFE066' : locked ? '#3DF5B8' : `${accent}88`,
                    }}
                  >
                    <div className="w-full flex items-center justify-between text-[9px] font-bold mb-0.5">
                      <span
                        className="px-1.5 rounded text-[#0D1827]"
                        style={{ backgroundColor: accent }}
                      >
                        N{idx + 1}
                      </span>
                      <span className={locked ? 'text-[#3DF5B8]' : 'text-[#CBD5E2]'}>
                        {locked ? '✓ Khóa' : slot.isBot ? 'Máy' : 'Người'}
                      </span>
                    </div>
                    <ChibiPawn3D characterId={slot.characterId} size="xs" active={isFocused} />
                    <div
                      className="w-11 h-2 rounded-[100%] -mt-1 border"
                      style={{
                        borderColor: accent,
                        backgroundColor: `${accent}44`,
                      }}
                    />
                    <div className="text-[10px] font-bold text-[#FFFDF5] truncate w-full text-center mt-0.5">
                      {slot.name || `Người ${idx + 1}`}
                    </div>
                    <div className="text-[8px] text-[#9FB0C4] truncate w-full text-center">
                      {char.name}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Footer Actions */}
          <div className="pt-2.5 border-t border-[#DFB659]/22 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={onBack}
              className="px-5 py-2.5 rounded-xl border border-[#DFB659]/40 bg-[#122235] hover:bg-[#1B314A] text-[#F4EFE4] font-semibold text-sm transition-colors inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Luật chơi</span>
            </button>

            <button
              type="button"
              onClick={onEnterGame}
              className="btn-shimmer px-8 py-3 rounded-xl text-[#0D1827] font-display font-black text-sm md:text-base shadow-[0_10px_28px_rgba(223,182,89,0.5)] border-2 border-[#FFF8D6] transition-all inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
              style={{
                background: allLocked
                  ? 'linear-gradient(180deg, #6FFFC9 0%, #24C98C 100%)'
                  : 'linear-gradient(180deg, #FFE89A 0%, #DFB659 100%)',
              }}
            >
              <span>VÀO VÁN CHƠI ({playerCount} NGƯỜI)</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
