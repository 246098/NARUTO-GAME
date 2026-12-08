import {
  COLLECT_CARD_TYPES,
  COLLECT_EXCHANGE_RECIPES,
  DAILY_ACTIVITY_CHESTS,
  DAILY_TASKS,
  GROWTH_FUND_COST,
  GROWTH_FUND_TIERS,
  HALL_OF_FAME_AI,
  LEVEL_PACKS,
  MONOPOLY_TILES,
  MONTH_CARD_CONFIGS,
  MONTH_SIGN_REWARDS,
  ROULETTE_SECTORS,
  SEVEN_DAY_CARNIVAL,
  VIP_TIERS,
} from '../data/events';
import { NINJA_MAP } from '../data/ninjas';
import { EventsState, FlipCardCell, GameState } from '../data/types';
import { computeTeamCombatPower } from './stats';

function todayDateKey(date = new Date()): string {
  return date.toISOString().slice(0, 10);
}

export function createFlipBoard(): FlipCardCell[] {
  return Array.from({ length: 9 }, () => ({ flipped: false, rewardLabel: '' }));
}

export function createInitialEventsState(todayKey = todayDateKey()): EventsState {
  return {
    lastResetDay: todayKey,
    monthCards: {
      1: { tierId: 1, daysRemaining: 0, claimedToday: false, totalClaimedDays: 0 },
      2: { tierId: 2, daysRemaining: 0, claimedToday: false, totalClaimedDays: 0 },
      3: { tierId: 3, daysRemaining: 0, claimedToday: false, totalClaimedDays: 0 },
    },
    dailyTasksCompleted: [],
    dailyActivityPoints: 0,
    dailyActivityChestsClaimed: [],
    monthSignCount: 0,
    monthSignedToday: false,
    loginDays: 1,
    sevenDayClaimed: [],
    levelPacksClaimed: [],
    growthFundBought: false,
    growthFundClaimed: [],
    vipExp: 60,
    vipDailyClaimedToday: false,
    monopolyPos: 0,
    monopolyFreeToday: 3,
    rouletteFreeToday: 2,
    rouletteLastIdx: 0,
    scratchFreeToday: 2,
    scratchLastWin: 0,
    collectCards: { fire: 1, wind: 0, lightning: 1, earth: 0, water: 0 },
    limitedGodPoints: 0,
    flipCards: createFlipBoard(),
    flipFreeToday: 2,
    lotteryNumbers: [],
    lotteryLastDrawn: null,
  };
}

export function ensureEventsDailyReset(state: GameState, todayKey = todayDateKey()): GameState {
  if (state.events.lastResetDay === todayKey) return state;

  const mc = state.events.monthCards;
  return {
    ...state,
    events: {
      ...state.events,
      lastResetDay: todayKey,
      monthCards: {
        1: { ...mc[1], claimedToday: false },
        2: { ...mc[2], claimedToday: false },
        3: { ...mc[3], claimedToday: false },
      },
      dailyTasksCompleted: [],
      dailyActivityPoints: 0,
      dailyActivityChestsClaimed: [],
      monthSignedToday: false,
      loginDays: Math.min(7, state.events.loginDays + 1),
      vipDailyClaimedToday: false,
      monopolyFreeToday: 3,
      rouletteFreeToday: 2,
      scratchFreeToday: 2,
      flipFreeToday: 2,
    },
  };
}

/* ==================== 1. 三档月卡系统（含剩余天数） ==================== */

export function activateMonthCard(
  state: GameState,
  tierId: 1 | 2 | 3
): { nextState: GameState; error?: string } {
  const cfg = MONTH_CARD_CONFIGS.find((c) => c.tierId === tierId);
  if (!cfg) return { nextState: state, error: '无效月卡档位' };
  if (state.yuanbao < cfg.activateCostYuanbao) {
    return { nextState: state, error: `元宝不足（开通${cfg.name}需 ${cfg.activateCostYuanbao} 元宝）` };
  }

  const cur = state.events.monthCards[tierId];
  return {
    nextState: {
      ...state,
      yuanbao: state.yuanbao - cfg.activateCostYuanbao + cfg.instantBonusYuanbao,
      events: {
        ...state.events,
        vipExp: state.events.vipExp + Math.round(cfg.activateCostYuanbao * 0.4),
        monthCards: {
          ...state.events.monthCards,
          [tierId]: {
            ...cur,
            daysRemaining: cur.daysRemaining + cfg.durationDays,
          },
        },
      },
    },
  };
}

