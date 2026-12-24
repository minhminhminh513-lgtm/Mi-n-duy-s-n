export type ScreenId = 'home' | 'rules' | 'characters' | 'play' | 'shop';

export type GameMode = 'pvp' | 'bot';

export type NodeType = 'craft' | 'event' | 'junction';

export type RegionId = 'bac' | 'trung' | 'nam' | 'tay';

export type CraftVillageId =
  | 'bat_trang'
  | 'van_phuc'
  | 'dong_ho'
  | 'non_chuong'
  | 'ngu_xa'
  | 'phu_vinh'
  | 'hang_trong'
  | 'chu_dau'
  | 'tan_cuong'
  | 'dinh_cong';

export type TurnPhase =
  | 'ROLL'
  | 'MOVING'
  | 'RESOLVING'
  | 'STEP3'
  | 'GAME_OVER';

export interface CharacterPreset {
  id: string;
  name: string;
  role: string;
  heldItem: string;
  bio: string;
  accentColor: string;
  ringClass: string;
  /** CSS background-position fallback */
  portraitPos: string;
}

export interface PlayerSlotConfig {
  id: string;
  name: string;
  isBot: boolean;
  characterId: string;
}

export interface BoardNode {
  id: string;
  label: string;
  shortLabel: string;
  type: NodeType;
  craftId?: CraftVillageId;
  x: number; // % left on 16:9 aerial map
  y: number; // % top on 16:9 aerial map
  neighbors: string[];
  isStart?: boolean;
  isFinish?: boolean;
  isCenter?: boolean;
}

export interface CraftInfo {
  id: CraftVillageId;
  name: string;
  province: string;
  artisanName: string;
  artisanTitle: string;
  artisanSceneKey: 'pottery' | 'silk' | 'courtyard' | 'gate' | 'southernCraft';
  productName: string;
  shortDesc: string;
  color: string;
  cropStyle: {
    imageKey:
      | 'pottery'
      | 'silk'
      | 'courtyard'
      | 'gate'
      | 'aerial'
      | 'aerialTrung'
      | 'aerialNam'
      | 'aerialTay'
      | 'southernCraft';
    objectPosition: string;
  };
}

export interface CollectibleCard {
  uid: string;
  craftId: CraftVillageId;
  name: string;
  villageName: string;
  originNote: string;
}

export interface QuizQuestion {
  id: string;
  craftId: CraftVillageId;
  villageName: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
  handbookTitle: string;
  handbookExcerpt: string;
}

export type EventEffectType = 'festival' | 'tour_group' | 'mountain_rain' | 'artisan_gift';

export interface EventCard {
  id: string;
  title: string;
  effect: EventEffectType;
  description: string;
  flavorText: string;
}

export interface MissionCard {
  id: string;
  title: string;
  story: string;
  requirements: { craftId: CraftVillageId; count: number }[];
}

export interface PlayerState {
  id: string;
  name: string;
  isBot: boolean;
  characterId: string;
  nodeId: string;
  coins: number;
  hand: CollectibleCard[];
  currentMission: MissionCard;
  completedMissions: MissionCard[];
  skipNextTurn: boolean;
}

export interface TradeProposal {
  fromPlayerId: string;
  toPlayerId: string;
  offeredCardUid: string;
  requestedCardUid: string;
  /** Positive means proposer pays opponent coins; negative means proposer asks coins */
  coinDelta: number;
}

export type ActiveEncounter =
  | {
      kind: 'craft';
      nodeId: string;
      craftId: CraftVillageId;
      question: QuizQuestion;
      timeLeft: number;
      usedHandbook: boolean;
      handbookOpen: boolean;
      answeredIndex: number | null;
      isCorrect: boolean | null;
      awaitingRewardPick: boolean;
    }
  | {
      kind: 'event';
      nodeId: string;
      card: EventCard;
      chainDepth: number;
      awaitingGiftPick: boolean;
      resolved: boolean;
    }
  | {
      kind: 'junction';
      nodeId: string;
      mode: 'choose' | 'buy_card';
    }
  | {
      kind: 'skip_notice';
      reason: string;
    };

export interface ToastNotice {
  id: number;
  text: string;
  tone: 'info' | 'success' | 'warn';
}

export interface RoomMember {
  id: string;
  name: string;
  characterId: string;
  isBot: boolean;
  ready: boolean;
  isHost: boolean;
  connected: boolean;
}

export interface RoomSnapshot {
  code: string;
  isPublic: boolean;
  regionId: RegionId;
  maxPlayers: number;
  status: 'lobby' | 'playing';
  members: RoomMember[];
  hostId: string;
  createdAt: number;
}

export interface PublicRoomSummary {
  code: string;
  regionId: RegionId;
  playerCount: number;
  maxPlayers: number;
  hostName: string;
}

export interface MatchSyncSnapshot {
  regionId: RegionId;
  players: PlayerState[];
  activeIdx: number;
  roundNumber: number;
  turnPhase: TurnPhase;
  diceValues: [number, number];
  diceRolling: boolean;
  diceJustLanded: boolean;
  stepsRemaining: number;
  lastStepPair: [string, string] | null;
  spotlightCraftId: CraftVillageId | null;
  marketCards: CollectibleCard[];
  collectibleDeck: CollectibleCard[];
  missionDeck: MissionCard[];
  eventDeck: EventCard[];
  quizDeck: QuizQuestion[];
  encounter: ActiveEncounter | null;
}

