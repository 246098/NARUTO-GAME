import { ArenaOpponent, VillageId, WarCity, WarRank, WarVillage } from './types';

export const WAR_VILLAGES: Record<VillageId, WarVillage> = {
  leaf: {
    id: 'leaf',
    name: '木叶隐村',
    shortName: '火之国',
    kanji: '火',
    color: '#ef4444',
    perkLabel: '火之意志：全阵攻击 +8%',
    atkBonusPct: 8,
    defBonusPct: 0,
    meritBonusPct: 5,
  },
  sand: {
    id: 'sand',
    name: '砂隐之村',
    shortName: '风之国',
    kanji: '风',
    color: '#eab308',
    perkLabel: '绝对砂壁：全阵防御 +8%',
    atkBonusPct: 0,
    defBonusPct: 8,
    meritBonusPct: 5,
  },
  cloud: {
    id: 'cloud',
    name: '云隐之村',
    shortName: '雷之国',
    kanji: '雷',
    color: '#f59e0b',
    perkLabel: '雷铠迅猛：全阵攻击 +6%，防御 +3%',
    atkBonusPct: 6,
    defBonusPct: 3,
    meritBonusPct: 5,
  },
  mist: {
    id: 'mist',
    name: '雾隐之村',
    shortName: '水之国',
    kanji: '水',
    color: '#38bdf8',
    perkLabel: '无声暗杀：全阵攻击 +5%，国战功勋 +10%',
    atkBonusPct: 5,
    defBonusPct: 0,
    meritBonusPct: 10,
  },
  stone: {
    id: 'stone',
    name: '岩隐之村',
    shortName: '土之国',
    kanji: '土',
    color: '#a16207',
    perkLabel: '磐石意志：全阵防御 +6%，攻击 +3%',
    atkBonusPct: 3,
    defBonusPct: 6,
    meritBonusPct: 5,
  },
};

export const INITIAL_WAR_CITIES: WarCity[] = [
  { id: 'city_leaf_hq', name: '木叶正门', region: '火之国核心', owner: 'leaf', hp: 100, maxHp: 100, meritMultiplier: 1.1, x: 52, y: 54 },
  { id: 'city_valley_end', name: '终末之谷', region: '火雷边境', owner: 'leaf', hp: 100, maxHp: 100, meritMultiplier: 1.5, x: 65, y: 36 },
  { id: 'city_sand_hq', name: '风影高塔', region: '风之国核心', owner: 'sand', hp: 100, maxHp: 100, meritMultiplier: 1.1, x: 18, y: 66 },
  { id: 'city_river_country', name: '川之国渡口', region: '火风缓冲带', owner: 'sand', hp: 100, maxHp: 100, meritMultiplier: 1.4, x: 34, y: 64 },
  { id: 'city_cloud_hq', name: '云雷峡谷', region: '雷之国核心', owner: 'cloud', hp: 100, maxHp: 100, meritMultiplier: 1.1, x: 80, y: 20 },
  { id: 'city_frost_pass', name: '汤之国关隘', region: '北方前线', owner: 'cloud', hp: 100, maxHp: 100, meritMultiplier: 1.4, x: 64, y: 20 },
  { id: 'city_mist_hq', name: '血雾海峡', region: '水之国核心', owner: 'mist', hp: 100, maxHp: 100, meritMultiplier: 1.1, x: 82, y: 72 },
  { id: 'city_wave_bridge', name: '波之国大桥', region: '东海要塞', owner: 'mist', hp: 100, maxHp: 100, meritMultiplier: 1.5, x: 68, y: 74 },
  { id: 'city_stone_hq', name: '岩隐要塞', region: '土之国核心', owner: 'stone', hp: 100, maxHp: 100, meritMultiplier: 1.1, x: 22, y: 24 },
  { id: 'city_rain_center', name: '雨隐高塔', region: '五国十字枢纽', owner: 'stone', hp: 100, maxHp: 100, meritMultiplier: 1.8, x: 40, y: 38 },
];

export const WAR_RANKS: WarRank[] = [
  { id: 'genin', title: '见习下忍', minMerit: 0, dailyYuanbao: 60, dailySilver: 3000, dailyDan: 1, atkBuffPct: 0 },
  { id: 'chunin', title: '精英中忍', minMerit: 300, dailyYuanbao: 100, dailySilver: 6000, dailyDan: 2, atkBuffPct: 3 },
  { id: 'jonin', title: '首席上忍', minMerit: 900, dailyYuanbao: 160, dailySilver: 10000, dailyDan: 3, atkBuffPct: 6 },
  { id: 'anbu', title: '暗部统领', minMerit: 2200, dailyYuanbao: 240, dailySilver: 16000, dailyDan: 5, atkBuffPct: 10 },
  { id: 'elder', title: '顾问长老', minMerit: 4500, dailyYuanbao: 360, dailySilver: 25000, dailyDan: 7, atkBuffPct: 14 },
  { id: 'guardian', title: '左右护法', minMerit: 8000, dailyYuanbao: 520, dailySilver: 40000, dailyDan: 10, atkBuffPct: 18 },
  { id: 'kage', title: '一村之影', minMerit: 14000, dailyYuanbao: 800, dailySilver: 65000, dailyDan: 15, atkBuffPct: 24 },
];

export interface MeritShopItem {
  id: string;
  name: string;
  desc: string;
  cost: number;
  kind: 'ninja_fragment' | 'dan' | 'peace_shield' | 'recruit_token' | 'equip_box_5';
  targetId?: string;
  amount: number;
}

