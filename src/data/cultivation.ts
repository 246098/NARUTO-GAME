import { EquipSlot, MarkSetId, MarkTemplate, PetTemplate } from './types';

export const PETS: PetTemplate[] = [
  {
    id: 'pet_toad_king',
    name: '炎蛤大仙',
    title: '妙木山统领',
    rarity: 5,
    element: 'fire',
    vectorKey: 'toad_king',
    baseAtk: 165,
    baseDef: 140,
    baseHp: 960,
    baseChakra: 170,
    growthAtk: 22,
    growthDef: 18,
    growthHp: 115,
    growthChakra: 20,
    skillName: '蛤蟆油炎弹',
    skillDesc: '喷吐沸腾火油轰击敌方前锋，造成高额炎属性暴击伤害。',
    skillPowerMult: 1.95,
    baseTriggerRate: 0.48,
    fragmentsNeeded: 25,
    accentColor: '#f97316',
  },
  {
    id: 'pet_thunder_hound',
    name: '雷牙忍犬',
    title: '迅雷追踪者',
    rarity: 4,
    element: 'lightning',
    vectorKey: 'thunder_hound',
    baseAtk: 138,
    baseDef: 105,
    baseHp: 740,
    baseChakra: 145,
    growthAtk: 19,
    growthDef: 14,
    growthHp: 88,
    growthChakra: 17,
    skillName: '雷牙突袭',
    skillDesc: '化作金色电光扑咬敌方弱点，高频触发瞬杀突击。',
    skillPowerMult: 1.65,
    baseTriggerRate: 0.56,
    fragmentsNeeded: 20,
    accentColor: '#facc15',
  },
  {
    id: 'pet_jade_slug',
    name: '碧玉灵蛞',
    title: '湿骨林医仙',
    rarity: 5,
    element: 'water',
    vectorKey: 'jade_slug',
    baseAtk: 120,
    baseDef: 180,
    baseHp: 1180,
    baseChakra: 185,
    growthAtk: 16,
    growthDef: 24,
    growthHp: 142,
    growthChakra: 22,
    skillName: '仙法·酸液奔流',
    skillDesc: '以碧玉灵泉冲击敌阵并大幅厚实全队气血底蕴。',
    skillPowerMult: 1.75,
    baseTriggerRate: 0.5,
    fragmentsNeeded: 25,
    accentColor: '#22d3ee',
  },
  {
    id: 'pet_gale_hawk',
    name: '疾风苍鹰',
    title: '空域猎隼',
    rarity: 4,
    element: 'wind',
    vectorKey: 'gale_hawk',
    baseAtk: 148,
    baseDef: 98,
    baseHp: 710,
    baseChakra: 155,
    growthAtk: 21,
    growthDef: 13,
    growthHp: 82,
    growthChakra: 19,
    skillName: '裂空风刃阵',
    skillDesc: '高空俯冲卷起真空风刃，撕裂敌方先锋护甲。',
    skillPowerMult: 1.72,
    baseTriggerRate: 0.52,
    fragmentsNeeded: 20,
    accentColor: '#4ade80',
  },
  {
    id: 'pet_iron_ape',
    name: '金刚猿魔',
    title: '如意战尊',
    rarity: 5,
    element: 'earth',
    vectorKey: 'iron_ape',
    baseAtk: 172,
    baseDef: 168,
    baseHp: 1050,
    baseChakra: 140,
    growthAtk: 23,
    growthDef: 22,
    growthHp: 128,
    growthChakra: 16,
    skillName: '金刚如意破',
    skillDesc: '化作金刚长棒重砸大地，兼顾极强攻防双修加成。',
    skillPowerMult: 2.05,
    baseTriggerRate: 0.45,
    fragmentsNeeded: 25,
    accentColor: '#d97706',
  },
  {
    id: 'pet_nine_spirit',
    name: '焚天妖狐',
    title: '九尾灵魄',
    rarity: 5,
    element: 'fire',
    vectorKey: 'nine_spirit',
    baseAtk: 192,
    baseDef: 145,
    baseHp: 1020,
    baseChakra: 195,
    growthAtk: 26,
    growthDef: 19,
    growthHp: 124,
    growthChakra: 24,
    skillName: '尾兽玉·天火陨',
    skillDesc: '凝聚超高密度阴阳查克拉轰出尾兽玉，毁天灭地。',
    skillPowerMult: 2.28,
    baseTriggerRate: 0.52,
    fragmentsNeeded: 30,
    accentColor: '#ef4444',
  },
];

