import { ArrowRight, MapPin, Sparkles } from 'lucide-react';
import { ASSETS } from '../assets';
import {
  BOARD_NODES,
  BOARD_NODE_MAP,
  DICE_TURN_SECONDS,
  MISSIONS_TO_WIN,
  countCardsByCraft,
} from '../gameData';
import { REGIONS } from '../regions';
import { CraftVillageId, PlayerState, RegionId } from '../types';
import { AvatarPortrait } from './AvatarPortrait';
import { BrassCoin } from './BrassCoin';
import { CHIBI_ACCENT_MAP, ChibiPawn3D } from './ChibiPawn3D';
import { DICE_THEMES, Dice3D, DiceTheme } from './Dice3D';
import { LotusLogo } from './LotusLogo';

interface VillageBoardProps {
  regionId: RegionId;
  players: PlayerState[];
  activePlayerId: string;
  validMoveIds: string[];
  onSelectNode: (nodeId: string) => void;
  stepsRemaining: number;
  lastStepPair: [string, string] | null;
  showDiceOverlay: boolean;
  diceTurnKey: string;
  diceValues: [number, number];
  diceRolling: boolean;
  diceJustLanded: boolean;
  diceCountdown: number;
  diceThemes: [DiceTheme, DiceTheme];
  onCycleDiceThemes: () => void;
  onRollDice: () => void;
  isBotTurn: boolean;
  bonusRollNotice: boolean;
  isWalking: boolean;
  spotlightCraftId: CraftVillageId | null;
}

interface RouteSegment {
  key: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  highlighted: boolean;
}

function buildRouteSegments(
  regionId: RegionId,
  activePlayer: PlayerState | undefined,
  validMoveIds: string[],
  lastStepPair: [string, string] | null,
): RouteSegment[] {
  const coords = REGIONS[regionId].nodeCoords;
  const W = 1600;
  const H = 900;
  const seen = new Set<string>();
  const segs: RouteSegment[] = [];

  for (const node of BOARD_NODES) {
    for (const nId of node.neighbors) {
      const pairKey = [node.id, nId].sort().join('__');
      if (seen.has(pairKey)) continue;
      seen.add(pairKey);
      const other = BOARD_NODE_MAP[nId];
      if (!other) continue;

      const p1 = coords[node.id] || node;
      const p2 = coords[other.id] || other;

      const isNextStep = Boolean(
        activePlayer &&
          ((activePlayer.nodeId === node.id && validMoveIds.includes(other.id)) ||
            (activePlayer.nodeId === other.id && validMoveIds.includes(node.id))),
      );
      const isJustWalked = Boolean(
        lastStepPair &&
          ((lastStepPair[0] === node.id && lastStepPair[1] === other.id) ||
            (lastStepPair[0] === other.id && lastStepPair[1] === node.id)),
      );

      segs.push({
        key: pairKey,
        x1: (p1.x / 100) * W,
        y1: (p1.y / 100) * H,
        x2: (p2.x / 100) * W,
        y2: (p2.y / 100) * H,
        highlighted: isNextStep || isJustWalked,
      });
    }
  }
  return segs;
}