export const MERIT_SHOP_ITEMS: MeritShopItem[] = [
  { id: 'ms_fox', name: '鸣炎碎片 ×10', desc: '合成五星【鸣炎·九尾孤狐】', cost: 450, kind: 'ninja_fragment', targetId: 'flame_fox', amount: 10 },
  { id: 'ms_raven', name: '夜羽碎片 ×10', desc: '合成五星【夜羽·绯瞳雷刃】', cost: 450, kind: 'ninja_fragment', targetId: 'crimson_raven', amount: 10 },
  { id: 'ms_flash', name: '波光碎片 ×10', desc: '合成五星【波光·金色飞闪】', cost: 500, kind: 'ninja_fragment', targetId: 'golden_flash', amount: 10 },
  { id: 'ms_pain', name: '天轨零碎片 ×10', desc: '合成五星【零·天轨轮回】', cost: 520, kind: 'ninja_fragment', targetId: 'celestial_pain', amount: 10 },
  { id: 'ms_moon', name: '冥鸦碎片 ×10', desc: '合成五星【冥鸦·月读赤袍】', cost: 500, kind: 'ninja_fragment', targetId: 'crimson_moon', amount: 10 },
  { id: 'ms_sand', name: '罗砂碎片 ×10', desc: '合成五星【罗砂·守鹤砂瀑】', cost: 450, kind: 'ninja_fragment', targetId: 'sand_emperor', amount: 10 },
  { id: 'ms_dan', name: '转生丹 ×5', desc: '50级忍者突破转生必备仙丹', cost: 220, kind: 'dan', amount: 5 },
  { id: 'ms_shield', name: '免战牌 ×2', desc: '开启4小时免战防止夺宝被抢', cost: 140, kind: 'peace_shield', amount: 2 },
  { id: 'ms_token', name: '万里招募令 ×1', desc: '商城免费抽取一次万里挑一', cost: 260, kind: 'recruit_token', amount: 1 },
  { id: 'ms_eq5', name: '五星神器宝箱', desc: '随机开启一件五星专属神装', cost: 900, kind: 'equip_box_5', amount: 1 },
];

export const ARENA_LADDER_PRESETS: ArenaOpponent[] = [
  {
    id: 'arena_1',
    rank: 1,
    name: '修罗·斑影',
    village: 'leaf',
    level: 50,
    power: 385000,
    squad: [
      { templateId: 'golden_flash', level: 50, reincarnation: 5 },
      { templateId: 'flame_fox', level: 50, reincarnation: 5 },
      { templateId: 'crimson_raven', level: 50, reincarnation: 5 },
      { templateId: 'crimson_moon', level: 50, reincarnation: 4 },
      { templateId: 'celestial_pain', level: 50, reincarnation: 4 },
      { templateId: 'cherry_fist', level: 50, reincarnation: 4 },
    ],
  },
  {
    id: 'arena_2',
    rank: 3,
    name: '雷迅·云霸',
    village: 'cloud',
    level: 46,
    power: 240000,
    squad: [
      { templateId: 'thunder_king', level: 48, reincarnation: 3 },
      { templateId: 'silver_mask', level: 47, reincarnation: 3 },
      { templateId: 'toad_sage', level: 46, reincarnation: 3 },
      { templateId: 'sand_emperor', level: 46, reincarnation: 2 },
      { templateId: 'stone_elder', level: 45, reincarnation: 2 },
    ],
  },
  {
    id: 'arena_3',
    rank: 8,
    name: '血雾·十刃',
    village: 'mist',
    level: 38,
    power: 125000,
    squad: [
      { templateId: 'crimson_moon', level: 39, reincarnation: 2 },
      { templateId: 'mist_shark', level: 38, reincarnation: 1 },
      { templateId: 'mist_demon', level: 38, reincarnation: 1 },
      { templateId: 'bone_dancer', level: 37, reincarnation: 1 },
    ],
  },
  {
    id: 'arena_4',
    rank: 18,
    name: '砂暴·傀儡师',
    village: 'sand',
    level: 28,
    power: 62000,
    squad: [
      { templateId: 'sand_emperor', level: 29, reincarnation: 1 },
      { templateId: 'red_puppet', level: 28, reincarnation: 0 },
      { templateId: 'sand_wind_fan', level: 28, reincarnation: 0 },
      { templateId: 'cherry_fist', level: 27, reincarnation: 0 },
    ],
  },
  {
    id: 'arena_5',
    rank: 35,
    name: '木叶十二锐·鹿',
    village: 'leaf',
    level: 18,
    power: 26000,
    squad: [
      { templateId: 'shadow_strategist', level: 19, reincarnation: 0 },
      { templateId: 'white_eye_prodigy', level: 18, reincarnation: 0 },
      { templateId: 'green_beast', level: 18, reincarnation: 0 },
    ],
  },
  {
    id: 'arena_6',
    rank: 65,
    name: '岩隐卫兵长',
    village: 'stone',
    level: 10,
    power: 9800,
    squad: [
      { templateId: 'stone_guardian', level: 10, reincarnation: 0 },
      { templateId: 'leaf_flame_genin', level: 10, reincarnation: 0 },
      { templateId: 'mist_water_guard', level: 9, reincarnation: 0 },
    ],
  },
  {
    id: 'arena_7',
    rank: 95,
    name: '见习巡逻忍',
    village: 'leaf',
    level: 4,
    power: 4200,
    squad: [
      { templateId: 'leaf_flame_genin', level: 4, reincarnation: 0 },
      { templateId: 'shadow_shuriken', level: 4, reincarnation: 0 },
    ],
  },
];
