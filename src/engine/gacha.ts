import { NINJAS, NINJA_MAP } from '../data/ninjas';
import { GachaRecord, GameState, NinjaInstance, Rarity } from '../data/types';

export type BannerId = 'genin' | 'hundred' | 'ten_thousand';

export interface BannerConfig {
  id: BannerId;
  name: string;
  subtitle: string;
  currency: 'silver' | 'yuanbao';
  singleCost: number;
  tenCost: number;
  rates: Record<Rarity, number>;
}

export const BANNERS: Record<BannerId, BannerConfig> = {
  genin: {
    id: 'genin',
    name: '下忍招募',
    subtitle: '银币抽取 · 3★为主力狗粮，低概率出4★',
    currency: 'silver',
    singleCost: 2000,
    tenCost: 18000,
    rates: { 3: 0.85, 4: 0.14, 5: 0.01 },
  },
  hundred: {
    id: 'hundred',
    name: '百里挑一',
    subtitle: '元宝精锐 · 高概率4★上忍，可出5★传奇',
    currency: 'yuanbao',
    singleCost: 120,
    tenCost: 1080,
    rates: { 3: 0.56, 4: 0.38, 5: 0.06 },
  },
  ten_thousand: {
    id: 'ten_thousand',
    name: '万里挑一',
    subtitle: '传说卡池 · 50抽必出5★，十连必出4★+',
    currency: 'yuanbao',
    singleCost: 280,
    tenCost: 2500,
    rates: { 3: 0.35, 4: 0.51, 5: 0.14 },
  },
};

function pickByRarity(rarity: Rarity, rng: () => number): string {
  const pool = NINJAS.filter((n) => n.rarity === rarity);
  const idx = Math.floor(rng() * pool.length);
  return pool[idx].id;
}

export function rollRarity(banner: BannerConfig, pityCount: number, guarantee4Plus: boolean, rng: () => number): Rarity {
  if (banner.id === 'ten_thousand' && pityCount + 1 >= 50) {
    return 5;
  }
  const r = rng();
  if (r < banner.rates[5]) return 5;
  if (r < banner.rates[5] + banner.rates[4]) return 4;
  return guarantee4Plus ? 4 : 3;
}

export function performGacha(
  state: GameState,
  bannerId: BannerId,
  count: 1 | 10,
  useToken = false,
  rng: () => number = Math.random
): { nextState: GameState; records: GachaRecord[]; error?: string } {
  const banner = BANNERS[bannerId];
  let silver = state.silver;
  let yuanbao = state.yuanbao;
  let recruitTokens = state.recruitTokens;

  if (count === 1 && useToken && bannerId === 'ten_thousand') {
    if (recruitTokens < 1) return { nextState: state, records: [], error: '万里招募令不足' };
    recruitTokens -= 1;
  } else {
    const cost = count === 1 ? banner.singleCost : banner.tenCost;
    if (banner.currency === 'silver') {
      if (silver < cost) return { nextState: state, records: [], error: '银币不足' };
      silver -= cost;
    } else {
      if (yuanbao < cost) return { nextState: state, records: [], error: '元宝不足' };
      yuanbao -= cost;
    }
  }

  let pity = state.gachaPity;
  const ownedTemplateIds = new Set(state.ninjas.map((n) => n.templateId));
  const newNinjas: NinjaInstance[] = [...state.ninjas];
  const fragments = { ...state.ninjaFragments };
  const codexSet = new Set(state.codexUnlocked);
  const records: GachaRecord[] = [];
  let bonusPills = 0;

  let has4PlusInTen = false;

  for (let i = 0; i < count; i++) {
    const force4Plus = count === 10 && i === 9 && !has4PlusInTen;
    const rarity = rollRarity(banner, pity, force4Plus, rng);
    if (rarity >= 4) has4PlusInTen = true;

    if (bannerId === 'ten_thousand') {
      pity = rarity === 5 ? 0 : pity + 1;
    }

    const templateId = pickByRarity(rarity, rng);
    const tpl = NINJA_MAP[templateId];
    codexSet.add(templateId);

    if (ownedTemplateIds.has(templateId) && rarity >= 4) {
      // Duplicate 4★/5★ auto-converts into fragments + pills!
      const fragGain = rarity === 5 ? 12 : 8;
      fragments[templateId] = (fragments[templateId] ?? 0) + fragGain;
      bonusPills += rarity === 5 ? 5 : 2;
      records.push({
        templateId,
        isDuplicate: true,
        fragmentsGained: fragGain,
        rarity,
      });
    } else {
      ownedTemplateIds.add(templateId);
      newNinjas.push({
        uid: `nj_${Date.now()}_${Math.floor(rng() * 1e6)}_${i}`,
        templateId: tpl.id,
        level: 1,
        exp: 0,
        reincarnation: 0,
        equips: {},
      });
      records.push({
        templateId,
        isDuplicate: false,
        fragmentsGained: 0,
        rarity,
      });
    }
  }

  return {
    nextState: {
      ...state,
      silver,
      yuanbao,
      recruitTokens,
      ninjas: newNinjas,
      ninjaFragments: fragments,
      gachaPity: pity,
      totalPulls: state.totalPulls + count,
      pills: state.pills + bonusPills,
      codexUnlocked: Array.from(codexSet),
    },
    records,
  };
}