/** Miniature festive bunting banner used for BẮT ĐẦU and ĐÍCH */
function FestiveBanner({
  variant,
  highlighted,
}: {
  variant: 'start' | 'finish';
  highlighted?: boolean;
}) {
  const isStart = variant === 'start';
  const flagColors = isStart
    ? ['#E63946', '#F4C430', '#2A9D8F', '#E63946', '#F4C430']
    : ['#F4C430', '#E63946', '#FFF3B0', '#E63946', '#F4C430'];

  return (
    <div
      className={`relative flex flex-col items-center pointer-events-none select-none transition-transform ${
        highlighted ? 'scale-110' : ''
      }`}
    >
      <svg
        width="104"
        height="18"
        viewBox="0 0 104 18"
        className="-mb-1 overflow-visible drop-shadow-[0_2px_3px_rgba(0,0,0,0.55)]"
        aria-hidden="true"
      >
        <path d="M2 2 Q52 14 102 2" fill="none" stroke="#FFE89A" strokeWidth="1.5" />
        {flagColors.map((col, idx) => {
          const x = 12 + idx * 20;
          const yTop = idx === 2 ? 7.8 : idx === 1 || idx === 3 ? 6.4 : 4.2;
          return (
            <polygon
              key={idx}
              points={`${x - 6},${yTop} ${x + 6},${yTop} ${x},${yTop + 10}`}
              fill={col}
              stroke="#FFF6D6"
              strokeWidth="0.6"
            />
          );
        })}
      </svg>

      <div className="relative flex items-center">
        <span
          className="absolute -left-3.5 top-1/2 -translate-y-1/2 w-3 h-4 rounded-full border border-[#FFE599] shadow-[0_0_8px_rgba(255,180,70,0.85)]"
          style={{
            background: isStart
              ? 'radial-gradient(circle at 35% 30%, #FF9B71, #C92A2A)'
              : 'radial-gradient(circle at 35% 30%, #FFF3B0, #D98A16)',
          }}
        />
        <div
          className="px-3.5 md:px-4 py-1 rounded-[4px] border-2 shadow-[0_6px_18px_rgba(0,0,0,0.62)] whitespace-nowrap flex items-center gap-1"
          style={{
            background: isStart
              ? 'linear-gradient(180deg, #C82333 0%, #8F1522 100%)'
              : 'linear-gradient(180deg, #EAB949 0%, #B8801A 100%)',
            borderColor: isStart ? '#FBE29D' : '#FFF7D6',
            color: isStart ? '#FFF8DF' : '#122030',
          }}
        >
          {!isStart && <Sparkles className="w-3 h-3 shrink-0" />}
          <span className="font-display text-[10px] md:text-xs font-extrabold tracking-wider">
            {isStart ? 'BẮT ĐẦU' : 'ĐÍCH'}
          </span>
          {!isStart && <Sparkles className="w-3 h-3 shrink-0" />}
        </div>
        <span
          className="absolute -right-3.5 top-1/2 -translate-y-1/2 w-3 h-4 rounded-full border border-[#FFE599] shadow-[0_0_8px_rgba(255,180,70,0.85)]"
          style={{
            background: isStart
              ? 'radial-gradient(circle at 35% 30%, #FF9B71, #C92A2A)'
              : 'radial-gradient(circle at 35% 30%, #FFF3B0, #D98A16)',
          }}
        />
      </div>

      <div
        className="w-2.5 h-2.5 rotate-45 -mt-1.5 border-r-2 border-b-2"
        style={{
          backgroundColor: isStart ? '#8F1522' : '#B8801A',
          borderColor: isStart ? '#FBE29D' : '#FFF7D6',
        }}
      />
    </div>
  );
}

/** Fan offset helper so 1–6 bling chibi pawns standing together all stay clearly separated */
function getPawnOffset(index: number, total: number): { x: number; y: number; scale: number } {
  if (total <= 1) return { x: 0, y: 0, scale: 1.08 };
  if (total === 2) {
    return { x: index === 0 ? -17 : 17, y: 0, scale: 1.0 };
  }
  if (total === 3) {
    const xs = [-25, 0, 25];
    const ys = [4, -6, 4];
    return { x: xs[index], y: ys[index], scale: 0.94 };
  }
  if (total === 4) {
    const xs = [-27, -9, 9, 27];
    const ys = [6, -7, -7, 6];
    return { x: xs[index], y: ys[index], scale: 0.88 };
  }
  const row = index < Math.ceil(total / 2) ? 0 : 1;
  const colsInRow = row === 0 ? Math.ceil(total / 2) : Math.floor(total / 2);
  const col = row === 0 ? index : index - Math.ceil(total / 2);
  const spread = colsInRow === 3 ? 25 : 27;
  const startX = -((colsInRow - 1) * spread) / 2;
  return {
    x: startX + col * spread,
    y: row === 0 ? -12 : 9,
    scale: 0.82,
  };
}

