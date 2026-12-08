import {
  CULTIVATION_SUPPLIES,
  EIGHT_GATES,
  EQUIP_GRADES,
  GOD_CARD_RECIPES,
  MARKS,
  MARK_MAP,
  MARK_SETS,
  PETS,
  PET_MAP,
} from '../data/cultivation';
import { EQUIPMENT_MAP } from '../data/equipments';
import { NINJA_MAP } from '../data/ninjas';
import {
  BattlePet,
  GameState,
  MarkInstance,
  MarkSetId,
  NinjaInstance,
  PetInstance,
} from '../data/types';

export const MAX_PET_LEVEL = 50;
export const MAX_PET_STAR = 10;
export const MAX_PET_RANK = 5;
export const MAX_BREAKTHROUGH = 10;
export const MAX_EIGHT_GATES = 8;
export const MAX_SKILL_LEVEL = 10;
export const MAX_EQUIP_GRADE = 5;
export const MAX_MARK_TIER = 5;

/* ==================== 1. 通灵兽与通灵阵 ==================== */

export function getPetStats(pet: PetInstance) {
  const tpl = PET_MAP[pet.templateId];
  if (!tpl) {
    return { atk: 0, def: 0, hp: 0, chakra: 0, triggerRate: 0, combatPower: 0 };
  }
  const lvlOffset = Math.max(1, pet.level) - 1;
  const starMult = 1 + pet.star * 0.08;
  const rankMult = 1 + pet.rank * 0.25;
  const totalMult = starMult * rankMult;

  const atk = Math.round((tpl.baseAtk + tpl.growthAtk * lvlOffset) * totalMult);
  const def = Math.round((tpl.baseDef + tpl.growthDef * lvlOffset) * totalMult);
  const hp = Math.round((tpl.baseHp + tpl.growthHp * lvlOffset) * totalMult);
  const chakra = Math.round((tpl.baseChakra + tpl.growthChakra * lvlOffset) * totalMult);
  const triggerRate = Math.min(0.85, tpl.baseTriggerRate + pet.rank * 0.04 + pet.star * 0.01);
  const combatPower = Math.round(atk * 2.2 + def * 1.8 + hp * 0.4 + chakra * 1.2 + triggerRate * 600);

  return { atk, def, hp, chakra, triggerRate, combatPower };
}

export function getPsychicArrayBonuses(state: Pick<GameState, 'pets' | 'psychicArray'>): {
  atkBonus: number;
  defBonus: number;
  hpBonus: number;
  chakraBonus: number;
  activePet: BattlePet | null;
} {
  const pets = state.pets ?? [];
  const array = state.psychicArray ?? [];
  const petMap: Record<string, PetInstance> = {};
  for (const p of pets) petMap[p.uid] = p;

  let atkBonus = 0;
  let defBonus = 0;
  let hpBonus = 0;
  let chakraBonus = 0;
  let activePet: BattlePet | null = null;

  for (let i = 0; i < array.length; i++) {
    const uid = array[i];
    if (!uid) continue;
    const pet = petMap[uid];
    if (!pet) continue;
    const tpl = PET_MAP[pet.templateId];
    if (!tpl) continue;
    const st = getPetStats(pet);
    const ratio = i === 0 ? 0.45 : 0.18;
    atkBonus += Math.round(st.atk * ratio);
    defBonus += Math.round(st.def * ratio);
    hpBonus += Math.round(st.hp * ratio);
    chakraBonus += Math.round(st.chakra * ratio);

    if (i === 0) {
      activePet = {
        name: tpl.name,
        vectorKey: tpl.vectorKey,
        skillName: tpl.skillName,
        atk: st.atk,
        chakra: st.chakra,
        powerMult: tpl.skillPowerMult + pet.rank * 0.14,
        triggerRate: st.triggerRate,
        accentColor: tpl.accentColor,
      };
    }
  }

  return { atkBonus, defBonus, hpBonus, chakraBonus, activePet };
}

export function synthesizePetFromFragments(
  state: GameState,
  templateId: string
): { nextState: GameState; error?: string } {
  const tpl = PET_MAP[templateId];
  if (!tpl) return { nextState: state, error: '无效通灵兽图鉴' };
  const have = state.petFragments[templateId] ?? 0;
  if (have < tpl.fragmentsNeeded) {
    return { nextState: state, error: `通灵兽碎片不足（${have}/${tpl.fragmentsNeeded}）` };
  }
  const newPet: PetInstance = {
    uid: `pet_syn_${Date.now()}_${Math.floor(Math.random() * 1e5)}`,
    templateId,
    level: 1,
    star: 0,
    starExp: 0,
    rank: 0,
  };
  return {
    nextState: {
      ...state,
      petFragments: {
        ...state.petFragments,
        [templateId]: have - tpl.fragmentsNeeded,
      },
      pets: [...state.pets, newPet],
    },
  };
}

