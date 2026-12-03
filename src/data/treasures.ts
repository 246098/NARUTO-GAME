import { TreasureTemplate } from './types';

export const TREASURES: TreasureTemplate[] = [
  {
    id: 'tr_nine_tails',
    name: '九尾札记·阳炎卷',
    subtitle: '妖狐暴走查克拉秘录',
    rarity: 5,
    fragmentCount: 4,
    bonusType: 'atk_pct',
    bonusValue: 12,
    bonusLabel: '全队攻击 +12% / 级',
    color: '#f97316',
  },
  {
    id: 'tr_one_tail',
    name: '一尾札记·守鹤印',
    subtitle: '绝对砂壁防御秘纹',
    rarity: 5,
    fragmentCount: 4,
    bonusType: 'def_pct',
    bonusValue: 12,
    bonusLabel: '全队防御 +12% / 级',
    color: '#eab308',
  },
  {
    id: 'tr_eight_tails',
    name: '八尾札记·狂牛印',
    subtitle: '铁壁体魄与双尾共鸣',
    rarity: 5,
    fragmentCount: 4,
    bonusType: 'hp_pct',
    bonusValue: 14,
    bonusLabel: '全队生命 +14% / 级',
    color: '#38bdf8',
  },
  {
    id: 'tr_sharingan_seal',
    name: '绯瞳印记·万花镜',
    subtitle: '洞悉结印的奥义之瞳',
    rarity: 5,
    fragmentCount: 4,
    bonusType: 'trigger_pct',
    bonusValue: 4,
    bonusLabel: '全队忍术触发率 +4% / 级',
    color: '#ef4444',
  },
  {
    id: 'tr_sage_stone',
    name: '仙术印记·自然力',
    subtitle: '妙木湿骨龙地三圣秘录',
    rarity: 4,
    fragmentCount: 4,
    bonusType: 'chakra_pct',
    bonusValue: 14,
    bonusLabel: '全队查克拉 +14% / 级',
    color: '#22c55e',
  },
  {
    id: 'tr_kage_edict',
    name: '五影诏书·功勋印',
    subtitle: '战功加成的霸主密令',
    rarity: 4,
    fragmentCount: 4,
    bonusType: 'merit_pct',
    bonusValue: 15,
    bonusLabel: '国战功勋获取 +15% / 级',
    color: '#a855f7',
  },
];

export const TREASURE_MAP: Record<string, TreasureTemplate> = Object.fromEntries(
  TREASURES.map((t) => [t.id, t])
);
