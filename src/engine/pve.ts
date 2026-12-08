import { MARKS, PETS } from '../data/cultivation';
import { NINJAS, NINJA_MAP } from '../data/ninjas';
import {
  BOSS_AI_HEROES,
  BOSS_SHOP_ITEMS,
  EXAM_MILESTONES,
  MORA_AI_BOARD,
  NINJA_EXAM_STAGES,
  RAMEN_SLOTS,
  SUPER_NINJA_BOSSES,
  TOWER_MAX_FLOOR,
  TowerFloorConfig,
  WORLD_BOSSES,
  WorldBossConfig,
} from '../data/pve';
import { BattleResult, GameState, MarkInstance, PveState, SecretShopSlot } from '../data/types';
import { buildEnemyCombatants, buildPlayerCombatants, getActiveBattlePet, simulateBattle } from './battle';
import { computeTeamCombatPower } from './stats';

export type MoraChoice = 'rock' | 'scissors' | 'paper';

export const BOSS_DAILY_LIMIT = 5;
export const BOSS_COOLDOWN_MS = 30000;
export const EXAM_DAILY_LIMIT = 6;
export const SUPER_DAILY_LIMIT = 3;
export const MONEY_TREE_DAILY_LIMIT = 10;

function todayDateKey(date = new Date()): string {
  return date.toISOString().slice(0, 10);
}

export function generateSecretShopSlots(rng: () => number = Math.random): SecretShopSlot[] {
  const ninjas5 = NINJAS.filter((n) => n.rarity === 5);
  const pickNinja1 = ninjas5[Math.floor(rng() * ninjas5.length)] ?? ninjas5[0];
  const pickNinja2 = ninjas5[Math.floor(rng() * ninjas5.length)] ?? ninjas5[1] ?? ninjas5[0];
  const pickPet = PETS[Math.floor(rng() * PETS.length)] ?? PETS[0];
  const pickMark = MARKS[Math.floor(rng() * MARKS.length)] ?? MARKS[0];

  return [
    {
      id: `ss_0_${Math.floor(rng() * 1e5)}`,
      name: `${pickNinja1.name.split('·')[0]}碎片 ×5`,
      desc: '5★ 传说忍者碎片',
      currency: 'ninjaSouls',
      cost: 75,
      rewardKind: 'ninja_fragment',
      targetId: pickNinja1.id,
      amount: 5,
      bought: false,
    },
    {
      id: `ss_1_${Math.floor(rng() * 1e5)}`,
      name: `${pickPet.name}碎片 ×5`,
      desc: '通灵兽召唤碎片',
      currency: 'ninjaSouls',
      cost: 65,
      rewardKind: 'pet_fragment',
      targetId: pickPet.id,
      amount: 5,
      bought: false,
    },
    {
      id: `ss_2_${Math.floor(rng() * 1e5)}`,
      name: `1阶【${pickMark.name}】`,
      desc: `${pickMark.setName} 套装印记`,
      currency: 'ninjaSouls',
      cost: 55,
      rewardKind: 'mark',
      targetId: pickMark.id,
      amount: 1,
      bought: false,
    },
    {
      id: `ss_3_${Math.floor(rng() * 1e5)}`,
      name: '八门秘卷 ×8',
      desc: '开启八门遁甲穴位',
      currency: 'silver',
      cost: 9000,
      rewardKind: 'gateScrolls',
      amount: 8,
      bought: false,
    },
    {
      id: `ss_4_${Math.floor(rng() * 1e5)}`,
      name: '转生丹 ×4',
      desc: '50级突破转生丹药',
      currency: 'yuanbao',
      cost: 120,
      rewardKind: 'reincarnationDan',
      amount: 4,
      bought: false,
    },
    {
      id: `ss_5_${Math.floor(rng() * 1e5)}`,
      name: `${pickNinja2.name.split('·')[0]}碎片 ×8`,
      desc: '限时特惠五星碎片',
      currency: 'yuanbao',
      cost: 180,
      rewardKind: 'ninja_fragment',
      targetId: pickNinja2.id,
      amount: 8,
      bought: false,
    },
  ];
}

export function createInitialPveState(
  todayKey = todayDateKey(),
  rng: () => number = Math.random
): PveState {
  const boss = WORLD_BOSSES[0];
  return {
    lastResetDay: todayKey,
    towerFloor: 1,
    towerBestFloor: 0,
    towerSweepsToday: 0,
    bossId: boss.id,
    bossHp: boss.maxHp,
    bossMaxHp: boss.maxHp,
    bossBuffPct: 0,
    bossChallengesToday: 0,
    bossLastChallengeAt: 0,
    bossTotalDamage: 0,
    bossPoints: 0,
    examStage: 1,
    examBestStage: 0,
    examScore: 0,
    examAttemptsToday: 0,
    examMilestonesClaimed: [],
    superChallengeAttemptsToday: 0,
    superCleared: {},
    ramenClaimedToday: [false, false, false],
    moneyTreeShakesToday: 0,
    moraLives: 3,
    moraStreak: 0,
    moraBestStreak: 0,
    moraScore: 0,
    secretShopSlots: generateSecretShopSlots(rng),
    secretShopFreeRefreshToday: 0,
  };
}

