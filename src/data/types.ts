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
  // Phase 1 深度养成扩展字段
  breakthrough?: number; // 0..10
  potential?: { atk: number; def: number; hp: number; chakra: number };
  pendingPotential?: { atk: number; def: number; hp: number; chakra: number } | null;
  eightGates?: number; // 0..8
  danCount?: { atk: number; def: number; hp: number; chakra: number };
  skillLevel?: number; // 1..10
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
  grade?: number; // 0..5 (凡品..仙器)
}

export type PetVectorKey =
  | 'toad_king'
  | 'thunder_hound'
  | 'jade_slug'
  | 'gale_hawk'
  | 'iron_ape'
  | 'nine_spirit';

export interface PetTemplate {
  id: string;
  name: string;
  title: string;
  rarity: Rarity;
  element: Element;
  vectorKey: PetVectorKey;
  baseAtk: number;
  baseDef: number;
  baseHp: number;
  baseChakra: number;
  growthAtk: number;
  growthDef: number;
  growthHp: number;
  growthChakra: number;
  skillName: string;
  skillDesc: string;
  skillPowerMult: number;
  baseTriggerRate: number;
  fragmentsNeeded: number;
  accentColor: string;
}

export interface PetInstance {
  uid: string;
  templateId: string;
  level: number; // 1..50
  star: number; // 0..10
  starExp: number; // 0..100
  rank: number; // 0..5 进阶
}

export type MarkSetId = 'crimson_war' | 'iron_guard' | 'sage_flow';

export interface MarkTemplate {
  id: string;
  name: string;
  setId: MarkSetId;
  setName: string;
  color: string;
  baseAtk: number;
  baseDef: number;
  baseHp: number;
  baseChakra: number;
  desc: string;
}

export interface MarkInstance {
  uid: string;
  templateId: string;
  tier: number; // 1..5
}

export interface BattlePet {
  name: string;
  vectorKey: PetVectorKey;
  skillName: string;
  atk: number;
  chakra: number;
  powerMult: number;
  triggerRate: number;
  accentColor: string;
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
  skillLevel?: number;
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
  // Phase 1 深度养成资源与系统状态
  breakthroughStones: number;
  potentialPills: number;
  gateScrolls: number;
  attrDans: { atk: number; def: number; hp: number; chakra: number };
  petFood: number;
  petAdvanceStones: number;
  equipRefineStones: number;
  jutsuScrolls: number;
  ninjaSouls: number;
  godCardEssence: number;
  pets: PetInstance[];
  petFragments: Record<string, number>;
  psychicArray: (string | null)[]; // 6 slots: 0=main battle pet, 1..5=assist pets
  marks: MarkInstance[];
  equippedMarks: (string | null)[]; // 4 slots
  // Phase 2 PVE 挑战与日常系统状态
  pve: PveState;
  // Phase 3 大型对抗与组织社交状态
  social: SocialWarState;
  // Phase 4 福利与活动小游戏状态
  events: EventsState;
}

export interface MonthCardTierState {
  tierId: 1 | 2 | 3;
  daysRemaining: number; // 剩余天数 0..365
  claimedToday: boolean;
  totalClaimedDays: number;
}

export interface FlipCardCell {
  flipped: boolean;
  rewardLabel: string;
}

export interface EventsState {
  lastResetDay: string;
  // 三档月卡
  monthCards: Record<1 | 2 | 3, MonthCardTierState>;
  // 每日任务 & 活跃宝箱
  dailyTasksCompleted: string[];
  dailyActivityPoints: number;
  dailyActivityChestsClaimed: number[];
  // 30天月签到 & 7日狂欢 & 等级礼包 & 成长基金 & VIP
  monthSignCount: number;
  monthSignedToday: boolean;
  loginDays: number;
  sevenDayClaimed: number[];
  levelPacksClaimed: number[];
  growthFundBought: boolean;
  growthFundClaimed: number[];
  vipExp: number;
  vipDailyClaimedToday: boolean;
  // 7 大活动小游戏
  monopolyPos: number; // 0..19
  monopolyFreeToday: number;
  rouletteFreeToday: number;
  rouletteLastIdx: number;
  scratchFreeToday: number;
  scratchLastWin: number;
  collectCards: Record<string, number>; // fire/wind/lightning/earth/water
  limitedGodPoints: number;
  flipCards: FlipCardCell[]; // 9 cells (3x3)
  flipFreeToday: number;
  lotteryNumbers: number[];
  lotteryLastDrawn: number | null;
}

