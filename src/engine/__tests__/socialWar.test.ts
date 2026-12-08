import { describe, expect, it } from 'vitest';
import {
  adoptOrgBeast,
  buyCrossHonourItem,
  buyOrgShopItem,
  challengeOrgBeast,
  claimBorderDailyReward,
  createOrganization,
  donateToOrg,
  ensureSocialDailyReset,
  executeBorderWarAction,
  fightCrossServerRound,
  fightOrgWar,
  getBorderLeaderboard,
  healBorderHp,
  joinOrganization,
  leaveOrganization,
  registerCrossServer,
  setBorderWarMode,
  snatchCountryTreasury,
  startNewCrossServerSeason,
  switchVillage,
  upgradeOrgTech,
} from '../socialWar';
import { computeNinjaStats } from '../stats';
import { createInitialGameState, migrateGameState } from '../store';

describe('Phase 3 Social, Organization & Large-Scale Warfare Engine', () => {
  it('supports org creation/join/leave, donations, org tech stat boost, shop, adopt beast, and org war', () => {
    let state = createInitialGameState();
    state.silver = 100000;
    state.yuanbao = 2000;

    // Create org
    const created = createOrganization(state, '测试忍盟');
    expect(created.error).toBeUndefined();
    state = created.nextState;
    expect(state.social.org.name).toBe('测试忍盟');

    // Leave and join preset org (Lv.3)
    const left = leaveOrganization(state);
    expect(left.error).toBeUndefined();
    state = left.nextState;

    const joined = joinOrganization(state, 'org_konoha_anbu');
    expect(joined.error).toBeUndefined();
    state = joined.nextState;
    expect(state.social.org.level).toBe(3);

    // Donate silver & yuanbao
    const d1 = donateToOrg(state, 'silver');
    expect(d1.error).toBeUndefined();
    expect(d1.contributionGained).toBe(80);
    state = d1.nextState;

    const d2 = donateToOrg(state, 'yuanbao');
    expect(d2.error).toBeUndefined();
    expect(d2.contributionGained).toBe(220);
    state = d2.nextState;

    // Upgrade ATK tech and verify computeNinjaStats increases
    const fox = state.ninjas.find((n) => n.uid === 'nj_starter_fox')!;
    const beforeStats = computeNinjaStats(fox, state);
    const tech = upgradeOrgTech(state, 'atk');
    expect(tech.error).toBeUndefined();
    state = tech.nextState;
    const afterStats = computeNinjaStats(fox, state);
    expect(afterStats.atk).toBeGreaterThan(beforeStats.atk);

    // Buy from org shop
    state.social.org.contribution = 300;
    const shop = buyOrgShopItem(state, 'os_bt');
    expect(shop.error).toBeUndefined();
    expect(shop.nextState.breakthroughStones).toBe(state.breakthroughStones + 12);
    state = shop.nextState;

    // Adopt and challenge org beast
    const adopt = adoptOrgBeast(state, 'beast_shukaku');
    expect(adopt.error).toBeUndefined();
    state = adopt.nextState;
    const beastFight = challengeOrgBeast(state, () => 0.1);
    expect(beastFight.error).toBeUndefined();
    expect(beastFight.damageDealt).toBeGreaterThan(0);
    state = beastFight.nextState;

    // Org war
    const ow = fightOrgWar(state, 0, () => 0.1);
    expect(ow.error).toBeUndefined();
    expect(ow.battle.victory).toBe(true);
    expect(ow.nextState.social.org.orgWarWins).toBe(1);
  });

  it('supports border war modes, actions, hp repair, daily reward, and leaderboard', () => {
    let state = createInitialGameState();
    state.silver = 50000;

    const mode = setBorderWarMode(state, 'provoke', 'cloud');
    state = mode.nextState;
    expect(state.social.borderWar.mode).toBe('provoke');

    const act = executeBorderWarAction(state, () => 0.1);
    expect(act.error).toBeUndefined();
    expect(act.battle.victory).toBe(true);
    state = act.nextState;
    expect(state.social.borderWar.hp).toBeLessThan(100);
    expect(state.social.borderWar.score).toBeGreaterThan(0);

    const heal = healBorderHp(state);
    expect(heal.error).toBeUndefined();
    expect(heal.nextState.social.borderWar.hp).toBe(100);
    state = heal.nextState;

    const claim = claimBorderDailyReward(state);
    expect(claim.error).toBeUndefined();
    expect(claim.yuanbaoGained).toBeGreaterThan(0);
    state = claim.nextState;
    expect(claimBorderDailyReward(state).error).toBeDefined();

    const board = getBorderLeaderboard(state);
    expect(board.some((r) => r.isPlayer)).toBe(true);
  });

  it('supports cross-server registration, 4-round championship, new season, and honour shop', () => {
    let state = createInitialGameState();
    state.silver = 50000;
    state.yuanbao = 2000;
    // Boost starter levels so 4 rounds can win reliably with deterministic rng
    state.ninjas = state.ninjas.map((n) => ({ ...n, level: 30, reincarnation: 1 }));

    const reg = registerCrossServer(state);
    expect(reg.error).toBeUndefined();
    state = reg.nextState;
    expect(state.social.crossServer.matches.length).toBe(4);

    for (let r = 0; r < 4; r++) {
      const f = fightCrossServerRound(state, () => 0.1);
      expect(f.error).toBeUndefined();
      expect(f.battle.victory).toBe(true);
      state = f.nextState;
      if (r === 3) expect(f.isChampion).toBe(true);
    }
    expect(state.social.crossServer.championCount).toBe(1);

    const shop = buyCrossHonourItem(state, 'ch_ess');
    expect(shop.error).toBeUndefined();
    expect(shop.nextState.godCardEssence).toBe(state.godCardEssence + 5);
    state = shop.nextState;

    const ns = startNewCrossServerSeason(state);
    expect(ns.error).toBeUndefined();
    expect(ns.nextState.social.crossServer.season).toBe(2);
    expect(ns.nextState.social.crossServer.registered).toBe(false);
  });

  it('supports country treasury snatch, village switch, and legacy save daily reset', () => {
    let state = createInitialGameState();
    state.village = 'leaf';
    state.yuanbao = 1000;

    // Cannot snatch own village
    expect(snatchCountryTreasury(state, 'leaf').error).toBeDefined();

    // Snatch rival treasury
    const raid = snatchCountryTreasury(state, 'sand', () => 0.1);
    expect(raid.error).toBeUndefined();
    expect(raid.battle.victory).toBe(true);
    state = raid.nextState;
    expect(state.social.treasury.totalLootedSilver).toBeGreaterThan(0);

    // Switch village
    expect(switchVillage(state, 'leaf').error).toBeDefined();
    const sw = switchVillage(state, 'cloud');
    expect(sw.error).toBeUndefined();
    expect(sw.nextState.village).toBe('cloud');

    // Legacy migration + daily reset
    const migrated = migrateGameState({
      version: 1,
      playerName: '老忍者',
      ninjas: state.ninjas,
      lineup: state.lineup,
    });
    expect(migrated.social.crossServer.season).toBe(1);

    const dirty: typeof migrated = {
      ...migrated,
      social: {
        ...migrated.social,
        lastResetDay: '2025-01-01',
        org: { ...migrated.social.org, donationsToday: 5 },
        borderWar: { ...migrated.social.borderWar, actionsToday: 6, claimedDailyReward: true },
        treasury: { ...migrated.social.treasury, snatchesToday: 3 },
      },
    };
    const reset = ensureSocialDailyReset(dirty, '2026-12-08');
    expect(reset.social.org.donationsToday).toBe(0);
    expect(reset.social.borderWar.actionsToday).toBe(0);
    expect(reset.social.borderWar.claimedDailyReward).toBe(false);
    expect(reset.social.treasury.snatchesToday).toBe(0);
  });
});