export function levelUpPet(
  state: GameState,
  petUid: string,
  times = 1
): { nextState: GameState; gained: number; error?: string } {
  const idx = state.pets.findIndex((p) => p.uid === petUid);
  if (idx === -1) return { nextState: state, gained: 0, error: '未找到通灵兽' };
  let pet = { ...state.pets[idx] };
  let food = state.petFood;
  let silver = state.silver;
  let gained = 0;

  for (let i = 0; i < times; i++) {
    if (pet.level >= MAX_PET_LEVEL) {
      if (gained === 0) return { nextState: state, gained: 0, error: '通灵兽已达满级 Lv.50' };
      break;
    }
    const foodCost = 2 + Math.floor(pet.level / 5);
    const silverCost = 400 + pet.level * 120;
    if (food < foodCost) {
      if (gained === 0) return { nextState: state, gained: 0, error: `通灵口粮不足（需要 ${foodCost}）` };
      break;
    }
    if (silver < silverCost) {
      if (gained === 0) return { nextState: state, gained: 0, error: `银币不足（需要 ${silverCost}）` };
      break;
    }
    food -= foodCost;
    silver -= silverCost;
    pet.level += 1;
    gained += 1;
  }

  const pets = [...state.pets];
  pets[idx] = pet;
  return {
    nextState: { ...state, petFood: food, silver, pets },
    gained,
  };
}

export function trainPet(
  state: GameState,
  petUid: string,
  mode: 'normal' | 'special',
  rng: () => number = Math.random
): { nextState: GameState; crit: boolean; leveledStar: boolean; error?: string } {
  const idx = state.pets.findIndex((p) => p.uid === petUid);
  if (idx === -1) return { nextState: state, crit: false, leveledStar: false, error: '未找到通灵兽' };
  const target = state.pets[idx];
  if (target.star >= MAX_PET_STAR) {
    return { nextState: state, crit: false, leveledStar: false, error: '通灵兽已达最高 10 星' };
  }

  let petFood = state.petFood;
  let silver = state.silver;
  let yuanbao = state.yuanbao;

  if (mode === 'normal') {
    if (petFood < 3) return { nextState: state, crit: false, leveledStar: false, error: '通灵口粮不足（需 3 份）' };
    if (silver < 1200) return { nextState: state, crit: false, leveledStar: false, error: '银币不足（需 1200）' };
    petFood -= 3;
    silver -= 1200;
  } else {
    if (yuanbao < 35) return { nextState: state, crit: false, leveledStar: false, error: '元宝不足（特训需 35 元宝）' };
    yuanbao -= 35;
  }

  const critChance = mode === 'special' ? 0.5 : 0.18;
  const crit = rng() < critChance;
  const baseExp = mode === 'special' ? 42 : 24;
  const gainedExp = Math.round(baseExp * (crit ? 2.5 : 1));

  let star = target.star;
  let starExp = target.starExp + gainedExp;
  let leveledStar = false;
  while (starExp >= 100 && star < MAX_PET_STAR) {
    starExp -= 100;
    star += 1;
    leveledStar = true;
  }
  if (star >= MAX_PET_STAR) starExp = 0;

  const pets = [...state.pets];
  pets[idx] = { ...target, star, starExp };
  return {
    nextState: { ...state, petFood, silver, yuanbao, pets },
    crit,
    leveledStar,
  };
}

export function advancePet(
  state: GameState,
  petUid: string
): { nextState: GameState; error?: string } {
  const idx = state.pets.findIndex((p) => p.uid === petUid);
  if (idx === -1) return { nextState: state, error: '未找到通灵兽' };
  const target = state.pets[idx];
  if (target.rank >= MAX_PET_RANK) {
    return { nextState: state, error: '通灵兽已达最高进阶品阶 (+5)' };
  }
  const reqStar = (target.rank + 1) * 2;
  if (target.star < reqStar) {
    return { nextState: state, error: `进阶 +${target.rank + 1} 需要先驯养至 ${reqStar} 星` };
  }
  const stoneCost = (target.rank + 1) * 4;
  const silverCost = (target.rank + 1) * 4500;
  if (state.petAdvanceStones < stoneCost) {
    return { nextState: state, error: `通灵进阶丹不足（需要 ${stoneCost} 颗）` };
  }
  if (state.silver < silverCost) {
    return { nextState: state, error: `银币不足（需要 ${silverCost}）` };
  }

  const pets = [...state.pets];
  pets[idx] = { ...target, rank: target.rank + 1 };
  return {
    nextState: {
      ...state,
      petAdvanceStones: state.petAdvanceStones - stoneCost,
      silver: state.silver - silverCost,
      pets,
    },
  };
}

