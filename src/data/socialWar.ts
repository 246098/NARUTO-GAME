import { OrgMember, VillageId } from './types';

export interface PresetOrgConfig {
  id: string;
  name: string;
  level: number;
  badgeText: string;
  notice: string;
  members: OrgMember[];
}

export const PRESET_ORGS: PresetOrgConfig[] = [
  {
    id: 'org_konoha_anbu',
    name: '木叶·暗部精英会',
    level: 3,
    badgeText: '暗',
    notice: '日捐齐心冲五级，尾兽讨伐人人有份！',
    members: [
      { id: 'om_1', name: '银面·卡岚', role: '首领', power: 42000, contribution: 1200 },
      { id: 'om_2', name: '暗影·止水', role: '副首领', power: 36500, contribution: 880 },
      { id: 'om_3', name: '木叶·红豆', role: '精英', power: 28000, contribution: 540 },
    ],
  },
  {
    id: 'org_akatsuki_cloud',
    name: '赤云·晓夜同盟',
    level: 4,
    badgeText: '晓',
    notice: '只收热血好战忍众，跨服争锋必拿第一！',
    members: [
      { id: 'om_4', name: '天道·零', role: '首领', power: 54000, contribution: 1850 },
      { id: 'om_5', name: '月读·冥鸦', role: '副首领', power: 47500, contribution: 1420 },
      { id: 'om_6', name: '鲛肌·鬼鲨', role: '精英', power: 33200, contribution: 760 },
    ],
  },
  {
    id: 'org_sand_wind',
    name: '风砂·守鹤禁卫',
    level: 2,
    badgeText: '砂',
    notice: '欢迎各村游侠加盟，共同研发忍村科技。',
    members: [
      { id: 'om_7', name: '风影·罗砂', role: '首领', power: 38000, contribution: 960 },
      { id: 'om_8', name: '傀儡·蝎砂', role: '副首领', power: 31000, contribution: 640 },
    ],
  },
  {
    id: 'org_cloud_thunder',
    name: '云霄·雷铠战团',
    level: 2,
    badgeText: '雷',
    notice: '极速推塔与国战冲榜组织，天天领贡献好礼。',
    members: [
      { id: 'om_9', name: '雷影·艾雷', role: '首领', power: 39500, contribution: 1050 },
      { id: 'om_10', name: '黑雷·达鲁', role: '精英', power: 27400, contribution: 490 },
    ],
  },
];

export const ORG_TECHS: Array<{
  stat: 'atk' | 'def' | 'hp' | 'chakra';
  name: string;
  desc: string;
  bonusPerLvPct: number;
}> = [
  { stat: 'atk', name: '修罗战魂塔', desc: '全队攻击百分比加成', bonusPerLvPct: 2 },
  { stat: 'def', name: '铁壁结界阵', desc: '全队防御百分比加成', bonusPerLvPct: 2 },
  { stat: 'hp', name: '仙木生命泉', desc: '全队生命百分比加成', bonusPerLvPct: 2 },
  { stat: 'chakra', name: '仙术查克拉炉', desc: '全队查克拉百分比加成', bonusPerLvPct: 2 },
];

export interface OrgShopItem {
  id: string;
  name: string;
  desc: string;
  cost: number;
  kind: 'ninja_fragment' | 'pet_fragment' | 'breakthroughStones' | 'gateScrolls' | 'reincarnationDan';
  targetId?: string;
  amount: number;
}