export interface OrgMember {
  id: string;
  name: string;
  role: '首领' | '副首领' | '精英' | '成员';
  power: number;
  contribution: number;
  isPlayer?: boolean;
}

export interface OrgState {
  orgId: string | null;
  name: string;
  level: number; // 1..10
  exp: number;
  contribution: number;
  donationsToday: number;
  techLevels: { atk: number; def: number; hp: number; chakra: number };
  members: OrgMember[];
  adoptedBeastId: string | null;
  adoptedBeastHp: number;
  adoptedBeastMaxHp: number;
  beastChallengesToday: number;
  orgWarWins: number;
  orgWarScore: number;
  orgWarAttemptsToday: number;
}

export interface BorderWarState {
  mode: 'peace' | 'provoke' | 'wander';
  targetVillage: VillageId;
  hp: number;
  maxHp: number;
  actionsToday: number;
  kills: number;
  score: number;
  claimedDailyReward: boolean;
}

export interface CrossServerMatch {
  roundName: string; // 16强 / 8强 / 4强 / 决赛
  opponentName: string;
  opponentServer: string;
  opponentPower: number;
  squad: Array<{ templateId: string; level: number; reincarnation: number }>;
  result: 'pending' | 'win' | 'lose';
}

export interface CrossServerState {
  season: number;
  registered: boolean;
  currentRound: number; // 0..3
  eliminated: boolean;
  championCount: number;
  honourPoints: number;
  matches: CrossServerMatch[];
}

export interface TreasuryState {
  snatchesToday: number;
  totalLootedSilver: number;
}

export interface SocialWarState {
  lastResetDay: string;
  org: OrgState;
  borderWar: BorderWarState;
  crossServer: CrossServerState;
  treasury: TreasuryState;
}

export interface SecretShopSlot {
  id: string;
  name: string;
  desc: string;
  currency: 'ninjaSouls' | 'yuanbao' | 'silver';
  cost: number;
  rewardKind:
    | 'ninja_fragment'
    | 'pet_fragment'
    | 'breakthroughStones'
    | 'gateScrolls'
    | 'reincarnationDan'
    | 'godCardEssence'
    | 'mark';
  targetId?: string;
  amount: number;
  bought: boolean;
}

export interface PveState {
  lastResetDay: string;
  // 无尽爬塔
  towerFloor: number;
  towerBestFloor: number;
  towerSweepsToday: number;
  // 世界 Boss
  bossId: string;
  bossHp: number;
  bossMaxHp: number;
  bossBuffPct: number;
  bossChallengesToday: number;
  bossLastChallengeAt: number;
  bossTotalDamage: number;
  bossPoints: number;
  // 忍者考试
  examStage: number;
  examBestStage: number;
  examScore: number;
  examAttemptsToday: number;
  examMilestonesClaimed: number[];
  // 超忍挑战
  superChallengeAttemptsToday: number;
  superCleared: Record<string, number>; // bossId -> highest difficulty 1..3
  // 日常：一乐拉面、摇钱树、猜拳 Mora
  ramenClaimedToday: [boolean, boolean, boolean];
  moneyTreeShakesToday: number;
  moraLives: number;
  moraStreak: number;
  moraBestStreak: number;
  moraScore: number;
  // 神秘商店
  secretShopSlots: SecretShopSlot[];
  secretShopFreeRefreshToday: number;
}
