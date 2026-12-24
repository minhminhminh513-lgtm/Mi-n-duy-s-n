import {
  ArrowLeftRight,
  BookOpen,
  Dices,
  Flag,
  Gift,
  Home,
  PanelRightClose,
  PanelRightOpen,
  QrCode,
  RotateCcw,
  ShoppingBag,
  Users,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ASSETS } from './assets';
import { BrassCoin } from './components/BrassCoin';
import { CraftCardArt } from './components/CraftCardArt';
import { Dice3D, DiceTheme } from './components/Dice3D';
import { EncounterModals } from './components/EncounterModals';
import {
  CharacterSetupScreen,
  HomeScreen,
  RulesScreen,
} from './components/OnboardingScreens';
import { HeritageShopScreen } from './components/HeritageShopScreen';
import { PlayerPanel } from './components/PlayerPanel';
import { QrCodeModal } from './components/QrCodeModal';
import { RoomLobbyModal } from './components/RoomLobbyModal';
import {
  TradeBuilderModal,
  TradeReviewModal,
  VictoryModal,
} from './components/TradeAndVictoryModals';
import { VillageBoard } from './components/VillageBoard';
import {
  BOARD_NODE_MAP,
  BOT_QUIZ_ACCURACY,
  CHAR_SELECT_SECONDS,
  DICE_TURN_SECONDS,
  EVENT_CARDS,
  JUNCTION_CARD_COST,
  MISSIONS_TO_WIN,
  MISSION_CARDS,
  QUIZ_QUESTIONS,
  QUIZ_SECONDS,
  RAIN_SKIP_COST,
  STARTING_COINS,
  WALK_STEP_MS,
  WRONG_QUIZ_PENALTY,
  canFulfillMission,
  consumeMissionCards,
  createCollectibleDeck,
  pickAutoNextNode,
  shuffle,
} from './gameData';
import { useRoomSocket } from './hooks/useRoomSocket';
import {
  isSoundMuted,
  playCardSound,
  playCoinSound,
  playDiceSound,
  playErrorSound,
  playMissionFanfare,
  playStepSound,
  setSoundMuted,
} from './sound';
import { REGION_LIST, REGIONS } from './regions';
import { loadRewardPoints, saveRewardPoints } from './shopData';
import {
  ActiveEncounter,
  CollectibleCard,
  CraftVillageId,
  EventCard,
  MatchSyncSnapshot,
  MissionCard,
  PlayerSlotConfig,
  PlayerState,
  QuizQuestion,
  RegionId,
  RoomSnapshot,
  ScreenId,
  ToastNotice,
  TradeProposal,
  TurnPhase,
} from './types';

const DICE_THEME_PAIRS: [DiceTheme, DiceTheme][] = [
  ['lacquer', 'ivory'],
  ['jade', 'ivory'],
  ['cobalt', 'lacquer'],
  ['jade', 'cobalt'],
];

const DEFAULT_SLOTS: PlayerSlotConfig[] = [
  { id: 'p1', name: 'Minh Anh', isBot: false, characterId: 'tho_gom' },
  { id: 'p2', name: 'Hoàng Nam', isBot: true, characterId: 'nghe_nhan_lua' },
  { id: 'p3', name: 'Thảo Vy', isBot: true, characterId: 'tho_non' },
  { id: 'p4', name: 'Đức Huy', isBot: true, characterId: 'hoa_si_tranh' },
  { id: 'p5', name: 'Quốc Bảo', isBot: true, characterId: 'tho_duc_dong' },
  { id: 'p6', name: 'Bảo Trâm', isBot: true, characterId: 'tho_may_tre' },
];

function randDie(): number {
  return Math.floor(Math.random() * 6) + 1;
}