export function ensurePveDailyReset(
  state: GameState,
  todayKey = todayDateKey(),
  rng: () => number = Math.random
): GameState {
  if (state.pve.lastResetDay === todayKey) return state;
  const nextBossIdx = Math.abs(todayKey.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0)) % WORLD_BOSSES.length;
  const nextBoss = WORLD_BOSSES[nextBossIdx];

  return {
    ...state,
    pve: {
      ...state.pve,
      lastResetDay: todayKey,
      towerSweepsToday: 0,
      bossId: nextBoss.id,
      bossHp: nextBoss.maxHp,
      bossMaxHp: nextBoss.maxHp,
      bossBuffPct: 0,
      bossChallengesToday: 0,
      bossLastChallengeAt: 0,
      examAttemptsToday: 0,
      superChallengeAttemptsToday: 0,
      ramenClaimedToday: [false, false, false],
      moneyTreeShakesToday: 0,
      secretShopFreeRefreshToday: 0,
      secretShopSlots: generateSecretShopSlots(rng),
    },
  };
}

/* ==================== 1. 无尽爬塔 & 扫荡 ==================== */

const TOWER_POOL_4 = ['shadow_strategist', 'white_eye_prodigy', 'green_beast', 'mist_shark', 'red_puppet', 'bone_dancer'];
const TOWER_POOL_5 = ['flame_fox', 'crimson_raven', 'silver_mask', 'sand_emperor', 'cherry_fist', 'toad_sage', 'thunder_king'];

export function getTowerFloorConfig(floor: number): TowerFloorConfig {
  const clamped = Math.max(1, Math.min(TOWER_MAX_FLOOR, floor));
  const isBoss = clamped % 5 === 0;
  const lvl = Math.min(50, 3 + Math.floor(clamped * 1.1));
  const rein = Math.min(4, Math.floor((clamped - 1) / 12));
  const count = Math.min(6, 2 + Math.floor(clamped / 8));
  const squad = Array.from({ length: count }, (_, idx) => {
    const use5 = isBoss || idx === 0 || clamped >= 15;
    const pool = use5 ? TOWER_POOL_5 : TOWER_POOL_4;
    return {
      templateId: pool[(clamped + idx * 2) % pool.length],
      level: lvl,
      reincarnation: rein,
    };
  });
  const petPick = PETS[Math.floor(clamped / 5) % PETS.length];

  return {
    floor: clamped,
    name: isBoss ? `试炼塔第 ${clamped} 层 · 守关首领` : `试炼塔第 ${clamped} 层`,
    isBoss,
    recommendedPower: Math.round(4500 * Math.pow(1.09, clamped - 1)),
    squad,
    rewards: {
      silver: 1200 + clamped * 380,
      yuanbao: isBoss ? 80 + clamped * 3 : 0,
      breakthroughStones: isBoss ? 6 : 2,
      petFood: isBoss ? 8 : 3,
      godCardEssence: isBoss ? 2 : 0,
      petFragmentId: isBoss ? petPick.id : undefined,
      petFragmentCount: isBoss ? 3 : undefined,
    },
  };
}

export function challengeTowerFloor(
  state: GameState,
  rng: () => number = Math.random
): { nextState: GameState; battle: BattleResult; loot: string[]; error?: string } {
  if (state.pve.towerFloor > TOWER_MAX_FLOOR) {
    return {
      nextState: state,
      battle: simulateBattle([], []),
      loot: [],
      error: `已通关全部 ${TOWER_MAX_FLOOR} 层！可使用一键扫荡领取每日收益`,
    };
  }
  const pTeam = buildPlayerCombatants(state);
  if (pTeam.length === 0) {
    return {
      nextState: state,
      battle: simulateBattle([], []),
      loot: [],
      error: '请先上阵忍者！',
    };
  }

  const cfg = getTowerFloorConfig(state.pve.towerFloor);
  const eTeam = buildEnemyCombatants(cfg.squad, 0.92);
  const battle = simulateBattle(pTeam, eTeam, rng, { playerPet: getActiveBattlePet(state) });

  if (!battle.victory) {
    return {
      nextState: {
        ...state,
        silver: state.silver + 300,
      },
      battle,
      loot: ['惜败鼓励：银币 +300'],
    };
  }

  const nextBest = Math.max(state.pve.towerBestFloor, cfg.floor);
  const nextFloor = Math.min(TOWER_MAX_FLOOR + 1, cfg.floor + 1);
  const nextPetFrags = { ...state.petFragments };
  if (cfg.rewards.petFragmentId && cfg.rewards.petFragmentCount) {
    nextPetFrags[cfg.rewards.petFragmentId] =
      (nextPetFrags[cfg.rewards.petFragmentId] ?? 0) + cfg.rewards.petFragmentCount;
  }

  const loot: string[] = [
    `银币 +${cfg.rewards.silver}`,
    `突破石 +${cfg.rewards.breakthroughStones}`,
    `口粮 +${cfg.rewards.petFood}`,
  ];
  if (cfg.rewards.yuanbao > 0) loot.push(`元宝 +${cfg.rewards.yuanbao}`);
  if (cfg.rewards.godCardEssence > 0) loot.push(`神卡精粹 +${cfg.rewards.godCardEssence}`);

  return {
    nextState: {
      ...state,
      silver: state.silver + cfg.rewards.silver,
      yuanbao: state.yuanbao + cfg.rewards.yuanbao,
      breakthroughStones: state.breakthroughStones + cfg.rewards.breakthroughStones,
      petFood: state.petFood + cfg.rewards.petFood,
      godCardEssence: state.godCardEssence + cfg.rewards.godCardEssence,
      petFragments: nextPetFrags,
      pve: {
        ...state.pve,
        towerFloor: nextFloor,
        towerBestFloor: nextBest,
      },
    },
    battle,
    loot,
  };
}

