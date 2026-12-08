import { describe, expect, it } from 'vitest';
import {
  batchRefineSouls,
  buyBossShopItem,
  buyMoraLife,
  buySecretShopSlot,
  challengeNinjaExam,
  challengeSuperNinja,
  challengeTowerFloor,
  challengeWorldBoss,
  claimExamMilestone,
  claimMoraChest,
  claimRamen,
  clearBossCooldown,
  enhanceBossBuff,
  ensurePveDailyReset,
  getWorldBossLeaderboard,
  playMoraRound,
  refreshSecretShop,
  shakeMoneyTree,
  sweepTower,
} from '../pve';
import { createInitialGameState, migrateGameState } from '../store';

describe('Phase 2 PVE Challenges & Daily Activities Engine', () => {
  it('supports endless tower floor progression and daily sweep rewards', () => {
    let state = createInitialGameState();
    state.yuanbao = 1000;

    // Floor 1 victory advances to floor 2 and sets bestFloor = 1
    const c1 = challengeTowerFloor(state, () => 0.1);
    expect(c1.error).toBeUndefined();
    expect(c1.battle.victory).toBe(true);
    state = c1.nextState;
    expect(state.pve.towerFloor).toBe(2);
    expect(state.pve.towerBestFloor).toBe(1);

    // Free first sweep
    const sw1 = sweepTower(state);
    expect(sw1.error).toBeUndefined();
    expect(sw1.silverGained).toBeGreaterThan(0);
    state = sw1.nextState;
    expect(state.pve.towerSweepsToday).toBe(1);

    // Second sweep costs 50 yuanbao
    const ybBefore = state.yuanbao;
    const sw2 = sweepTower(state);
    expect(sw2.error).toBeUndefined();
    expect(sw2.nextState.yuanbao).toBe(ybBefore - 50 + sw2.yuanbaoGained);
  });

  it('supports world boss inspire buff, battle damage, cooldown clear, leaderboard, and boss shop', () => {
    let state = createInitialGameState();
    state.silver = 100000;
    state.yuanbao = 2000;

    const b1 = enhanceBossBuff(state, 'silver');
    expect(b1.error).toBeUndefined();
    expect(b1.nextState.pve.bossBuffPct).toBe(15);
    state = b1.nextState;

    const b2 = enhanceBossBuff(state, 'yuanbao');
    expect(b2.error).toBeUndefined();
    expect(b2.nextState.pve.bossBuffPct).toBe(40);
    state = b2.nextState;

    const now = 1_700_000_000_000;
    const fight1 = challengeWorldBoss(state, () => 0.1, now);
    expect(fight1.error).toBeUndefined();
    expect(fight1.damageDealt).toBeGreaterThan(0);
    state = fight1.nextState;
    expect(state.pve.bossTotalDamage).toBe(fight1.damageDealt);

    // Immediate second fight blocked by cooldown
    const blocked = challengeWorldBoss(state, () => 0.1, now + 5000);
    expect(blocked.error).toBeDefined();

    // Clear CD and fight again
    const cleared = clearBossCooldown(state);
    expect(cleared.error).toBeUndefined();
    state = cleared.nextState;

    const fight2 = challengeWorldBoss(state, () => 0.1, now + 5000);
    expect(fight2.error).toBeUndefined();
    state = fight2.nextState;

    const board = getWorldBossLeaderboard(state);
    expect(board.some((r) => r.isPlayer && r.damage === state.pve.bossTotalDamage)).toBe(true);

    // Give enough bossPoints and buy item
    state.pve.bossPoints = 300;
    const shop = buyBossShopItem(state, 'bs_essence');
    expect(shop.error).toBeUndefined();
    expect(shop.nextState.godCardEssence).toBe(state.godCardEssence + 4);
  });

  it('supports ninja exam difficulties, milestone chests, and super ninja challenges', () => {
    let state = createInitialGameState();

    const ex = challengeNinjaExam(state, 'hard', () => 0.1);
    expect(ex.error).toBeUndefined();
    expect(ex.battle.victory).toBe(true);
    expect(ex.scoreGained).toBeGreaterThan(0);
    state = ex.nextState;

    // Claim milestone 0 once score threshold met
    state.pve.examScore = 350;
    const m0 = claimExamMilestone(state, 0);
    expect(m0.error).toBeUndefined();
    state = m0.nextState;
    // Prevent duplicate claim
    const m0Dup = claimExamMilestone(state, 0);
    expect(m0Dup.error).toBeDefined();

    // Super ninja challenge
    const sup = challengeSuperNinja(state, 'super_sage_fox', 1, () => 0.1);
    expect(sup.error).toBeUndefined();
    expect(sup.battle.victory).toBe(true);
    expect(sup.nextState.pve.superCleared['super_sage_fox']).toBe(1);
    expect(sup.nextState.ninjaSouls).toBeGreaterThan(state.ninjaSouls);
  });

  it('supports ramen, money tree crits, and mora rock-paper-scissors lifecycle', () => {
    let state = createInitialGameState();
    state.yuanbao = 1000;

    // Ramen
    const r0 = claimRamen(state, 0);
    expect(r0.error).toBeUndefined();
    expect(r0.nextState.stamina).toBe(state.stamina + 40);
    state = r0.nextState;
    expect(claimRamen(state, 0).error).toBeDefined();

    // Money tree 10x crit when rng < 0.06
    const mt = shakeMoneyTree(state, () => 0.02);
    expect(mt.error).toBeUndefined();
    expect(mt.multiplier).toBe(10);
    state = mt.nextState;

    // Mora win (rock vs scissors -> rng in [0.34, 0.66])
    const winRound = playMoraRound(state, 'rock', true, () => 0.45);
    expect(winRound.error).toBeUndefined();
    expect(winRound.outcome).toBe('win');
    expect(winRound.scoreGained).toBeGreaterThan(0);
    state = winRound.nextState;

    // Mora lose (rock vs paper -> rng >= 0.67)
    const loseRound = playMoraRound(state, 'rock', false, () => 0.8);
    expect(loseRound.outcome).toBe('lose');
    expect(loseRound.nextState.pve.moraLives).toBe(2);
    state = loseRound.nextState;

    const revive = buyMoraLife(state);
    expect(revive.error).toBeUndefined();
    expect(revive.nextState.pve.moraLives).toBe(3);
    state = revive.nextState;

    const chest = claimMoraChest(state);
    expect(chest.error).toBeUndefined();
    expect(chest.yuanbaoGained).toBeGreaterThan(0);
    expect(chest.nextState.pve.moraScore).toBe(0);
  });

  it('supports secret shop refresh/purchase, batch soul refine, and legacy save daily reset', () => {
    let state = createInitialGameState();
    state.ninjaSouls = 500;
    state.yuanbao = 2000;

    const ref = refreshSecretShop(state, () => 0.3);
    expect(ref.error).toBeUndefined();
    expect(ref.wasFree).toBe(true);
    state = ref.nextState;

    const buy0 = buySecretShopSlot(state, 0);
    expect(buy0.error).toBeUndefined();
    expect(buy0.nextState.pve.secretShopSlots[0].bought).toBe(true);
    state = buy0.nextState;

    // Batch refine up to 4★ spares while keeping lineup intact
    const lineupCount = state.lineup.filter(Boolean).length;
    const batch = batchRefineSouls(state, 4);
    expect(batch.error).toBeUndefined();
    expect(batch.count).toBeGreaterThan(0);
    expect(batch.nextState.ninjas.length).toBe(lineupCount);

    // Legacy migration + daily reset
    const migrated = migrateGameState({
      version: 1,
      playerName: '回归忍者',
      ninjas: state.ninjas,
      lineup: state.lineup,
    });
    expect(migrated.pve.towerFloor).toBe(1);

    const dirtyDaily: typeof migrated = {
      ...migrated,
      pve: {
        ...migrated.pve,
        lastResetDay: '2025-01-01',
        towerSweepsToday: 1,
        ramenClaimedToday: [true, true, true],
        moneyTreeShakesToday: 5,
      },
    };
    const reset = ensurePveDailyReset(dirtyDaily, '2026-12-08', () => 0.2);
    expect(reset.pve.towerSweepsToday).toBe(0);
    expect(reset.pve.ramenClaimedToday).toEqual([false, false, false]);
    expect(reset.pve.moneyTreeShakesToday).toBe(0);
  });
});