export default function App() {
  const [screen, setScreen] = useState<ScreenId>('home');

  // Setup state (defaults to 6 players so all artisans join the festival!)
  const [regionId, setRegionId] = useState<RegionId>('bac');
  const [playerCount, setPlayerCount] = useState<number>(6);
  const [slots, setSlots] = useState<PlayerSlotConfig[]>(DEFAULT_SLOTS);

  // Core game state
  const [players, setPlayers] = useState<PlayerState[]>([]);
  const [activeIdx, setActiveIdx] = useState(0);
  const [turnPhase, setTurnPhase] = useState<TurnPhase>('ROLL');
  const [roundNumber, setRoundNumber] = useState(1);

  // Decks & Chợ Di Sản
  const [collectibleDeck, setCollectibleDeck] = useState<CollectibleCard[]>([]);
  const [marketCards, setMarketCards] = useState<CollectibleCard[]>([]);
  const [quizDeck, setQuizDeck] = useState<QuizQuestion[]>([]);
  const [eventDeck, setEventDeck] = useState<EventCard[]>([]);
  const [missionDeck, setMissionDeck] = useState<MissionCard[]>([]);

  // Dice & Movement
  const [diceValues, setDiceValues] = useState<[number, number]>([1, 4]);
  const [diceRolling, setDiceRolling] = useState(false);
  const [stepsRemaining, setStepsRemaining] = useState(0);
  const [prevNodeId, setPrevNodeId] = useState<string | null>(null);
  const [bonusRollPending, setBonusRollPending] = useState(false);
  const [hasUsedBonusRoll, setHasUsedBonusRoll] = useState(false);
  const [eventChainDepth, setEventChainDepth] = useState(0);
  const [autoMove, setAutoMove] = useState(true);
  const [lastStepPair, setLastStepPair] = useState<[string, string] | null>(null);
  const [diceJustLanded, setDiceJustLanded] = useState(false);
  const [diceCountdown, setDiceCountdown] = useState(DICE_TURN_SECONDS);
  const [headingRightMap, setHeadingRightMap] = useState<Record<string, boolean>>({});
  const [spotlightCraftId, setSpotlightCraftId] = useState<CraftVillageId | null>(null);

  // Active Encounter & UI overlays
  const [encounter, setEncounter] = useState<ActiveEncounter | null>(null);
  const [tradeBuilderOpen, setTradeBuilderOpen] = useState(false);
  const [incomingTrade, setIncomingTrade] = useState<TradeProposal | null>(null);
  const [revealedMissionPlayerId, setRevealedMissionPlayerId] = useState<string | null>(null);
  const [quickRulesOpen, setQuickRulesOpen] = useState(false);
  const [soundMuted, setMutedState] = useState(isSoundMuted());
  const [toast, setToast] = useState<ToastNotice | null>(null);

  const [diceThemePairIdx, setDiceThemePairIdx] = useState(0);
  const [roomModalOpen, setRoomModalOpen] = useState(false);
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [inviteRoomCode, setInviteRoomCode] = useState<string>('');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [rewardPoints, setRewardPoints] = useState<number>(() => loadRewardPoints());
  const [justEarnedPoints, setJustEarnedPoints] = useState<number>(0);
  const [matchRewardClaimed, setMatchRewardClaimed] = useState(false);
  const handledUrlInviteRef = useRef(false);

  const toastTimerRef = useRef<number | null>(null);
  const botActionRef = useRef<number | null>(null);
  const autoWalkTimerRef = useRef<number | null>(null);
  const autoAdvanceTimerRef = useRef<number | null>(null);
  const isRemoteSyncRef = useRef(false);

  const diceThemes = DICE_THEME_PAIRS[diceThemePairIdx % DICE_THEME_PAIRS.length];
  const handleCycleDiceThemes = useCallback(() => {
    setDiceThemePairIdx((i) => (i + 1) % DICE_THEME_PAIRS.length);
  }, []);

  const showToast = useCallback((text: string, tone: ToastNotice['tone'] = 'info') => {
    setToast({ id: Date.now(), text, tone });
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 3200);
  }, []);

  const clearBotTimer = () => {
    if (botActionRef.current) {
      window.clearTimeout(botActionRef.current);
      botActionRef.current = null;
    }
    if (autoWalkTimerRef.current) {
      window.clearTimeout(autoWalkTimerRef.current);
      autoWalkTimerRef.current = null;
    }
    if (autoAdvanceTimerRef.current) {
      window.clearTimeout(autoAdvanceTimerRef.current);
      autoAdvanceTimerRef.current = null;
    }
  };

  // Apply authoritative state received from WebSocket room peer/host
  const applyMatchSnapshot = useCallback((snapshot: MatchSyncSnapshot) => {
    isRemoteSyncRef.current = true;
    setRegionId(snapshot.regionId);
    setPlayers(snapshot.players);
    setActiveIdx(snapshot.activeIdx);
    setRoundNumber(snapshot.roundNumber);
    setTurnPhase(snapshot.turnPhase);
    setDiceValues(snapshot.diceValues);
    setDiceRolling(snapshot.diceRolling);
    setDiceJustLanded(snapshot.diceJustLanded);
    setStepsRemaining(snapshot.stepsRemaining);
    setLastStepPair(snapshot.lastStepPair);
    setSpotlightCraftId(snapshot.spotlightCraftId);
    setMarketCards(snapshot.marketCards);
    setCollectibleDeck(snapshot.collectibleDeck);
    setMissionDeck(snapshot.missionDeck);
    setEventDeck(snapshot.eventDeck);
    setQuizDeck(snapshot.quizDeck);
    setEncounter(snapshot.encounter);
    window.setTimeout(() => {
      isRemoteSyncRef.current = false;
    }, 0);
  }, []);

  const roomSocket = useRoomSocket({
    onGameStarted: (nextRoom: RoomSnapshot, snapshot: MatchSyncSnapshot | null) => {
      clearBotTimer();
      if (snapshot) {
        applyMatchSnapshot(snapshot);
      } else {
        setRegionId(nextRoom.regionId);
      }
      setPrevNodeId(null);
      setBonusRollPending(false);
      setHasUsedBonusRoll(false);
      setEventChainDepth(0);
      setTradeBuilderOpen(false);
      setIncomingTrade(null);
      setRevealedMissionPlayerId(null);
      setSidebarOpen(false);
      setRoomModalOpen(false);
      setScreen('play');
      showToast(`Ván online phòng ${nextRoom.code} đã bắt đầu!`, 'success');
    },
    onStateSynced: (snapshot: MatchSyncSnapshot) => {
      applyMatchSnapshot(snapshot);
    },
    onError: (message: string) => {
      showToast(message, 'warn');
    },
  });

  // Auto-open room lobby & attempt join when opened via a scanned ?room=CODE QR link
  useEffect(() => {
    if (handledUrlInviteRef.current) return;
    const params = new URLSearchParams(window.location.search);
    const rawCode = params.get('room');
    if (!rawCode) return;
    const cleanCode = rawCode.replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(0, 6);
    if (cleanCode.length < 4) return;
    handledUrlInviteRef.current = true;
    setInviteRoomCode(cleanCode);
    setRoomModalOpen(true);
    const slot0 = DEFAULT_SLOTS[0];
    roomSocket.joinRoom({
      code: cleanCode,
      name: slot0.name.trim() || 'Khách chơi',
      characterId: slot0.characterId,
    });
    showToast(`Đang vào phòng ${cleanCode} từ mã QR...`, 'info');
    try {
      window.history.replaceState({}, '', window.location.pathname);
    } catch {
      // Ignore history restrictions in sandboxed iframe
    }
  }, [roomSocket, showToast]);

  // Initialize a fresh match for 2-6 players
  const startMatch = useCallback(() => {
    clearBotTimer();
    const cDeck = createCollectibleDeck();
    const initialMarket = cDeck.splice(0, 3);
    const mDeck = shuffle(MISSION_CARDS);

    const activeSlots = slots.slice(0, playerCount);
    const nextPlayers: PlayerState[] = activeSlots.map((slot, idx) => {
      const mission = mDeck.shift() || MISSION_CARDS[idx % MISSION_CARDS.length];
      return {
        id: slot.id,
        name: slot.name.trim() || (slot.isBot ? `Máy ${idx + 1}` : `Người chơi ${idx + 1}`),
        isBot: slot.isBot,
        characterId: slot.characterId,
        nodeId: 'START',
        coins: STARTING_COINS,
        hand: [],
        currentMission: mission,
        completedMissions: [],
        skipNextTurn: false,
      };
    });

    const initialHeading: Record<string, boolean> = {};
    nextPlayers.forEach((p) => {
      initialHeading[p.id] = true;
    });

    const regionalExtra = REGIONS[regionId].extraQuestions || [];
    setPlayers(nextPlayers);
    setCollectibleDeck(cDeck);
    setMarketCards(initialMarket);
    setQuizDeck(shuffle([...regionalExtra, ...QUIZ_QUESTIONS]));
    setEventDeck(shuffle(EVENT_CARDS));
    setMissionDeck(mDeck);
    setActiveIdx(0);
    setRoundNumber(1);
    setTurnPhase('ROLL');
    setDiceValues([1, 4]);
    setDiceRolling(false);
    setDiceJustLanded(false);
    setDiceCountdown(DICE_TURN_SECONDS);
    setStepsRemaining(0);
    setPrevNodeId(null);
    setLastStepPair(null);
    setSpotlightCraftId(null);
    setHeadingRightMap(initialHeading);
    setBonusRollPending(false);
    setHasUsedBonusRoll(false);
    setEventChainDepth(0);
    setEncounter(null);
    setTradeBuilderOpen(false);
    setIncomingTrade(null);
    setRevealedMissionPlayerId(null);
    setSidebarOpen(false);
    setMatchRewardClaimed(false);
    setJustEarnedPoints(0);
    setScreen('play');
    showToast(
      `Bắt đầu tại ${REGIONS[regionId].startLabel} (${nextPlayers.length} người)! ${nextPlayers[0].name}, chạm vào xúc xắc để tung.`,
      'info',
    );
  }, [playerCount, regionId, showToast, slots]);

  // Host starts a real multiplayer room match synced to every connected peer
  const handleStartRoomMatch = useCallback(() => {
    const activeRoom = roomSocket.room;
    if (!activeRoom || activeRoom.members.length < 2) return;
    clearBotTimer();
    const targetRegion = activeRoom.regionId || regionId;
    const cDeck = createCollectibleDeck();
    const initialMarket = cDeck.splice(0, 3);
    const mDeck = shuffle(MISSION_CARDS);
    const regionalExtra = REGIONS[targetRegion].extraQuestions || [];
    const nextQuizDeck = shuffle([...regionalExtra, ...QUIZ_QUESTIONS]);
    const nextEventDeck = shuffle(EVENT_CARDS);

    const nextPlayers: PlayerState[] = activeRoom.members.map((member, idx) => {
      const mission = mDeck.shift() || MISSION_CARDS[idx % MISSION_CARDS.length];
      return {
        id: member.id,
        name: member.name.trim() || `Nghệ nhân ${idx + 1}`,
        isBot: member.isBot,
        characterId: member.characterId,
        nodeId: 'START',
        coins: STARTING_COINS,
        hand: [],
        currentMission: mission,
        completedMissions: [],
        skipNextTurn: false,
      };
    });

    const initialHeading: Record<string, boolean> = {};
    nextPlayers.forEach((p) => {
      initialHeading[p.id] = true;
    });

    const snapshot: MatchSyncSnapshot = {
      regionId: targetRegion,
      players: nextPlayers,
      activeIdx: 0,
      roundNumber: 1,
      turnPhase: 'ROLL',
      diceValues: [1, 4],
      diceRolling: false,
      diceJustLanded: false,
      stepsRemaining: 0,
      lastStepPair: null,
      spotlightCraftId: null,
      marketCards: initialMarket,
      collectibleDeck: cDeck,
      missionDeck: mDeck,
      eventDeck: nextEventDeck,
      quizDeck: nextQuizDeck,
      encounter: null,
    };

    applyMatchSnapshot(snapshot);
    setHeadingRightMap(initialHeading);
    setPrevNodeId(null);
    setBonusRollPending(false);
    setHasUsedBonusRoll(false);
    setEventChainDepth(0);
    setTradeBuilderOpen(false);
    setIncomingTrade(null);
    setRevealedMissionPlayerId(null);
    setSidebarOpen(false);
    setMatchRewardClaimed(false);
    setJustEarnedPoints(0);
    setRoomModalOpen(false);
    setScreen('play');
    roomSocket.startRoomGame(snapshot);
    showToast(`Đã mở ván online phòng ${activeRoom.code} (${nextPlayers.length} người)!`, 'success');
  }, [applyMatchSnapshot, regionId, roomSocket, showToast]);

  const activePlayer = players[activeIdx];
  const opponentsList = players.filter((p) => p.id !== activePlayer?.id);
  const isPvpMode = players.filter((p) => !p.isBot).length > 1;
  const isBotTurn = Boolean(activePlayer?.isBot);
  const isOnlineRoom = Boolean(roomSocket.room && roomSocket.room.status === 'playing');
  const isRoomHost = !roomSocket.room || roomSocket.room.hostId === roomSocket.selfId;
  const isRemoteHumanTurn = Boolean(
    isOnlineRoom && activePlayer && !activePlayer.isBot && activePlayer.id !== roomSocket.selfId,
  );
  const isLocalTurnOwner = Boolean(
    !isOnlineRoom ||
      (activePlayer &&
        (activePlayer.id === roomSocket.selfId || (activePlayer.isBot && isRoomHost))),
  );

  // Refill market slot after a card is taken
  const takeMarketCard = useCallback(
    (cardUid: string): CollectibleCard | null => {
      const idx = marketCards.findIndex((c) => c.uid === cardUid);
      if (idx === -1) return null;
      const picked = marketCards[idx];
      const nextMarket = [...marketCards];
      const nextDeck = [...collectibleDeck];
      if (nextDeck.length > 0) {
        nextMarket[idx] = nextDeck.shift()!;
      } else {
        nextMarket.splice(idx, 1);
      }
      setMarketCards(nextMarket);
      setCollectibleDeck(nextDeck);
      return picked;
    },
    [collectibleDeck, marketCards],
  );

  // Draw top collectible card (Túi Mù)
  const drawBlindCard = useCallback((): CollectibleCard | null => {
    if (collectibleDeck.length === 0) return null;
    const nextDeck = [...collectibleDeck];
    const picked = nextDeck.shift()!;
    setCollectibleDeck(nextDeck);
    return picked;
  }, [collectibleDeck]);

  // Draw next quiz question (cycles shuffled deck if exhausted)
  const drawQuizQuestion = useCallback(
    (craftId: string): QuizQuestion => {
      // Prefer a question matching the landed craft village
      const idx = quizDeck.findIndex((q) => q.craftId === craftId);
      if (idx !== -1) {
        const nextDeck = [...quizDeck];
        const q = nextDeck.splice(idx, 1)[0];
        setQuizDeck([...nextDeck, q]);
        return q;
      }
      const nextDeck = [...quizDeck];
      const q = nextDeck.shift() || QUIZ_QUESTIONS[0];
      setQuizDeck([...nextDeck, q]);
      return q;
    },
    [quizDeck],
  );

  // Draw next event card
  const drawEventCard = useCallback((): EventCard => {
    const nextDeck = [...eventDeck];
    const ev = nextDeck.shift() || EVENT_CARDS[0];
    setEventDeck([...nextDeck, ev]);
    return ev;
  }, [eventDeck]);

  // Valid next adjacent tiles while moving (no immediate backtracking in same turn)
  const validMoveIds =
    turnPhase === 'MOVING' && stepsRemaining > 0 && activePlayer
      ? (() => {
          const node = BOARD_NODE_MAP[activePlayer.nodeId];
          if (!node) return [];
          const filtered = node.neighbors.filter((id) => id !== prevNodeId);
          return filtered.length > 0 ? filtered : node.neighbors;
        })()
      : [];

  // Roll two 3D dice (click directly on floating dice!)
  const handleRollDice = useCallback(() => {
    if (
      turnPhase !== 'ROLL' ||
      diceRolling ||
      diceJustLanded ||
      !activePlayer ||
      isRemoteHumanTurn
    ) {
      return;
    }
    setDiceRolling(true);
    playDiceSound();

    const d1 = randDie();
    const d2 = randDie();
    const isDoubles = d1 === d2;

    window.setTimeout(() => {
      setDiceValues([d1, d2]);
      setDiceRolling(false);
      setDiceJustLanded(true);
      setEventChainDepth(0);

      if (isDoubles && !hasUsedBonusRoll) {
        setBonusRollPending(true);
        showToast(
          `${activePlayer.name} tung đôi ${d1}-${d2}! Sẽ được tung thưởng 1 lần sau khi xong ô này.`,
          'success',
        );
      } else if (isDoubles && hasUsedBonusRoll) {
        setBonusRollPending(false);
        showToast(
          `${activePlayer.name} tung đôi ${d1}-${d2} (đã hết giới hạn thưởng). Đi ${d1 + d2} bước!`,
          'info',
        );
      } else {
        setBonusRollPending(false);
        showToast(`${activePlayer.name} tung được ${d1 + d2} bước (${d1} + ${d2}).`, 'info');
      }

      // Generous pause so every player clearly sees BOTH exact landed faces & sum before walking
      window.setTimeout(() => {
        setDiceJustLanded(false);
        setStepsRemaining(d1 + d2);
        setPrevNodeId(null);
        setLastStepPair(null);
        setTurnPhase('MOVING');
      }, 2400);
    }, 680);
  }, [activePlayer, diceJustLanded, diceRolling, hasUsedBonusRoll, isRemoteHumanTurn, showToast, turnPhase]);

  // Trigger encounter for exact tile landed on
  const triggerTileEncounter = useCallback(
    (nodeId: string, chainDepth: number) => {
      const node = BOARD_NODE_MAP[nodeId];
      if (!node) {
        setTurnPhase('STEP3');
        return;
      }

      // Celebrate reaching ĐÍCH (far right pavilion!)
      if (node.isFinish) {
        playCoinSound();
        setPlayers((prev) =>
          prev.map((p, idx) =>
            idx === activeIdx ? { ...p, coins: p.coins + 2 } : p,
          ),
        );
        showToast(
          `${activePlayer?.name} đã chạm ĐÍCH (Đình Hội)! Thưởng +2 Ấn Hoa Sen.`,
          'success',
        );
      }

      if (node.type === 'craft' && node.craftId) {
        const q = drawQuizQuestion(node.craftId);
        setTurnPhase('RESOLVING');
        setEncounter({
          kind: 'craft',
          nodeId,
          craftId: node.craftId,
          question: q,
          timeLeft: QUIZ_SECONDS,
          usedHandbook: false,
          handbookOpen: false,
          answeredIndex: null,
          isCorrect: null,
          awaitingRewardPick: false,
        });
      } else if (node.type === 'event') {
        if (chainDepth > 1) {
          showToast('Đã đạt giới hạn chuỗi sự kiện liên tiếp (tối đa thêm 1 lá).', 'info');
          setTurnPhase('STEP3');
          return;
        }
        const ev = drawEventCard();
        playCardSound();
        setTurnPhase('RESOLVING');
        setEncounter({
          kind: 'event',
          nodeId,
          card: ev,
          chainDepth,
          awaitingGiftPick: ev.effect === 'artisan_gift' && marketCards.length > 0,
          resolved: false,
        });
      } else {
        // Junction station (optional)
        setTurnPhase('RESOLVING');
        setEncounter({
          kind: 'junction',
          nodeId,
          mode: 'choose',
        });
      }
    },
    [drawEventCard, drawQuizQuestion, marketCards.length, showToast],
  );

  // Move one step to an adjacent node
  const handleStepToNode = useCallback(
    (targetNodeId: string) => {
      if (turnPhase !== 'MOVING' || stepsRemaining <= 0 || !activePlayer) return;
      if (!validMoveIds.includes(targetNodeId)) return;

      playStepSound();
      const fromId = activePlayer.nodeId;
      const nextRemaining = stepsRemaining - 1;

      setPlayers((prev) =>
        prev.map((p, idx) => (idx === activeIdx ? { ...p, nodeId: targetNodeId } : p)),
      );
      setPrevNodeId(fromId);
      setLastStepPair([fromId, targetNodeId]);
      setStepsRemaining(nextRemaining);

      // Update live village spotlight as the pawn steps through / lands on craft villages!
      const steppedNode = BOARD_NODE_MAP[targetNodeId];
      if (steppedNode?.craftId) {
        setSpotlightCraftId(steppedNode.craftId);
      }

      // Flip horizontal heading smoothly when touching START or FINISH
      if (targetNodeId === 'FINISH') {
        setHeadingRightMap((m) => ({ ...m, [activePlayer.id]: false }));
      } else if (targetNodeId === 'START') {
        setHeadingRightMap((m) => ({ ...m, [activePlayer.id]: true }));
      }

      if (nextRemaining === 0) {
        window.setTimeout(() => {
          triggerTileEncounter(targetNodeId, eventChainDepth);
        }, 850);
      }
    },
    [
      activeIdx,
      activePlayer,
      eventChainDepth,
      stepsRemaining,
      triggerTileEncounter,
      turnPhase,
      validMoveIds,
    ],
  );

  // Quiz answer logic
  const handleAnswerQuiz = useCallback(
    (optionIdx: number) => {
      setEncounter((curr) => {
        if (!curr || curr.kind !== 'craft' || curr.answeredIndex !== null) return curr;
        const isCorrect = optionIdx === curr.question.correctIndex;

        if (isCorrect) {
          playCoinSound();
          if (!curr.usedHandbook) {
            // +2 coins AND pick 1 collectible card
            setPlayers((prev) =>
              prev.map((p, idx) =>
                idx === activeIdx ? { ...p, coins: p.coins + 2 } : p,
              ),
            );
            return {
              ...curr,
              answeredIndex: optionIdx,
              isCorrect: true,
              awaitingRewardPick: true,
            };
          }
          // Handbook used: +1 coin only
          setPlayers((prev) =>
            prev.map((p, idx) =>
              idx === activeIdx ? { ...p, coins: p.coins + 1 } : p,
            ),
          );
          return {
            ...curr,
            answeredIndex: optionIdx,
            isCorrect: true,
            awaitingRewardPick: false,
          };
        }

        // Wrong or timeout: lose WRONG_QUIZ_PENALTY coins (min 0)
        playErrorSound();
        setPlayers((prev) =>
          prev.map((p, idx) =>
            idx === activeIdx
              ? { ...p, coins: Math.max(0, p.coins - WRONG_QUIZ_PENALTY) }
              : p,
          ),
        );
        return {
          ...curr,
          answeredIndex: optionIdx,
          isCorrect: false,
          awaitingRewardPick: false,
        };
      });
    },
    [activeIdx],
  );

  // 20s countdown timer for active craft village quiz
  useEffect(() => {
    if (
      !encounter ||
      encounter.kind !== 'craft' ||
      encounter.answeredIndex !== null ||
      isBotTurn
    ) {
      return;
    }

    const timer = window.setInterval(() => {
      setEncounter((curr) => {
        if (!curr || curr.kind !== 'craft' || curr.answeredIndex !== null) return curr;
        if (curr.timeLeft <= 1) {
          return { ...curr, timeLeft: 0 };
        }
        return { ...curr, timeLeft: curr.timeLeft - 1 };
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [encounter?.kind, encounter?.kind === 'craft' ? encounter.answeredIndex : null, isBotTurn]);

  // Trigger timeout when timer reaches 0
  useEffect(() => {
    if (
      encounter &&
      encounter.kind === 'craft' &&
      encounter.answeredIndex === null &&
      encounter.timeLeft === 0
    ) {
      handleAnswerQuiz(-1);
    }
  }, [encounter, handleAnswerQuiz]);

  const handleUseHandbook = () => {
    setEncounter((curr) => {
      if (!curr || curr.kind !== 'craft' || curr.answeredIndex !== null) return curr;
      return {
        ...curr,
        usedHandbook: true,
        handbookOpen: true,
        timeLeft: curr.usedHandbook ? curr.timeLeft : QUIZ_SECONDS,
      };
    });
  };

  const handleCloseHandbook = () => {
    setEncounter((curr) =>
      curr && curr.kind === 'craft' ? { ...curr, handbookOpen: false } : curr,
    );
  };

  const handlePickMarketReward = useCallback(
    (cardUid: string) => {
      const picked = takeMarketCard(cardUid);
      if (picked) {
        playCardSound();
        setPlayers((prev) =>
          prev.map((p, idx) =>
            idx === activeIdx ? { ...p, hand: [...p.hand, picked] } : p,
          ),
        );
        showToast(`${activePlayer.name} nhận thẻ ${picked.name}.`, 'success');
      }
      setEncounter(null);
      setTurnPhase('STEP3');
    },
    [activeIdx, activePlayer?.name, showToast, takeMarketCard],
  );

  const handlePickBlindBagReward = useCallback(() => {
    const picked = drawBlindCard();
    if (picked) {
      playCardSound();
      setPlayers((prev) =>
        prev.map((p, idx) =>
          idx === activeIdx ? { ...p, hand: [...p.hand, picked] } : p,
        ),
      );
      showToast(`Mở túi mù trúng thẻ ${picked.name}!`, 'success');
    } else {
      showToast('Chồng bài úp đã hết thẻ.', 'warn');
    }
    setEncounter(null);
    setTurnPhase('STEP3');
  }, [activeIdx, drawBlindCard, showToast]);

  const handleCloseCraftAfterAnswer = useCallback(() => {
    setEncounter(null);
    setTurnPhase('STEP3');
  }, []);

  // Event card resolution
  const handleResolveEventAction = useCallback(
    (payToSkipRain = false) => {
      if (!encounter || encounter.kind !== 'event') return;
      const ev = encounter.card;

      if (ev.effect === 'festival') {
        playCoinSound();
        setPlayers((prev) => prev.map((p) => ({ ...p, coins: p.coins + 1 })));
        showToast('Mùa lễ hội! Tất cả người chơi nhận +1 Ấn Hoa Sen.', 'success');
        setEncounter(null);
        setTurnPhase('STEP3');
      } else if (ev.effect === 'tour_group') {
        setEncounter(null);
        setEventChainDepth((d) => d + 1);
        setStepsRemaining(3);
        setTurnPhase('MOVING');
        showToast('Đoàn khách tham quan: đi thêm 3 ô theo hướng tự chọn!', 'info');
      } else if (ev.effect === 'mountain_rain') {
        if (payToSkipRain && activePlayer.coins >= RAIN_SKIP_COST) {
          playCoinSound();
          setPlayers((prev) =>
            prev.map((p, idx) =>
              idx === activeIdx
                ? { ...p, coins: p.coins - RAIN_SKIP_COST, skipNextTurn: false }
                : p,
            ),
          );
          showToast(`Đã trả ${RAIN_SKIP_COST} Ấn Hoa Sen thuê xe vượt đèo!`, 'info');
        } else {
          playErrorSound();
          setPlayers((prev) =>
            prev.map((p, idx) =>
              idx === activeIdx ? { ...p, skipNextTurn: true } : p,
            ),
          );
          showToast(`${activePlayer.name} sẽ tạm nghỉ ở lượt kế tiếp do mưa rừng.`, 'warn');
        }
        setEncounter(null);
        setTurnPhase('STEP3');
      } else if (ev.effect === 'artisan_gift') {
        // Fallback if market empty
        setEncounter(null);
        setTurnPhase('STEP3');
      }
    },
    [activeIdx, activePlayer?.coins, activePlayer?.name, encounter, showToast],
  );

  const handlePickEventGift = useCallback(
    (cardUid: string) => {
      const picked = takeMarketCard(cardUid);
      if (picked) {
        playCardSound();
        setPlayers((prev) =>
          prev.map((p, idx) =>
            idx === activeIdx ? { ...p, hand: [...p.hand, picked] } : p,
          ),
        );
        showToast(`Nghệ nhân tặng miễn phí thẻ ${picked.name}!`, 'success');
      }
      setEncounter(null);
      setTurnPhase('STEP3');
    },
    [activeIdx, showToast, takeMarketCard],
  );

  // Junction actions
  const handleJunctionBuyCard = useCallback(
    (cardUid: string) => {
      if (!activePlayer || activePlayer.coins < JUNCTION_CARD_COST) return;
      const picked = takeMarketCard(cardUid);
      if (picked) {
        playCoinSound();
        setPlayers((prev) =>
          prev.map((p, idx) =>
            idx === activeIdx
              ? {
                  ...p,
                  coins: p.coins - JUNCTION_CARD_COST,
                  hand: [...p.hand, picked],
                }
              : p,
          ),
        );
        showToast(
          `Đã mua thẻ ${picked.name} (-${JUNCTION_CARD_COST} Ấn Hoa Sen).`,
          'success',
        );
      }
      setEncounter(null);
      setTurnPhase('STEP3');
    },
    [activeIdx, activePlayer, showToast, takeMarketCard],
  );

  const handleJunctionSwapMission = useCallback(() => {
    if (!activePlayer) return;
    playCardSound();
    const oldMission = activePlayer.currentMission;
    const nextDeck = [...missionDeck, oldMission];
    const newMission = nextDeck.shift()!;
    setMissionDeck(nextDeck);
    setPlayers((prev) =>
      prev.map((p, idx) =>
        idx === activeIdx ? { ...p, currentMission: newMission } : p,
      ),
    );
    showToast(`${activePlayer.name} đã đổi sang Thẻ Nhiệm Vụ mới.`, 'info');
    setEncounter(null);
    setTurnPhase('STEP3');
  }, [activeIdx, activePlayer, missionDeck, showToast]);

  const handleJunctionSkip = useCallback(() => {
    setEncounter(null);
    setTurnPhase('STEP3');
  }, []);

  // Complete Mission in Step 3
  const handleCompleteMission = useCallback(() => {
    if (!activePlayer || turnPhase !== 'STEP3') return;
    if (!canFulfillMission(activePlayer.hand, activePlayer.currentMission)) return;

    playMissionFanfare();
    const { remaining } = consumeMissionCards(
      activePlayer.hand,
      activePlayer.currentMission,
    );
    const finished = activePlayer.currentMission;
    const nextCompleted = [...activePlayer.completedMissions, finished];
    const nextDeck = [...missionDeck, finished];
    const nextMission = nextDeck.shift() || finished;

    setMissionDeck(nextDeck);
    setPlayers((prev) =>
      prev.map((p, idx) =>
        idx === activeIdx
          ? {
              ...p,
              hand: remaining,
              coins: p.coins + 3,
              completedMissions: nextCompleted,
              currentMission: nextMission,
            }
          : p,
      ),
    );

    showToast(
      `🎉 ${activePlayer.name} hoàn thành "${finished.title}" (+3 Ấn Hoa Sen)!`,
      'success',
    );

    if (nextCompleted.length >= MISSIONS_TO_WIN) {
      setTurnPhase('GAME_OVER');
      setEncounter(null);
      setBonusRollPending(false);
    }
  }, [activeIdx, activePlayer, missionDeck, showToast, turnPhase]);

  // Trade handling
  const applyTrade = useCallback(
    (proposal: TradeProposal) => {
      playCardSound();
      setPlayers((prev) => {
        const fromIdx = prev.findIndex((p) => p.id === proposal.fromPlayerId);
        const toIdx = prev.findIndex((p) => p.id === proposal.toPlayerId);
        if (fromIdx === -1 || toIdx === -1) return prev;
        const fromP = prev[fromIdx];
        const toP = prev[toIdx];
        const offered = fromP.hand.find((c) => c.uid === proposal.offeredCardUid);
        const requested = toP.hand.find((c) => c.uid === proposal.requestedCardUid);
        if (!offered || !requested) return prev;

        const next = [...prev];
        next[fromIdx] = {
          ...fromP,
          coins: Math.max(0, fromP.coins - proposal.coinDelta),
          hand: [...fromP.hand.filter((c) => c.uid !== offered.uid), requested],
        };
        next[toIdx] = {
          ...toP,
          coins: Math.max(0, toP.coins + proposal.coinDelta),
          hand: [...toP.hand.filter((c) => c.uid !== requested.uid), offered],
        };
        return next;
      });
      showToast('Trao đổi thẻ thành công!', 'success');
    },
    [showToast],
  );

  const handleSubmitTrade = (proposal: TradeProposal) => {
    setTradeBuilderOpen(false);
    const targetPlayer = players.find((p) => p.id === proposal.toPlayerId);
    if (!targetPlayer) return;

    if (targetPlayer.isBot) {
      // Smart Bot evaluation
      const offered = activePlayer.hand.find((c) => c.uid === proposal.offeredCardUid);
      const requested = targetPlayer.hand.find((c) => c.uid === proposal.requestedCardUid);
      if (!offered || !requested) return;

      const botNeedsOffered = targetPlayer.currentMission.requirements.some(
        (r) => r.craftId === offered.craftId,
      );
      const botNeedsRequested = targetPlayer.currentMission.requirements.some(
        (r) => r.craftId === requested.craftId,
      );
      const score =
        (botNeedsOffered ? 2 : 0) - (botNeedsRequested ? 2 : 0) + proposal.coinDelta;

      if (score >= 0) {
        applyTrade(proposal);
      } else {
        playErrorSound();
        showToast(`${targetPlayer.name} từ chối lời đề nghị đổi thẻ.`, 'warn');
      }
      return;
    }

    setIncomingTrade(proposal);
  };

  // Start bonus roll (doubles rule — strictly once per turn)
  const handleStartBonusRoll = () => {
    if (!bonusRollPending || hasUsedBonusRoll || turnPhase !== 'STEP3') return;
    setBonusRollPending(false);
    setHasUsedBonusRoll(true);
    setTurnPhase('ROLL');
    showToast(`${activePlayer.name} dùng lượt tung thưởng!`, 'info');
  };

  // End turn & switch player
  const handleEndTurn = useCallback(() => {
    if (turnPhase !== 'STEP3') return;
    setEncounter(null);
    setTradeBuilderOpen(false);
    setRevealedMissionPlayerId(null);

    const nextIdx = (activeIdx + 1) % players.length;
    if (nextIdx === 0) setRoundNumber((r) => r + 1);

    setActiveIdx(nextIdx);
    setBonusRollPending(false);
    setHasUsedBonusRoll(false);
    setPrevNodeId(null);
    setStepsRemaining(0);
    setEventChainDepth(0);

    const nextP = players[nextIdx];
    if (nextP.skipNextTurn) {
      setPlayers((prev) =>
        prev.map((p, idx) => (idx === nextIdx ? { ...p, skipNextTurn: false } : p)),
      );
      setTurnPhase('RESOLVING');
      setEncounter({
        kind: 'skip_notice',
        reason: `${nextP.name} phải nghỉ 1 lượt do cơn mưa rừng đèo cao ở lượt trước.`,
      });
    } else {
      setTurnPhase('ROLL');
      showToast(`Đến lượt ${nextP.name}.`, 'info');
    }
  }, [activeIdx, players, showToast, turnPhase]);

  const handleAcknowledgeSkipNotice = useCallback(() => {
    setEncounter(null);
    const nextIdx = (activeIdx + 1) % players.length;
    if (nextIdx === 0) setRoundNumber((r) => r + 1);
    setActiveIdx(nextIdx);
    setTurnPhase('ROLL');
    showToast(`Đến lượt ${players[nextIdx]?.name}.`, 'info');
  }, [activeIdx, players, showToast]);

  // ---------- AUTOMATIC WALKING FOR HUMAN PLAYERS (when autoMove is ON) ----------
  useEffect(() => {
    if (
      screen !== 'play' ||
      isBotTurn ||
      isRemoteHumanTurn ||
      !autoMove ||
      turnPhase !== 'MOVING' ||
      stepsRemaining <= 0 ||
      !activePlayer
    ) {
      return;
    }

    autoWalkTimerRef.current = window.setTimeout(() => {
      const neededIds = activePlayer.currentMission.requirements.map((r) => r.craftId);
      const headingRight = headingRightMap[activePlayer.id] ?? true;
      const nextId = pickAutoNextNode(
        activePlayer.nodeId,
        prevNodeId,
        neededIds,
        headingRight,
      );
      if (nextId) handleStepToNode(nextId);
    }, WALK_STEP_MS);

    return () => {
      if (autoWalkTimerRef.current) {
        window.clearTimeout(autoWalkTimerRef.current);
        autoWalkTimerRef.current = null;
      }
    };
  }, [
    activePlayer,
    autoMove,
    handleStepToNode,
    headingRightMap,
    isBotTurn,
    isRemoteHumanTurn,
    prevNodeId,
    screen,
    stepsRemaining,
    turnPhase,
  ]);

  // ---------- AUTOMATIC TURN HANDOFF AFTER TILE ENCOUNTER (generous wait so players finish reading missions!) ----------
  useEffect(() => {
    if (
      screen !== 'play' ||
      isBotTurn ||
      isRemoteHumanTurn ||
      !autoMove ||
      turnPhase !== 'STEP3' ||
      !activePlayer ||
      tradeBuilderOpen ||
      incomingTrade ||
      quickRulesOpen ||
      roomModalOpen ||
      sidebarOpen
    ) {
      return;
    }

    autoAdvanceTimerRef.current = window.setTimeout(() => {
      if (canFulfillMission(activePlayer.hand, activePlayer.currentMission)) {
        handleCompleteMission();
      } else if (bonusRollPending && !hasUsedBonusRoll) {
        handleStartBonusRoll();
      } else {
        handleEndTurn();
      }
    }, 3600);

    return () => {
      if (autoAdvanceTimerRef.current) {
        window.clearTimeout(autoAdvanceTimerRef.current);
        autoAdvanceTimerRef.current = null;
      }
    };
  }, [
    activePlayer,
    autoMove,
    bonusRollPending,
    handleCompleteMission,
    handleEndTurn,
    hasUsedBonusRoll,
    incomingTrade,
    isBotTurn,
    isRemoteHumanTurn,
    quickRulesOpen,
    roomModalOpen,
    screen,
    sidebarOpen,
    tradeBuilderOpen,
    turnPhase,
  ]);

  // ---------- BOT AI AUTOMATION (calm readable pace so players wait & watch every turn!) ----------
  useEffect(() => {
    if (
      screen !== 'play' ||
      !isBotTurn ||
      turnPhase === 'GAME_OVER' ||
      (isOnlineRoom && !isRoomHost)
    ) {
      return;
    }
    if (botActionRef.current) {
      window.clearTimeout(botActionRef.current);
      botActionRef.current = null;
    }

    if (turnPhase === 'ROLL' && !diceRolling && !diceJustLanded) {
      botActionRef.current = window.setTimeout(() => handleRollDice(), 2200);
    } else if (turnPhase === 'MOVING' && validMoveIds.length > 0) {
      botActionRef.current = window.setTimeout(() => {
        const neededIds = activePlayer.currentMission.requirements.map((r) => r.craftId);
        const headingRight = headingRightMap[activePlayer.id] ?? true;
        const nextId = pickAutoNextNode(
          activePlayer.nodeId,
          prevNodeId,
          neededIds,
          headingRight,
        );
        if (nextId) handleStepToNode(nextId);
      }, WALK_STEP_MS);
    } else if (turnPhase === 'RESOLVING' && encounter) {
      if (encounter.kind === 'skip_notice') {
        botActionRef.current = window.setTimeout(() => handleAcknowledgeSkipNotice(), 2200);
      } else if (encounter.kind === 'craft') {
        if (encounter.awaitingRewardPick) {
          botActionRef.current = window.setTimeout(() => {
            const needed = activePlayer.currentMission.requirements.map((r) => r.craftId);
            const best = marketCards.find((c) => needed.includes(c.craftId)) || marketCards[0];
            if (best) handlePickMarketReward(best.uid);
            else handlePickBlindBagReward();
          }, 2200);
        } else if (encounter.answeredIndex === null) {
          botActionRef.current = window.setTimeout(() => {
            const correctChance = Math.random();
            if (correctChance < BOT_QUIZ_ACCURACY) {
              handleAnswerQuiz(encounter.question.correctIndex);
            } else {
              const wrongIdx = (encounter.question.correctIndex + 1) % 4;
              handleAnswerQuiz(wrongIdx);
            }
          }, 2600);
        } else {
          botActionRef.current = window.setTimeout(() => handleCloseCraftAfterAnswer(), 2800);
        }
      } else if (encounter.kind === 'event') {
        botActionRef.current = window.setTimeout(() => {
          if (encounter.card.effect === 'artisan_gift' && encounter.awaitingGiftPick) {
            const needed = activePlayer.currentMission.requirements.map((r) => r.craftId);
            const best = marketCards.find((c) => needed.includes(c.craftId)) || marketCards[0];
            if (best) handlePickEventGift(best.uid);
            else handleResolveEventAction(false);
          } else if (encounter.card.effect === 'mountain_rain') {
            handleResolveEventAction(activePlayer.coins >= RAIN_SKIP_COST);
          } else {
            handleResolveEventAction(false);
          }
        }, 2500);
      } else if (encounter.kind === 'junction') {
        botActionRef.current = window.setTimeout(() => {
          const needed = activePlayer.currentMission.requirements.map((r) => r.craftId);
          const wanted = marketCards.find((c) => needed.includes(c.craftId));
          if (activePlayer.coins >= JUNCTION_CARD_COST && wanted) {
            handleJunctionBuyCard(wanted.uid);
          } else {
            handleJunctionSkip();
          }
        }, 2000);
      }
    } else if (turnPhase === 'STEP3') {
      botActionRef.current = window.setTimeout(() => {
        if (canFulfillMission(activePlayer.hand, activePlayer.currentMission)) {
          handleCompleteMission();
        } else if (bonusRollPending && !hasUsedBonusRoll) {
          handleStartBonusRoll();
        } else {
          handleEndTurn();
        }
      }, 2400);
    }

    return () => clearBotTimer();
  }, [
    activePlayer,
    bonusRollPending,
    diceJustLanded,
    diceRolling,
    encounter,
    handleAcknowledgeSkipNotice,
    handleAnswerQuiz,
    handleCloseCraftAfterAnswer,
    handleCompleteMission,
    handleEndTurn,
    handleJunctionBuyCard,
    handleJunctionSkip,
    handlePickBlindBagReward,
    handlePickEventGift,
    handlePickMarketReward,
    handleResolveEventAction,
    handleRollDice,
    handleStepToNode,
    hasUsedBonusRoll,
    headingRightMap,
    isBotTurn,
    isOnlineRoom,
    isRoomHost,
    marketCards,
    prevNodeId,
    screen,
    turnPhase,
    validMoveIds,
  ]);

  const showDiceOverlay =
    turnPhase === 'ROLL' &&
    !encounter &&
    !tradeBuilderOpen &&
    !incomingTrade &&
    !quickRulesOpen &&
    !roomModalOpen;

  // Broadcast live match state over WebSocket when the active local turn owner acts
  const encounterSyncKey = encounter
    ? `${encounter.kind}:${encounter.kind === 'craft' ? `${encounter.answeredIndex ?? 'x'}_${encounter.awaitingRewardPick}` : encounter.kind === 'event' ? `${encounter.resolved}_${encounter.awaitingGiftPick}` : encounter.kind === 'junction' ? encounter.mode : 'skip'}`
    : 'none';

  useEffect(() => {
    if (!isOnlineRoom || screen !== 'play' || isRemoteSyncRef.current || !isLocalTurnOwner) {
      return;
    }
    if (players.length === 0) return;
    roomSocket.syncMatchState({
      regionId,
      players,
      activeIdx,
      roundNumber,
      turnPhase,
      diceValues,
      diceRolling,
      diceJustLanded,
      stepsRemaining,
      lastStepPair,
      spotlightCraftId,
      marketCards,
      collectibleDeck,
      missionDeck,
      eventDeck,
      quizDeck,
      encounter,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    isOnlineRoom,
    isLocalTurnOwner,
    screen,
    regionId,
    players,
    activeIdx,
    roundNumber,
    turnPhase,
    diceValues,
    diceRolling,
    diceJustLanded,
    stepsRemaining,
    lastStepPair,
    spotlightCraftId,
    marketCards,
    encounterSyncKey,
  ]);

  // 10-second dice turn countdown: if human player doesn't tap within 10s, auto-throw the 2 dice!
  useEffect(() => {
    if (
      screen !== 'play' ||
      !showDiceOverlay ||
      isBotTurn ||
      isRemoteHumanTurn ||
      diceRolling ||
      diceJustLanded
    ) {
      setDiceCountdown(DICE_TURN_SECONDS);
      return;
    }

    setDiceCountdown(DICE_TURN_SECONDS);
    const id = window.setInterval(() => {
      setDiceCountdown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [
    screen,
    showDiceOverlay,
    isBotTurn,
    isRemoteHumanTurn,
    diceRolling,
    diceJustLanded,
    activeIdx,
    roundNumber,
    hasUsedBonusRoll,
  ]);

  useEffect(() => {
    if (
      screen === 'play' &&
      showDiceOverlay &&
      !isBotTurn &&
      !isRemoteHumanTurn &&
      !diceRolling &&
      !diceJustLanded &&
      diceCountdown === 0
    ) {
      showToast(`Hết ${DICE_TURN_SECONDS}s! Tự động tung 2 xúc xắc cho ${activePlayer?.name}.`, 'info');
      handleRollDice();
    }
  }, [
    activePlayer?.name,
    diceCountdown,
    diceJustLanded,
    diceRolling,
    handleRollDice,
    isBotTurn,
    isRemoteHumanTurn,
    screen,
    showDiceOverlay,
    showToast,
  ]);

  const toggleMute = () => {
    const next = !soundMuted;
    setSoundMuted(next);
    setMutedState(next);
  };

  const primarySlot = slots[0] || DEFAULT_SLOTS[0];
  const roomModal = (
    <RoomLobbyModal
      open={roomModalOpen}
      onClose={() => setRoomModalOpen(false)}
      selfId={roomSocket.selfId}
      playerName={primarySlot.name.trim() || 'Nghệ nhân'}
      playerCharacterId={primarySlot.characterId}
      regionId={regionId}
      room={roomSocket.room}
      roomError={roomSocket.roomError}
      publicRooms={roomSocket.publicRooms}
      onRefreshPublicRooms={roomSocket.refreshPublicRooms}
      onCreateRoom={(isPublic) =>
        roomSocket.createRoom({
          name: primarySlot.name.trim() || 'Chủ phòng',
          characterId: primarySlot.characterId,
          regionId,
          isPublic,
          maxPlayers: 6,
        })
      }
      onJoinRoom={(code) =>
        roomSocket.joinRoom({
          code,
          name: primarySlot.name.trim() || 'Khách chơi',
          characterId: primarySlot.characterId,
        })
      }
      onQuickMatch={() =>
        roomSocket.quickMatch({
          name: primarySlot.name.trim() || 'Nghệ nhân',
          characterId: primarySlot.characterId,
          regionId,
        })
      }
      onLeaveRoom={roomSocket.leaveRoom}
      onUpdateSelf={roomSocket.updateMember}
      onSetRegion={roomSocket.setRoomRegion}
      onAddBot={roomSocket.addBotToRoom}
      onRemoveBot={roomSocket.removeBotFromRoom}
      onStartRoomMatch={handleStartRoomMatch}
      initialJoinCode={inviteRoomCode}
      onOpenQr={() => setQrModalOpen(true)}
    />
  );

  const qrModal = (
    <QrCodeModal
      open={qrModalOpen}
      onClose={() => setQrModalOpen(false)}
      roomCode={roomSocket.room?.code || null}
    />
  );

  const computeMatchEarnedPoints = () => {
    if (players.length === 0) return 0;
    const localPlayer =
      players.find((p) => p.id === roomSocket.selfId && !p.isBot) ||
      players.find((p) => !p.isBot) ||
      [...players].sort((a, b) => b.coins - a.coins)[0];
    if (!localPlayer) return 0;
    return Math.max(2, localPlayer.coins + localPlayer.completedMissions.length * 2);
  };

  const handleClaimPointsAndOpenShop = () => {
    if (!matchRewardClaimed) {
      const bonus = computeMatchEarnedPoints();
      const updated = rewardPoints + bonus;
      setRewardPoints(updated);
      saveRewardPoints(updated);
      setJustEarnedPoints(bonus);
      setMatchRewardClaimed(true);
    }
    clearBotTimer();
    setScreen('shop');
  };

  const handleRedeemPoints = (used: number) => {
    if (used <= 0) return;
    setRewardPoints((prev) => {
      const next = Math.max(0, prev - used);
      saveRewardPoints(next);
      return next;
    });
  };

  /* ---------- RENDER SCREENS 1, 2, 3 & SHOP ---------- */
  if (screen === 'shop') {
    return (
      <HeritageShopScreen
        rewardPoints={rewardPoints}
        justEarnedPoints={justEarnedPoints}
        onDismissEarnedBanner={() => setJustEarnedPoints(0)}
        onRedeemPoints={handleRedeemPoints}
        onBackHome={() => {
          setJustEarnedPoints(0);
          setScreen('home');
        }}
        onPlayAgain={() => {
          setJustEarnedPoints(0);
          startMatch();
        }}
      />
    );
  }

  if (screen === 'home') {
    return (
      <>
        <HomeScreen
          onStart={() => setScreen('rules')}
          onOpenRooms={() => setRoomModalOpen(true)}
          onOpenQr={() => setQrModalOpen(true)}
          onOpenShop={() => {
            setJustEarnedPoints(0);
            setScreen('shop');
          }}
        />
        {roomModal}
        {qrModal}
      </>
    );
  }

  if (screen === 'rules') {
    return (
      <>
        <RulesScreen
          onBack={() => setScreen('home')}
          onContinue={() => setScreen('characters')}
        />
        {roomModal}
        {qrModal}
      </>
    );
  }

  if (screen === 'characters') {
    return (
      <>
        <CharacterSetupScreen
          regionId={regionId}
          onRegionChange={setRegionId}
          playerCount={playerCount}
          onPlayerCountChange={setPlayerCount}
          slots={slots}
          onUpdateSlot={(idx, patch) => {
            setSlots((prev) =>
              prev.map((s, i) => (i === idx ? { ...s, ...patch } : s)),
            );
          }}
          onBack={() => setScreen('rules')}
          onEnterGame={startMatch}
          onOpenRooms={() => setRoomModalOpen(true)}
          activeRoomCode={roomSocket.room?.code || null}
        />
        {roomModal}
        {qrModal}
      </>
    );
  }

  /* ---------- RENDER SCREEN 4: MAIN BOARD ---------- */
  const canCompleteNow =
    turnPhase === 'STEP3' &&
    !isBotTurn &&
    Boolean(activePlayer && canFulfillMission(activePlayer.hand, activePlayer.currentMission));

  const canProposeTrade =
    (turnPhase === 'STEP3' || turnPhase === 'ROLL') &&
    !diceRolling &&
    !diceJustLanded &&
    !isBotTurn &&
    Boolean(activePlayer && activePlayer.hand.length > 0) &&
    opponentsList.some((o) => o.hand.length > 0);

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-[#0D1827] text-[#F4EFE4]">
      {/* Subtle deep-navy ambient village backdrop */}
      <img
        src={ASSETS.courtyard}
        alt=""
        aria-hidden="true"
        className="fixed inset-0 w-full h-full object-cover opacity-20 pointer-events-none select-none blur-[3px] scale-105"
      />
      <div className="fixed inset-0 bg-gradient-to-b from-[#0A1522]/85 via-[#0F1E30]/78 to-[#09121E]/92 pointer-events-none" />

      <div className="relative z-10 max-w-none w-full mx-auto px-2 md:px-3 py-1.5 flex flex-col gap-2 min-h-screen">
        {/* TOP HEADER & CHỢ DI SẢN BAR */}
        <header className="glass-panel rounded-xl px-3 md:px-4 py-1.5 flex flex-wrap lg:flex-nowrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 shrink-0">
            <h1 className="font-display text-base md:text-lg font-black text-[#FFE066] whitespace-nowrap tracking-wide">
              MIỀN DUY SẢN
            </h1>
            {/* Live 4-region map switcher */}
            <div className="hidden sm:inline-flex items-center p-0.5 rounded-md bg-[#0E1B2B] border border-[#DFB659]/30">
              {REGION_LIST.map((reg) => (
                <button
                  key={reg.id}
                  type="button"
                  onClick={() => {
                    setRegionId(reg.id);
                    const regionalExtra = reg.extraQuestions || [];
                    setQuizDeck(shuffle([...regionalExtra, ...QUIZ_QUESTIONS]));
                    showToast(`Đã chuyển bản đồ sang ${reg.label}.`, 'info');
                  }}
                  className={`px-2 py-0.5 text-[10px] font-semibold rounded cursor-pointer transition-colors whitespace-nowrap ${
                    regionId === reg.id
                      ? 'bg-[#DFB659] text-[#0D1827]'
                      : 'text-[#B8C4D4] hover:text-[#F4EFE4]'
                  }`}
                >
                  {reg.shortLabel}
                </button>
              ))}
            </div>
            <span className="text-xs font-medium text-[#B8C4D4] whitespace-nowrap font-mono tabular-nums">
              Vòng {roundNumber}
            </span>
          </div>

          <div className="flex items-center gap-2.5 overflow-x-auto max-w-full">
            <span className="text-[11px] font-semibold text-[#84D2AC] whitespace-nowrap hidden sm:inline">
              Chợ Di Sản:
            </span>
            <div className="flex items-center gap-2">
              {marketCards.map((c) => (
                <CraftCardArt key={c.uid} craftId={c.craftId} regionId={regionId} compact />
              ))}
              <div
                className="w-[74px] h-[64px] rounded-lg border border-[#DFB659]/55 bg-[#1B314C] text-[#F4EFE4] flex flex-col items-center justify-center shrink-0 shadow-sm"
                title="Chồng bài Bộ Sưu Tập úp (Túi mù)"
              >
                <Gift className="w-4 h-4 text-[#F3DC99]" />
                <span className="text-[10px] font-semibold mt-0.5 leading-none">Túi mù</span>
                <span className="text-[10px] font-mono tabular-nums text-[#B8C4D4]">
                  {collectibleDeck.length} lá
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0 ml-auto">
            <div className="hidden xl:flex items-center gap-2 text-[11px] font-mono tabular-nums pr-2 border-r border-[#DFB659]/25">
              <span className="text-[#F498A8] font-bold" title="Bộ thẻ câu hỏi">
                Hỏi {quizDeck.length}
              </span>
              <span className="text-[#98C2EC] font-bold" title="Bộ thẻ sự kiện Hoa Sen">
                Sen {eventDeck.length}
              </span>
              <span className="text-[#F3DC99] font-bold" title="Bộ thẻ nhiệm vụ">
                NV {missionDeck.length}
              </span>
            </div>

            <button
              type="button"
              onClick={() => setRoomModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#162C47] hover:bg-[#1F3B5E] border border-[#58B6FF]/50 text-[#A5D8FF] text-xs font-bold transition-colors cursor-pointer shrink-0"
              title="Phòng nhóm có mã / Ghép trận"
            >
              <Users className="w-3.5 h-3.5" />
              <span className="hidden sm:inline font-mono">
                {roomSocket.room ? roomSocket.room.code : 'Phòng / Mã'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setQrModalOpen(true)}
              className="inline-flex items-center justify-center p-1.5 rounded-lg bg-[#162C47] hover:bg-[#1F3B5E] border border-[#FFE066]/55 text-[#FFE066] transition-colors cursor-pointer shrink-0"
              title={roomSocket.room ? `Mã QR phòng ${roomSocket.room.code}` : 'Hiện mã QR trò chơi'}
              aria-label="Mã QR"
            >
              <QrCode className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => {
                setJustEarnedPoints(0);
                setScreen('shop');
              }}
              className="inline-flex items-center justify-center p-1.5 rounded-lg bg-[#162C47] hover:bg-[#1F3B5E] border border-[#DFB659]/50 text-[#F3DC99] transition-colors cursor-pointer shrink-0"
              title="Gian hàng sản phẩm làng nghề"
              aria-label="Gian hàng"
            >
              <ShoppingBag className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setSidebarOpen((open) => !open)}
              className={`relative inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-bold transition-colors cursor-pointer shrink-0 ${
                sidebarOpen
                  ? 'bg-[#FFE066] border-[#FFF5C0] text-[#0D1827]'
                  : 'bg-[#1B314C] hover:bg-[#244061] border-[#DFB659]/55 text-[#F3DC99]'
              }`}
              title={sidebarOpen ? 'Thu gọn bảng nhiệm vụ' : 'Mở bảng nhiệm vụ & đổi thẻ'}
            >
              {sidebarOpen ? (
                <PanelRightClose className="w-3.5 h-3.5" />
              ) : (
                <PanelRightOpen className="w-3.5 h-3.5" />
              )}
              <span className="hidden md:inline">Nhiệm vụ &amp; Đổi thẻ</span>
              {canCompleteNow && !sidebarOpen && (
                <span className="w-2 h-2 rounded-full bg-[#3DF5B8] ring-2 ring-[#0D1827] animate-pulse" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setQuickRulesOpen(true)}
              className="p-2 rounded-lg hover:bg-[#DFB659]/18 text-[#F4EFE4] transition-colors cursor-pointer"
              title="Xem nhanh luật chơi"
              aria-label="Luật chơi"
            >
              <BookOpen className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={toggleMute}
              className="p-2 rounded-lg hover:bg-[#DFB659]/18 text-[#F4EFE4] transition-colors cursor-pointer"
              title={soundMuted ? 'Bật âm thanh' : 'Tắt âm thanh'}
              aria-label={soundMuted ? 'Bật âm thanh' : 'Tắt âm thanh'}
            >
              {soundMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={startMatch}
              className="p-2 rounded-lg hover:bg-[#DFB659]/18 text-[#F4EFE4] transition-colors cursor-pointer"
              title="Ván mới"
              aria-label="Ván mới"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                clearBotTimer();
                setScreen('home');
              }}
              className="p-2 rounded-lg hover:bg-[#DFB659]/18 text-[#F4EFE4] transition-colors cursor-pointer"
              title="Trang chủ"
              aria-label="Trang chủ"
            >
              <Home className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* MAIN FULL-VIEWPORT PLAY AREA */}
        <div className="flex-1 flex flex-col gap-2 min-w-0 relative">
          <div className="flex flex-col gap-1.5 min-w-0 w-full">
            <VillageBoard
              regionId={regionId}
              players={players}
              activePlayerId={activePlayer?.id || ''}
              validMoveIds={autoMove || isRemoteHumanTurn ? [] : validMoveIds}
              onSelectNode={handleStepToNode}
              stepsRemaining={stepsRemaining}
              lastStepPair={lastStepPair}
              showDiceOverlay={showDiceOverlay}
              diceTurnKey={`${activePlayer?.id || 'none'}_${roundNumber}_${hasUsedBonusRoll ? 'b' : 'a'}`}
              diceValues={diceValues}
              diceRolling={diceRolling}
              diceJustLanded={diceJustLanded}
              diceCountdown={diceCountdown}
              diceThemes={diceThemes}
              onCycleDiceThemes={handleCycleDiceThemes}
              onRollDice={handleRollDice}
              isBotTurn={isBotTurn || isRemoteHumanTurn}
              bonusRollNotice={hasUsedBonusRoll && turnPhase === 'ROLL'}
              isWalking={turnPhase === 'MOVING' && stepsRemaining > 0}
              spotlightCraftId={spotlightCraftId}
            />

            <div className="min-h-[34px] flex items-center justify-between gap-3 px-0.5">
              {toast ? (
                <div
                  className={`glass-panel rounded-lg px-4 py-2 text-xs md:text-sm font-medium fade-in-up ${
                    toast.tone === 'success'
                      ? 'text-[#84D2AC] border-[#6CC49B]/45'
                      : toast.tone === 'warn'
                        ? 'text-[#F498A8] border-[#D87A90]/45'
                        : 'text-[#F4EFE4]'
                  }`}
                >
                  {toast.text}
                </div>
              ) : (
                <div className="glass-panel-soft rounded-lg px-4 py-2 text-xs text-[#CBD5E2]">
                  {turnPhase === 'ROLL' &&
                    `Lượt của ${activePlayer?.name}: chạm vào xúc xắc 3D để bắt đầu di chuyển.`}
                  {turnPhase === 'MOVING' &&
                    `Nhân vật đang bước đi — còn ${stepsRemaining} bước.`}
                  {turnPhase === 'RESOLVING' && 'Đang giải quyết ô dừng chân...'}
                  {turnPhase === 'STEP3' &&
                    `Hoàn thành lượt và chuẩn bị chuyển sang người chơi tiếp theo.`}
                </div>
              )}

              <div className="hidden md:flex items-center gap-2 text-xs text-[#CBD5E2] shrink-0">
                <Flag className="w-3.5 h-3.5 text-[#DFB659]" />
                <span>Mục tiêu: {MISSIONS_TO_WIN} nhiệm vụ</span>
              </div>
            </div>
          </div>

          {/* Collapsible right mission/dice/trade drawer so the map dominates the viewport */}
          {sidebarOpen && (
            <div className="fixed inset-0 z-40 flex justify-end pointer-events-none">
              <div
                className="fixed inset-0 bg-[#050B14]/45 backdrop-blur-[1px] pointer-events-auto lg:bg-transparent lg:backdrop-blur-none"
                onClick={() => setSidebarOpen(false)}
                aria-hidden="true"
              />
              <aside className="relative z-10 pointer-events-auto w-full max-w-[330px] h-full overflow-y-auto bg-[#0C1726]/96 border-l-2 border-[#DFB659]/55 shadow-[-16px_0_48px_rgba(0,0,0,0.65)] p-3.5 flex flex-col gap-3 fade-in-up">
                <div className="flex items-center justify-between pb-2 border-b border-[#DFB659]/25">
                  <span className="font-display text-base font-bold text-[#FFE066]">
                    Bảng Điều Khiển &amp; Nhiệm Vụ
                  </span>
                  <button
                    type="button"
                    onClick={() => setSidebarOpen(false)}
                    className="p-1.5 rounded-lg hover:bg-white/10 text-[#CBD5E2] hover:text-white cursor-pointer"
                    aria-label="Đóng bảng"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Turn & 3D Dice Control Card */}
                <section className="glass-panel rounded-xl p-3.5 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#DFB659] truncate">
                      Lượt · {activePlayer?.name}
                    </span>
                    <div className="inline-flex items-center p-0.5 rounded-md bg-[#0E1B2B] border border-[#DFB659]/25 shrink-0">
                      <button
                        type="button"
                        onClick={() => setAutoMove(true)}
                        className={`px-2 py-0.5 text-[10px] font-semibold rounded cursor-pointer transition-colors ${
                          autoMove ? 'bg-[#DFB659] text-[#0D1827]' : 'text-[#B8C4D4]'
                        }`}
                      >
                        Tự động
                      </button>
                      <button
                        type="button"
                        onClick={() => setAutoMove(false)}
                        className={`px-2 py-0.5 text-[10px] font-semibold rounded cursor-pointer transition-colors ${
                          !autoMove ? 'bg-[#DFB659] text-[#0D1827]' : 'text-[#B8C4D4]'
                        }`}
                      >
                        Chọn nhánh
                      </button>
                    </div>
                  </div>

                  <Dice3D
                    values={diceValues}
                    rolling={diceRolling}
                    size="sm"
                    themes={diceThemes}
                    onClick={
                      turnPhase === 'ROLL' && !isBotTurn && !isRemoteHumanTurn
                        ? handleRollDice
                        : undefined
                    }
                    disabled={
                      turnPhase !== 'ROLL' || isBotTurn || isRemoteHumanTurn || diceJustLanded
                    }
                  />

                  {turnPhase === 'ROLL' && (
                <div className="flex flex-col gap-2">
                  <button
                    type="button"
                    disabled={diceRolling || diceJustLanded || isBotTurn || isRemoteHumanTurn}
                    onClick={handleRollDice}
                    className="w-full py-2 px-4 rounded-lg bg-[#DFB659] hover:bg-[#EACA7A] disabled:opacity-50 text-[#0D1827] font-bold text-xs shadow transition-all inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Dices className="w-3.5 h-3.5" />
                    <span>
                      {diceRolling
                        ? 'Đang tung...'
                        : diceJustLanded
                          ? `Ra ${diceValues[0] + diceValues[1]} bước!`
                          : 'Ấn tung xúc xắc'}
                    </span>
                  </button>
                  {canProposeTrade && (
                    <button
                      type="button"
                      onClick={() => setTradeBuilderOpen(true)}
                      className="w-full py-1.5 px-3 rounded-lg border border-[#DFB659]/35 bg-[#1B3049] hover:bg-[#243E5C] text-[#F4EFE4] text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <ArrowLeftRight className="w-3.5 h-3.5" />
                      <span>Đề nghị đổi thẻ</span>
                    </button>
                  )}
                </div>
              )}

              {turnPhase === 'MOVING' && (
                <div className="text-center py-2 rounded-lg bg-[#0E1B2B] border border-[#DFB659]/25 text-xs font-semibold text-[#F3DC99]">
                  {autoMove
                    ? `Đang tự di chuyển (${stepsRemaining} bước)...`
                    : `Chọn ô sáng vàng (${stepsRemaining} bước còn lại)`}
                </div>
              )}

              {turnPhase === 'STEP3' && (
                <div className="flex flex-col gap-2">
                  {autoMove && !isBotTurn ? (
                    <div className="text-center py-2 rounded-lg bg-[#0E1B2B] border border-[#DFB659]/25 text-xs font-medium text-[#CBD5E2]">
                      Đang tự chuyển lượt...
                    </div>
                  ) : (
                    <>
                      {bonusRollPending && !hasUsedBonusRoll && !isBotTurn && !isRemoteHumanTurn && (
                        <button
                          type="button"
                          onClick={handleStartBonusRoll}
                          className="w-full py-2.5 px-4 rounded-lg bg-[#DFB659] hover:bg-[#EACA7A] text-[#0D1827] font-bold text-sm shadow transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
                        >
                          <Dices className="w-4 h-4" />
                          <span>Tung thêm lượt thưởng</span>
                        </button>
                      )}

                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          disabled={!canProposeTrade || isRemoteHumanTurn}
                          onClick={() => setTradeBuilderOpen(true)}
                          className="py-2 px-3 rounded-lg border border-[#DFB659]/35 bg-[#1B3049] hover:bg-[#243E5C] disabled:opacity-45 text-[#F4EFE4] text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <ArrowLeftRight className="w-3.5 h-3.5" />
                          <span>Đổi thẻ</span>
                        </button>
                        <button
                          type="button"
                          disabled={isBotTurn || isRemoteHumanTurn}
                          onClick={handleEndTurn}
                          className="py-2 px-3 rounded-lg bg-[#DFB659] hover:bg-[#EACA7A] disabled:opacity-45 text-[#0D1827] text-xs font-bold cursor-pointer"
                        >
                          Hết lượt
                        </button>
                      </div>
                    </>
                  )}
                </div>
              )}
            </section>

            {/* Active Player detailed card + compact roster for remaining players (up to 6!) */}
            {activePlayer && (
              <PlayerPanel
                regionId={regionId}
                player={activePlayer}
                isActive={turnPhase !== 'GAME_OVER'}
                isPvpMode={isPvpMode}
                missionRevealed={revealedMissionPlayerId === activePlayer.id}
                onToggleMissionReveal={() =>
                  setRevealedMissionPlayerId((curr) =>
                    curr === activePlayer.id ? null : activePlayer.id,
                  )
                }
                canCompleteMission={canCompleteNow}
                onCompleteMission={handleCompleteMission}
              />
            )}

            {opponentsList.length > 0 && (
              <div className="space-y-1.5">
                <p className="text-[11px] font-semibold text-[#DFB659] px-1">
                  Các nghệ nhân khác ({opponentsList.length})
                </p>
                <div className="grid grid-cols-1 gap-1.5 max-h-[260px] overflow-y-auto pr-0.5">
                  {opponentsList.map((p) => (
                    <PlayerPanel
                      key={p.id}
                      regionId={regionId}
                      player={p}
                      isActive={false}
                      isPvpMode={isPvpMode}
                      compact={players.length > 2}
                      missionRevealed={revealedMissionPlayerId === p.id}
                      onToggleMissionReveal={() =>
                        setRevealedMissionPlayerId((curr) => (curr === p.id ? null : p.id))
                      }
                      canCompleteMission={false}
                      onCompleteMission={handleCompleteMission}
                    />
                  ))}
                </div>
              </div>
            )}
              </aside>
            </div>
          )}
        </div>
      </div>

      {/* Encounter Modals */}
      {activePlayer && (
        <EncounterModals
          regionId={regionId}
          encounter={encounter}
          activePlayerCoins={activePlayer.coins}
          activePlayerMission={activePlayer.currentMission}
          marketCards={marketCards}
          blindDeckCount={collectibleDeck.length}
          isBotTurn={isBotTurn || isRemoteHumanTurn}
          onUseHandbook={handleUseHandbook}
          onCloseHandbook={handleCloseHandbook}
          onAnswerQuiz={handleAnswerQuiz}
          onPickMarketReward={handlePickMarketReward}
          onPickBlindBagReward={handlePickBlindBagReward}
          onCloseCraftAfterAnswer={handleCloseCraftAfterAnswer}
          onResolveEventAction={handleResolveEventAction}
          onPickEventGift={handlePickEventGift}
          onJunctionChooseBuy={() =>
            setEncounter((curr) =>
              curr && curr.kind === 'junction' ? { ...curr, mode: 'buy_card' } : curr,
            )
          }
          onJunctionBuyCard={handleJunctionBuyCard}
          onJunctionSwapMission={handleJunctionSwapMission}
          onJunctionSkip={handleJunctionSkip}
          onAcknowledgeSkipNotice={handleAcknowledgeSkipNotice}
        />
      )}

      {/* Trade Builder Modal */}
      {tradeBuilderOpen && activePlayer && opponentsList.length > 0 && (
        <TradeBuilderModal
          regionId={regionId}
          proposer={activePlayer}
          opponents={opponentsList}
          onClose={() => setTradeBuilderOpen(false)}
          onSubmit={handleSubmitTrade}
        />
      )}

      {/* Incoming Trade Review Modal (2P Hotseat) */}
      {incomingTrade && (
        <TradeReviewModal
          regionId={regionId}
          proposal={incomingTrade}
          proposer={players.find((p) => p.id === incomingTrade.fromPlayerId)!}
          opponent={players.find((p) => p.id === incomingTrade.toPlayerId)!}
          onAccept={() => {
            applyTrade(incomingTrade);
            setIncomingTrade(null);
          }}
          onReject={() => {
            playErrorSound();
            showToast('Lời đề nghị đổi thẻ đã bị từ chối.', 'warn');
            setIncomingTrade(null);
          }}
        />
      )}

      {/* Quick Rules Drawer */}
      {quickRulesOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#060C14]/78 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl border border-[#DFB659]/45 bg-[#142336] text-[#F4EFE4] p-6 shadow-2xl space-y-4 fade-in-up">
            <div className="flex items-center justify-between pb-2 border-b border-[#DFB659]/25">
              <h3 className="font-display text-xl font-bold text-[#F4EFE4]">
                Tóm tắt luật chơi
              </h3>
              <button
                type="button"
                onClick={() => setQuickRulesOpen(false)}
                className="p-1 text-[#B8C4D4] hover:text-white cursor-pointer"
                aria-label="Đóng"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <ul className="space-y-2.5 text-sm text-[#CBD5E2] leading-relaxed">
              <li>
                <strong className="text-[#FFE066]">1. Nhân vật 360° &amp; Phòng nhóm:</strong> 15 nghệ nhân 3D quay 360° — mỗi người chọn và đổi tên trong {CHAR_SELECT_SECONDS}s. Có thể tạo phòng nhóm lấy mã 6 ký tự hoặc ghép phòng công khai!
              </li>
              <li>
                <strong className="text-[#7BD3FF]">2. Xúc xắc đôi &amp; Di chuyển:</strong> 2 xúc xắc 3D cỡ lớn đa sắc (Ngà Vàng, Ngọc Bích, Sơn Mài, Men Lam) hiện cùng lúc, hết {DICE_TURN_SECONDS}s tự tung. Nhân vật bước đi chậm rãi rõ từng bước qua 10 làng nghề mỗi miền.
              </li>
              <li>
                <strong className="text-[#FF85A1]">3. Ô Làng Nghề (Câu hỏi thực tế):</strong> Trả lời câu hỏi đặc trưng từng miền trong {QUIZ_SECONDS}s (23 câu hỏi chính gốc Bắc – Trung – Đông Nam – Tây Nam). Đúng +2 Ấn &amp; 1 Thẻ; mở Sổ tay +1 Ấn; sai trừ {WRONG_QUIZ_PENALTY} Ấn.
              </li>
              <li>
                <strong className="text-[#3DF5B8]">4. Sự Kiện &amp; Giao Thoa:</strong> Lễ hội (+1 Ấn tất cả), đi thêm 3 bước, mưa rừng (trả {RAIN_SKIP_COST} Ấn thuê xe) hoặc quà nghệ nhân. Trạm Giao Thoa mua thẻ ({JUNCTION_CARD_COST} Ấn) hoặc đổi nhiệm vụ.
              </li>
              <li>
                <strong className="text-[#F3DC99]">5. Chặng đua ~10+ phút:</strong> 28 nhiệm vụ khó (3–5 thẻ di sản). Hoàn thành {MISSIONS_TO_WIN} nhiệm vụ trước kết thúc ván; nhiều Ấn Hoa Sen nhất vô địch!
              </li>
            </ul>
            <div className="flex justify-end items-center gap-2 pt-1">
              <BrassCoin size="sm" />
              <span className="text-xs text-[#B8C4D4] mr-auto">Ấn Hoa Sen là đơn vị tính điểm</span>
              <button
                type="button"
                onClick={() => setQuickRulesOpen(false)}
                className="px-5 py-2 rounded-lg bg-[#DFB659] hover:bg-[#EACA7A] text-[#0D1827] text-sm font-bold cursor-pointer"
              >
                Đã hiểu
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Room Lobby Modal (Create / Join by Code / Matchmaking) */}
      {roomModal}

      {/* QR Code Modal (Game Link / Active Room Invite) */}
      {qrModal}

      {/* Victory Modal */}
      {turnPhase === 'GAME_OVER' && players.length > 0 && (
        <VictoryModal
          players={players}
          earnedPoints={computeMatchEarnedPoints()}
          rewardClaimed={matchRewardClaimed}
          onClaimPointsAndShop={handleClaimPointsAndOpenShop}
          onPlayAgain={startMatch}
          onBackHome={() => {
            clearBotTimer();
            setScreen('home');
          }}
        />
      )}
    </div>
  );
}