export function assignPetToPsychicSlot(
  state: GameState,
  slotIdx: number,
  petUid: string | null
): { nextState: GameState; error?: string } {
  if (slotIdx < 0 || slotIdx >= 6) return { nextState: state, error: '无效通灵阵槽位' };
  const nextArr = [...state.psychicArray];
  while (nextArr.length < 6) nextArr.push(null);

  if (petUid === null) {
    nextArr[slotIdx] = null;
    return { nextState: { ...state, psychicArray: nextArr } };
  }

  if (!state.pets.some((p) => p.uid === petUid)) {
    return { nextState: state, error: '未拥有该通灵兽' };
  }
  const oldIdx = nextArr.indexOf(petUid);
  if (oldIdx !== -1 && oldIdx !== slotIdx) {
    nextArr[oldIdx] = nextArr[slotIdx];
  }
  nextArr[slotIdx] = petUid;
  return { nextState: { ...state, psychicArray: nextArr } };
}

/* ==================== 2. 忍者突破 / 潜能 / 八门 / 属性丹 / 忍术升级 ==================== */

export function getBreakthroughCost(ninja: NinjaInstance): { stones: number; silver: number } {
  const tier = (ninja.breakthrough ?? 0) + 1;
  const tpl = NINJA_MAP[ninja.templateId];
  const rFactor = tpl ? tpl.rarity : 4;
  return {
    stones: 3 + tier * 2,
    silver: 1800 * tier + rFactor * 500,
  };
}

export function breakthroughNinja(
  state: GameState,
  ninjaUid: string
): { nextState: GameState; error?: string } {
  const idx = state.ninjas.findIndex((n) => n.uid === ninjaUid);
  if (idx === -1) return { nextState: state, error: '未找到忍者' };
  const target = state.ninjas[idx];
  const current = target.breakthrough ?? 0;
  if (current >= MAX_BREAKTHROUGH) {
    return { nextState: state, error: '已达最高突破境界 (+10)' };
  }
  const cost = getBreakthroughCost(target);
  if (state.breakthroughStones < cost.stones) {
    return { nextState: state, error: `突破石不足（需要 ${cost.stones} 颗）` };
  }
  if (state.silver < cost.silver) {
    return { nextState: state, error: `银币不足（需要 ${cost.silver}）` };
  }

  const ninjas = [...state.ninjas];
  ninjas[idx] = { ...target, breakthrough: current + 1 };
  return {
    nextState: {
      ...state,
      breakthroughStones: state.breakthroughStones - cost.stones,
      silver: state.silver - cost.silver,
      ninjas,
    },
  };
}

export function rollNinjaPotential(
  state: GameState,
  ninjaUid: string,
  mode: 'normal' | 'elite',
  rng: () => number = Math.random
): { nextState: GameState; error?: string } {
  const idx = state.ninjas.findIndex((n) => n.uid === ninjaUid);
  if (idx === -1) return { nextState: state, error: '未找到忍者' };
  const target = state.ninjas[idx];

  let potentialPills = state.potentialPills;
  let silver = state.silver;
  let yuanbao = state.yuanbao;

  if (mode === 'normal') {
    if (potentialPills < 2) return { nextState: state, error: '潜能洗炼丹不足（需 2 颗）' };
    if (silver < 1000) return { nextState: state, error: '银币不足（需 1000）' };
    potentialPills -= 2;
    silver -= 1000;
  } else {
    if (potentialPills < 2) return { nextState: state, error: '潜能洗炼丹不足（需 2 颗）' };
    if (yuanbao < 30) return { nextState: state, error: '元宝不足（精英洗炼需 30 元宝）' };
    potentialPills -= 2;
    yuanbao -= 30;
  }

  const cur = target.potential ?? { atk: 0, def: 0, hp: 0, chakra: 0 };
  const rollDelta = (min: number, max: number) => Math.round(min + rng() * (max - min));
  const eliteShift = mode === 'elite' ? 12 : 0;

  const nextPot = {
    atk: Math.max(0, Math.min(600, cur.atk + rollDelta(-14 + eliteShift, 34 + eliteShift))),
    def: Math.max(0, Math.min(480, cur.def + rollDelta(-12 + eliteShift, 28 + eliteShift))),
    hp: Math.max(0, Math.min(2800, cur.hp + rollDelta(-60 + eliteShift * 4, 150 + eliteShift * 4))),
    chakra: Math.max(0, Math.min(540, cur.chakra + rollDelta(-12 + eliteShift, 30 + eliteShift))),
  };

  const ninjas = [...state.ninjas];
  ninjas[idx] = { ...target, pendingPotential: nextPot };
  return {
    nextState: { ...state, potentialPills, silver, yuanbao, ninjas },
  };
}