export function sweepTower(state: GameState): {
  nextState: GameState;
  silverGained: number;
  stonesGained: number;
  foodGained: number;
  yuanbaoGained: number;
  error?: string;
} {
  const best = state.pve.towerBestFloor;
  if (best <= 0) {
    return {
      nextState: state,
      silverGained: 0,
      stonesGained: 0,
      foodGained: 0,
      yuanbaoGained: 0,
      error: '请先至少通关第 1 层再进行扫荡',
    };
  }
  const isFree = state.pve.towerSweepsToday === 0;
  const costYuanbao = isFree ? 0 : 50;
  if (state.yuanbao < costYuanbao) {
    return {
      nextState: state,
      silverGained: 0,
      stonesGained: 0,
      foodGained: 0,
      yuanbaoGained: 0,
      error: '今日免费扫荡已用完，再次扫荡需 50 元宝',
    };
  }

  let silverGained = 0;
  let stonesGained = 0;
  let foodGained = 0;
  let yuanbaoGained = 0;
  for (let f = 1; f <= best; f++) {
    const cfg = getTowerFloorConfig(f);
    silverGained += Math.round(cfg.rewards.silver * 0.7);
    stonesGained += cfg.isBoss ? 3 : 1;
    foodGained += cfg.isBoss ? 4 : 2;
    if (cfg.isBoss) yuanbaoGained += 25;
  }

  return {
    nextState: {
      ...state,
      yuanbao: state.yuanbao - costYuanbao + yuanbaoGained,
      silver: state.silver + silverGained,
      breakthroughStones: state.breakthroughStones + stonesGained,
      petFood: state.petFood + foodGained,
      pve: {
        ...state.pve,
        towerSweepsToday: state.pve.towerSweepsToday + 1,
      },
    },
    silverGained,
    stonesGained,
    foodGained,
    yuanbaoGained,
  };
}

/* ==================== 2. 世界 Boss 战 ==================== */

export function getWorldBossConfig(bossId: string): WorldBossConfig {
  return WORLD_BOSSES.find((b) => b.id === bossId) ?? WORLD_BOSSES[0];
}

export function getWorldBossLeaderboard(state: GameState): Array<{ name: string; damage: number; isPlayer: boolean }> {
  const list = [
    ...BOSS_AI_HEROES.map((h) => ({ name: h.name, damage: h.damage, isPlayer: false })),
    { name: state.playerName, damage: state.pve.bossTotalDamage, isPlayer: true },
  ];
  list.sort((a, b) => b.damage - a.damage);
  return list;
}

export function enhanceBossBuff(
  state: GameState,
  mode: 'silver' | 'yuanbao'
): { nextState: GameState; error?: string } {
  if (state.pve.bossBuffPct >= 100) {
    return { nextState: state, error: '战前鼓舞已达上限 (+100%)' };
  }
  if (mode === 'silver') {
    if (state.silver < 3000) return { nextState: state, error: '银币不足（银币鼓舞需 3000）' };
    return {
      nextState: {
        ...state,
        silver: state.silver - 3000,
        pve: { ...state.pve, bossBuffPct: Math.min(100, state.pve.bossBuffPct + 15) },
      },
    };
  }
  if (state.yuanbao < 30) return { nextState: state, error: '元宝不足（元宝鼓舞需 30 元宝）' };
  return {
    nextState: {
      ...state,
      yuanbao: state.yuanbao - 30,
      pve: { ...state.pve, bossBuffPct: Math.min(100, state.pve.bossBuffPct + 25) },
    },
  };
}

export function clearBossCooldown(state: GameState): { nextState: GameState; error?: string } {
  if (state.yuanbao < 20) return { nextState: state, error: '元宝不足（消除冷却需 20 元宝）' };
  return {
    nextState: {
      ...state,
      yuanbao: state.yuanbao - 20,
      pve: { ...state.pve, bossLastChallengeAt: 0 },
    },
  };
}

