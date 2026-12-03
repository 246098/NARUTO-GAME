import { EQUIPMENT_MAP } from '../data/equipments';
import { NINJA_MAP } from '../data/ninjas';
import { EquipSlot, GameState, NinjaInstance } from '../data/types';

export const MAX_NINJA_LEVEL = 50;
export const MAX_REINCARNATION = 5;

export function expNeededForLevel(level: number): number {
  return 60 + level * level * 8;
}

export function applyNinjaExp(ninja: NinjaInstance, gainedExp: number): NinjaInstance {
  let level = ninja.level;
  let exp = ninja.exp + gainedExp;
  while (level < MAX_NINJA_LEVEL) {
    const need = expNeededForLevel(level);
    if (exp < need) break;
    exp -= need;
    level += 1;
  }
  if (level >= MAX_NINJA_LEVEL) {
    level = MAX_NINJA_LEVEL;
    exp = 0;
  }
  return { ...ninja, level, exp };
}

export function feedPillsToNinja(
  state: GameState,
  ninjaUid: string,
  pillCount: number
): { nextState: GameState; error?: string } {
  if (pillCount <= 0 || state.pills < pillCount) {
    return { nextState: state, error: '兵粮丸数量不足' };
  }
  const idx = state.ninjas.findIndex((n) => n.uid === ninjaUid);
  if (idx === -1) return { nextState: state, error: '未找到忍者' };
  const target = state.ninjas[idx];
  if (target.level >= MAX_NINJA_LEVEL) {
    return { nextState: state, error: '已达50级上限，可进行转生突破' };
  }
  const updated = applyNinjaExp(target, pillCount * 240);
  const ninjas = [...state.ninjas];
  ninjas[idx] = updated;
  return {
    nextState: {
      ...state,
      pills: state.pills - pillCount,
      ninjas,
    },
  };
}

export function feedFodderNinjas(
  state: GameState,
  targetUid: string,
  fodderUids: string[]
): { nextState: GameState; error?: string } {
  if (fodderUids.length === 0) return { nextState: state, error: '请选择消耗卡牌' };
  const target = state.ninjas.find((n) => n.uid === targetUid);
  if (!target) return { nextState: state, error: '目标忍者不存在' };
  if (target.level >= MAX_NINJA_LEVEL) return { nextState: state, error: '已达50级上限，请先转生' };

  const lineupSet = new Set(state.lineup.filter(Boolean));
  const fodderSet = new Set(fodderUids);
  if (fodderSet.has(targetUid)) return { nextState: state, error: '不能吞噬自己' };

  let gainedExp = 0;
  for (const uid of fodderSet) {
    if (lineupSet.has(uid)) return { nextState: state, error: '已上阵忍者不能作为经验卡' };
    const f = state.ninjas.find((n) => n.uid === uid);
    if (!f) continue;
    const tpl = NINJA_MAP[f.templateId];
    gainedExp += (tpl.rarity === 5 ? 900 : tpl.rarity === 4 ? 420 : 180) + f.level * 45;
  }

  const ninjas = state.ninjas
    .filter((n) => !fodderSet.has(n.uid))
    .map((n) => (n.uid === targetUid ? applyNinjaExp(n, gainedExp) : n));

  return {
    nextState: {
      ...state,
      ninjas,
    },
  };
}

export function getReincarnationCost(ninja: NinjaInstance): { dan: number; silver: number } {
  const tpl = NINJA_MAP[ninja.templateId];
  const tier = ninja.reincarnation + 1;
  const rarityBase = tpl.rarity === 5 ? 5 : tpl.rarity === 4 ? 3 : 2;
  return {
    dan: rarityBase * tier,
    silver: 2500 * tier * tpl.rarity,
  };
}

export function reincarnateNinja(
  state: GameState,
  ninjaUid: string
): { nextState: GameState; error?: string } {
  const idx = state.ninjas.findIndex((n) => n.uid === ninjaUid);
  if (idx === -1) return { nextState: state, error: '未找到忍者' };
  const target = state.ninjas[idx];
  if (target.level < MAX_NINJA_LEVEL) {
    return { nextState: state, error: '需先将忍者升至50级才可转生' };
  }
  if (target.reincarnation >= MAX_REINCARNATION) {
    return { nextState: state, error: '已达最高转生境界 (+5)' };
  }
  const cost = getReincarnationCost(target);
  if (state.reincarnationDan < cost.dan) {
    return { nextState: state, error: `转生丹不足（需要 ${cost.dan} 颗）` };
  }
  if (state.silver < cost.silver) {
    return { nextState: state, error: `银币不足（需要 ${cost.silver}）` };
  }

  const updated: NinjaInstance = {
    ...target,
    reincarnation: target.reincarnation + 1,
    // Keep at Lv.50 or let player enjoy instant power jump! Keeping Lv.50 + tier+1 is super satisfying and faithful to capped turn-ins.
    level: MAX_NINJA_LEVEL,
    exp: 0,
  };
  const ninjas = [...state.ninjas];
  ninjas[idx] = updated;

  return {
    nextState: {
      ...state,
      reincarnationDan: state.reincarnationDan - cost.dan,
      silver: state.silver - cost.silver,
      ninjas,
    },
  };
}