export function confirmNinjaPotential(
  state: GameState,
  ninjaUid: string,
  accept: boolean
): { nextState: GameState; error?: string } {
  const idx = state.ninjas.findIndex((n) => n.uid === ninjaUid);
  if (idx === -1) return { nextState: state, error: '未找到忍者' };
  const target = state.ninjas[idx];
  if (!target.pendingPotential) {
    return { nextState: state, error: '当前没有待确认的洗炼潜能' };
  }
  const ninjas = [...state.ninjas];
  ninjas[idx] = {
    ...target,
    potential: accept ? { ...target.pendingPotential } : target.potential ?? { atk: 0, def: 0, hp: 0, chakra: 0 },
    pendingPotential: null,
  };
  return { nextState: { ...state, ninjas } };
}

export function openEightGate(
  state: GameState,
  ninjaUid: string
): { nextState: GameState; openedGateName?: string; error?: string } {
  const idx = state.ninjas.findIndex((n) => n.uid === ninjaUid);
  if (idx === -1) return { nextState: state, error: '未找到忍者' };
  const target = state.ninjas[idx];
  const current = target.eightGates ?? 0;
  if (current >= MAX_EIGHT_GATES) {
    return { nextState: state, error: '八门遁甲已全部开启（死门贯通）' };
  }
  const gateCfg = EIGHT_GATES[current];
  if (state.gateScrolls < gateCfg.scrollCost) {
    return { nextState: state, error: `八门秘卷不足（开启${gateCfg.name}需 ${gateCfg.scrollCost} 卷）` };
  }
  if (state.silver < gateCfg.silverCost) {
    return { nextState: state, error: `银币不足（需要 ${gateCfg.silverCost}）` };
  }

  const ninjas = [...state.ninjas];
  ninjas[idx] = { ...target, eightGates: current + 1 };
  return {
    nextState: {
      ...state,
      gateScrolls: state.gateScrolls - gateCfg.scrollCost,
      silver: state.silver - gateCfg.silverCost,
      ninjas,
    },
    openedGateName: gateCfg.name,
  };
}

export function getMaxDanPerStat(ninja: NinjaInstance): number {
  return 20 + (ninja.breakthrough ?? 0) * 5 + ninja.reincarnation * 5;
}

export function feedAttributeDan(
  state: GameState,
  ninjaUid: string,
  stat: 'atk' | 'def' | 'hp' | 'chakra',
  count = 1
): { nextState: GameState; fed: number; error?: string } {
  const idx = state.ninjas.findIndex((n) => n.uid === ninjaUid);
  if (idx === -1) return { nextState: state, fed: 0, error: '未找到忍者' };
  const target = state.ninjas[idx];
  const cap = getMaxDanPerStat(target);
  const currentMap = target.danCount ?? { atk: 0, def: 0, hp: 0, chakra: 0 };
  const haveBag = state.attrDans[stat] ?? 0;

  if (haveBag <= 0) {
    return { nextState: state, fed: 0, error: '对应属性丹数量不足' };
  }
  const room = cap - currentMap[stat];
  if (room <= 0) {
    return { nextState: state, fed: 0, error: `该属性丹已达上限 (${cap})，突破或转生可提升上限` };
  }
  const fed = Math.min(count, haveBag, room);
  const ninjas = [...state.ninjas];
  ninjas[idx] = {
    ...target,
    danCount: {
      ...currentMap,
      [stat]: currentMap[stat] + fed,
    },
  };
  return {
    nextState: {
      ...state,
      attrDans: {
        ...state.attrDans,
        [stat]: haveBag - fed,
      },
      ninjas,
    },
    fed,
  };
}

export function upgradeNinjaSkill(
  state: GameState,
  ninjaUid: string
): { nextState: GameState; error?: string } {
  const idx = state.ninjas.findIndex((n) => n.uid === ninjaUid);
  if (idx === -1) return { nextState: state, error: '未找到忍者' };
  const target = state.ninjas[idx];
  const current = target.skillLevel ?? 1;
  if (current >= MAX_SKILL_LEVEL) {
    return { nextState: state, error: '忍术奥义已达满级 Lv.10' };
  }
  const scrollCost = 1 + current;
  const silverCost = 1500 * current;
  if (state.jutsuScrolls < scrollCost) {
    return { nextState: state, error: `奥义忍术卷不足（需 ${scrollCost} 卷）` };
  }
  if (state.silver < silverCost) {
    return { nextState: state, error: `银币不足（需 ${silverCost}）` };
  }

  const ninjas = [...state.ninjas];
  ninjas[idx] = { ...target, skillLevel: current + 1 };
  return {
    nextState: {
      ...state,
      jutsuScrolls: state.jutsuScrolls - scrollCost,
      silver: state.silver - silverCost,
      ninjas,
    },
  };
}