export const PET_MAP: Record<string, PetTemplate> = Object.fromEntries(
  PETS.map((p) => [p.id, p])
);

export interface EightGateConfig {
  index: number;
  name: string;
  atkBonus: number;
  defBonus: number;
  hpBonus: number;
  chakraBonus: number;
  triggerBonusPct: number;
  scrollCost: number;
  silverCost: number;
}

export const EIGHT_GATES: EightGateConfig[] = [
  { index: 1, name: '开门', atkBonus: 35, defBonus: 25, hpBonus: 180, chakraBonus: 30, triggerBonusPct: 0.5, scrollCost: 2, silverCost: 1500 },
  { index: 2, name: '休门', atkBonus: 48, defBonus: 35, hpBonus: 260, chakraBonus: 42, triggerBonusPct: 0.6, scrollCost: 3, silverCost: 2400 },
  { index: 3, name: '生门', atkBonus: 65, defBonus: 48, hpBonus: 350, chakraBonus: 55, triggerBonusPct: 0.8, scrollCost: 4, silverCost: 3600 },
  { index: 4, name: '伤门', atkBonus: 88, defBonus: 60, hpBonus: 460, chakraBonus: 72, triggerBonusPct: 1.0, scrollCost: 5, silverCost: 5200 },
  { index: 5, name: '杜门', atkBonus: 115, defBonus: 78, hpBonus: 600, chakraBonus: 95, triggerBonusPct: 1.2, scrollCost: 6, silverCost: 7500 },
  { index: 6, name: '景门', atkBonus: 150, defBonus: 100, hpBonus: 780, chakraBonus: 120, triggerBonusPct: 1.5, scrollCost: 8, silverCost: 10500 },
  { index: 7, name: '惊门', atkBonus: 195, defBonus: 130, hpBonus: 1020, chakraBonus: 155, triggerBonusPct: 1.8, scrollCost: 10, silverCost: 14500 },
  { index: 8, name: '死门', atkBonus: 260, defBonus: 170, hpBonus: 1400, chakraBonus: 210, triggerBonusPct: 2.6, scrollCost: 14, silverCost: 22000 },
];

export interface EquipGradeConfig {
  grade: number;
  name: string;
  color: string;
  statMult: number;
  stoneCost: number;
  silverCost: number;
}

export const EQUIP_GRADES: EquipGradeConfig[] = [
  { grade: 0, name: '凡品', color: '#94a3b8', statMult: 1.0, stoneCost: 0, silverCost: 0 },
  { grade: 1, name: '良品', color: '#4ade80', statMult: 1.22, stoneCost: 4, silverCost: 3000 },
  { grade: 2, name: '精品', color: '#38bdf8', statMult: 1.44, stoneCost: 7, silverCost: 6500 },
  { grade: 3, name: '极品', color: '#c084fc', statMult: 1.66, stoneCost: 12, silverCost: 12000 },
  { grade: 4, name: '神铸', color: '#f59e0b', statMult: 1.88, stoneCost: 18, silverCost: 20000 },
  { grade: 5, name: '仙器', color: '#f43f5e', statMult: 2.1, stoneCost: 28, silverCost: 32000 },
];

