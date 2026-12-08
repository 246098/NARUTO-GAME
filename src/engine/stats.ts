import { EIGHT_GATES } from '../data/cultivation';
import { BOND_MAP } from '../data/bonds';
import { EQUIPMENT_MAP } from '../data/equipments';
import { NINJA_MAP } from '../data/ninjas';
import { SKILLS } from '../data/skills';
import { TREASURES } from '../data/treasures';
import { WAR_RANKS, WAR_VILLAGES } from '../data/nationalWar';
import {
  BondTemplate,
  EquipmentInstance,
  GameState,
  NinjaInstance,
  WarRank,
} from '../data/types';
import { getMarkSetBonuses, getPsychicArrayBonuses } from './cultivation';

export interface ComputedNinjaStats {
  atk: number;
  def: number;
  hp: number;
  chakra: number;
  triggerRate: number;
  combatPower: number;
  activeBonds: BondTemplate[];
  equipAtk: number;
  equipDef: number;
  equipHp: number;
  equipChakra: number;
}

export function getCurrentWarRank(merit: number): WarRank {
  let current = WAR_RANKS[0];
  for (const r of WAR_RANKS) {
    if (merit >= r.minMerit) current = r;
  }
  return current;
}

export function getEquipStats(inst: EquipmentInstance) {
  const tpl = EQUIPMENT_MAP[inst.templateId];
  if (!tpl) return { atk: 0, def: 0, hp: 0, chakra: 0 };
  const lvl = Math.max(1, inst.level) - 1;
  const gradeMult = 1 + (inst.grade ?? 0) * 0.22;
  return {
    atk: Math.round((tpl.baseAtk + tpl.growthAtk * lvl) * gradeMult),
    def: Math.round((tpl.baseDef + tpl.growthDef * lvl) * gradeMult),
    hp: Math.round((tpl.baseHp + tpl.growthHp * lvl) * gradeMult),
    chakra: Math.round((tpl.baseChakra + tpl.growthChakra * lvl) * gradeMult),
  };
}

export function isBondActiveForNinja(
  bond: BondTemplate,
  ninja: NinjaInstance,
  lineupTemplateIds: Set<string>,
  equipmentMap: Record<string, EquipmentInstance>
): boolean {
  if (bond.type === 'ninja') {
    if (!bond.requiredNinjaIds || bond.requiredNinjaIds.length === 0) return false;
    return bond.requiredNinjaIds.every((id) => lineupTemplateIds.has(id));
  }
  // equipment bond
  if (bond.ownerNinjaId && bond.ownerNinjaId !== ninja.templateId) return false;
  if (!bond.requiredEquipId) return false;
  const equippedUids = Object.values(ninja.equips).filter(Boolean) as string[];
  return equippedUids.some((uid) => equipmentMap[uid]?.templateId === bond.requiredEquipId);
}

export function computeGlobalTreasureBonuses(synthesizedTreasures: Record<string, number>) {
  let atkPct = 0;
  let defPct = 0;
  let hpPct = 0;
  let chakraPct = 0;
  let triggerPct = 0;
  let meritPct = 0;

  for (const tr of TREASURES) {
    const level = synthesizedTreasures[tr.id] ?? 0;
    if (level <= 0) continue;
    const total = tr.bonusValue * level;
    if (tr.bonusType === 'atk_pct') atkPct += total;
    else if (tr.bonusType === 'def_pct') defPct += total;
    else if (tr.bonusType === 'hp_pct') hpPct += total;
    else if (tr.bonusType === 'chakra_pct') chakraPct += total;
    else if (tr.bonusType === 'trigger_pct') triggerPct += total;
    else if (tr.bonusType === 'merit_pct') meritPct += total;
  }

  return { atkPct, defPct, hpPct, chakraPct, triggerPct, meritPct };
}