/* ==================== 3. 忍者传承 / 卡牌炼魂分解 / 神卡合成 ==================== */

export function inheritNinja(
  state: GameState,
  sourceUid: string,
  targetUid: string,
  mode: 'normal' | 'perfect'
): { nextState: GameState; error?: string } {
  if (sourceUid === targetUid) {
    return { nextState: state, error: '传功源与目标不能是同一名忍者' };
  }
  const srcIdx = state.ninjas.findIndex((n) => n.uid === sourceUid);
  const dstIdx = state.ninjas.findIndex((n) => n.uid === targetUid);
  if (srcIdx === -1 || dstIdx === -1) {
    return { nextState: state, error: '未找到传承忍者' };
  }
  const src = state.ninjas[srcIdx];
  const dst = state.ninjas[dstIdx];

  const hasProgress =
    src.level > 1 ||
    src.reincarnation > 0 ||
    (src.breakthrough ?? 0) > 0 ||
    (src.eightGates ?? 0) > 0 ||
    (src.skillLevel ?? 1) > 1;
  if (!hasProgress) {
    return { nextState: state, error: '源忍者处于初始状态，无需传承' };
  }

  let silver = state.silver;
  let yuanbao = state.yuanbao;
  if (mode === 'normal') {
    if (silver < 5000) return { nextState: state, error: '普通传承需消耗 5000 银币' };
    silver -= 5000;
  } else {
    if (yuanbao < 200) return { nextState: state, error: '完美传承需消耗 200 元宝' };
    yuanbao -= 200;
  }

  const ratio = mode === 'perfect' ? 1.0 : 0.8;
  const srcPot = src.potential ?? { atk: 0, def: 0, hp: 0, chakra: 0 };
  const dstPot = dst.potential ?? { atk: 0, def: 0, hp: 0, chakra: 0 };
  const srcDan = src.danCount ?? { atk: 0, def: 0, hp: 0, chakra: 0 };
  const dstDan = dst.danCount ?? { atk: 0, def: 0, hp: 0, chakra: 0 };

  const nextDst: NinjaInstance = {
    ...dst,
    level: Math.min(50, Math.max(dst.level, Math.max(1, Math.round(src.level * ratio)))),
    reincarnation: Math.min(5, Math.max(dst.reincarnation, Math.floor(src.reincarnation * ratio))),
    breakthrough: Math.min(10, Math.max(dst.breakthrough ?? 0, Math.floor((src.breakthrough ?? 0) * ratio))),
    eightGates: Math.min(8, Math.max(dst.eightGates ?? 0, Math.floor((src.eightGates ?? 0) * ratio))),
    skillLevel: Math.min(10, Math.max(dst.skillLevel ?? 1, Math.max(1, Math.round((src.skillLevel ?? 1) * ratio)))),
    potential: {
      atk: Math.max(dstPot.atk, Math.round(srcPot.atk * ratio)),
      def: Math.max(dstPot.def, Math.round(srcPot.def * ratio)),
      hp: Math.max(dstPot.hp, Math.round(srcPot.hp * ratio)),
      chakra: Math.max(dstPot.chakra, Math.round(srcPot.chakra * ratio)),
    },
    danCount: {
      atk: Math.max(dstDan.atk, Math.floor(srcDan.atk * ratio)),
      def: Math.max(dstDan.def, Math.floor(srcDan.def * ratio)),
      hp: Math.max(dstDan.hp, Math.floor(srcDan.hp * ratio)),
      chakra: Math.max(dstDan.chakra, Math.floor(srcDan.chakra * ratio)),
    },
  };

  const resetSrc: NinjaInstance = {
    ...src,
    level: 1,
    exp: 0,
    reincarnation: 0,
    breakthrough: 0,
    eightGates: 0,
    skillLevel: 1,
    potential: { atk: 0, def: 0, hp: 0, chakra: 0 },
    pendingPotential: null,
    danCount: { atk: 0, def: 0, hp: 0, chakra: 0 },
  };

  const ninjas = [...state.ninjas];
  ninjas[srcIdx] = resetSrc;
  ninjas[dstIdx] = nextDst;
  return {
    nextState: { ...state, silver, yuanbao, ninjas },
  };
}