export function challengeWorldBoss(
  state: GameState,
  rng: () => number = Math.random,
  now = Date.now()
): {
  nextState: GameState;
  battle: BattleResult;
  damageDealt: number;
  pointsGained: number;
  killedBoss: boolean;
  loot: string[];
  error?: string;
} {
  if (state.pve.bossChallengesToday >= BOSS_DAILY_LIMIT) {
    return {
      nextState: state,
      battle: simulateBattle([], []),
      damageDealt: 0,
      pointsGained: 0,
      killedBoss: false,
      loot: [],
      error: `今日世界 Boss 挑战次数已用完 (${BOSS_DAILY_LIMIT}/${BOSS_DAILY_LIMIT})`,
    };
  }
  const remainMs = state.pve.bossLastChallengeAt + BOSS_COOLDOWN_MS - now;
  if (remainMs > 0) {
    return {
      nextState: state,
      battle: simulateBattle([], []),
      damageDealt: 0,
      pointsGained: 0,
      killedBoss: false,
      loot: [],
      error: `讨伐冷却中（还剩 ${Math.ceil(remainMs / 1000)} 秒，可花费 20 元宝清CD）`,
    };
  }

  const pTeam = buildPlayerCombatants(state);
  if (pTeam.length === 0) {
    return {
      nextState: state,
      battle: simulateBattle([], []),
      damageDealt: 0,
      pointsGained: 0,
      killedBoss: false,
      loot: [],
      error: '请先上阵忍者！',
    };
  }

  // Apply boss inspire buff to player team
  const buffMult = 1 + state.pve.bossBuffPct / 100;
  const buffedTeam = pTeam.map((c) => ({
    ...c,
    atk: Math.round(c.atk * buffMult),
    chakra: Math.round(c.chakra * buffMult),
  }));

  const bossCfg = getWorldBossConfig(state.pve.bossId);
  const eTeam = buildEnemyCombatants(bossCfg.squad, 1.05);
  const battle = simulateBattle(buffedTeam, eTeam, rng, { playerPet: getActiveBattlePet(state) });

  const power = Math.max(5000, computeTeamCombatPower(state));
  const rawDmg = Math.round(power * buffMult * (battle.victory ? 3.8 : 2.2) * (0.92 + rng() * 0.22));
  const damageDealt = Math.max(12000, rawDmg);

  const killedBoss = damageDealt >= state.pve.bossHp;
  const nextBossHp = killedBoss ? bossCfg.maxHp : Math.max(0, state.pve.bossHp - damageDealt);
  const silverGain = 2500 + Math.round(damageDealt * 0.04) + (killedBoss ? 12000 : 0);
  const pointsGained = 45 + Math.floor(damageDealt / 2500) + (killedBoss ? 120 : 0);
  const yuanbaoGain = killedBoss ? 120 : 0;

  const loot = [`造成伤害 ${damageDealt.toLocaleString()}`, `银币 +${silverGain}`, `Boss积分 +${pointsGained}`];
  if (killedBoss) loot.push('首领击杀大奖！元宝 +120');

  return {
    nextState: {
      ...state,
      silver: state.silver + silverGain,
      yuanbao: state.yuanbao + yuanbaoGain,
      pve: {
        ...state.pve,
        bossHp: nextBossHp,
        bossChallengesToday: state.pve.bossChallengesToday + 1,
        bossLastChallengeAt: now,
        bossTotalDamage: state.pve.bossTotalDamage + damageDealt,
        bossPoints: state.pve.bossPoints + pointsGained,
      },
    },
    battle,
    damageDealt,
    pointsGained,
    killedBoss,
    loot,
  };
}

export function buyBossShopItem(
  state: GameState,
  itemId: string
): { nextState: GameState; note?: string; error?: string } {
  const item = BOSS_SHOP_ITEMS.find((i) => i.id === itemId);
  if (!item) return { nextState: state, error: '商品不存在' };
  if (state.pve.bossPoints < item.cost) {
    return { nextState: state, error: `Boss 积分不足（需要 ${item.cost}）` };
  }

  let next: GameState = {
    ...state,
    pve: { ...state.pve, bossPoints: state.pve.bossPoints - item.cost },
  };

  if (item.kind === 'ninja_fragment' && item.targetId) {
    next = {
      ...next,
      ninjaFragments: {
        ...next.ninjaFragments,
        [item.targetId]: (next.ninjaFragments[item.targetId] ?? 0) + item.amount,
      },
    };
  } else if (item.kind === 'pet_fragment' && item.targetId) {
    next = {
      ...next,
      petFragments: {
        ...next.petFragments,
        [item.targetId]: (next.petFragments[item.targetId] ?? 0) + item.amount,
      },
    };
  } else if (item.kind === 'godCardEssence') {
    next = { ...next, godCardEssence: next.godCardEssence + item.amount };
  } else if (item.kind === 'reincarnationDan') {
    next = { ...next, reincarnationDan: next.reincarnationDan + item.amount };
  } else if (item.kind === 'gateScrolls') {
    next = { ...next, gateScrolls: next.gateScrolls + item.amount };
  }

  return { nextState: next, note: item.name };
}