export function claimMonthCardDaily(
  state: GameState,
  tierId: 1 | 2 | 3
): { nextState: GameState; yuanbaoGained: number; silverGained: number; error?: string } {
  const cfg = MONTH_CARD_CONFIGS.find((c) => c.tierId === tierId);
  if (!cfg) return { nextState: state, yuanbaoGained: 0, silverGained: 0, error: '无效月卡档位' };
  const cur = state.events.monthCards[tierId];
  if (cur.daysRemaining <= 0) {
    return { nextState: state, yuanbaoGained: 0, silverGained: 0, error: `请先开通【${cfg.name}】` };
  }
  if (cur.claimedToday) {
    return { nextState: state, yuanbaoGained: 0, silverGained: 0, error: `今日【${cfg.name}】返利已领取` };
  }

  return {
    nextState: {
      ...state,
      yuanbao: state.yuanbao + cfg.dailyYuanbao,
      silver: state.silver + cfg.dailySilver,
      events: {
        ...state.events,
        monthCards: {
          ...state.events.monthCards,
          [tierId]: {
            ...cur,
            daysRemaining: Math.max(0, cur.daysRemaining - 1),
            claimedToday: true,
            totalClaimedDays: cur.totalClaimedDays + 1,
          },
        },
      },
    },
    yuanbaoGained: cfg.dailyYuanbao,
    silverGained: cfg.dailySilver,
  };
}

/* ==================== 2. 每日任务 & 活跃度宝箱 ==================== */

export function completeDailyTask(
  state: GameState,
  taskId: string
): { nextState: GameState; activityGained: number; error?: string } {
  const task = DAILY_TASKS.find((t) => t.id === taskId);
  if (!task) return { nextState: state, activityGained: 0, error: '日常任务不存在' };
  if (state.events.dailyTasksCompleted.includes(taskId)) {
    return { nextState: state, activityGained: 0, error: '该任务今日已完成领奖' };
  }

  return {
    nextState: {
      ...state,
      silver: state.silver + task.silver,
      pills: state.pills + task.pills,
      events: {
        ...state.events,
        dailyTasksCompleted: [...state.events.dailyTasksCompleted, taskId],
        dailyActivityPoints: state.events.dailyActivityPoints + task.activity,
        vipExp: state.events.vipExp + 15,
      },
    },
    activityGained: task.activity,
  };
}

export function claimDailyActivityChest(
  state: GameState,
  chestIdx: number
): { nextState: GameState; error?: string } {
  const chest = DAILY_ACTIVITY_CHESTS.find((c) => c.index === chestIdx);
  if (!chest) return { nextState: state, error: '活跃宝箱不存在' };
  if (state.events.dailyActivityPoints < chest.target) {
    return { nextState: state, error: `活跃度不足（需要 ${chest.target}）` };
  }
  if (state.events.dailyActivityChestsClaimed.includes(chestIdx)) {
    return { nextState: state, error: '该活跃宝箱今日已领取' };
  }

  return {
    nextState: {
      ...state,
      yuanbao: state.yuanbao + chest.yuanbao,
      breakthroughStones: state.breakthroughStones + chest.breakthroughStones,
      events: {
        ...state.events,
        dailyActivityChestsClaimed: [...state.events.dailyActivityChestsClaimed, chestIdx],
      },
    },
  };
}

/* ==================== 3. 30天签到 / 七日狂欢 / 等级礼包 / 成长基金 / VIP ==================== */

export function claimMonthSign(state: GameState): {
  nextState: GameState;
  day: number;
  yuanbaoGained: number;
  error?: string;
} {
  if (state.events.monthSignedToday) {
    return { nextState: state, day: state.events.monthSignCount, yuanbaoGained: 0, error: '今日已完成月签到' };
  }
  const nextDay = (state.events.monthSignCount % 30) + 1;
  const reward = MONTH_SIGN_REWARDS[nextDay - 1];

  return {
    nextState: {
      ...state,
      yuanbao: state.yuanbao + reward.yuanbao,
      silver: state.silver + reward.silver,
      pills: state.pills + reward.pills,
      reincarnationDan: state.reincarnationDan + reward.dan,
      events: {
        ...state.events,
        monthSignCount: nextDay,
        monthSignedToday: true,
        vipExp: state.events.vipExp + 20,
      },
    },
    day: nextDay,
    yuanbaoGained: reward.yuanbao,
  };
}