export function splitNinjaCard(
  state: GameState,
  ninjaUid: string
): {
  nextState: GameState;
  soulsGained: number;
  pillsGained: number;
  stonesGained: number;
  error?: string;
} {
  if (state.lineup.includes(ninjaUid)) {
    return { nextState: state, soulsGained: 0, pillsGained: 0, stonesGained: 0, error: '已上阵忍者不可分解' };
  }
  if (state.ninjas.length <= 1) {
    return { nextState: state, soulsGained: 0, pillsGained: 0, stonesGained: 0, error: '至少保留 1 名忍者' };
  }
  const target = state.ninjas.find((n) => n.uid === ninjaUid);
  if (!target) {
    return { nextState: state, soulsGained: 0, pillsGained: 0, stonesGained: 0, error: '未找到目标忍者' };
  }
  const tpl = NINJA_MAP[target.templateId];
  const baseSouls = tpl?.rarity === 5 ? 90 : tpl?.rarity === 4 ? 40 : 18;
  const soulsGained = baseSouls + target.reincarnation * 30 + (target.breakthrough ?? 0) * 12;
  const pillsGained = 4 + Math.floor(target.level * 0.6);
  const stonesGained = 2 + (target.breakthrough ?? 0) * 2;

  return {
    nextState: {
      ...state,
      ninjaSouls: state.ninjaSouls + soulsGained,
      pills: state.pills + pillsGained,
      breakthroughStones: state.breakthroughStones + stonesGained,
      ninjas: state.ninjas.filter((n) => n.uid !== ninjaUid),
    },
    soulsGained,
    pillsGained,
    stonesGained,
  };
}

export function synthesizeGodCard(
  state: GameState,
  matUid1: string,
  matUid2: string,
  targetTemplateId: string
): { nextState: GameState; error?: string } {
  const recipe = GOD_CARD_RECIPES.find((r) => r.targetTemplateId === targetTemplateId);
  if (!recipe) return { nextState: state, error: '无效神卡配方' };
  if (matUid1 === matUid2) return { nextState: state, error: '需选择两张不同的材料忍者卡' };
  if (state.lineup.includes(matUid1) || state.lineup.includes(matUid2)) {
    return { nextState: state, error: '上阵忍者不可作为神卡合成材料' };
  }

  const m1 = state.ninjas.find((n) => n.uid === matUid1);
  const m2 = state.ninjas.find((n) => n.uid === matUid2);
  if (!m1 || !m2) return { nextState: state, error: '材料忍者不存在' };

  const t1 = NINJA_MAP[m1.templateId];
  const t2 = NINJA_MAP[m2.templateId];
  if (!t1 || !t2 || t1.rarity < 4 || t2.rarity < 4) {
    return { nextState: state, error: '神卡合成需消耗两张 4★ 及以上忍者卡' };
  }

  if (state.godCardEssence < recipe.essenceCost) {
    return { nextState: state, error: `神卡精粹不足（需要 ${recipe.essenceCost}）` };
  }
  if (state.ninjaSouls < recipe.soulCost) {
    return { nextState: state, error: `忍魂不足（需要 ${recipe.soulCost}）` };
  }
  if (state.silver < recipe.silverCost) {
    return { nextState: state, error: `银币不足（需要 ${recipe.silverCost}）` };
  }

  const newGod: NinjaInstance = {
    uid: `nj_god_${Date.now()}_${Math.floor(Math.random() * 1e5)}`,
    templateId: targetTemplateId,
    level: 20,
    exp: 0,
    reincarnation: 1,
    breakthrough: 2,
    eightGates: 2,
    skillLevel: 2,
    potential: { atk: 60, def: 45, hp: 260, chakra: 55 },
    equips: {},
  };

  const codexSet = new Set(state.codexUnlocked);
  codexSet.add(targetTemplateId);

  return {
    nextState: {
      ...state,
      godCardEssence: state.godCardEssence - recipe.essenceCost,
      ninjaSouls: state.ninjaSouls - recipe.soulCost,
      silver: state.silver - recipe.silverCost,
      ninjas: [...state.ninjas.filter((n) => n.uid !== matUid1 && n.uid !== matUid2), newGod],
      codexUnlocked: Array.from(codexSet),
    },
  };
}

/* ==================== 4. 装备升阶 & 印记融合与套装 ==================== */

export function advanceEquipment(
  state: GameState,
  equipUid: string
): { nextState: GameState; newGradeName?: string; error?: string } {
  const idx = state.equipments.findIndex((e) => e.uid === equipUid);
  if (idx === -1) return { nextState: state, error: '未找到忍具装备' };
  const eq = state.equipments[idx];
  const curGrade = eq.grade ?? 0;
  if (curGrade >= MAX_EQUIP_GRADE) {
    return { nextState: state, error: '该装备已升至最高仙器品阶' };
  }
  const nextCfg = EQUIP_GRADES[curGrade + 1];
  const tpl = EQUIPMENT_MAP[eq.templateId];
  const rarityDiscount = tpl && tpl.rarity === 3 ? 0.8 : 1;
  const stoneCost = Math.max(2, Math.round(nextCfg.stoneCost * rarityDiscount));
  const silverCost = Math.round(nextCfg.silverCost * rarityDiscount);

  if (state.equipRefineStones < stoneCost) {
    return { nextState: state, error: `淬炼精铁不足（需要 ${stoneCost} 块）` };
  }
  if (state.silver < silverCost) {
    return { nextState: state, error: `银币不足（需要 ${silverCost}）` };
  }

  const equipments = [...state.equipments];
  equipments[idx] = { ...eq, grade: curGrade + 1 };
  return {
    nextState: {
      ...state,
      equipRefineStones: state.equipRefineStones - stoneCost,
      silver: state.silver - silverCost,
      equipments,
    },
    newGradeName: nextCfg.name,
  };
}

