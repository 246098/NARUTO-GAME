import { Element } from './types';

export const TOWER_MAX_FLOOR = 50;

export interface TowerFloorConfig {
  floor: number;
  name: string;
  isBoss: boolean;
  recommendedPower: number;
  squad: Array<{ templateId: string; level: number; reincarnation: number }>;
  rewards: {
    silver: number;
    yuanbao: number;
    breakthroughStones: number;
    petFood: number;
    godCardEssence: number;
    petFragmentId?: string;
    petFragmentCount?: number;
  };
}

export interface WorldBossConfig {
  id: string;
  name: string;
  title: string;
  maxHp: number;
  element: Element;
  accentColor: string;
  squad: Array<{ templateId: string; level: number; reincarnation: number }>;
}

export const WORLD_BOSSES: WorldBossConfig[] = [
  {
    id: 'boss_nine_tails',
    name: '灭世九尾妖狐',
    title: '深渊尾兽灾厄',
    maxHp: 500000,
    element: 'fire',
    accentColor: '#ef4444',
    squad: [
      { templateId: 'flame_fox', level: 32, reincarnation: 2 },
      { templateId: 'toad_sage', level: 30, reincarnation: 1 },
      { templateId: 'crimson_moon', level: 30, reincarnation: 1 },
    ],
  },
  {
    id: 'boss_ten_husk',
    name: '魔像十尾巨壳',
    title: '外道沉沦之躯',
    maxHp: 620000,
    element: 'earth',
    accentColor: '#a855f7',
    squad: [
      { templateId: 'celestial_pain', level: 35, reincarnation: 2 },
      { templateId: 'sand_emperor', level: 32, reincarnation: 2 },
      { templateId: 'stone_elder', level: 32, reincarnation: 1 },
    ],
  },
  {
    id: 'boss_thunder_dragon',
    name: '苍穹雷龙皇',
    title: '九霄怒雷化身',
    maxHp: 560000,
    element: 'lightning',
    accentColor: '#facc15',
    squad: [
      { templateId: 'thunder_king', level: 34, reincarnation: 2 },
      { templateId: 'crimson_raven', level: 32, reincarnation: 2 },
      { templateId: 'silver_mask', level: 31, reincarnation: 1 },
    ],
  },
];

export interface BossShopItem {
  id: string;
  name: string;
  desc: string;
  cost: number;
  kind: 'ninja_fragment' | 'pet_fragment' | 'godCardEssence' | 'reincarnationDan' | 'gateScrolls';
  targetId?: string;
  amount: number;
}

export const BOSS_SHOP_ITEMS: BossShopItem[] = [
  { id: 'bs_fox', name: '鸣炎孤狐碎片 ×5', desc: '5★ 核心输出碎片', cost: 180, kind: 'ninja_fragment', targetId: 'flame_fox', amount: 5 },
  { id: 'bs_nine_pet', name: '焚天妖狐灵魄 ×5', desc: '5★ 通灵兽碎片', cost: 200, kind: 'pet_fragment', targetId: 'pet_nine_spirit', amount: 5 },
  { id: 'bs_essence', name: '神卡精粹 ×4', desc: '神卡合成结晶', cost: 160, kind: 'godCardEssence', amount: 4 },
  { id: 'bs_dan', name: '转生丹 ×5', desc: '50级转生突破丹', cost: 120, kind: 'reincarnationDan', amount: 5 },
  { id: 'bs_gate', name: '八门秘卷 ×6', desc: '开启八门遁甲穴位', cost: 110, kind: 'gateScrolls', amount: 6 },
];

export const BOSS_AI_HEROES: Array<{ name: string; damage: number }> = [
  { name: '木叶·波光传人', damage: 285000 },
  { name: '砂隐·金砂统帅', damage: 214000 },
  { name: '晓影·月读使者', damage: 168000 },
  { name: '云隐·雷铠狂徒', damage: 112000 },
  { name: '岩隐·尘遁长老', damage: 74000 },
];

export interface ExamStageConfig {
  stage: number;
  name: string;
  squad: Array<{ templateId: string; level: number; reincarnation: number }>;
  baseScore: number;
  silver: number;
}

const EXAM_POOL_4 = ['shadow_strategist', 'white_eye_prodigy', 'green_beast', 'mist_shark', 'red_puppet', 'bone_dancer'];
const EXAM_POOL_5 = ['cherry_fist', 'sand_emperor', 'silver_mask', 'toad_sage', 'flame_fox', 'crimson_raven'];