export function synthesizeNinjaFromFragments(
  state: GameState,
  templateId: string
): { nextState: GameState; error?: string } {
  const tpl = NINJA_MAP[templateId];
  if (!tpl) return { nextState: state, error: '无效忍者图鉴' };
  const have = state.ninjaFragments[templateId] ?? 0;
  if (have < tpl.fragmentsNeeded) {
    return { nextState: state, error: `碎片不足（${have}/${tpl.fragmentsNeeded}）` };
  }
  const newNinja: NinjaInstance = {
    uid: `nj_syn_${Date.now()}_${Math.floor(Math.random() * 1e5)}`,
    templateId,
    level: 1,
    exp: 0,
    reincarnation: 0,
    equips: {},
  };
  const codexSet = new Set(state.codexUnlocked);
  codexSet.add(templateId);

  return {
    nextState: {
      ...state,
      ninjaFragments: {
        ...state.ninjaFragments,
        [templateId]: have - tpl.fragmentsNeeded,
      },
      ninjas: [...state.ninjas, newNinja],
      codexUnlocked: Array.from(codexSet),
    },
  };
}

export function upgradeEquipment(
  state: GameState,
  equipUid: string,
  times: 1 | 5 = 1
): { nextState: GameState; upgraded: number; error?: string } {
  const idx = state.equipments.findIndex((e) => e.uid === equipUid);
  if (idx === -1) return { nextState: state, upgraded: 0, error: '未找到装备' };
  let eq = { ...state.equipments[idx] };
  let silver = state.silver;
  let upgraded = 0;

  for (let i = 0; i < times; i++) {
    if (eq.level >= state.playerLevel + 10 || eq.level >= 50) break;
    const tpl = EQUIPMENT_MAP[eq.templateId];
    const cost = 180 + eq.level * 95 * (tpl.rarity - 1);
    if (silver < cost) {
      if (upgraded === 0) return { nextState: state, upgraded: 0, error: `银币不足（需 ${cost}）` };
      break;
    }
    silver -= cost;
    eq.level += 1;
    upgraded += 1;
  }

  if (upgraded === 0) {
    return { nextState: state, upgraded: 0, error: '装备已达当前强化上限' };
  }
  const equipments = [...state.equipments];
  equipments[idx] = eq;
  return {
    nextState: { ...state, silver, equipments },
    upgraded,
  };
}

export function autoEquipBestForNinja(state: GameState, ninjaUid: string): GameState {
  const ninjaIdx = state.ninjas.findIndex((n) => n.uid === ninjaUid);
  if (ninjaIdx === -1) return state;

  const target = state.ninjas[ninjaIdx];
  const slots: EquipSlot[] = ['weapon', 'armor', 'scroll', 'accessory'];

  // Find equipment uids currently equipped by OTHER ninjas
  const usedByOthers = new Set<string>();
  for (const n of state.ninjas) {
    if (n.uid === ninjaUid) continue;
    for (const eqUid of Object.values(n.equips)) {
      if (eqUid) usedByOthers.add(eqUid);
    }
  }

  const nextEquips: Partial<Record<EquipSlot, string>> = { ...target.equips };

  for (const slot of slots) {
    const candidates = state.equipments.filter((e) => {
      if (usedByOthers.has(e.uid)) return false;
      const tpl = EQUIPMENT_MAP[e.templateId];
      return tpl?.slot === slot;
    });
    if (candidates.length === 0) continue;
    candidates.sort((a, b) => {
      const ta = EQUIPMENT_MAP[a.templateId];
      const tb = EQUIPMENT_MAP[b.templateId];
      const scoreA = ta.rarity * 1000 + a.level * 20;
      const scoreB = tb.rarity * 1000 + b.level * 20;
      return scoreB - scoreA;
    });
    nextEquips[slot] = candidates[0].uid;
  }

  const ninjas = [...state.ninjas];
  ninjas[ninjaIdx] = { ...target, equips: nextEquips };
  return { ...state, ninjas };
}

export function applyRegen(state: GameState, now = Date.now()): GameState {
  const elapsedMin = Math.floor((now - state.lastRegenAt) / 60000);
  if (elapsedMin < 1) return state;
  const staminaGain = Math.floor(elapsedMin / 2); // 1 stamina every 2 mins
  const energyGain = Math.floor(elapsedMin / 5); // 1 energy every 5 mins
  if (staminaGain <= 0 && energyGain <= 0) return state;

  return {
    ...state,
    stamina: Math.min(state.maxStamina, Math.max(state.stamina, state.stamina + staminaGain)),
    energy: Math.min(state.maxEnergy, Math.max(state.energy, state.energy + energyGain)),
    lastRegenAt: now,
  };
}