/* ==================== 3. 忍者考试 ==================== */

export function challengeNinjaExam(
  state: GameState,
  difficulty: 'normal' | 'hard' | 'hell',
  rng: () => number = Math.random
): { nextState: GameState; battle: BattleResult; scoreGained: number; loot: string[]; error?: string } {
  if (state.pve.examAttemptsToday >= EXAM_DAILY_LIMIT) {
    return {
      nextState: state,
      battle: simulateBattle([], []),
      scoreGained: 0,
      loot: [],
      error: `今日忍考次数已用完 (${EXAM_DAILY_LIMIT}/${EXAM_DAILY_LIMIT})`,
    };
  }
  const pTeam = buildPlayerCombatants(state);
  if (pTeam.length === 0) {
    return {
      nextState: state,
      battle: simulateBattle([], []),
      scoreGained: 0,
      loot: [],
      error: '请先上阵忍者！',
    };
  }

  const stageIdx = Math.max(0, Math.min(NINJA_EXAM_STAGES.length - 1, state.pve.examStage - 1));
  const cfg = NINJA_EXAM_STAGES[stageIdx];
  const powerScale = difficulty === 'hell' ? 1.25 : difficulty === 'hard' ? 1.05 : 0.85;
  const scoreMult = difficulty === 'hell' ? 2.2 : difficulty === 'hard' ? 1.5 : 1.0;

  const battle = simulateBattle(pTeam, buildEnemyCombatants(cfg.squad, powerScale), rng, {
    playerPet: getActiveBattlePet(state),
  });

  if (!battle.victory) {
    const consolationScore = Math.round(cfg.baseScore * 0.25);
    return {
      nextState: {
        ...state,
        silver: state.silver + 500,
        pve: {
          ...state.pve,
          examAttemptsToday: state.pve.examAttemptsToday + 1,
          examScore: state.pve.examScore + consolationScore,
        },
      },
      battle,
      scoreGained: consolationScore,
      loot: [`惜败安慰：积分 +${consolationScore}`, '银币 +500'],
    };
  }

  const scoreGained = Math.round(cfg.baseScore * scoreMult);
  const silverGain = Math.round(cfg.silver * scoreMult);
  const nextStage = Math.min(NINJA_EXAM_STAGES.length, state.pve.examStage + 1);
  const nextBest = Math.max(state.pve.examBestStage, cfg.stage);

  return {
    nextState: {
      ...state,
      silver: state.silver + silverGain,
      jutsuScrolls: state.jutsuScrolls + (difficulty === 'hell' ? 3 : 1),
      pve: {
        ...state.pve,
        examStage: nextStage,
        examBestStage: nextBest,
        examScore: state.pve.examScore + scoreGained,
        examAttemptsToday: state.pve.examAttemptsToday + 1,
      },
    },
    battle,
    scoreGained,
    loot: [
      `忍考积分 +${scoreGained}`,
      `银币 +${silverGain}`,
      `忍术卷 +${difficulty === 'hell' ? 3 : 1}`,
    ],
  };
}

export function claimExamMilestone(
  state: GameState,
  tierIdx: number
): { nextState: GameState; error?: string } {
  const m = EXAM_MILESTONES.find((x) => x.index === tierIdx);
  if (!m) return { nextState: state, error: '无效积分宝箱' };
  if (state.pve.examScore < m.targetScore) {
    return { nextState: state, error: `积分不足（需 ${m.targetScore} 分）` };
  }
  if (state.pve.examMilestonesClaimed.includes(tierIdx)) {
    return { nextState: state, error: '该积分宝箱已领取' };
  }

  return {
    nextState: {
      ...state,
      yuanbao: state.yuanbao + m.yuanbao,
      pills: state.pills + m.pills,
      jutsuScrolls: state.jutsuScrolls + m.jutsuScrolls,
      pve: {
        ...state.pve,
        examMilestonesClaimed: [...state.pve.examMilestonesClaimed, tierIdx],
      },
    },
  };
}

/* ==================== 4. 超忍挑战 ==================== */