export function claimSevenDayReward(
  state: GameState,
  day: number
): { nextState: GameState; error?: string } {
  const cfg = SEVEN_DAY_CARNIVAL.find((s) => s.day === day);
  if (!cfg) return { nextState: state, error: '无效七日目标' };
  if (state.events.loginDays < day) {
    return { nextState: state, error: `需累计登录 ${day} 天才可领取` };
  }
  if (state.events.sevenDayClaimed.includes(day)) {
    return { nextState: state, error: '该日奖励已领取' };
  }

  return {
    nextState: {
      ...state,
      yuanbao: state.yuanbao + cfg.yuanbao,
      pills: state.pills + cfg.pills,
      ninjaFragments: {
        ...state.ninjaFragments,
        [cfg.fragId]: (state.ninjaFragments[cfg.fragId] ?? 0) + cfg.fragCount,
      },
      events: {
        ...state.events,
        sevenDayClaimed: [...state.events.sevenDayClaimed, day],
      },
    },
  };
}

export function claimLevelPack(
  state: GameState,
  reqLevel: number
): { nextState: GameState; error?: string } {
  const pack = LEVEL_PACKS.find((p) => p.level === reqLevel);
  if (!pack) return { nextState: state, error: '无效等级礼包' };
  if (state.playerLevel < reqLevel) {
    return { nextState: state, error: `主角等级不足（需 Lv.${reqLevel}）` };
  }
  if (state.events.levelPacksClaimed.includes(reqLevel)) {
    return { nextState: state, error: '该等级礼包已领取' };
  }

  return {
    nextState: {
      ...state,
      yuanbao: state.yuanbao + pack.yuanbao,
      silver: state.silver + pack.silver,
      breakthroughStones: state.breakthroughStones + pack.breakthroughStones,
      events: {
        ...state.events,
        levelPacksClaimed: [...state.events.levelPacksClaimed, reqLevel],
      },
    },
  };
}

export function buyGrowthFund(state: GameState): { nextState: GameState; error?: string } {
  if (state.events.growthFundBought) {
    return { nextState: state, error: '成长基金已购买，可直接领取各档返利' };
  }
  if (state.yuanbao < GROWTH_FUND_COST) {
    return { nextState: state, error: `元宝不足（开通成长基金需 ${GROWTH_FUND_COST} 元宝）` };
  }
  return {
    nextState: {
      ...state,
      yuanbao: state.yuanbao - GROWTH_FUND_COST,
      events: {
        ...state.events,
        growthFundBought: true,
        vipExp: state.events.vipExp + 150,
      },
    },
  };
}

export function claimGrowthFundTier(
  state: GameState,
  reqLevel: number
): { nextState: GameState; yuanbaoGained: number; error?: string } {
  if (!state.events.growthFundBought) {
    return { nextState: state, yuanbaoGained: 0, error: '请先开通成长基金' };
  }
  const tier = GROWTH_FUND_TIERS.find((t) => t.level === reqLevel);
  if (!tier) return { nextState: state, yuanbaoGained: 0, error: '无效基金档位' };
  if (state.playerLevel < reqLevel) {
    return { nextState: state, yuanbaoGained: 0, error: `需升至 Lv.${reqLevel} 才可领取` };
  }
  if (state.events.growthFundClaimed.includes(reqLevel)) {
    return { nextState: state, yuanbaoGained: 0, error: '该档基金已领取' };
  }

  return {
    nextState: {
      ...state,
      yuanbao: state.yuanbao + tier.yuanbao,
      events: {
        ...state.events,
        growthFundClaimed: [...state.events.growthFundClaimed, reqLevel],
      },
    },
    yuanbaoGained: tier.yuanbao,
  };
}

export function getVipLevel(vipExp: number): number {
  let lv = 0;
  for (const t of VIP_TIERS) {
    if (vipExp >= t.needExp) lv = t.vip;
  }
  return lv;
}

export function claimVipDailyReward(state: GameState): {
  nextState: GameState;
  vipLevel: number;
  yuanbaoGained: number;
  error?: string;
} {
  const vipLv = getVipLevel(state.events.vipExp);
  if (state.events.vipDailyClaimedToday) {
    return { nextState: state, vipLevel: vipLv, yuanbaoGained: 0, error: '今日 VIP 每日福利已领取' };
  }
  const cfg = VIP_TIERS[vipLv] ?? VIP_TIERS[0];

  return {
    nextState: {
      ...state,
      yuanbao: state.yuanbao + cfg.dailyYuanbao,
      silver: state.silver + cfg.dailySilver,
      pills: state.pills + cfg.dailyPills,
      events: {
        ...state.events,
        vipDailyClaimedToday: true,
      },
    },
    vipLevel: vipLv,
    yuanbaoGained: cfg.dailyYuanbao,
  };
}