export const ORG_SHOP_ITEMS: OrgShopItem[] = [
  { id: 'os_silver_mask', name: '卡岚·银面碎片 ×5', desc: '5★ 复制上忍碎片', cost: 160, kind: 'ninja_fragment', targetId: 'silver_mask', amount: 5 },
  { id: 'os_toad_pet', name: '炎蛤大仙碎片 ×5', desc: '5★ 通灵兽碎片', cost: 180, kind: 'pet_fragment', targetId: 'pet_toad_king', amount: 5 },
  { id: 'os_bt', name: '突破石 ×12', desc: '忍者星级突破石', cost: 110, kind: 'breakthroughStones', amount: 12 },
  { id: 'os_gate', name: '八门秘卷 ×8', desc: '八门遁甲穴位卷轴', cost: 120, kind: 'gateScrolls', amount: 8 },
  { id: 'os_dan', name: '转生丹 ×5', desc: '50级转生突破丹', cost: 130, kind: 'reincarnationDan', amount: 5 },
];

export interface OrgAdoptBeast {
  id: string;
  name: string;
  title: string;
  maxHp: number;
  rewardPetFragId: string;
  accentColor: string;
  squad: Array<{ templateId: string; level: number; reincarnation: number }>;
}

export const ORG_ADOPT_BEASTS: OrgAdoptBeast[] = [
  {
    id: 'beast_shukaku',
    name: '一尾 · 守鹤幻影',
    title: '狂砂尾兽',
    maxHp: 180000,
    rewardPetFragId: 'pet_iron_ape',
    accentColor: '#eab308',
    squad: [
      { templateId: 'sand_emperor', level: 16, reincarnation: 0 },
      { templateId: 'red_puppet', level: 14, reincarnation: 0 },
    ],
  },
  {
    id: 'beast_gyuki',
    name: '八尾 · 牛鬼幻影',
    title: '雷墨巨兽',
    maxHp: 240000,
    rewardPetFragId: 'pet_jade_slug',
    accentColor: '#38bdf8',
    squad: [
      { templateId: 'thunder_king', level: 22, reincarnation: 1 },
      { templateId: 'mist_shark', level: 20, reincarnation: 0 },
    ],
  },
  {
    id: 'beast_kurama',
    name: '九尾 · 妖狐幻影',
    title: '灾厄之源',
    maxHp: 320000,
    rewardPetFragId: 'pet_nine_spirit',
    accentColor: '#ef4444',
    squad: [
      { templateId: 'flame_fox', level: 28, reincarnation: 1 },
      { templateId: 'toad_sage', level: 25, reincarnation: 1 },
      { templateId: 'crimson_moon', level: 25, reincarnation: 1 },
    ],
  },
];

export const RIVAL_ORGS: Array<{
  name: string;
  power: number;
  squad: Array<{ templateId: string; level: number; reincarnation: number }>;
}> = [
  {
    name: '雾隐·七刃分部',
    power: 16000,
    squad: [
      { templateId: 'mist_demon', level: 12, reincarnation: 0 },
      { templateId: 'mist_water_guard', level: 12, reincarnation: 0 },
      { templateId: 'mist_shark', level: 13, reincarnation: 0 },
    ],
  },
  {
    name: '音隐·咒印实验组',
    power: 26000,
    squad: [
      { templateId: 'bone_dancer', level: 18, reincarnation: 1 },
      { templateId: 'crimson_raven', level: 18, reincarnation: 0 },
      { templateId: 'green_beast', level: 16, reincarnation: 0 },
    ],
  },
  {
    name: '岩隐·爆破工兵团',
    power: 38000,
    squad: [
      { templateId: 'stone_elder', level: 24, reincarnation: 1 },
      { templateId: 'stone_guardian', level: 22, reincarnation: 1 },
      { templateId: 'celestial_pain', level: 23, reincarnation: 1 },
    ],
  },
  {
    name: '晓之·影武核心会',
    power: 54000,
    squad: [
      { templateId: 'crimson_moon', level: 30, reincarnation: 2 },
      { templateId: 'celestial_pain', level: 30, reincarnation: 2 },
      { templateId: 'thunder_king', level: 28, reincarnation: 1 },
    ],
  },
];