/** Corner/edge compact player badge showing held cards LIVE right around the map */
function MapCornerPlayerCard({
  regionId,
  player,
  isActive,
}: {
  regionId: RegionId;
  player: PlayerState;
  isActive: boolean;
}) {
  const accent = CHIBI_ACCENT_MAP[player.characterId] || '#DFB659';
  const regionCrafts = REGIONS[regionId].crafts;
  const counts = countCardsByCraft(player.hand);
  const heldEntries = Object.entries(counts).filter(([, qty]) => qty > 0);

  return (
    <div
      className={`rounded-xl px-2.5 py-2 backdrop-blur-md transition-all duration-200 border ${
        isActive ? 'scale-[1.03] shadow-[0_0_20px_rgba(255,224,102,0.45)]' : 'opacity-92 shadow-lg'
      }`}
      style={{
        background: isActive ? 'rgba(14, 28, 46, 0.94)' : 'rgba(11, 22, 36, 0.86)',
        borderColor: isActive ? '#FFE066' : `${accent}AA`,
        boxShadow: isActive ? `0 0 18px ${accent}88` : undefined,
      }}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <div
            className="rounded-full p-[1.5px] shrink-0"
            style={{ backgroundColor: accent }}
          >
            <AvatarPortrait characterId={player.characterId} size="xs" ring={false} />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1">
              <span className="text-[11px] font-bold text-[#FFFDF5] truncate max-w-[92px]">
                {player.name}
              </span>
              {isActive && (
                <span className="w-1.5 h-1.5 rounded-full bg-[#FFE066] shrink-0" />
              )}
            </div>
            <div className="text-[9px] text-[#B8C4D4] font-mono tabular-nums">
              {player.completedMissions.length}/{MISSIONS_TO_WIN} NV
              {player.skipNextTurn ? ' · Trú mưa' : ''}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <BrassCoin size="sm" />
          <span className="font-mono font-bold text-xs text-[#FFE066] tabular-nums">
            {player.coins}
          </span>
        </div>
      </div>

      {/* Live visible held cards */}
      <div className="mt-1.5 flex flex-wrap gap-1">
        {heldEntries.length === 0 ? (
          <span className="text-[9px] text-[#8FA0B6] italic">Chưa có thẻ</span>
        ) : (
          heldEntries.map(([craftId, qty]) => {
            const info = regionCrafts[craftId as keyof typeof regionCrafts];
            const shortCraft = info.name.split(' ').slice(-2).join(' ');
            return (
              <span
                key={craftId}
                className="inline-flex items-center gap-1 px-1.5 py-[1px] rounded text-[9px] font-semibold text-[#FFFDF7] border border-white/25"
                style={{ backgroundColor: `${info.color}CC` }}
                title={`${info.name} ×${qty}`}
              >
                <span className="truncate max-w-[66px]">{shortCraft}</span>
                <span className="font-mono text-[#FFE89A]">×{qty}</span>
              </span>
            );
          })
        )}
      </div>
    </div>
  );
}