/* ==================== 4. 名人堂排行榜 ==================== */

export function getPowerLeaderboard(state: GameState): Array<{ name: string; level: number; power: number; isPlayer: boolean }> {
  const playerPower = computeTeamCombatPower(state);
  const list = [
    ...HALL_OF_FAME_AI.map((a) => ({ ...a, isPlayer: false })),
    { name: state.playerName, level: state.playerLevel, power: playerPower, isPlayer: true },
  ];
  list.sort((a, b) => b.power - a.power);
  return list;
}

export function getLevelLeaderboard(state: GameState): Array<{ name: string; level: number; power: number; isPlayer: boolean }> {
  const playerPower = computeTeamCombatPower(state);
  const list = [
    ...HALL_OF_FAME_AI.map((a) => ({ ...a, isPlayer: false })),
    { name: state.playerName, level: state.playerLevel, power: playerPower, isPlayer: true },
  ];
  list.sort((a, b) => b.level - a.level || b.power - a.power);
  return list;
}

/* ==================== 5. 7 大活动小游戏 ==================== */

export function rollMonopolyDice(
  state: GameState,
  rng: () => number = Math.random
): { nextState: GameState; steps: number; tileLabel: string; lapped: boolean; error?: string } {
  const isFree = state.events.monopolyFreeToday > 0;
  if (!isFree && state.yuanbao < 30) {
    return { nextState: state, steps: 0, tileLabel: '', lapped: false, error: '元宝不足（掷骰子需 30 元宝）' };
  }

  const steps = 1 + Math.floor(rng() * 6);
  const rawNext = state.events.monopolyPos + steps;
  const lapped = rawNext >= MONOPOLY_TILES.length;
  const nextPos = rawNext % MONOPOLY_TILES.length;
  const tile = MONOPOLY_TILES[nextPos];

  let yuanbao = isFree ? state.yuanbao : state.yuanbao - 30;
  let silver = state.silver;
  let pills = state.pills;
  let breakthroughStones = state.breakthroughStones;
  const collectCards = { ...state.events.collectCards };

  if (lapped) yuanbao += 120;
  if (tile.kind === '元宝') yuanbao += 25 + (tile.index % 4) * 15;
  else if (tile.kind === '银币') silver += 3000 + tile.index * 300;
  else if (tile.kind === '兵粮丸') pills += 4;
  else if (tile.kind === '突破石') breakthroughStones += 3;
  else {
    const pick = COLLECT_CARD_TYPES[Math.floor(rng() * COLLECT_CARD_TYPES.length)];
    collectCards[pick.id] = (collectCards[pick.id] ?? 0) + 1;
  }

  return {
    nextState: {
      ...state,
      yuanbao,
      silver,
      pills,
      breakthroughStones,
      events: {
        ...state.events,
        monopolyPos: nextPos,
        monopolyFreeToday: isFree ? state.events.monopolyFreeToday - 1 : 0,
        collectCards,
      },
    },
    steps,
    tileLabel: tile.label,
    lapped,
  };
}

export function spinRoulette(
  state: GameState,
  rng: () => number = Math.random
): { nextState: GameState; sectorLabel: string; sectorIdx: number; error?: string } {
  const isFree = state.events.rouletteFreeToday > 0;
  if (!isFree && state.yuanbao < 50) {
    return { nextState: state, sectorLabel: '', sectorIdx: 0, error: '元宝不足（转盘抽奖需 50 元宝）' };
  }

  const idx = Math.floor(rng() * ROULETTE_SECTORS.length) % ROULETTE_SECTORS.length;
  const sector = ROULETTE_SECTORS[idx];

  let next: GameState = {
    ...state,
    yuanbao: isFree ? state.yuanbao : state.yuanbao - 50,
    events: {
      ...state.events,
      rouletteFreeToday: isFree ? state.events.rouletteFreeToday - 1 : 0,
      rouletteLastIdx: idx,
    },
  };

  if (sector.kind === 'yuanbao') next = { ...next, yuanbao: next.yuanbao + sector.amount };
  else if (sector.kind === 'silver') next = { ...next, silver: next.silver + sector.amount };
  else if (sector.kind === 'ninjaSouls') next = { ...next, ninjaSouls: next.ninjaSouls + sector.amount };
  else if (sector.kind === 'breakthroughStones') next = { ...next, breakthroughStones: next.breakthroughStones + sector.amount };
  else if (sector.kind === 'godCardEssence') next = { ...next, godCardEssence: next.godCardEssence + sector.amount };
  else if (sector.kind === 'gateScrolls') next = { ...next, gateScrolls: next.gateScrolls + sector.amount };
  else if (sector.kind === 'recruitTokens') next = { ...next, recruitTokens: next.recruitTokens + sector.amount };

  return { nextState: next, sectorLabel: sector.label, sectorIdx: idx };
}