export const EQUIP_SLOT_LABELS: Record<EquipSlot, string> = {
  weapon: '武器',
  armor: '防具',
  scroll: '卷轴',
  accessory: '饰品',
};

export const MARK_SETS: Record<
  MarkSetId,
  {
    id: MarkSetId;
    name: string;
    color: string;
    twoPieceLabel: string;
    fourPieceLabel: string;
    twoPiece: { atkPct?: number; defPct?: number; hpPct?: number; chakraPct?: number };
    fourPiece: { atkPct?: number; defPct?: number; hpPct?: number; chakraPct?: number; triggerPct?: number };
  }
> = {
  crimson_war: {
    id: 'crimson_war',
    name: '修罗战印',
    color: '#ef4444',
    twoPieceLabel: '2件: 全队攻击+8%',
    fourPieceLabel: '4件: 攻击+18% 触发率+3%',
    twoPiece: { atkPct: 8 },
    fourPiece: { atkPct: 10, triggerPct: 3 },
  },
  iron_guard: {
    id: 'iron_guard',
    name: '金刚磐石',
    color: '#f59e0b',
    twoPieceLabel: '2件: 全队防御+10%',
    fourPieceLabel: '4件: 防御+22% 生命+14%',
    twoPiece: { defPct: 10 },
    fourPiece: { defPct: 12, hpPct: 14 },
  },
  sage_flow: {
    id: 'sage_flow',
    name: '仙法流转',
    color: '#38bdf8',
    twoPieceLabel: '2件: 全队查克拉+10%',
    fourPieceLabel: '4件: 查克拉+22% 触发率+4%',
    twoPiece: { chakraPct: 10 },
    fourPiece: { chakraPct: 12, triggerPct: 4 },
  },
};

export const MARKS: MarkTemplate[] = [
  {
    id: 'mk_crimson_fang',
    name: '修罗·赤牙印',
    setId: 'crimson_war',
    setName: '修罗战印',
    color: '#ef4444',
    baseAtk: 55,
    baseDef: 15,
    baseHp: 160,
    baseChakra: 28,
    desc: '刻有炽烈修罗纹的攻击核心印记。',
  },
  {
    id: 'mk_crimson_flame',
    name: '修罗·炎魂印',
    setId: 'crimson_war',
    setName: '修罗战印',
    color: '#fb7185',
    baseAtk: 48,
    baseDef: 22,
    baseHp: 220,
    baseChakra: 34,
    desc: '激发战意的双勾玉火纹印记。',
  },
  {
    id: 'mk_iron_bastion',
    name: '金刚·不动印',
    setId: 'iron_guard',
    setName: '金刚磐石',
    color: '#f59e0b',
    baseAtk: 18,
    baseDef: 58,
    baseHp: 340,
    baseChakra: 18,
    desc: '固守阵线的重岩盾徽印记。',
  },
  {
    id: 'mk_iron_earth',
    name: '金刚·镇岳印',
    setId: 'iron_guard',
    setName: '金刚磐石',
    color: '#eab308',
    baseAtk: 24,
    baseDef: 48,
    baseHp: 390,
    baseChakra: 20,
    desc: '厚重沉稳的大地守护印记。',
  },
  {
    id: 'mk_sage_chakra',
    name: '仙法·灵泉印',
    setId: 'sage_flow',
    setName: '仙法流转',
    color: '#38bdf8',
    baseAtk: 34,
    baseDef: 26,
    baseHp: 210,
    baseChakra: 64,
    desc: '引导自然仙术查克拉循环的秘印。',
  },
  {
    id: 'mk_sage_wind',
    name: '仙法·星轨印',
    setId: 'sage_flow',
    setName: '仙法流转',
    color: '#22d3ee',
    baseAtk: 40,
    baseDef: 24,
    baseHp: 190,
    baseChakra: 58,
    desc: '加速结印奥义爆发的星轨印记。',
  },
];