export function getMarkStats(mark: MarkInstance) {
  const tpl = MARK_MAP[mark.templateId];
  if (!tpl) return { atk: 0, def: 0, hp: 0, chakra: 0 };
  const mult = 1 + (mark.tier - 1) * 0.55;
  return {
    atk: Math.round(tpl.baseAtk * mult),
    def: Math.round(tpl.baseDef * mult),
    hp: Math.round(tpl.baseHp * mult),
    chakra: Math.round(tpl.baseChakra * mult),
  };
}

export function getMarkSetBonuses(state: Pick<GameState, 'marks' | 'equippedMarks'>): {
  flatAtk: number;
  flatDef: number;
  flatHp: number;
  flatChakra: number;
  atkPct: number;
  defPct: number;
  hpPct: number;
  chakraPct: number;
  triggerPct: number;
  activeSetLabels: string[];
} {
  const marks = state.marks ?? [];
  const equipped = state.equippedMarks ?? [];
  const map: Record<string, MarkInstance> = {};
  for (const m of marks) map[m.uid] = m;

  let flatAtk = 0;
  let flatDef = 0;
  let flatHp = 0;
  let flatChakra = 0;
  const setCounts: Record<MarkSetId, number> = {
    crimson_war: 0,
    iron_guard: 0,
    sage_flow: 0,
  };

  for (const uid of equipped) {
    if (!uid) continue;
    const mk = map[uid];
    if (!mk) continue;
    const tpl = MARK_MAP[mk.templateId];
    if (!tpl) continue;
    const st = getMarkStats(mk);
    flatAtk += st.atk;
    flatDef += st.def;
    flatHp += st.hp;
    flatChakra += st.chakra;
    setCounts[tpl.setId] = (setCounts[tpl.setId] ?? 0) + 1;
  }

  let atkPct = 0;
  let defPct = 0;
  let hpPct = 0;
  let chakraPct = 0;
  let triggerPct = 0;
  const activeSetLabels: string[] = [];

  (Object.keys(setCounts) as MarkSetId[]).forEach((setId) => {
    const cnt = setCounts[setId];
    const cfg = MARK_SETS[setId];
    if (cnt >= 2) {
      atkPct += cfg.twoPiece.atkPct ?? 0;
      defPct += cfg.twoPiece.defPct ?? 0;
      hpPct += cfg.twoPiece.hpPct ?? 0;
      chakraPct += cfg.twoPiece.chakraPct ?? 0;
      activeSetLabels.push(`${cfg.name}(2件)`);
    }
    if (cnt >= 4) {
      atkPct += cfg.fourPiece.atkPct ?? 0;
      defPct += cfg.fourPiece.defPct ?? 0;
      hpPct += cfg.fourPiece.hpPct ?? 0;
      chakraPct += cfg.fourPiece.chakraPct ?? 0;
      triggerPct += cfg.fourPiece.triggerPct ?? 0;
      activeSetLabels.push(`${cfg.name}(4件)`);
    }
  });

  return {
    flatAtk,
    flatDef,
    flatHp,
    flatChakra,
    atkPct,
    defPct,
    hpPct,
    chakraPct,
    triggerPct,
    activeSetLabels,
  };
}

export function equipMark(
  state: GameState,
  slotIdx: number,
  markUid: string | null
): { nextState: GameState; error?: string } {
  if (slotIdx < 0 || slotIdx >= 4) return { nextState: state, error: '无效印记槽位' };
  const nextSlots = [...state.equippedMarks];
  while (nextSlots.length < 4) nextSlots.push(null);

  if (markUid === null) {
    nextSlots[slotIdx] = null;
    return { nextState: { ...state, equippedMarks: nextSlots } };
  }
  if (!state.marks.some((m) => m.uid === markUid)) {
    return { nextState: state, error: '印记不存在' };
  }
  const oldIdx = nextSlots.indexOf(markUid);
  if (oldIdx !== -1 && oldIdx !== slotIdx) {
    nextSlots[oldIdx] = nextSlots[slotIdx];
  }
  nextSlots[slotIdx] = markUid;
  return { nextState: { ...state, equippedMarks: nextSlots } };
}