export function playScratchCard(
  state: GameState,
  rng: () => number = Math.random
): { nextState: GameState; winYuanbao: number; error?: string } {
  const isFree = state.events.scratchFreeToday > 0;
  if (!isFree && state.yuanbao < 40) {
    return { nextState: state, winYuanbao: 0, error: '元宝不足（刮刮乐需 40 元宝）' };
  }
  const r = rng();
  const winYuanbao = r < 0.08 ? 488 : r < 0.25 ? 188 : r < 0.6 ? 98 : 50;

  return {
    nextState: {
      ...state,
      yuanbao: (isFree ? state.yuanbao : state.yuanbao - 40) + winYuanbao,
      events: {
        ...state.events,
        scratchFreeToday: isFree ? state.events.scratchFreeToday - 1 : 0,
        scratchLastWin: winYuanbao,
      },
    },
    winYuanbao,
  };
}

export function drawCollectCardPack(
  state: GameState,
  rng: () => number = Math.random
): { nextState: GameState; cardName: string; error?: string } {
  if (state.silver < 2000) {
    return { nextState: state, cardName: '', error: '银币不足（抽五行卡包需 2000 银币）' };
  }
  const pick = COLLECT_CARD_TYPES[Math.floor(rng() * COLLECT_CARD_TYPES.length) % COLLECT_CARD_TYPES.length];
  return {
    nextState: {
      ...state,
      silver: state.silver - 2000,
      events: {
        ...state.events,
        collectCards: {
          ...state.events.collectCards,
          [pick.id]: (state.events.collectCards[pick.id] ?? 0) + 1,
        },
      },
    },
    cardName: pick.name,
  };
}

export function exchangeCollectCards(
  state: GameState,
  recipeId: string
): { nextState: GameState; error?: string } {
  const recipe = COLLECT_EXCHANGE_RECIPES.find((r) => r.id === recipeId);
  if (!recipe) return { nextState: state, error: '兑换配方不存在' };

  for (const c of COLLECT_CARD_TYPES) {
    if ((state.events.collectCards[c.id] ?? 0) < recipe.reqPerCard) {
      return { nextState: state, error: `五行卡不足（需金木水火土全套各 ${recipe.reqPerCard} 张）` };
    }
  }

  const nextCards = { ...state.events.collectCards };
  for (const c of COLLECT_CARD_TYPES) {
    nextCards[c.id] = (nextCards[c.id] ?? 0) - recipe.reqPerCard;
  }

  return {
    nextState: {
      ...state,
      yuanbao: state.yuanbao + recipe.yuanbao,
      ninjaFragments: {
        ...state.ninjaFragments,
        [recipe.fragId]: (state.ninjaFragments[recipe.fragId] ?? 0) + recipe.fragCount,
      },
      events: {
        ...state.events,
        collectCards: nextCards,
      },
    },
  };
}

