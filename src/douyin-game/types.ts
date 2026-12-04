import { BattleResult, GachaRecord, GameState } from '../data/types';
import { SnatchTarget } from '../engine/treasure';
import { DouyinTab } from './uiPrimitives';

export type HomeModalType =
  | null
  | 'codex'
  | 'feed'
  | 'activity'
  | 'sevenDay'
  | 'mansion'
  | 'stele'
  | 'inherit';

export interface ActiveBattleState {
  title: string;
  result: BattleResult;
  loot: string[];
  eventIdx: number;
  speed: 1 | 2;
  finished: boolean;
  lastTick: number;
}

export interface TapEffectState {
  id: string;
  x: number;
  y: number;
  startTime: number;
}

export interface DouyinAppContext {
  state: GameState;
  setState: (updater: GameState | ((prev: GameState) => GameState)) => void;
  tab: DouyinTab;
  navigate: (
    tab: DouyinTab,
    opts?: {
      treasureSubTab?: 'snatch' | 'arena';
      shopSubTab?: 'gacha' | 'items';
      lineupSlot?: number;
    }
  ) => void;
  showToast: (msg: string) => void;
  resetSave: () => void;

  scrollY: number;
  setScrollY: (y: number) => void;
  setMaxScrollY: (max: number) => void;

  homeScrollOffset: 0 | 1;
  setHomeScrollOffset: (offset: 0 | 1) => void;
  homeModal: HomeModalType;
  setHomeModal: (m: HomeModalType) => void;
  ringAngle: number;
  rotateRingStep: (deltaDeg: number) => void;
  rotateStationToFront: (baseAngle: number) => void;
  pressedHitId: string | null;
  tapEffect: TapEffectState | null;
  triggerTapEffect: (id: string, x: number, y: number) => void;

  lineupSlot: number;
  setLineupSlot: (slot: number) => void;
  lineupModal: null | 'swap' | 'growth';
  setLineupModal: (m: null | 'swap' | 'growth') => void;

  bagSubTab: 'items' | 'fragments' | 'equips';
  setBagSubTab: (t: 'items' | 'fragments' | 'equips') => void;

  campaignChapter: number;
  setCampaignChapter: (c: number) => void;

  treasureSubTab: 'snatch' | 'arena';
  setTreasureSubTab: (t: 'snatch' | 'arena') => void;
  snatchPicker: { treasureId: string; fragIdx: number; targets: SnatchTarget[] } | null;
  setSnatchPicker: (p: { treasureId: string; fragIdx: number; targets: SnatchTarget[] } | null) => void;

  shopSubTab: 'gacha' | 'items';
  setShopSubTab: (t: 'gacha' | 'items') => void;
  gachaResults: GachaRecord[] | null;
  setGachaResults: (r: GachaRecord[] | null) => void;

  activeBattle: ActiveBattleState | null;
  setActiveBattle: (b: ActiveBattleState | null) => void;
  startBattle: (title: string, result: BattleResult, loot: string[]) => void;
}