export function challengeSuperNinja(
  state: GameState,
  bossId: string,
  difficulty: 1 | 2 | 3,
  rng: () => number = Math.random
): { nextState: GameState; battle: BattleResult; loot: string[]; error?: string } {
  if (state.pve.superChallengeAttemptsToday >= SUPER_DAILY_LIMIT) {
    return {
      nextState: state,
      battle: simulateBattle([], []),
      loot: [],
      error: `今日超忍挑战次数已用完 (${SUPER_DAILY_LIMIT}/${SUPER_DAILY_LIMIT})`,
    };
  }
  const boss = SUPER_NINJA_BOSSES.find((b) => b.id === bossId);
  if (!boss) {
    return { nextState: state, battle: simulateBattle([], []), loot: [], error: '无效超忍首领' };
  }
  const pTeam = buildPlayerCombatants(state);
  if (pTeam.length === 0) {
    return { nextState: state, battle: simulateBattle([], []), loot: [], error: '请先上阵忍者！' };
  }

  const scale = difficulty === 3 ? 1.32 : difficulty === 2 ? 1.08 : 0.86;
  const battle = simulateBattle(pTeam, buildEnemyCombatants(boss.squad, scale), rng, {
    playerPet: getActiveBattlePet(state),
  });

  if (!battle.victory) {
    return {
      nextState: {
        ...state,
        silver: state.silver + 800,
        pve: { ...state.pve, superChallengeAttemptsToday: state.pve.superChallengeAttemptsToday + 1 },
      },
      battle,
      loot: ['惜败鼓励：银币 +800'],
    };
  }

  const prevBest = state.pve.superCleared[bossId] ?? 0;
  const isFirstClear = difficulty > prevBest;
  const soulsGain = 45 * difficulty + (isFirstClear ? 60 : 0);
  const yuanbaoGain = 60 * difficulty + (isFirstClear ? 120 : 0);
  const fragGain = 2 * difficulty;

  const loot = [
    `忍魂 +${soulsGain}`,
    `元宝 +${yuanbaoGain}`,
    `${NINJA_MAP[boss.rewardFragId]?.name.split('·')[0] ?? '超忍'}碎片 +${fragGain}`,
  ];
  if (isFirstClear) loot.push('首次通关额外奖励！');

  return {
    nextState: {
      ...state,
      ninjaSouls: state.ninjaSouls + soulsGain,
      yuanbao: state.yuanbao + yuanbaoGain,
      ninjaFragments: {
        ...state.ninjaFragments,
        [boss.rewardFragId]: (state.ninjaFragments[boss.rewardFragId] ?? 0) + fragGain,
      },
      attrDans: {
        ...state.attrDans,
        atk: state.attrDans.atk + 1,
        hp: state.attrDans.hp + 1,
      },
      pve: {
        ...state.pve,
        superChallengeAttemptsToday: state.pve.superChallengeAttemptsToday + 1,
        superCleared: {
          ...state.pve.superCleared,
          [bossId]: Math.max(prevBest, difficulty),
        },
      },
    },
    battle,
    loot,
  };
}

/* ==================== 5. 日常娱乐：一乐拉面 / 摇钱树 / 猜拳 Mora ==================== */

export function claimRamen(
  state: GameState,
  slotIdx: 0 | 1 | 2
): { nextState: GameState; staminaGained: number; error?: string } {
  const slot = RAMEN_SLOTS[slotIdx];
  if (!slot) return { nextState: state, staminaGained: 0, error: '无效拉面时段' };
  if (state.pve.ramenClaimedToday[slotIdx]) {
    return { nextState: state, staminaGained: 0, error: `今日【${slot.name}】已享用过啦` };
  }
  const nextClaimed: [boolean, boolean, boolean] = [...state.pve.ramenClaimedToday] as [boolean, boolean, boolean];
  nextClaimed[slotIdx] = true;

  return {
    nextState: {
      ...state,
      stamina: Math.min(state.maxStamina + 80, state.stamina + slot.stamina),
      silver: state.silver + slot.silver,
      pve: { ...state.pve, ramenClaimedToday: nextClaimed },
    },
    staminaGained: slot.stamina,
  };
}

export function shakeMoneyTree(
  state: GameState,
  rng: () => number = Math.random
): { nextState: GameState; silverGained: number; multiplier: number; error?: string } {
  if (state.pve.moneyTreeShakesToday >= MONEY_TREE_DAILY_LIMIT) {
    return {
      nextState: state,
      silverGained: 0,
      multiplier: 1,
      error: `今日摇钱树次数已达上限 (${MONEY_TREE_DAILY_LIMIT}/${MONEY_TREE_DAILY_LIMIT})`,
    };
  }
  const isFree = state.pve.moneyTreeShakesToday < 3;
  const costYuanbao = isFree ? 0 : 20;
  if (state.yuanbao < costYuanbao) {
    return {
      nextState: state,
      silverGained: 0,
      multiplier: 1,
      error: '今日3次免费已用完，继续摇钱需 20 元宝',
    };
  }

  const roll = rng();
  const multiplier = roll < 0.06 ? 10 : roll < 0.2 ? 5 : roll < 0.45 ? 2 : 1;
  const baseSilver = 2400 + state.playerLevel * 320;
  const silverGained = baseSilver * multiplier;

  return {
    nextState: {
      ...state,
      yuanbao: state.yuanbao - costYuanbao,
      silver: state.silver + silverGained,
      pve: {
        ...state.pve,
        moneyTreeShakesToday: state.pve.moneyTreeShakesToday + 1,
      },
    },
    silverGained,
    multiplier,
  };
}

const MORA_BEATS: Record<MoraChoice, MoraChoice> = {
  rock: 'scissors',
  scissors: 'paper',
  paper: 'rock',
};