export function fuseMarks(
  state: GameState,
  markUidA: string,
  markUidB: string
): { nextState: GameState; resultTier?: number; error?: string } {
  if (markUidA === markUidB) return { nextState: state, error: '需选择两枚不同的印记' };
  const mA = state.marks.find((m) => m.uid === markUidA);
  const mB = state.marks.find((m) => m.uid === markUidB);
  if (!mA || !mB) return { nextState: state, error: '印记不存在' };
  if (mA.templateId !== mB.templateId) {
    return { nextState: state, error: '需两枚相同类型的印记才可融合' };
  }
  if (mA.tier !== mB.tier) {
    return { nextState: state, error: '需两枚相同品阶的印记才可融合' };
  }
  if (mA.tier >= MAX_MARK_TIER) {
    return { nextState: state, error: '已达最高 5 阶印记' };
  }
  const silverCost = mA.tier * 2500;
  if (state.silver < silverCost) {
    return { nextState: state, error: `银币不足（融合需 ${silverCost}）` };
  }

  const newTier = mA.tier + 1;
  const fused: MarkInstance = {
    uid: `mk_fuse_${Date.now()}_${Math.floor(Math.random() * 1e5)}`,
    templateId: mA.templateId,
    tier: newTier,
  };

  const nextSlots = state.equippedMarks.map((uid) =>
    uid === markUidA ? fused.uid : uid === markUidB ? null : uid
  );
  const nextMarks = state.marks
    .filter((m) => m.uid !== markUidA && m.uid !== markUidB)
    .concat(fused);

  return {
    nextState: {
      ...state,
      silver: state.silver - silverCost,
      marks: nextMarks,
      equippedMarks: nextSlots,
    },
    resultTier: newTier,
  };
}

/* ==================== 5. 养成补给兑换 ==================== */

export function buyCultivationSupply(
  state: GameState,
  supplyId: string,
  rng: () => number = Math.random
): { nextState: GameState; note?: string; error?: string } {
  const item = CULTIVATION_SUPPLIES.find((s) => s.id === supplyId);
  if (!item) return { nextState: state, error: '补给商品不存在' };

  if (item.currency === 'ninjaSouls' && state.ninjaSouls < item.cost) {
    return { nextState: state, error: `忍魂不足（需 ${item.cost}）` };
  }
  if (item.currency === 'silver' && state.silver < item.cost) {
    return { nextState: state, error: `银币不足（需 ${item.cost}）` };
  }
  if (item.currency === 'yuanbao' && state.yuanbao < item.cost) {
    return { nextState: state, error: `元宝不足（需 ${item.cost}）` };
  }

  let next: GameState = {
    ...state,
    ninjaSouls: item.currency === 'ninjaSouls' ? state.ninjaSouls - item.cost : state.ninjaSouls,
    silver: item.currency === 'silver' ? state.silver - item.cost : state.silver,
    yuanbao: item.currency === 'yuanbao' ? state.yuanbao - item.cost : state.yuanbao,
  };

  let note = item.name;
  switch (item.rewardType) {
    case 'breakthroughStones':
      next = { ...next, breakthroughStones: next.breakthroughStones + item.amount };
      break;
    case 'potentialPills':
      next = { ...next, potentialPills: next.potentialPills + item.amount };
      break;
    case 'gateScrolls':
      next = { ...next, gateScrolls: next.gateScrolls + item.amount };
      break;
    case 'attrDanBox':
      next = {
        ...next,
        attrDans: {
          atk: next.attrDans.atk + item.amount,
          def: next.attrDans.def + item.amount,
          hp: next.attrDans.hp + item.amount,
          chakra: next.attrDans.chakra + item.amount,
        },
      };
      break;
    case 'petFood':
      next = { ...next, petFood: next.petFood + item.amount };
      break;
    case 'petAdvanceStones':
      next = { ...next, petAdvanceStones: next.petAdvanceStones + item.amount };
      break;
    case 'equipRefineStones':
      next = { ...next, equipRefineStones: next.equipRefineStones + item.amount };
      break;
    case 'jutsuScrolls':
      next = { ...next, jutsuScrolls: next.jutsuScrolls + item.amount };
      break;
    case 'godCardEssence':
      next = { ...next, godCardEssence: next.godCardEssence + item.amount };
      break;
    case 'randomMark': {
      const tpl = MARKS[Math.floor(rng() * MARKS.length)];
      const newMark: MarkInstance = {
        uid: `mk_buy_${Date.now()}_${Math.floor(rng() * 1e5)}`,
        templateId: tpl.id,
        tier: 1,
      };
      next = { ...next, marks: [...next.marks, newMark] };
      note = `获得 1 阶印记【${tpl.name}】`;
      break;
    }
  }

  // Keep PETS referenced for clean exports
  void PETS;
  return { nextState: next, note };
}
