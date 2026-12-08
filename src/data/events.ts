export interface MonthCardConfig {
  tierId: 1 | 2 | 3;
  name: string;
  subtitle: string;
  activateCostYuanbao: number;
  instantBonusYuanbao: number;
  dailyYuanbao: number;
  dailySilver: number;
  durationDays: number;
  color: string;
}

// 忠实还原 APK monthCardData.lua 三档 30 天月卡机制
export const MONTH_CARD_CONFIGS: MonthCardConfig[] = [
  {
    tierId: 1,
    name: '白银忍月卡',
    subtitle: '每日领 85 元宝 + 3000 银币（30天）',
    activateCostYuanbao: 250,
    instantBonusYuanbao: 120,
    dailyYuanbao: 85,
    dailySilver: 3000,
    durationDays: 30,
    color: '#cbd5e1',
  },
  {
    tierId: 2,
    name: '黄金影月卡',
    subtitle: '每日领 180 元宝 + 6000 银币（30天）',
    activateCostYuanbao: 500,
    instantBonusYuanbao: 260,
    dailyYuanbao: 180,
    dailySilver: 6000,
    durationDays: 30,
    color: '#fbbf24',
  },
  {
    tierId: 3,
    name: '至尊六道月卡',
    subtitle: '每日领 350 元宝 + 12000 银币（30天）',
    activateCostYuanbao: 900,
    instantBonusYuanbao: 500,
    dailyYuanbao: 350,
    dailySilver: 12000,
    durationDays: 30,
    color: '#f43f5e',
  },
];

export const DAILY_TASKS = [
  { id: 'dt_stage', name: '完成历练推图或扫荡 1 次', activity: 20, silver: 2500, pills: 3 },
  { id: 'dt_gacha', name: '进行忍者招募 1 次', activity: 20, silver: 2000, pills: 3 },
  { id: 'dt_tower', name: '挑战无尽试炼塔 1 次', activity: 20, silver: 3000, pills: 4 },
  { id: 'dt_ramen', name: '享用一乐拉面补给', activity: 15, silver: 1800, pills: 2 },
  { id: 'dt_org', name: '参与组织捐献或边境作战', activity: 15, silver: 2500, pills: 3 },
  { id: 'dt_cultivate', name: '强化装备或培养通灵兽', activity: 15, silver: 2200, pills: 3 },
];

export const DAILY_ACTIVITY_CHESTS = [
  { index: 0, target: 25, label: '25活跃', yuanbao: 50, breakthroughStones: 3 },
  { index: 1, target: 50, label: '50活跃', yuanbao: 80, breakthroughStones: 5 },
  { index: 2, target: 80, label: '80活跃', yuanbao: 120, breakthroughStones: 8 },
  { index: 3, target: 100, label: '100活跃', yuanbao: 200, breakthroughStones: 12 },
];

export const MONTH_SIGN_REWARDS = Array.from({ length: 30 }, (_, i) => {
  const day = i + 1;
  const isBig = day % 5 === 0;
  return {
    day,
    yuanbao: isBig ? 120 + day * 4 : 30 + day * 2,
    silver: 2000 + day * 400,
    pills: isBig ? 10 : 3,
    dan: isBig ? 3 : 0,
  };
});

export const SEVEN_DAY_CARNIVAL = [
  { day: 1, title: '第1天 · 初入木叶', rewardText: '元宝+200 · 兵粮丸+15', yuanbao: 200, pills: 15, fragId: 'flame_fox', fragCount: 5 },
  { day: 2, title: '第2天 · 双雄羁绊', rewardText: '元宝+260 · 突破石+10', yuanbao: 260, pills: 20, fragId: 'crimson_raven', fragCount: 6 },
  { day: 3, title: '第3天 · 极速飞闪', rewardText: '元宝+320 · 八门卷+10', yuanbao: 320, pills: 20, fragId: 'golden_flash', fragCount: 8 },
  { day: 4, title: '第4天 · 通灵契约', rewardText: '元宝+380 · 口粮+30', yuanbao: 380, pills: 25, fragId: 'silver_mask', fragCount: 8 },
  { day: 5, title: '第5天 · 五影齐聚', rewardText: '元宝+450 · 转生丹+8', yuanbao: 450, pills: 30, fragId: 'sand_emperor', fragCount: 10 },
  { day: 6, title: '第6天 · 晓之威压', rewardText: '元宝+550 · 神卡精粹+4', yuanbao: 550, pills: 35, fragId: 'crimson_moon', fragCount: 10 },
  { day: 7, title: '第7天 · 忍界至尊', rewardText: '元宝+888 · 五星碎片+15', yuanbao: 888, pills: 50, fragId: 'flame_fox', fragCount: 15 },
];

