import { describe, expect, it } from 'vitest';
import {
  activateMonthCard,
  buyGrowthFund,
  buyLotteryNumber,
  claimDailyActivityChest,
  claimGrowthFundTier,
  claimLevelPack,
  claimMonthCardDaily,
  claimMonthSign,
  claimSevenDayReward,
  claimVipDailyReward,
  completeDailyTask,
  drawCollectCardPack,
  drawLottery,
  ensureEventsDailyReset,
  exchangeCollectCards,
  flipActivityCard,
  getLevelLeaderboard,
  getPowerLeaderboard,
  getVipLevel,
  playScratchCard,
  pullLimitedGodBanner,
  rollMonopolyDice,
  spinRoulette,
} from '../events';
import { createInitialGameState, migrateGameState } from '../store';

describe('Phase 4 Month Card, Welfare & Activity Minigames Engine', () => {
  it('supports 3-tier month card activation, stacking days, daily claim with days decrement, and daily reset', () => {
    let state = createInitialGameState();
    state.yuanbao = 5000;

    // Activate Gold tier (2): +30 days
    const act1 = activateMonthCard(state, 2);
    expect(act1.error).toBeUndefined();
    state = act1.nextState;
    expect(state.events.monthCards[2].daysRemaining).toBe(30);

    // Renew Gold tier (2): stacks to 60 days
    const act2 = activateMonthCard(state, 2);
    state = act2.nextState;
    expect(state.events.monthCards[2].daysRemaining).toBe(60);

    // Claim daily: daysRemaining 60 -> 59, claimedToday -> true, yuanbao +180
    const ybBefore = state.yuanbao;
    const claim1 = claimMonthCardDaily(state, 2);
    expect(claim1.error).toBeUndefined();
    expect(claim1.yuanbaoGained).toBe(180);
    state = claim1.nextState;
    expect(state.yuanbao).toBe(ybBefore + 180);
    expect(state.events.monthCards[2].daysRemaining).toBe(59);
    expect(state.events.monthCards[2].claimedToday).toBe(true);

    // Duplicate claim same day blocked
    expect(claimMonthCardDaily(state, 2).error).toBeDefined();

    // Cross-day reset unlocks claimedToday while preserving remaining days
    const nextDay = ensureEventsDailyReset(state, '2026-12-09');
    expect(nextDay.events.monthCards[2].claimedToday).toBe(false);
    expect(nextDay.events.monthCards[2].daysRemaining).toBe(59);
  });

  it('supports daily tasks, activity chests, month sign, 7-day carnival, level packs, growth fund, VIP & hall of fame', () => {
    let state = createInitialGameState();
    state.yuanbao = 2000;
    state.playerLevel = 15;

    // Daily tasks + chest
    const t1 = completeDailyTask(state, 'dt_stage');
    expect(t1.error).toBeUndefined();
    state = t1.nextState;
    const t2 = completeDailyTask(state, 'dt_gacha');
    state = t2.nextState;
    expect(state.events.dailyActivityPoints).toBe(40);

    const ch0 = claimDailyActivityChest(state, 0);
    expect(ch0.error).toBeUndefined();
    state = ch0.nextState;
    expect(claimDailyActivityChest(state, 0).error).toBeDefined();

    // Month sign
    const ms = claimMonthSign(state);
    expect(ms.error).toBeUndefined();
    expect(ms.day).toBe(1);
    state = ms.nextState;

    // 7-day carnival day 1
    const sd = claimSevenDayReward(state, 1);
    expect(sd.error).toBeUndefined();
    state = sd.nextState;

    // Level pack & Growth fund
    const lp = claimLevelPack(state, 10);
    expect(lp.error).toBeUndefined();
    state = lp.nextState;

    const gfBuy = buyGrowthFund(state);
    expect(gfBuy.error).toBeUndefined();
    state = gfBuy.nextState;

    const gfClaim = claimGrowthFundTier(state, 10);
    expect(gfClaim.error).toBeUndefined();
    expect(gfClaim.yuanbaoGained).toBe(420);
    state = gfClaim.nextState;

    // VIP & Hall of Fame
    expect(getVipLevel(state.events.vipExp)).toBeGreaterThanOrEqual(1);
    const vip = claimVipDailyReward(state);
    expect(vip.error).toBeUndefined();
    state = vip.nextState;

    expect(getPowerLeaderboard(state).some((r) => r.isPlayer)).toBe(true);
    expect(getLevelLeaderboard(state).some((r) => r.isPlayer)).toBe(true);
  });

  it('supports monopoly lap bonus, roulette, scratch card, collect cards, limited god banner, flip board & lottery', () => {
    let state = createInitialGameState();
    state.silver = 50000;
    state.yuanbao = 3000;

    // Monopoly lap bonus when pos=18 + 4 steps -> pos=2 (lapped)
    state.events.monopolyPos = 18;
    const roll = rollMonopolyDice(state, () => 0.51); // 1 + floor(0.51*6) = 4
    expect(roll.error).toBeUndefined();
    expect(roll.lapped).toBe(true);
    state = roll.nextState;

    // Roulette
    const rou = spinRoulette(state, () => 0.5);
    expect(rou.error).toBeUndefined();
    state = rou.nextState;

    // Scratch card jackpot (<0.08 -> 488)
    const scr = playScratchCard(state, () => 0.02);
    expect(scr.error).toBeUndefined();
    expect(scr.winYuanbao).toBe(488);
    state = scr.nextState;

    // Collect card draw & exchange
    const draw = drawCollectCardPack(state, () => 0.1);
    expect(draw.error).toBeUndefined();
    state = draw.nextState;
    state.events.collectCards = { fire: 2, wind: 2, lightning: 2, earth: 2, water: 2 };
    const ex = exchangeCollectCards(state, 'ce_1');
    expect(ex.error).toBeUndefined();
    state = ex.nextState;

    // Limited God Banner
    const lim = pullLimitedGodBanner(state, () => 0.1);
    expect(lim.error).toBeUndefined();
    expect(lim.nextState.events.limitedGodPoints).toBe(20);
    state = lim.nextState;

    // Flip all 9 cards -> resets board automatically on 9th
    for (let i = 0; i < 9; i++) {
      const fl = flipActivityCard(state, i, () => 0.2);
      expect(fl.error).toBeUndefined();
      state = fl.nextState;
      if (i === 8) expect(fl.resetBoard).toBe(true);
    }
    expect(state.events.flipCards.every((c) => !c.flipped)).toBe(true);

    // Lottery buy & hit (rng=0.2 -> 1 + floor(0.2*20) = 5)
    const buyLot = buyLotteryNumber(state, 5);
    expect(buyLot.error).toBeUndefined();
    state = buyLot.nextState;
    const drawn = drawLottery(state, () => 0.2);
    expect(drawn.error).toBeUndefined();
    expect(drawn.drawnNum).toBe(5);
    expect(drawn.won).toBe(true);
    expect(drawn.yuanbaoGained).toBe(500);
  });

  it('migrates legacy save cleanly with full Phase 4 events state', () => {
    const migrated = migrateGameState({
      version: 1,
      playerName: '老忍界玩家',
      ninjas: [],
      lineup: [null, null, null, null, null, null],
    });
    expect(migrated.events.monthCards[1].daysRemaining).toBe(0);
    expect(migrated.events.flipCards.length).toBe(9);
  });
});