export const MARK_MAP: Record<string, MarkTemplate> = Object.fromEntries(
  MARKS.map((m) => [m.id, m])
);

export interface GodCardRecipe {
  targetTemplateId: string;
  label: string;
  essenceCost: number;
  soulCost: number;
  silverCost: number;
}

export const GOD_CARD_RECIPES: GodCardRecipe[] = [
  { targetTemplateId: 'flame_fox', label: '神·鸣炎九尾', essenceCost: 10, soulCost: 120, silverCost: 10000 },
  { targetTemplateId: 'crimson_raven', label: '神·夜羽雷刃', essenceCost: 10, soulCost: 120, silverCost: 10000 },
  { targetTemplateId: 'golden_flash', label: '神·金色飞闪', essenceCost: 10, soulCost: 120, silverCost: 10000 },
  { targetTemplateId: 'crimson_moon', label: '神·月读赤袍', essenceCost: 10, soulCost: 120, silverCost: 10000 },
  { targetTemplateId: 'thunder_king', label: '神·雷铠狂神', essenceCost: 10, soulCost: 120, silverCost: 10000 },
];

export interface CultivationSupplyItem {
  id: string;
  name: string;
  desc: string;
  currency: 'ninjaSouls' | 'silver' | 'yuanbao';
  cost: number;
  rewardType:
    | 'breakthroughStones'
    | 'potentialPills'
    | 'gateScrolls'
    | 'attrDanBox'
    | 'petFood'
    | 'petAdvanceStones'
    | 'equipRefineStones'
    | 'jutsuScrolls'
    | 'godCardEssence'
    | 'randomMark';
  amount: number;
}

export const CULTIVATION_SUPPLIES: CultivationSupplyItem[] = [
  { id: 'sup_bt', name: '突破石 ×10', desc: '忍者星级突破核心矿石', currency: 'ninjaSouls', cost: 40, rewardType: 'breakthroughStones', amount: 10 },
  { id: 'sup_pot', name: '潜能洗炼丹 ×10', desc: '重置忍者潜能四维', currency: 'ninjaSouls', cost: 35, rewardType: 'potentialPills', amount: 10 },
  { id: 'sup_gate', name: '八门秘卷 ×8', desc: '开启八门遁甲穴位', currency: 'ninjaSouls', cost: 45, rewardType: 'gateScrolls', amount: 8 },
  { id: 'sup_dan', name: '四维属性丹礼盒', desc: '攻/防/血/查属性丹各 ×2', currency: 'ninjaSouls', cost: 50, rewardType: 'attrDanBox', amount: 2 },
  { id: 'sup_pet_food', name: '通灵口粮 ×20', desc: '通灵兽升级与普通驯养', currency: 'silver', cost: 4000, rewardType: 'petFood', amount: 20 },
  { id: 'sup_pet_adv', name: '通灵进阶丹 ×6', desc: '提升通灵兽进阶品阶', currency: 'ninjaSouls', cost: 45, rewardType: 'petAdvanceStones', amount: 6 },
  { id: 'sup_eq_ref', name: '淬炼精铁 ×10', desc: '装备品阶升阶（凡品→仙器）', currency: 'silver', cost: 6000, rewardType: 'equipRefineStones', amount: 10 },
  { id: 'sup_jutsu', name: '奥义忍术卷 ×8', desc: '提升忍者奥义等级至 Lv.10', currency: 'ninjaSouls', cost: 40, rewardType: 'jutsuScrolls', amount: 8 },
  { id: 'sup_god_ess', name: '神卡精粹 ×5', desc: '神卡合成必备高阶结晶', currency: 'yuanbao', cost: 150, rewardType: 'godCardEssence', amount: 5 },
  { id: 'sup_mark', name: '随机1阶印记 ×1', desc: '抽取修罗/金刚/仙法印记', currency: 'ninjaSouls', cost: 55, rewardType: 'randomMark', amount: 1 },
];
