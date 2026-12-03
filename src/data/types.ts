export type Element = 'fire' | 'wind' | 'lightning' | 'earth' | 'water';

export type VillageId = 'leaf' | 'sand' | 'cloud' | 'mist' | 'stone';

export type Rarity = 3 | 4 | 5;

export type EquipSlot = 'weapon' | 'armor' | 'scroll' | 'accessory';

export type VfxStyle =
  | 'fireball'
  | 'rasen_vortex'
  | 'lightning_slash'
  | 'sand_burial'
  | 'crimson_genjutsu'
  | 'water_dragon'
  | 'earth_shatter'
  | 'cherry_heal'
  | 'shadow_blade'
  | 'gravity_crush';

export type TargetMode = 'single' | 'aoe' | 'heal_self' | 'buff_self';

export interface SkillTemplate {
  id: string;
  name: string;
  description: string;
  vfx: VfxStyle;
  targetMode: TargetMode;
  baseTriggerRate: number; // e.g., 0.28 = 28%
  powerMultiplier: number; // e.g., 1.85 = 185% ATK/Chakra damage
  healRatio?: number; // % of maxHP healed if heal_self
  buffAtkRatio?: number; // % ATK buff if buff_self
  splashRatio?: number; // % splash to bench if aoe
  color: string;
}

export interface NinjaTemplate {
  id: string;
  name: string;
  title: string;
  rarity: Rarity;
  element: Element;
  village: VillageId;
  role: '攻击' | '防御' | '平衡' | '医疗';
  portrait: string; // e.g., /assets/cards/flame_fox.png
  baseAtk: number;
  baseDef: number;
  baseHp: number;
  baseChakra: number;
  atkGrowth: number;
  defGrowth: number;
  hpGrowth: number;
  chakraGrowth: number;
  skillId: string;
  bondIds: string[];
  fragmentsNeeded: number;
  bio: string;
}

export interface NinjaInstance {
  uid: string;
  templateId: string;
  level: number; // 1..50
  exp: number;
  reincarnation: number; // 0..5
  equips: Partial<Record<EquipSlot, string>>; // equipment instance uids
  locked?: boolean;
}

export interface BondTemplate {
  id: string;
  name: string;
  description: string;
  type: 'ninja' | 'equipment';
  requiredNinjaIds?: string[]; // other ninjas needed in lineup (or self+others)
  ownerNinjaId?: string; // for equipment bond or specific anchor
  requiredEquipId?: string;
  atkBonusPct: number;
  defBonusPct: number;
  hpBonusPct: number;
  chakraBonusPct: number;
}

export interface EquipmentTemplate {
  id: string;
  name: string;
  slot: EquipSlot;
  rarity: Rarity;
  baseAtk: number;
  baseDef: number;
  baseHp: number;
  baseChakra: number;
  growthAtk: number;
  growthDef: number;
  growthHp: number;
  growthChakra: number;
  description: string;
}

export interface EquipmentInstance {
  uid: string;
  templateId: string;
  level: number; // 1..50
}

export interface TreasureTemplate {
  id: string;
  name: string;
  subtitle: string;
  rarity: Rarity;
  fragmentCount: number; // 4 fragments
  bonusType: 'atk_pct' | 'def_pct' | 'hp_pct' | 'chakra_pct' | 'trigger_pct' | 'merit_pct';
  bonusValue: number; // e.g., 12 means +12%
  bonusLabel: string;
  color: string;
}

export interface StageTemplate {
  id: string;
  chapterId: number;
  index: number;
  name: string;
  isBoss: boolean;
  staminaCost: number;
  recommendedPower: number;
  enemyName: string;
  enemySquad: Array<{
    templateId: string;
    level: number;
    reincarnation: number;
  }>;
  rewards: {
    silver: number;
    playerExp: number;
    pills: number;
    dropNinjaId?: string;
    dropNinjaChance?: number;
    dropEquipId?: string;
    dropEquipChance?: number;
    reincarnationDan?: number;
  };
}

export interface ChapterTemplate {
  id: number;
  name: string;
  subtitle: string;
  stages: StageTemplate[];
  starChestTargets: [number, number, number];
  starChestRewards: Array<{ yuanbao: number; pills: number; dan: number; fragmentNinjaId?: string; fragmentCount?: number }>;
}

export interface WarVillage {
  id: VillageId;
  name: string;
  shortName: string;
  kanji: string;
  color: string;
  perkLabel: string;
  atkBonusPct: number;
  defBonusPct: number;
  meritBonusPct: number;
}