export const BORDER_AI_BOARD: Array<{ name: string; village: VillageId; kills: number; score: number }> = [
  { name: '木叶·飞雷闪光', village: 'leaf', kills: 18, score: 1940 },
  { name: '云隐·雷铠先锋', village: 'cloud', kills: 14, score: 1520 },
  { name: '砂隐·砂瀑统领', village: 'sand', kills: 11, score: 1180 },
  { name: '雾隐·无声剑客', village: 'mist', kills: 8, score: 860 },
  { name: '岩隐·赤土守卫', village: 'stone', kills: 6, score: 620 },
];

export const CROSS_SERVER_POOL: Array<{
  roundName: string;
  opponentName: string;
  opponentServer: string;
  powerScale: number;
  squad: Array<{ templateId: string; level: number; reincarnation: number }>;
}> = [
  {
    roundName: '16强淘汰赛',
    opponentName: 'S3·疾风剑豪',
    opponentServer: 'S3 疾风传',
    powerScale: 0.78,
    squad: [
      { templateId: 'sand_wind_fan', level: 10, reincarnation: 0 },
      { templateId: 'shadow_strategist', level: 11, reincarnation: 0 },
      { templateId: 'silver_mask', level: 11, reincarnation: 0 },
    ],
  },
  {
    roundName: '8强晋级赛',
    opponentName: 'S7·赤云幻术师',
    opponentServer: 'S7 月读夜',
    powerScale: 0.92,
    squad: [
      { templateId: 'crimson_moon', level: 15, reincarnation: 0 },
      { templateId: 'mist_shark', level: 15, reincarnation: 0 },
      { templateId: 'crimson_raven', level: 16, reincarnation: 1 },
    ],
  },
  {
    roundName: '4强半决赛',
    opponentName: 'S1·金光四代',
    opponentServer: 'S1 木叶初',
    powerScale: 1.05,
    squad: [
      { templateId: 'golden_flash', level: 20, reincarnation: 1 },
      { templateId: 'toad_sage', level: 20, reincarnation: 1 },
      { templateId: 'cherry_fist', level: 19, reincarnation: 1 },
    ],
  },
  {
    roundName: '巅峰总决赛',
    opponentName: 'S0·六道天轨尊',
    opponentServer: 'S0 忍界巅',
    powerScale: 1.18,
    squad: [
      { templateId: 'celestial_pain', level: 26, reincarnation: 2 },
      { templateId: 'flame_fox', level: 26, reincarnation: 2 },
      { templateId: 'thunder_king', level: 25, reincarnation: 1 },
      { templateId: 'crimson_raven', level: 25, reincarnation: 1 },
    ],
  },
];

export interface CrossHonourItem {
  id: string;
  name: string;
  desc: string;
  cost: number;
  kind: 'ninja_fragment' | 'godCardEssence' | 'ninjaSouls' | 'petAdvanceStones' | 'potentialPills';
  targetId?: string;
  amount: number;
}

export const CROSS_HONOUR_SHOP: CrossHonourItem[] = [
  { id: 'ch_pain', name: '零·天轨轮回碎片 ×6', desc: '5★ 晓之首领碎片', cost: 160, kind: 'ninja_fragment', targetId: 'celestial_pain', amount: 6 },
  { id: 'ch_flash', name: '波光·金色飞闪碎片 ×6', desc: '5★ 极速四代目碎片', cost: 150, kind: 'ninja_fragment', targetId: 'golden_flash', amount: 6 },
  { id: 'ch_ess', name: '神卡精粹 ×5', desc: '神卡合成必备结晶', cost: 120, kind: 'godCardEssence', amount: 5 },
  { id: 'ch_soul', name: '忍魂 ×160', desc: '黑市与养成通用货币', cost: 90, kind: 'ninjaSouls', amount: 160 },
  { id: 'ch_pet_adv', name: '通灵进阶丹 ×8', desc: '提升通灵兽进阶品阶', cost: 100, kind: 'petAdvanceStones', amount: 8 },
];