export const LEVEL_PACKS = [
  { level: 5, label: 'Lv.5 新手启程礼', yuanbao: 150, silver: 10000, breakthroughStones: 8 },
  { level: 10, label: 'Lv.10 中忍晋升礼', yuanbao: 250, silver: 20000, breakthroughStones: 12 },
  { level: 15, label: 'Lv.15 精英上忍礼', yuanbao: 380, silver: 35000, breakthroughStones: 18 },
  { level: 25, label: 'Lv.25 影级传说礼', yuanbao: 600, silver: 60000, breakthroughStones: 28 },
];

export const GROWTH_FUND_COST = 380;

export const GROWTH_FUND_TIERS = [
  { level: 5, yuanbao: 260 },
  { level: 10, yuanbao: 420 },
  { level: 15, yuanbao: 680 },
  { level: 20, yuanbao: 980 },
  { level: 30, yuanbao: 1500 },
];

export const VIP_TIERS = Array.from({ length: 11 }, (_, vip) => ({
  vip,
  needExp: vip * 120,
  dailyYuanbao: 20 + vip * 25,
  dailySilver: 2000 + vip * 1500,
  dailyPills: 2 + vip * 2,
}));

export const HALL_OF_FAME_AI = [
  { name: '木叶·六道传人', level: 48, power: 168000 },
  { name: '晓·天道零尊', level: 45, power: 142000 },
  { name: '云隐·雷铠狂影', level: 40, power: 118000 },
  { name: '砂隐·金砂风影', level: 34, power: 86000 },
  { name: '雾隐·水月剑圣', level: 26, power: 54000 },
  { name: '木叶·新锐上忍', level: 18, power: 28000 },
];

export const MONOPOLY_TILES = Array.from({ length: 20 }, (_, i) => {
  const kinds = ['元宝', '银币', '兵粮丸', '突破石', '五行卡'] as const;
  const kind = kinds[i % kinds.length];
  return {
    index: i,
    kind,
    label:
      kind === '元宝'
        ? `元宝+${25 + (i % 4) * 15}`
        : kind === '银币'
          ? `银币+${3000 + i * 300}`
          : kind === '兵粮丸'
            ? '兵粮丸+4'
            : kind === '突破石'
              ? '突破石+3'
              : '五行卡+1',
  };
});

export const ROULETTE_SECTORS = [
  { index: 0, label: '元宝×88', color: '#ef4444', kind: 'yuanbao' as const, amount: 88 },
  { index: 1, label: '银币×1.2万', color: '#f59e0b', kind: 'silver' as const, amount: 12000 },
  { index: 2, label: '忍魂×80', color: '#8b5cf6', kind: 'ninjaSouls' as const, amount: 80 },
  { index: 3, label: '突破石×8', color: '#10b981', kind: 'breakthroughStones' as const, amount: 8 },
  { index: 4, label: '元宝×288', color: '#ec4899', kind: 'yuanbao' as const, amount: 288 },
  { index: 5, label: '神卡精粹×3', color: '#06b6d4', kind: 'godCardEssence' as const, amount: 3 },
  { index: 6, label: '八门卷×6', color: '#3b82f6', kind: 'gateScrolls' as const, amount: 6 },
  { index: 7, label: '招募令×1', color: '#eab308', kind: 'recruitTokens' as const, amount: 1 },
];

export const COLLECT_CARD_TYPES = [
  { id: 'fire', name: '火之卡', color: '#ef4444' },
  { id: 'wind', name: '风之卡', color: '#4ade80' },
  { id: 'lightning', name: '雷之卡', color: '#facc15' },
  { id: 'earth', name: '土之卡', color: '#f59e0b' },
  { id: 'water', name: '水之卡', color: '#38bdf8' },
];

export const COLLECT_EXCHANGE_RECIPES = [
  { id: 'ce_1', name: '五星碎片自选礼 (鸣炎×8)', reqPerCard: 1, yuanbao: 120, fragId: 'flame_fox', fragCount: 8 },
  { id: 'ce_2', name: '至尊五行宝匣 (元宝+388)', reqPerCard: 2, yuanbao: 388, fragId: 'crimson_raven', fragCount: 10 },
];