export function VillageBoard({
  regionId,
  players,
  activePlayerId,
  validMoveIds,
  onSelectNode,
  stepsRemaining,
  lastStepPair,
  showDiceOverlay,
  diceTurnKey,
  diceValues,
  diceRolling,
  diceJustLanded,
  diceCountdown,
  diceThemes,
  onCycleDiceThemes,
  onRollDice,
  isBotTurn,
  bonusRollNotice,
  isWalking,
  spotlightCraftId,
}: VillageBoardProps) {
  const region = REGIONS[regionId];
  const mapUrl = ASSETS[region.mapAssetKey];
  const activePlayer = players.find((p) => p.id === activePlayerId);
  const routeSegments = buildRouteSegments(regionId, activePlayer, validMoveIds, lastStepPair);
  const spotlightCraft = spotlightCraftId ? region.crafts[spotlightCraftId] : null;
  const rollTotal = diceValues[0] + diceValues[1];
  const activeAccent = activePlayer
    ? CHIBI_ACCENT_MAP[activePlayer.characterId] || '#FFE066'
    : '#FFE066';

  const leftCornerPlayers = players.filter((_, idx) => idx % 2 === 0);
  const rightCornerPlayers = players.filter((_, idx) => idx % 2 === 1);
  const urgentCountdown = !isBotTurn && !diceRolling && !diceJustLanded && diceCountdown <= 4;

  return (
    <div className="relative w-full flex flex-col gap-2">
      {/* FULL-VIEWPORT PANORAMIC BOARD — maximized while keeping exact 16:9 village alignment */}
      <div className="relative w-full aspect-[16/9] max-h-[calc(100vh-86px)] mx-auto rounded-xl overflow-hidden border-2 border-[#FFE066]/85 shadow-[0_20px_56px_rgba(3,8,16,0.82)] bg-[#0E1B2B]">
        <img
          src={mapUrl}
          alt={`Bản đồ tổng thể làng nghề ${region.label}`}
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover select-none pointer-events-none transition-opacity duration-300"
        />

        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(circle at 50% 50%, rgba(0,0,0,0) 70%, rgba(9,18,30,0.34) 100%)',
          }}
        />

        {/* Floating Corner Player Cards (desktop overlay right on map edges so map keeps 100% width!) */}
        <div className="hidden lg:flex absolute inset-y-3 left-2.5 z-20 flex-col justify-between gap-2 w-[166px] pointer-events-none">
          {leftCornerPlayers.map((p) => (
            <div key={p.id} className="pointer-events-auto">
              <MapCornerPlayerCard
                regionId={regionId}
                player={p}
                isActive={p.id === activePlayerId}
              />
            </div>
          ))}
        </div>
        <div className="hidden lg:flex absolute inset-y-3 right-2.5 z-20 flex-col justify-between gap-2 w-[166px] pointer-events-none">
          {rightCornerPlayers.map((p) => (
            <div key={p.id} className="pointer-events-auto">
              <MapCornerPlayerCard
                regionId={regionId}
                player={p}
                isActive={p.id === activePlayerId}
              />
            </div>
          ))}
        </div>

        {/* Bold Sculpted MIỀN DUY SẢN Crest */}
        <div className="absolute top-2.5 left-1/2 -translate-x-1/2 z-20 pointer-events-none">
          <div className="px-5 py-1.5 rounded-xl bg-[#07111F]/92 border-2 border-[#FFE066] shadow-[0_8px_24px_rgba(0,0,0,0.72)] text-center">
            <span
              className="font-display text-sm md:text-lg font-black tracking-[0.06em] text-[#FFE89A]"
              style={{ textShadow: '0 2px 0 #5C3A06, 0 4px 10px rgba(0,0,0,0.9)' }}
            >
              MIỀN DUY SẢN · {region.label.toUpperCase()}
            </span>
          </div>
        </div>

        {/* Direction flow hint */}
        <div className="absolute bottom-2.5 right-3 z-20 hidden sm:flex items-center gap-1.5 bg-[#0E1C2E]/88 border border-[#DFB659]/45 rounded-lg px-2.5 py-1 text-[10px] font-semibold text-[#F3DC99] pointer-events-none">
          <span>BẮT ĐẦU</span>
          <ArrowRight className="w-3 h-3 text-[#DFB659]" />
          <span>ĐÍCH</span>
        </div>

        {/* Clean minimal route connectors (NO footprints!) */}
        <svg
          viewBox="0 0 1600 900"
          preserveAspectRatio="xMidYMid meet"
          className="absolute inset-0 w-full h-full pointer-events-none z-[5]"
          aria-hidden="true"
        >
          {routeSegments.map((seg) => (
            <g key={seg.key}>
              {seg.highlighted ? (
                <>
                  <line
                    x1={seg.x1}
                    y1={seg.y1}
                    x2={seg.x2}
                    y2={seg.y2}
                    stroke="#0D1827"
                    strokeOpacity="0.6"
                    strokeWidth="9"
                    strokeLinecap="round"
                  />
                  <line
                    x1={seg.x1}
                    y1={seg.y1}
                    x2={seg.x2}
                    y2={seg.y2}
                    stroke="#FFE599"
                    strokeWidth="5"
                    strokeLinecap="round"
                  />
                </>
              ) : (
                <line
                  x1={seg.x1}
                  y1={seg.y1}
                  x2={seg.x2}
                  y2={seg.y2}
                  stroke="#FFF7DC"
                  strokeOpacity="0.34"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeDasharray="6 10"
                />
              )}
            </g>
          ))}
        </svg>

        {/* Board Nodes anchored directly onto each painting's exact landmarks */}
        {BOARD_NODES.map((node) => {
          const pos = region.nodeCoords[node.id] || { x: node.x, y: node.y };
          const isSelectable = validMoveIds.includes(node.id);
          const occupants = players.filter((p) => p.nodeId === node.id);
          const craft = node.craftId ? region.crafts[node.craftId] : null;
          const isDiamondJunction = node.type === 'junction' && !node.isStart && !node.isFinish;

          return (
            <div
              key={node.id}
              style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
              className={`absolute -translate-x-1/2 -translate-y-1/2 ${
                isSelectable
                  ? 'z-30 map-node-selectable'
                  : node.isStart || node.isFinish
                    ? 'z-20'
                    : 'z-10'
              }`}
            >
              <button
                type="button"
                disabled={!isSelectable}
                onClick={() => onSelectNode(node.id)}
                title={`${craft ? craft.name : node.label}${isSelectable ? ' — Bấm để tiến tới ô này' : ''}`}
                className={`relative flex flex-col items-center group focus:outline-none ${
                  isSelectable ? 'cursor-pointer' : 'cursor-default'
                }`}
              >
                {node.isStart && (
                  <div className="flex flex-col items-center -translate-y-6 md:-translate-y-8">
                    <FestiveBanner variant="start" highlighted={isSelectable} />
                    <div className="mt-8 w-4 h-4 rounded-full bg-[#FFE599] border-2 border-[#8F1522] shadow-[0_0_12px_rgba(255,229,153,0.9)] opacity-85" />
                  </div>
                )}

                {node.isFinish && (
                  <div className="flex flex-col items-center -translate-y-6 md:-translate-y-8">
                    <FestiveBanner variant="finish" highlighted={isSelectable} />
                    <div className="mt-8 w-4.5 h-4.5 rounded-full bg-[#FFE599] border-2 border-[#0D1827] shadow-[0_0_14px_rgba(255,229,153,0.95)]" />
                  </div>
                )}

                {isDiamondJunction && (
                  <div className="flex flex-col items-center">
                    <div
                      className={`w-6 h-6 md:w-7 md:h-7 rotate-45 rounded-[4px] bg-[#0E1C2E]/92 border-2 flex items-center justify-center shadow-lg transition-all ${
                        isSelectable
                          ? 'border-[#FFE599] ring-4 ring-[#FFE599]/85 scale-110'
                          : 'border-[#DFB659]'
                      }`}
                    >
                      <span className="-rotate-45 text-[7px] md:text-[8px] font-bold text-[#F3DC99] leading-none">
                        GT
                      </span>
                    </div>
                    <span
                      className={`mt-1 px-1.5 py-[1px] rounded text-[8px] font-semibold whitespace-nowrap border shadow ${
                        isSelectable
                          ? 'bg-[#DFB659] text-[#0D1827] border-[#FFF8E6]'
                          : 'bg-[#0E1C2E]/90 text-[#F4EFE4] border-[#DFB659]/55'
                      }`}
                    >
                      Giao Thoa
                    </span>
                  </div>
                )}

                {node.type === 'craft' && craft && (
                  <div className="flex flex-col items-center">
                    <div
                      className={`w-3.5 h-3.5 md:w-4 md:h-4 rounded-full border-2 shadow-[0_0_12px_rgba(0,0,0,0.65)] transition-all flex items-center justify-center ${
                        isSelectable
                          ? 'bg-[#FFE599] border-[#FFFDF5] ring-4 ring-[#FFE599]/80 scale-125'
                          : spotlightCraftId === craft.id
                            ? 'bg-[#DFB659] border-[#FFFDF5] ring-4 ring-[#DFB659]/65 scale-110'
                            : 'border-[#0E1C2E]'
                      }`}
                      style={
                        !isSelectable && spotlightCraftId !== craft.id
                          ? { backgroundColor: craft.color }
                          : undefined
                      }
                    >
                      <span className="w-1 h-1 rounded-full bg-[#FFFDF5]" />
                    </div>
                    <span
                      className={`mt-0.5 px-1.5 py-[1px] rounded text-[8px] md:text-[9px] font-bold whitespace-nowrap shadow-[0_3px_10px_rgba(0,0,0,0.72)] border transition-all ${
                        isSelectable
                          ? 'bg-[#DFB659] text-[#0D1827] border-[#FFFDF2] scale-105'
                          : spotlightCraftId === craft.id
                            ? 'bg-[#1A304A]/95 text-[#FFE599] border-[#FFE599]'
                            : 'bg-[#0C192A]/90 text-[#F3DC99] border-[#DFB659]/75'
                      }`}
                    >
                      {craft.name}
                    </span>
                  </div>
                )}

                {node.type === 'event' && (
                  <div className="flex flex-col items-center">
                    <div
                      className={`w-6.5 h-6.5 md:w-7.5 md:h-7.5 rounded-full overflow-hidden border-2 shadow-[0_3px_10px_rgba(0,0,0,0.6)] transition-all bg-[#0E1B2B] ${
                        isSelectable
                          ? 'border-[#FFE599] ring-4 ring-[#FFE599]/85 scale-110'
                          : 'border-[#F3DC99]/90'
                      }`}
                    >
                      <LotusLogo className="w-full h-full" />
                    </div>
                  </div>
                )}
              </button>

              {/* Bling High-Contrast 3D Chibi Artisan Pawns */}
              {occupants.length > 0 && (
                <div className="absolute -top-11 md:-top-13 left-1/2 -translate-x-1/2 w-12 h-14 pointer-events-none z-40">
                  {occupants.map((p, idx) => {
                    const isTurn = p.id === activePlayerId;
                    const off = getPawnOffset(idx, occupants.length);
                    const pColor = CHIBI_ACCENT_MAP[p.characterId] || '#FFE066';
                    return (
                      <div
                        key={p.id}
                        style={{
                          transform: `translate(${off.x}px, ${off.y}px) scale(${
                            isTurn ? off.scale * 1.16 : off.scale
                          })`,
                        }}
                        className={`absolute inset-0 flex flex-col items-center justify-end transition-all duration-300 ${
                          isTurn ? 'z-50' : 'opacity-100 z-40'
                        }`}
                      >
                        {/* Bright color-coded player indicator dot/pill above head */}
                        <span
                          className="mb-0.5 px-1 rounded-full text-[7px] font-black leading-tight text-[#0D1827] border border-white shadow-md whitespace-nowrap"
                          style={{ backgroundColor: pColor }}
                        >
                          {p.name.slice(0, 5)}
                        </span>
                        <ChibiPawn3D
                          characterId={p.characterId}
                          size="sm"
                          active={isTurn}
                          walking={isTurn && isWalking}
                        />
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}

        {/* LIVE VILLAGE SPOTLIGHT */}
        {spotlightCraft && !showDiceOverlay && (
          <div className="absolute bottom-3 left-3 z-30 max-w-[270px] md:max-w-[305px] rounded-xl overflow-hidden bg-[#0E1C2E]/92 border border-[#DFB659]/70 shadow-2xl flex items-stretch fade-in-up pointer-events-none">
            <div className="w-18 md:w-22 shrink-0 relative overflow-hidden">
              <img
                src={ASSETS[spotlightCraft.cropStyle.imageKey]}
                alt={spotlightCraft.productName}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
                style={{ objectPosition: spotlightCraft.cropStyle.objectPosition }}
              />
            </div>
            <div className="p-2 flex flex-col justify-center min-w-0">
              <div className="flex items-center gap-1 text-[10px] text-[#DFB659] font-medium truncate">
                <MapPin className="w-3 h-3 shrink-0" />
                <span className="truncate">{spotlightCraft.province}</span>
              </div>
              <div className="font-display text-xs md:text-sm font-bold text-[#F4EFE4] leading-tight truncate mt-0.5">
                {spotlightCraft.name}
              </div>
              <p className="text-[10px] text-[#CBD5E2] leading-snug line-clamp-2 mt-0.5">
                {spotlightCraft.shortDesc}
              </p>
            </div>
          </div>
        )}

        {/* AUTO-APPEAR BORDERLESS FREE-FLOATING 3D DICE WITH ACTIVE TURN BADGE */}
        {showDiceOverlay && activePlayer && (
          <div className="absolute inset-0 z-40 flex flex-col items-center justify-center pointer-events-none">
            <div
              key={diceTurnKey}
              className="dice-auto-appear pointer-events-auto relative flex flex-col items-center gap-2"
            >
              {/* Bright active player callout pill + 10s auto-roll countdown floating above the 2 dice */}
              <div
                className="inline-flex items-center gap-2 pl-1.5 pr-2 py-1 rounded-full bg-[#0E1C2E]/94 border-2 shadow-[0_6px_24px_rgba(0,0,0,0.72)]"
                style={{ borderColor: urgentCountdown ? '#FF5C70' : activeAccent }}
              >
                <AvatarPortrait characterId={activePlayer.characterId} size="xs" ring={false} />
                <span className="text-xs font-extrabold tracking-wide text-[#FFFDF5] whitespace-nowrap">
                  {isBotTurn
                    ? `Lượt Máy · ${activePlayer.name}`
                    : bonusRollNotice
                      ? `${activePlayer.name} · Tung thưởng!`
                      : `Lượt của ${activePlayer.name}`}
                </span>
                {!isBotTurn && !diceRolling && !diceJustLanded && (
                  <span
                    className={`ml-0.5 px-2 py-0.5 rounded-full font-mono text-[11px] font-black tabular-nums border ${
                      urgentCountdown
                        ? 'bg-[#E63946] text-white border-[#FFD4D8] animate-pulse'
                        : 'bg-[#FFE066] text-[#0D1827] border-[#FFFDF2]'
                    }`}
                    title={`Tự động tung xúc xắc sau ${DICE_TURN_SECONDS}s`}
                  >
                    {diceCountdown}s
                  </span>
                )}
              </div>

              <Dice3D
                values={diceValues}
                rolling={diceRolling}
                scatterOnRoll
                size="lg"
                themes={diceThemes}
                onClick={isBotTurn ? undefined : onRollDice}
                disabled={isBotTurn || diceJustLanded}
                interactiveHint={
                  isBotTurn
                    ? 'Đang tự tung 2 xúc xắc...'
                    : diceJustLanded
                      ? undefined
                      : 'Chạm để tung 2 xúc xắc!'
                }
              />

              {/* Compact dice theme cycler so players can enjoy diverse heritage dice */}
              {!isBotTurn && !diceRolling && !diceJustLanded && (
                <button
                  type="button"
                  onClick={onCycleDiceThemes}
                  className="px-3 py-0.5 rounded-full bg-[#091524]/85 border border-[#DFB659]/55 text-[10px] font-bold text-[#FFE89A] hover:bg-[#172C45] cursor-pointer shadow"
                >
                  Đổi màu xúc xắc: {DICE_THEMES.find((t) => t.id === diceThemes[0])?.label} &amp;{' '}
                  {DICE_THEMES.find((t) => t.id === diceThemes[1])?.label}
                </button>
              )}

              {/* Exact numeric breakdown + circled roll total bursting cleanly when dice settle */}
              {diceJustLanded && !diceRolling && (() => {
                const badgeStyle = (t: DiceTheme) => {
                  if (t === 'lacquer') return 'bg-[#C91E2A] border-[#FFD166] text-white';
                  if (t === 'ivory') return 'bg-[#FFFDF8] border-[#C9B993] text-[#121B28]';
                  if (t === 'jade') return 'bg-[#159A6E] border-[#FFF0B3] text-white';
                  return 'bg-[#1B64C4] border-[#FFF3CC] text-white';
                };
                return (
                  <div className="roll-circle-pop flex items-center gap-2.5 px-4 py-2 rounded-full bg-[#091524]/96 border-[3px] border-[#FFE066] shadow-[0_0_32px_rgba(255,224,102,0.85)]">
                    <span
                      className={`px-2.5 py-0.5 rounded-full border font-mono text-base font-black tabular-nums ${badgeStyle(diceThemes[0])}`}
                    >
                      {diceValues[0]}
                    </span>
                    <span className="font-mono text-lg font-black text-[#FFE89A]">+</span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full border font-mono text-base font-black tabular-nums ${badgeStyle(diceThemes[1])}`}
                    >
                      {diceValues[1]}
                    </span>
                    <span className="font-mono text-lg font-black text-[#FFE89A]">=</span>
                    <span className="w-11 h-11 rounded-full bg-[#FFE066] flex items-center justify-center font-mono text-2xl font-black text-[#0D1827] leading-none tabular-nums shadow">
                      {rollTotal}
                    </span>
                  </div>
                );
              })()}
            </div>
          </div>
        )}

        {/* Moving step banner */}
        {!showDiceOverlay && stepsRemaining > 0 && (
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-30 pointer-events-none">
            <div className="bg-[#07111F]/92 border-2 border-[#FFE066]/70 rounded-xl px-4 py-1.5 text-xs sm:text-sm font-bold text-[#FFFDF5] shadow-xl flex items-center gap-2">
              <span className="text-[#FFE066] font-mono tabular-nums">
                Còn {stepsRemaining} bước
              </span>
              {validMoveIds.length > 0 && (
                <>
                  <span className="text-[#8FA0B6]">·</span>
                  <span>Chọn nhánh sáng vàng</span>
                </>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Mobile / Tablet compact player card grid (desktop uses floating map corner overlays above!) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:hidden gap-2">
        {players.map((p) => (
          <MapCornerPlayerCard
            key={p.id}
            regionId={regionId}
            player={p}
            isActive={p.id === activePlayerId}
          />
        ))}
      </div>
    </div>
  );
}
