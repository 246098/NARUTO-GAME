import { describe, expect, it } from 'vitest';
import { CHAPTERS } from '../../data/chapters';
import { buildEnemyCombatants, buildPlayerCombatants, getActiveBattlePet, simulateBattle } from '../battle';
import {
  advanceEquipment,
  advancePet,
  assignPetToPsychicSlot,
  breakthroughNinja,
  buyCultivationSupply,
  confirmNinjaPotential,
  equipMark,
  feedAttributeDan,
  fuseMarks,
  getMarkSetBonuses,
  getPsychicArrayBonuses,
  inheritNinja,
  levelUpPet,
  openEightGate,
  rollNinjaPotential,
  splitNinjaCard,
  synthesizeGodCard,
  synthesizePetFromFragments,
  trainPet,
  upgradeNinjaSkill,
} from '../cultivation';
import { computeNinjaStats, getEquipStats } from '../stats';
import { createInitialGameState, migrateGameState } from '../store';

describe('Phase 1 Deep Cultivation Engine', () => {
  it('supports pet synthesis, leveling, training crit/star-up, advancing, psychic array, and battle pet skill', () => {
    let state = createInitialGameState();
    state.silver = 200000;
    state.petFood = 200;
    state.petAdvanceStones = 50;
    state.yuanbao = 2000;

    // Synthesize pet_jade_slug from fragments
    state.petFragments['pet_jade_slug'] = 25;
    const syn = synthesizePetFromFragments(state, 'pet_jade_slug');
    expect(syn.error).toBeUndefined();
    state = syn.nextState;
    const slug = state.pets.find((p) => p.templateId === 'pet_jade_slug')!;
    expect(slug).toBeDefined();

    // Level up pet
    const lv = levelUpPet(state, slug.uid, 5);
    expect(lv.error).toBeUndefined();
    expect(lv.gained).toBe(5);
    state = lv.nextState;

    // Train pet to star 2 using special mode with crit rng=0.1 (< 0.5)
    for (let i = 0; i < 3; i++) {
      const tr = trainPet(state, slug.uid, 'special', () => 0.1);
      expect(tr.error).toBeUndefined();
      expect(tr.crit).toBe(true);
      state = tr.nextState;
    }
    const trainedSlug = state.pets.find((p) => p.uid === slug.uid)!;
    expect(trainedSlug.star).toBeGreaterThanOrEqual(2);

    // Advance pet rank 0 -> 1
    const adv = advancePet(state, slug.uid);
    expect(adv.error).toBeUndefined();
    state = adv.nextState;
    expect(state.pets.find((p) => p.uid === slug.uid)!.rank).toBe(1);

    // Assign to main slot 0
    const assign = assignPetToPsychicSlot(state, 0, slug.uid);
    expect(assign.error).toBeUndefined();
    state = assign.nextState;
    const bonus = getPsychicArrayBonuses(state);
    expect(bonus.activePet?.name).toBe('碧玉灵蛞');

    // Simulate battle with active pet against sturdy enemy squad and verify pet skill cut-in triggers
    const pTeam = buildPlayerCombatants(state);
    const eTeam = buildEnemyCombatants(CHAPTERS[2].stages[4].enemySquad, 1.5);
    const battle = simulateBattle(pTeam, eTeam, () => 0.2, { playerPet: getActiveBattlePet(state) });
    expect(battle.events.some((e) => e.actorName?.startsWith('通灵·'))).toBe(true);
  });

  it('supports breakthrough, potential roll accept/discard, eight gates, attr dans, and jutsu upgrade', () => {
    let state = createInitialGameState();
    state.silver = 500000;
    state.breakthroughStones = 50;
    state.potentialPills = 20;
    state.gateScrolls = 50;
    state.jutsuScrolls = 30;

    const foxUid = 'nj_starter_fox';
    const before = computeNinjaStats(state.ninjas.find((n) => n.uid === foxUid)!, state);

    // Breakthrough
    const bt = breakthroughNinja(state, foxUid);
    expect(bt.error).toBeUndefined();
    state = bt.nextState;
    expect(state.ninjas.find((n) => n.uid === foxUid)!.breakthrough).toBe(1);

    // Potential roll + accept, then roll + discard
    const roll1 = rollNinjaPotential(state, foxUid, 'elite', () => 0.9);
    expect(roll1.error).toBeUndefined();
    state = roll1.nextState;
    const acc = confirmNinjaPotential(state, foxUid, true);
    expect(acc.error).toBeUndefined();
    state = acc.nextState;
    const savedPot = { ...state.ninjas.find((n) => n.uid === foxUid)!.potential! };
    expect(savedPot.atk).toBeGreaterThan(0);

    const roll2 = rollNinjaPotential(state, foxUid, 'normal', () => 0.0);
    state = roll2.nextState;
    const disc = confirmNinjaPotential(state, foxUid, false);
    state = disc.nextState;
    expect(state.ninjas.find((n) => n.uid === foxUid)!.potential).toEqual(savedPot);

    // Eight gates
    const gate = openEightGate(state, foxUid);
    expect(gate.error).toBeUndefined();
    expect(gate.openedGateName).toBe('开门');
    state = gate.nextState;

    // Attribute dan
    const dan = feedAttributeDan(state, foxUid, 'atk', 3);
    expect(dan.error).toBeUndefined();
    expect(dan.fed).toBe(3);
    state = dan.nextState;

    // Jutsu upgrade
    const sk = upgradeNinjaSkill(state, foxUid);
    expect(sk.error).toBeUndefined();
    state = sk.nextState;

    const after = computeNinjaStats(state.ninjas.find((n) => n.uid === foxUid)!, state);
    expect(after.atk).toBeGreaterThan(before.atk);
    expect(after.triggerRate).toBeGreaterThan(before.triggerRate);
  });

  it('supports ninja inheritance (normal & perfect), card splitting protection, and god card synthesis', () => {
    let state = createInitialGameState();
    state.silver = 200000;
    state.yuanbao = 5000;

    // Inherit from fox (Lv.8) to spare genin (Lv.2) at 100%
    const inh = inheritNinja(state, 'nj_starter_fox', 'nj_spare_genin', 'perfect');
    expect(inh.error).toBeUndefined();
    state = inh.nextState;
    expect(state.ninjas.find((n) => n.uid === 'nj_spare_genin')!.level).toBe(8);
    expect(state.ninjas.find((n) => n.uid === 'nj_starter_fox')!.level).toBe(1);

    // Deployed ninja cannot be split
    const badSplit = splitNinjaCard(state, 'nj_starter_fox');
    expect(badSplit.error).toBeDefined();

    // Spare genin can be split for souls
    const soulsBefore = state.ninjaSouls;
    const goodSplit = splitNinjaCard(state, 'nj_spare_genin');
    expect(goodSplit.error).toBeUndefined();
    expect(goodSplit.soulsGained).toBeGreaterThan(0);
    state = goodSplit.nextState;
    expect(state.ninjaSouls).toBe(soulsBefore + goodSplit.soulsGained);

    // God card synthesis with two 4★ spare ninjas
    const countBefore = state.ninjas.length;
    const god = synthesizeGodCard(state, 'nj_spare_shadow', 'nj_spare_hyuga', 'flame_fox');
    expect(god.error).toBeUndefined();
    state = god.nextState;
    expect(state.ninjas.length).toBe(countBefore - 1);
    const createdGod = state.ninjas.find((n) => n.uid.startsWith('nj_god_'))!;
    expect(createdGod.breakthrough).toBe(2);
    expect(createdGod.reincarnation).toBe(1);
  });

  it('supports equipment grade advancement, mark sets, mark fusion, supply shop, and save migration', () => {
    let state = createInitialGameState();
    state.silver = 200000;
    state.equipRefineStones = 30;

    const eq = state.equipments[0];
    const eqBefore = getEquipStats(eq);
    const advEq = advanceEquipment(state, eq.uid);
    expect(advEq.error).toBeUndefined();
    expect(advEq.newGradeName).toBe('良品');
    state = advEq.nextState;
    const eqAfter = getEquipStats(state.equipments.find((e) => e.uid === eq.uid)!);
    expect(eqAfter.atk).toBeGreaterThan(eqBefore.atk);

    // Initial 2 crimson_war marks activate 2-piece set
    const mkBonus = getMarkSetBonuses(state);
    expect(mkBonus.atkPct).toBe(8);

    // Fuse mk_init_1 + mk_init_2 into tier 2
    const fused = fuseMarks(state, 'mk_init_1', 'mk_init_2');
    expect(fused.error).toBeUndefined();
    expect(fused.resultTier).toBe(2);
    state = fused.nextState;
    const tier2Mark = state.marks.find((m) => m.tier === 2)!;
    expect(tier2Mark).toBeDefined();

    // Equip mark to slot 2
    const eqMk = equipMark(state, 2, tier2Mark.uid);
    expect(eqMk.error).toBeUndefined();
    state = eqMk.nextState;

    // Buy supply
    const buy = buyCultivationSupply(state, 'sup_mark', () => 0.1);
    expect(buy.error).toBeUndefined();
    state = buy.nextState;

    // Save migration from legacy partial save without Phase 1 fields
    const legacy = {
      version: 1,
      playerName: '旧存档玩家',
      playerLevel: 12,
      ninjas: [{ uid: 'legacy_1', templateId: 'flame_fox', level: 15, exp: 0, reincarnation: 0, equips: {} }],
      lineup: ['legacy_1', null, null, null, null, null],
    };
    const migrated = migrateGameState(legacy);
    expect(migrated.playerName).toBe('旧存档玩家');
    expect(migrated.pets.length).toBeGreaterThan(0);
    expect(migrated.psychicArray.length).toBe(6);
    expect(migrated.equippedMarks.length).toBe(4);
    expect(migrated.breakthroughStones).toBeGreaterThan(0);
  });
});