export const NINJA_EXAM_STAGES: ExamStageConfig[] = Array.from({ length: 15 }, (_, idx) => {
  const stage = idx + 1;
  const lvl = 4 + stage * 3;
  const rein = stage >= 12 ? 2 : stage >= 7 ? 1 : 0;
  const count = Math.min(6, 2 + Math.floor(stage / 3));
  const squad = Array.from({ length: count }, (__, j) => {
    const pool = stage >= 8 || j === 0 ? EXAM_POOL_5 : EXAM_POOL_4;
    return {
      templateId: pool[(stage + j) % pool.length],
      level: lvl,
      reincarnation: rein,
    };
  });
  return {
    stage,
    name: `忍考第 ${stage} 关 · ${stage % 5 === 0 ? '考官终试' : '实战演武'}`,
    squad,
    baseScore: 100 + stage * 25,
    silver: 1500 + stage * 450,
  };
});

export interface ExamMilestone {
  index: number;
  targetScore: number;
  label: string;
  yuanbao: number;
  pills: number;
  jutsuScrolls: number;
}

export const EXAM_MILESTONES: ExamMilestone[] = [
  { index: 0, targetScore: 300, label: '初试及格箱', yuanbao: 120, pills: 10, jutsuScrolls: 3 },
  { index: 1, targetScore: 700, label: '中忍晋升箱', yuanbao: 180, pills: 16, jutsuScrolls: 5 },
  { index: 2, targetScore: 1200, label: '暗部特训箱', yuanbao: 260, pills: 22, jutsuScrolls: 7 },
  { index: 3, targetScore: 1800, label: '上忍统领箱', yuanbao: 360, pills: 30, jutsuScrolls: 10 },
  { index: 4, targetScore: 2600, label: '影级宗师箱', yuanbao: 500, pills: 40, jutsuScrolls: 14 },
  { index: 5, targetScore: 3600, label: '传说忍圣箱', yuanbao: 750, pills: 60, jutsuScrolls: 20 },
];

export interface SuperNinjaBoss {
  id: string;
  name: string;
  title: string;
  templateId: string;
  rewardFragId: string;
  squad: Array<{ templateId: string; level: number; reincarnation: number }>;
}

export const SUPER_NINJA_BOSSES: SuperNinjaBoss[] = [
  {
    id: 'super_sage_fox',
    name: '超忍 · 六道阳炎狐',
    title: '九尾仙人模式',
    templateId: 'flame_fox',
    rewardFragId: 'flame_fox',
    squad: [
      { templateId: 'flame_fox', level: 18, reincarnation: 1 },
      { templateId: 'toad_sage', level: 16, reincarnation: 0 },
      { templateId: 'cherry_fist', level: 16, reincarnation: 0 },
    ],
  },
  {
    id: 'super_rinne_eye',
    name: '超忍 · 轮回天道零',
    title: '神罗天征觉醒',
    templateId: 'celestial_pain',
    rewardFragId: 'celestial_pain',
    squad: [
      { templateId: 'celestial_pain', level: 22, reincarnation: 1 },
      { templateId: 'crimson_moon', level: 20, reincarnation: 1 },
      { templateId: 'mist_shark', level: 18, reincarnation: 0 },
    ],
  },
  {
    id: 'super_flash_god',
    name: '超忍 · 苍穹金色飞闪',
    title: '飞雷神二段',
    templateId: 'golden_flash',
    rewardFragId: 'golden_flash',
    squad: [
      { templateId: 'golden_flash', level: 25, reincarnation: 1 },
      { templateId: 'silver_mask', level: 23, reincarnation: 1 },
      { templateId: 'thunder_king', level: 22, reincarnation: 1 },
    ],
  },
];

export const RAMEN_SLOTS = [
  { index: 0 as const, name: '晨间叉烧拉面', stamina: 40, silver: 1500 },
  { index: 1 as const, name: '午间秘制豚骨面', stamina: 60, silver: 2500 },
  { index: 2 as const, name: '夜宵豪华仙人面', stamina: 60, silver: 3000 },
];

export const MORA_AI_BOARD: Array<{ name: string; bestStreak: number }> = [
  { name: '大蛇·千变掌', bestStreak: 11 },
  { name: '纲手·赌圣拳', bestStreak: 9 },
  { name: '鹿墨·神算子', bestStreak: 7 },
  { name: '天天·疾风手', bestStreak: 5 },
  { name: '木叶·新秀', bestStreak: 3 },
];