export interface WarCity {
  id: string;
  name: string;
  region: string;
  owner: VillageId;
  hp: number;
  maxHp: number;
  meritMultiplier: number;
  x: number; // percentage 0..100 for tactical map
  y: number;
}

export interface WarRank {
  id: string;
  title: string;
  minMerit: number;
  dailyYuanbao: number;
  dailySilver: number;
  dailyDan: number;
  atkBuffPct: number;
}

export interface ArenaOpponent {
  id: string;
  rank: number;
  name: string;
  village: VillageId;
  level: number;
  power: number;
  squad: Array<{
    templateId: string;
    level: number;
    reincarnation: number;
  }>;
}

export interface BattleCombatant {
  uid: string;
  templateId: string;
  name: string;
  portrait: string;
  rarity: Rarity;
  element: Element;
  level: number;
  reincarnation: number;
  maxHp: number;
  hp: number;
  atk: number;
  def: number;
  chakra: number;
  skillId: string;
  triggerRate: number;
  shield: number;
  atkBuffPct: number;
}

export type BattleEventType =
  | 'enter'
  | 'clash'
  | 'jutsu_cutin'
  | 'damage'
  | 'heal'
  | 'buff'
  | 'ko'
  | 'victory'
  | 'defeat';

export interface BattleEvent {
  step: number;
  type: BattleEventType;
  side: 'player' | 'enemy' | 'both';
  actorName?: string;
  targetName?: string;
  actorPortrait?: string;
  skillName?: string;
  vfx?: VfxStyle;
  vfxColor?: string;
  value?: number;
  isCrit?: boolean;
  elementCounter?: 'advantage' | 'disadvantage' | 'neutral';
  playerActiveIdx: number;
  enemyActiveIdx: number;
  playerHp: number;
  playerMaxHp: number;
  enemyHp: number;
  enemyMaxHp: number;
  playerAlive: number;
  enemyAlive: number;
  message: string;
}

export interface BattleResult {
  victory: boolean;
  stars: 0 | 1 | 2 | 3;
  rounds: number;
  survivors: number;
  totalPlayer: number;
  playerInitialTeam: BattleCombatant[];
  enemyInitialTeam: BattleCombatant[];
  events: BattleEvent[];
}

export interface RaidLogEntry {
  id: string;
  attackerName: string;
  attackerVillage: VillageId;
  treasureId: string;
  fragmentIndex: number;
  success: boolean;
  timestamp: number;
  revenged: boolean;
  attackerPower: number;
}

export interface WarFeedEntry {
  id: string;
  text: string;
  village: VillageId;
  timestamp: number;
}

export interface GachaRecord {
  templateId: string;
  isDuplicate: boolean;
  fragmentsGained: number;
  rarity: Rarity;
}

export interface GameState {
  version: number;
  playerName: string;
  playerLevel: number;
  playerExp: number;
  village: VillageId | null;
  silver: number;
  yuanbao: number;
  stamina: number;
  maxStamina: number;
  energy: number;
  maxEnergy: number;
  lastRegenAt: number;
  pills: number; // 兵粮丸
  reincarnationDan: number; // 转生丹
  peaceShieldUntil: number; // timestamp ms
  peaceShieldCount: number; // 免战牌数量
  recruitTokens: number; // 万里招募令
  ninjas: NinjaInstance[];
  lineup: (string | null)[]; // 6 slots of ninja uid
  equipments: EquipmentInstance[];
  ninjaFragments: Record<string, number>;
  treasureFragments: Record<string, number[]>; // treasureId -> [c0, c1, c2, c3]
  synthesizedTreasures: Record<string, number>; // treasureId -> count (level)
  stageStars: Record<string, number>; // stageId -> 0..3
  claimedChapterChests: Record<string, boolean>; // `${chapterId}_${idx}`
  merit: number; // 总功勋
  spendableMerit: number; // 可兑换功勋
  warStreak: number;
  lastSalaryDay: string; // YYYY-MM-DD
  lastCheckInDay: string;
  checkInCount: number;
  arenaRank: number;
  bestArenaRank: number;
  gachaPity: number; // pulls since last 5★
  totalPulls: number;
  adClaimsToday: number;
  lastAdDay: string;
  cities: WarCity[];
  warFeed: WarFeedEntry[];
  raidLogs: RaidLogEntry[];
  codexUnlocked: string[]; // ninja template ids ever obtained
  muted: boolean;
}