export function playMoraRound(
  state: GameState,
  playerChoice: MoraChoice,
  doubleBet = false,
  rng: () => number = Math.random
): {
  nextState: GameState;
  aiChoice: MoraChoice;
  outcome: 'win' | 'draw' | 'lose';
  scoreGained: number;
  error?: string;
} {
  if (state.pve.moraLives <= 0) {
    return {
      nextState: state,
      aiChoice: 'rock',
      outcome: 'lose',
      scoreGained: 0,
      error: '本轮生命已耗尽！请领取宝箱或消耗元宝续命',
    };
  }
  if (doubleBet && state.yuanbao < 20) {
    return {
      nextState: state,
      aiChoice: 'rock',
      outcome: 'lose',
      scoreGained: 0,
      error: '元宝不足（双倍押注需 20 元宝）',
    };
  }

  const choices: MoraChoice[] = ['rock', 'scissors', 'paper'];
  const aiChoice = choices[Math.floor(rng() * 3) % 3];
  const outcome: 'win' | 'draw' | 'lose' =
    playerChoice === aiChoice ? 'draw' : MORA_BEATS[playerChoice] === aiChoice ? 'win' : 'lose';

  let moraLives = state.pve.moraLives;
  let moraStreak = state.pve.moraStreak;
  let moraBestStreak = state.pve.moraBestStreak;
  let moraScore = state.pve.moraScore;
  let scoreGained = 0;

  if (outcome === 'win') {
    moraStreak += 1;
    moraBestStreak = Math.max(moraBestStreak, moraStreak);
    scoreGained = (25 + moraStreak * 15) * (doubleBet ? 2 : 1);
    moraScore += scoreGained;
  } else if (outcome === 'lose') {
    moraLives = Math.max(0, moraLives - 1);
    moraStreak = 0;
  }

  return {
    nextState: {
      ...state,
      yuanbao: doubleBet ? state.yuanbao - 20 : state.yuanbao,
      pve: {
        ...state.pve,
        moraLives,
        moraStreak,
        moraBestStreak,
        moraScore,
      },
    },
    aiChoice,
    outcome,
    scoreGained,
  };
}

export function buyMoraLife(state: GameState): { nextState: GameState; error?: string } {
  if (state.pve.moraLives >= 3) {
    return { nextState: state, error: '当前生命已满 (3/3)' };
  }
  if (state.yuanbao < 30) {
    return { nextState: state, error: '元宝不足（续命需 30 元宝）' };
  }
  return {
    nextState: {
      ...state,
      yuanbao: state.yuanbao - 30,
      pve: { ...state.pve, moraLives: 3 },
    },
  };
}

export function claimMoraChest(state: GameState): {
  nextState: GameState;
  yuanbaoGained: number;
  silverGained: number;
  pillsGained: number;
  error?: string;
} {
  if (state.pve.moraScore <= 0) {
    return {
      nextState: state,
      yuanbaoGained: 0,
      silverGained: 0,
      pillsGained: 0,
      error: '请先赢得猜拳积分再开启宝箱',
    };
  }
  const score = state.pve.moraScore;
  const yuanbaoGained = Math.min(350, Math.max(20, Math.floor(score * 0.45)));
  const silverGained = score * 65;
  const pillsGained = Math.max(2, Math.floor(score / 35));

  return {
    nextState: {
      ...state,
      yuanbao: state.yuanbao + yuanbaoGained,
      silver: state.silver + silverGained,
      potentialPills: state.potentialPills + pillsGained,
      pve: {
        ...state.pve,
        moraLives: 3,
        moraStreak: 0,
        moraScore: 0,
      },
    },
    yuanbaoGained,
    silverGained,
    pillsGained,
  };
}

export function getMoraLeaderboard(state: GameState): Array<{ name: string; bestStreak: number; isPlayer: boolean }> {
  const list = [
    ...MORA_AI_BOARD.map((e) => ({ ...e, isPlayer: false })),
    { name: state.playerName, bestStreak: state.pve.moraBestStreak, isPlayer: true },
  ];
  list.sort((a, b) => b.bestStreak - a.bestStreak);
  return list;
}

/* ==================== 6. 神秘商店 & 批量炼魂 ==================== */

export function refreshSecretShop(
  state: GameState,
  rng: () => number = Math.random
): { nextState: GameState; wasFree: boolean; error?: string } {
  const wasFree = state.pve.secretShopFreeRefreshToday < 3;
  if (!wasFree && state.yuanbao < 30) {
    return { nextState: state, wasFree: false, error: '今日3次免费刷新已用完，刷新需 30 元宝' };
  }
  return {
    nextState: {
      ...state,
      yuanbao: wasFree ? state.yuanbao : state.yuanbao - 30,
      pve: {
        ...state.pve,
        secretShopFreeRefreshToday: state.pve.secretShopFreeRefreshToday + 1,
        secretShopSlots: generateSecretShopSlots(rng),
      },
    },
    wasFree,
  };
}