export function computeNinjaStats(
  ninja: NinjaInstance,
  state: Pick<GameState, 'lineup' | 'ninjas' | 'equipments' | 'synthesizedTreasures' | 'village' | 'merit'> &
    Partial<Pick<GameState, 'pets' | 'psychicArray' | 'marks' | 'equippedMarks' | 'social'>>
): ComputedNinjaStats {
  const tpl = NINJA_MAP[ninja.templateId];
  const skill = SKILLS[tpl.skillId];

  const equipLookup: Record<string, EquipmentInstance> = {};
  for (const eq of state.equipments) equipLookup[eq.uid] = eq;

  const lineupSet = new Set<string>();
  const ninjaLookup: Record<string, NinjaInstance> = {};
  for (const n of state.ninjas) ninjaLookup[n.uid] = n;
  for (const uid of state.lineup) {
    if (uid && ninjaLookup[uid]) {
      lineupSet.add(ninjaLookup[uid].templateId);
    }
  }
  // If inspecting a ninja not currently in lineup, still let it see itself for UI display
  const inLineup = state.lineup.includes(ninja.uid);
  if (!inLineup) {
    lineupSet.add(ninja.templateId);
  }

  // Base + Level + Reincarnation (+28% growth per tier) + Breakthrough (+10% per tier)
  const lvlOffset = Math.max(1, ninja.level) - 1;
  const reinMult = 1 + ninja.reincarnation * 0.28;
  const btMult = 1 + (ninja.breakthrough ?? 0) * 0.1;

  // Eight gates flat bonuses
  const gatesUnlocked = Math.min(EIGHT_GATES.length, ninja.eightGates ?? 0);
  let gateAtk = 0;
  let gateDef = 0;
  let gateHp = 0;
  let gateChakra = 0;
  let gateTriggerPct = 0;
  for (let i = 0; i < gatesUnlocked; i++) {
    const g = EIGHT_GATES[i];
    gateAtk += g.atkBonus;
    gateDef += g.defBonus;
    gateHp += g.hpBonus;
    gateChakra += g.chakraBonus;
    gateTriggerPct += g.triggerBonusPct;
  }

  // Potential + Attribute Dans flat bonuses
  const pot = ninja.potential ?? { atk: 0, def: 0, hp: 0, chakra: 0 };
  const dans = ninja.danCount ?? { atk: 0, def: 0, hp: 0, chakra: 0 };

  const rawAtk = Math.round((tpl.baseAtk + tpl.atkGrowth * lvlOffset) * reinMult * btMult) + gateAtk + pot.atk + dans.atk * 18;
  const rawDef = Math.round((tpl.baseDef + tpl.defGrowth * lvlOffset) * reinMult * btMult) + gateDef + pot.def + dans.def * 14;
  const rawHp = Math.round((tpl.baseHp + tpl.hpGrowth * lvlOffset) * reinMult * btMult) + gateHp + pot.hp + dans.hp * 95;
  const rawChakra =
    Math.round((tpl.baseChakra + tpl.chakraGrowth * lvlOffset) * reinMult * btMult) +
    gateChakra +
    pot.chakra +
    dans.chakra * 16;

  // Equipment flat stats
  let equipAtk = 0;
  let equipDef = 0;
  let equipHp = 0;
  let equipChakra = 0;
  for (const eqUid of Object.values(ninja.equips)) {
    if (!eqUid) continue;
    const eq = equipLookup[eqUid];
    if (!eq) continue;
    const es = getEquipStats(eq);
    equipAtk += es.atk;
    equipDef += es.def;
    equipHp += es.hp;
    equipChakra += es.chakra;
  }

  // Psychic Array + Marks flat bonuses
  const petBonus = getPsychicArrayBonuses({
    pets: state.pets ?? [],
    psychicArray: state.psychicArray ?? [],
  });
  const markBonus = getMarkSetBonuses({
    marks: state.marks ?? [],
    equippedMarks: state.equippedMarks ?? [],
  });

  // Bonds
  const activeBonds: BondTemplate[] = [];
  let bondAtkPct = 0;
  let bondDefPct = 0;
  let bondHpPct = 0;
  let bondChakraPct = 0;

  for (const bId of tpl.bondIds) {
    const bond = BOND_MAP[bId];
    if (!bond) continue;
    if (isBondActiveForNinja(bond, ninja, lineupSet, equipLookup)) {
      activeBonds.push(bond);
      bondAtkPct += bond.atkBonusPct;
      bondDefPct += bond.defBonusPct;
      bondHpPct += bond.hpBonusPct;
      bondChakraPct += bond.chakraBonusPct;
    }
  }

  // Treasures + Village + Official Rank + Mark Set % + Org Tech %
  const trBonus = computeGlobalTreasureBonuses(state.synthesizedTreasures);
  const villagePerk = state.village ? WAR_VILLAGES[state.village] : null;
  const rankPerk = getCurrentWarRank(state.merit);
  const orgTech = state.social?.org?.orgId ? state.social.org.techLevels : null;

  const totalAtkPct =
    bondAtkPct + trBonus.atkPct + markBonus.atkPct + (orgTech ? orgTech.atk * 2 : 0) + (villagePerk?.atkBonusPct ?? 0) + rankPerk.atkBuffPct;
  const totalDefPct =
    bondDefPct + trBonus.defPct + markBonus.defPct + (orgTech ? orgTech.def * 2 : 0) + (villagePerk?.defBonusPct ?? 0);
  const totalHpPct = bondHpPct + trBonus.hpPct + markBonus.hpPct + (orgTech ? orgTech.hp * 2 : 0);
  const totalChakraPct = bondChakraPct + trBonus.chakraPct + markBonus.chakraPct + (orgTech ? orgTech.chakra * 2 : 0);

  const atk = Math.round((rawAtk + equipAtk + petBonus.atkBonus + markBonus.flatAtk) * (1 + totalAtkPct / 100));
  const def = Math.round((rawDef + equipDef + petBonus.defBonus + markBonus.flatDef) * (1 + totalDefPct / 100));
  const hp = Math.round((rawHp + equipHp + petBonus.hpBonus + markBonus.flatHp) * (1 + totalHpPct / 100));
  const chakra = Math.round((rawChakra + equipChakra + petBonus.chakraBonus + markBonus.flatChakra) * (1 + totalChakraPct / 100));

  // Trigger rate = skill base + reincarnation(+7%/tier) + skillLevel + eightGates + treasure + markSet + chakra
  const skillLvBonus = ((ninja.skillLevel ?? 1) - 1) * 0.012;
  const chakraTriggerBonus = Math.min(0.12, chakra / 8000);
  const triggerRate = Math.min(
    0.85,
    (skill?.baseTriggerRate ?? 0.25) +
      ninja.reincarnation * 0.07 +
      skillLvBonus +
      (gateTriggerPct + trBonus.triggerPct + markBonus.triggerPct) / 100 +
      chakraTriggerBonus
  );

  const combatPower = Math.round(atk * 2.4 + def * 2.0 + hp * 0.45 + chakra * 1.3 + triggerRate * 900);

  return {
    atk,
    def,
    hp,
    chakra,
    triggerRate,
    combatPower,
    activeBonds,
    equipAtk,
    equipDef,
    equipHp,
    equipChakra,
  };
}

export function computeTeamCombatPower(state: GameState): number {
  let total = 0;
  const map: Record<string, NinjaInstance> = {};
  for (const n of state.ninjas) map[n.uid] = n;
  for (const uid of state.lineup) {
    if (!uid || !map[uid]) continue;
    total += computeNinjaStats(map[uid], state).combatPower;
  }
  return total;
}