export function pullLimitedGodBanner(
  state: GameState,
  rng: () => number = Math.random
): { nextState: GameState; rewardNote: string; error?: string } {
  if (state.yuanbao < 180) {
    return { nextState: state, rewardNote: '', error: '元宝不足（限时神忍招募需 180 元宝）' };
  }

  const pool5 = ['flame_fox', 'crimson_raven', 'golden_flash', 'celestial_pain', 'thunder_king'];
  const tid = pool5[Math.floor(rng() * pool5.length) % pool5.length];
  const tpl = NINJA_MAP[tid];
  const roll = rng();

  let rewardNote = '';
  let next: GameState = {
    ...state,
    yuanbao: state.yuanbao - 180,
    events: {
      ...state.events,
      limitedGodPoints: state.events.limitedGodPoints + 20,
    },
  };

  if (roll < 0.22) {
    next = {
      ...next,
      godCardEssence: next.godCardEssence + 3,
      ninjaFragments: {
        ...next.ninjaFragments,
        [tid]: (next.ninjaFragments[tid] ?? 0) + 12,
      },
    };
    rewardNote = `超级神谕！${tpl.name.split('·')[0]}碎片×12 + 神卡精粹×3`;
  } else {
    next = {
      ...next,
      ninjaSouls: next.ninjaSouls + 40,
      ninjaFragments: {
        ...next.ninjaFragments,
        [tid]: (next.ninjaFragments[tid] ?? 0) + 6,
      },
    };
    rewardNote = `${tpl.name.split('·')[0]}碎片×6 + 忍魂×40`;
  }

  return { nextState: next, rewardNote };
}

export function flipActivityCard(
  state: GameState,
  cellIdx: number,
  rng: () => number = Math.random
): { nextState: GameState; rewardLabel: string; resetBoard: boolean; error?: string } {
  if (cellIdx < 0 || cellIdx >= 9) return { nextState: state, rewardLabel: '', resetBoard: false, error: '无效翻牌位置' };
  const board = state.events.flipCards;
  if (board[cellIdx]?.flipped) {
    return { nextState: state, rewardLabel: '', resetBoard: false, error: '该牌已翻开' };
  }

  const isFree = state.events.flipFreeToday > 0;
  if (!isFree && state.yuanbao < 35) {
    return { nextState: state, rewardLabel: '', resetBoard: false, error: '元宝不足（翻牌需 35 元宝）' };
  }

  const r = rng();
  let rewardLabel = '银币+4000';
  let yuanbao = isFree ? state.yuanbao : state.yuanbao - 35;
  let silver = state.silver;
  let pills = state.pills;
  let breakthroughStones = state.breakthroughStones;

  if (r < 0.3) {
    yuanbao += 88;
    rewardLabel = '元宝+88';
  } else if (r < 0.6) {
    breakthroughStones += 5;
    rewardLabel = '突破石+5';
  } else if (r < 0.8) {
    pills += 10;
    rewardLabel = '兵粮丸+10';
  } else {
    silver += 4000;
  }

  const nextBoard = board.map((c, i) => (i === cellIdx ? { flipped: true, rewardLabel } : c));
  const allFlipped = nextBoard.every((c) => c.flipped);

  return {
    nextState: {
      ...state,
      yuanbao,
      silver,
      pills,
      breakthroughStones,
      events: {
        ...state.events,
        flipFreeToday: isFree ? state.events.flipFreeToday - 1 : 0,
        flipCards: allFlipped ? createFlipBoard() : nextBoard,
      },
    },
    rewardLabel,
    resetBoard: allFlipped,
  };
}

export function buyLotteryNumber(
  state: GameState,
  num: number
): { nextState: GameState; error?: string } {
  if (num < 1 || num > 20) return { nextState: state, error: '请选择 1~20 号幸运数字' };
  if (state.events.lotteryNumbers.includes(num)) {
    return { nextState: state, error: `本期已购买 ${num} 号彩票` };
  }
  if (state.silver < 2000) return { nextState: state, error: '银币不足（每注彩票需 2000 银币）' };

  return {
    nextState: {
      ...state,
      silver: state.silver - 2000,
      events: {
        ...state.events,
        lotteryNumbers: [...state.events.lotteryNumbers, num],
      },
    },
  };
}

export function drawLottery(
  state: GameState,
  rng: () => number = Math.random
): { nextState: GameState; drawnNum: number; won: boolean; yuanbaoGained: number; error?: string } {
  if (state.events.lotteryNumbers.length === 0) {
    return { nextState: state, drawnNum: 0, won: false, yuanbaoGained: 0, error: '请先至少选购 1 个幸运号码' };
  }

  const drawnNum = 1 + (Math.floor(rng() * 20) % 20);
  const won = state.events.lotteryNumbers.includes(drawnNum);
  const yuanbaoGained = won ? 500 : 15;

  return {
    nextState: {
      ...state,
      yuanbao: state.yuanbao + yuanbaoGained,
      events: {
        ...state.events,
        lotteryNumbers: [],
        lotteryLastDrawn: drawnNum,
      },
    },
    drawnNum,
    won,
    yuanbaoGained,
  };
}
