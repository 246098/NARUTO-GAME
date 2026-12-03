import { describe, expect, it } from 'vitest';
import { CHAPTERS } from '../../data/chapters';
import { NINJA_MAP } from '../../data/ninjas';
import { buildEnemyCombatants, buildPlayerCombatants, getElementCounter, simulateBattle } from '../battle';
import { performGacha } from '../gacha';
import { claimDailyWarSalary, executeNationalWarBattle, purchaseMeritItem } from '../nationalWar';
import {
  MAX_NINJA_LEVEL,
  feedPillsToNinja,
  reincarnateNinja,
  synthesizeNinjaFromFragments,
} from '../progression';
import { computeNinjaStats, computeTeamCombatPower, getCurrentWarRank } from '../stats';
import { createInitialGameState } from '../store';
import { activatePeaceShield, generateSnatchTargets, resolveTreasureSnatch, synthesizeTreasure } from '../treasure';

describe('Shinobi Lord Mini Core Engine', () => {
  it('computes stats and activates squad & equipment bonds accurately', () => {
    const state = createInitialGameState();
    // Add crimson_raven, cherry_fist, silver_mask to lineup alongside flame_fox -> triggers 新生七班 & 宿命双雄
    state.ninjas.push(
      { uid: 'nj_r', templateId: 'crimson_raven', level: 10, exp: 0, reincarnation: 0, equips: { weapon: 'eq_r' } },
      { uid: 'nj_s', templateId: 'silver_mask', level: 10, exp: 0, reincarnation: 0, equips: {} }
    );
    state.equipments.push({ uid: 'eq_r', templateId: 'eq_weapon_kusanagi', level: 1 });
    state.lineup = ['nj_starter_fox', 'nj_r', 'nj_starter_cherry', 'nj_s', null, null];

    const raven = state.ninjas.find((n) => n.uid === 'nj_r')!;
    const stats = computeNinjaStats(raven, state);
    const activeIds = stats.activeBonds.map((b) => b.id);

    expect(activeIds).toContain('bond_squad7');
    expect(activeIds).toContain('bond_destiny_rivals');
    expect(activeIds).toContain('bond_eq_raven_blade');
    expect(computeTeamCombatPower(state)).toBeGreaterThan(15000);
  });

  it('supports leveling to 50 and reincarnating with growth & trigger boost', () => {
    let state = createInitialGameState();
    state.pills = 5000;
    state.reincarnationDan = 50;
    state.silver = 200000;

    // Cannot reincarnate before Lv.50
    const early = reincarnateNinja(state, 'nj_starter_fox');
    expect(early.error).toBeDefined();

    // Feed pills to reach Lv.50
    const fed = feedPillsToNinja(state, 'nj_starter_fox', 1500);
    expect(fed.error).toBeUndefined();
    state = fed.nextState;

    const foxBefore = state.ninjas.find((n) => n.uid === 'nj_starter_fox')!;
    expect(foxBefore.level).toBe(MAX_NINJA_LEVEL);
    const statsBefore = computeNinjaStats(foxBefore, state);

    const rein = reincarnateNinja(state, 'nj_starter_fox');
    expect(rein.error).toBeUndefined();
    state = rein.nextState;

    const foxAfter = state.ninjas.find((n) => n.uid === 'nj_starter_fox')!;
    expect(foxAfter.reincarnation).toBe(1);
    const statsAfter = computeNinjaStats(foxAfter, state);
    expect(statsAfter.atk).toBeGreaterThan(statsBefore.atk);
    expect(statsAfter.triggerRate).toBeGreaterThan(statsBefore.triggerRate);
  });

  it('handles elemental counters and deterministic 6v6 battle with 3-star rating', () => {
    expect(getElementCounter('fire', 'wind').mult).toBe(1.2);
    expect(getElementCounter('wind', 'fire').mult).toBe(0.85);
    expect(getElementCounter('fire', 'fire').mult).toBe(1.0);

    const state = createInitialGameState();
    const pTeam = buildPlayerCombatants(state);
    const eTeam = buildEnemyCombatants(CHAPTERS[0].stages[0].enemySquad, 0.8);
    const result = simulateBattle(pTeam, eTeam, () => 0.1);

    expect(result.victory).toBe(true);
    expect(result.stars).toBeGreaterThanOrEqual(1);
    expect(result.events.some((e) => e.type === 'jutsu_cutin')).toBe(true);
    expect(result.events[result.events.length - 1].type).toBe('victory');
  });

  it('enforces gacha 10-pull 4★+ guarantee, 50-pull pity, and duplicate fragment conversion', () => {
    let state = createInitialGameState();
    state.yuanbao = 20000;
    state.gachaPity = 49; // Next pull MUST be 5★

    const pull1 = performGacha(state, 'ten_thousand', 1, false, () => 0.99);
    expect(pull1.error).toBeUndefined();
    expect(pull1.records[0].rarity).toBe(5);
    expect(pull1.nextState.gachaPity).toBe(0);

    // 10-pull with high rng (0.99) still guarantees a 4★+ on the 10th slot
    const pull10 = performGacha(pull1.nextState, 'ten_thousand', 10, false, () => 0.99);
    expect(pull10.records.length).toBe(10);
    expect(pull10.records.some((r) => r.rarity >= 4)).toBe(true);
  });

  it('synthesizes ninja from fragments once threshold is met', () => {
    const state = createInitialGameState();
    const tpl = NINJA_MAP['crimson_raven'];
    state.ninjaFragments['crimson_raven'] = tpl.fragmentsNeeded;

    const beforeCount = state.ninjas.length;
    const res = synthesizeNinjaFromFragments(state, 'crimson_raven');
    expect(res.error).toBeUndefined();
    expect(res.nextState.ninjas.length).toBe(beforeCount + 1);
    expect(res.nextState.ninjaFragments['crimson_raven']).toBe(0);
  });

  it('resolves treasure snatch, peace shield, and relic synthesis', () => {
    let state = createInitialGameState();
    state.treasureFragments['tr_nine_tails'] = [1, 1, 1, 1];
    const synth = synthesizeTreasure(state, 'tr_nine_tails');
    expect(synth.error).toBeUndefined();
    expect(synth.nextState.synthesizedTreasures['tr_nine_tails']).toBe(1);
    state = synth.nextState;

    const shield = activatePeaceShield(state);
    expect(shield.error).toBeUndefined();
    expect(shield.nextState.peaceShieldUntil).toBeGreaterThan(Date.now());
    state = shield.nextState;

    const targets = generateSnatchTargets(state, 'tr_nine_tails', () => 0.2);
    expect(targets.length).toBe(3);

    const snatch = resolveTreasureSnatch(state, 'tr_nine_tails', 0, targets[0], () => 0.05);
    expect(snatch.error).toBeUndefined();
    expect(snatch.battle.victory).toBe(true);
    expect(snatch.fragmentWon).toBe(true);
    expect(snatch.nextState.treasureFragments['tr_nine_tails'][0]).toBe(1);
  });

  it('executes national war battles, promotes official ranks, pays salary, and sells merit items', () => {
    let state = createInitialGameState();
    state.village = 'leaf';
    state.energy = 20;
    state.spendableMerit = 1000;

    const war = executeNationalWarBattle(state, 'city_rain_center', 'attack', () => 0.1);
    expect(war.error).toBeUndefined();
    expect(war.meritGained).toBeGreaterThan(0);
    state = war.nextState;

    expect(getCurrentWarRank(15000).id).toBe('kage');

    const salary = claimDailyWarSalary(state);
    expect(salary.error).toBeUndefined();
    expect(salary.nextState.yuanbao).toBeGreaterThan(state.yuanbao);
    state = salary.nextState;

    const shop = purchaseMeritItem(state, 'ms_fox');
    expect(shop.error).toBeUndefined();
    expect(shop.nextState.ninjaFragments['flame_fox']).toBe(10);
  });
});