export function buySecretShopSlot(
  state: GameState,
  slotIdx: number
): { nextState: GameState; note?: string; error?: string } {
  const slot = state.pve.secretShopSlots[slotIdx];
  if (!slot) return { nextState: state, error: '货架商品不存在' };
  if (slot.bought) return { nextState: state, error: '该商品已售罄，请刷新货架' };

  if (slot.currency === 'ninjaSouls' && state.ninjaSouls < slot.cost) {
    return { nextState: state, error: `忍魂不足（需 ${slot.cost}）` };
  }
  if (slot.currency === 'yuanbao' && state.yuanbao < slot.cost) {
    return { nextState: state, error: `元宝不足（需 ${slot.cost}）` };
  }
  if (slot.currency === 'silver' && state.silver < slot.cost) {
    return { nextState: state, error: `银币不足（需 ${slot.cost}）` };
  }

  let next: GameState = {
    ...state,
    ninjaSouls: slot.currency === 'ninjaSouls' ? state.ninjaSouls - slot.cost : state.ninjaSouls,
    yuanbao: slot.currency === 'yuanbao' ? state.yuanbao - slot.cost : state.yuanbao,
    silver: slot.currency === 'silver' ? state.silver - slot.cost : state.silver,
    pve: {
      ...state.pve,
      secretShopSlots: state.pve.secretShopSlots.map((s, i) => (i === slotIdx ? { ...s, bought: true } : s)),
    },
  };

  if (slot.rewardKind === 'ninja_fragment' && slot.targetId) {
    next = {
      ...next,
      ninjaFragments: {
        ...next.ninjaFragments,
        [slot.targetId]: (next.ninjaFragments[slot.targetId] ?? 0) + slot.amount,
      },
    };
  } else if (slot.rewardKind === 'pet_fragment' && slot.targetId) {
    next = {
      ...next,
      petFragments: {
        ...next.petFragments,
        [slot.targetId]: (next.petFragments[slot.targetId] ?? 0) + slot.amount,
      },
    };
  } else if (slot.rewardKind === 'gateScrolls') {
    next = { ...next, gateScrolls: next.gateScrolls + slot.amount };
  } else if (slot.rewardKind === 'reincarnationDan') {
    next = { ...next, reincarnationDan: next.reincarnationDan + slot.amount };
  } else if (slot.rewardKind === 'godCardEssence') {
    next = { ...next, godCardEssence: next.godCardEssence + slot.amount };
  } else if (slot.rewardKind === 'breakthroughStones') {
    next = { ...next, breakthroughStones: next.breakthroughStones + slot.amount };
  } else if (slot.rewardKind === 'mark' && slot.targetId) {
    const newMark: MarkInstance = {
      uid: `mk_sec_${Date.now()}_${Math.floor(Math.random() * 1e5)}`,
      templateId: slot.targetId,
      tier: 1,
    };
    next = { ...next, marks: [...next.marks, newMark] };
  }

  return { nextState: next, note: slot.name };
}

export function batchRefineSouls(
  state: GameState,
  maxRarity: 3 | 4
): {
  nextState: GameState;
  count: number;
  soulsGained: number;
  pillsGained: number;
  stonesGained: number;
  error?: string;
} {
  const lineupSet = new Set(state.lineup.filter(Boolean) as string[]);
  const candidates = state.ninjas.filter((n) => {
    if (lineupSet.has(n.uid)) return false;
    const tpl = NINJA_MAP[n.templateId];
    return Boolean(tpl && tpl.rarity <= maxRarity);
  });

  if (candidates.length === 0) {
    return {
      nextState: state,
      count: 0,
      soulsGained: 0,
      pillsGained: 0,
      stonesGained: 0,
      error: `没有可批量炼魂的 ${maxRarity}★ 及以下闲置忍者`,
    };
  }

  // Ensure at least 1 ninja remains overall
  const maxRemovable = Math.max(0, state.ninjas.length - 1);
  const toSplit = candidates.slice(0, maxRemovable);
  if (toSplit.length === 0) {
    return {
      nextState: state,
      count: 0,
      soulsGained: 0,
      pillsGained: 0,
      stonesGained: 0,
      error: '至少需保留 1 名忍者',
    };
  }

  const removeSet = new Set(toSplit.map((n) => n.uid));
  let soulsGained = 0;
  let pillsGained = 0;
  let stonesGained = 0;
  for (const n of toSplit) {
    const tpl = NINJA_MAP[n.templateId];
    const baseSouls = tpl?.rarity === 5 ? 90 : tpl?.rarity === 4 ? 40 : 18;
    soulsGained += baseSouls + n.reincarnation * 30 + (n.breakthrough ?? 0) * 12;
    pillsGained += 4 + Math.floor(n.level * 0.6);
    stonesGained += 2 + (n.breakthrough ?? 0) * 2;
  }

  return {
    nextState: {
      ...state,
      ninjaSouls: state.ninjaSouls + soulsGained,
      pills: state.pills + pillsGained,
      breakthroughStones: state.breakthroughStones + stonesGained,
      ninjas: state.ninjas.filter((n) => !removeSet.has(n.uid)),
    },
    count: toSplit.length,
    soulsGained,
    pillsGained,
    stonesGained,
  };
}
