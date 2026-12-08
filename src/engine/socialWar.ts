import { WAR_VILLAGES } from '../data/nationalWar';
import {
  BORDER_AI_BOARD,
  CROSS_HONOUR_SHOP,
  CROSS_SERVER_POOL,
  ORG_ADOPT_BEASTS,
  ORG_SHOP_ITEMS,
  ORG_TECHS,
  PRESET_ORGS,
  RIVAL_ORGS,
} from '../data/socialWar';
import {
  BattleResult,
  CrossServerMatch,
  GameState,
  SocialWarState,
  VillageId,
  WarFeedEntry,
} from '../data/types';
import { buildEnemyCombatants, buildPlayerCombatants, getActiveBattlePet, simulateBattle } from './battle';
import { computeTeamCombatPower } from './stats';

export const ORG_DONATE_DAILY_LIMIT = 5;
export const ORG_BEAST_DAILY_LIMIT = 3;
export const ORG_WAR_DAILY_LIMIT = 3;
export const BORDER_DAILY_LIMIT = 6;
export const TREASURY_DAILY_LIMIT = 3;

function todayDateKey(date = new Date()): string {
  return date.toISOString().slice(0, 10);
}

export function createInitialSocialWarState(todayKey = todayDateKey()): SocialWarState {
  return {
    lastResetDay: todayKey,
    org: {
      orgId: null,
      name: '',
      level: 1,
      exp: 0,
      contribution: 0,
      donationsToday: 0,
      techLevels: { atk: 0, def: 0, hp: 0, chakra: 0 },
      members: [],
      adoptedBeastId: null,
      adoptedBeastHp: 0,
      adoptedBeastMaxHp: 0,
      beastChallengesToday: 0,
      orgWarWins: 0,
      orgWarScore: 0,
      orgWarAttemptsToday: 0,
    },
    borderWar: {
      mode: 'peace',
      targetVillage: 'sand',
      hp: 100,
      maxHp: 100,
      actionsToday: 0,
      kills: 0,
      score: 0,
      claimedDailyReward: false,
    },
    crossServer: {
      season: 1,
      registered: false,
      currentRound: 0,
      eliminated: false,
      championCount: 0,
      honourPoints: 0,
      matches: [],
    },
    treasury: {
      snatchesToday: 0,
      totalLootedSilver: 0,
    },
  };
}

export function ensureSocialDailyReset(state: GameState, todayKey = todayDateKey()): GameState {
  if (state.social.lastResetDay === todayKey) return state;
  return {
    ...state,
    social: {
      ...state.social,
      lastResetDay: todayKey,
      org: {
        ...state.social.org,
        donationsToday: 0,
        beastChallengesToday: 0,
        orgWarAttemptsToday: 0,
      },
      borderWar: {
        ...state.social.borderWar,
        actionsToday: 0,
        claimedDailyReward: false,
      },
      treasury: {
        ...state.social.treasury,
        snatchesToday: 0,
      },
    },
  };
}

/* ==================== 1. 组织系统（创建 / 加入 / 捐献 / 科技 / 商店） ==================== */

export function createOrganization(
  state: GameState,
  customName = '木叶·新星忍盟'
): { nextState: GameState; error?: string } {
  if (state.social.org.orgId) {
    return { nextState: state, error: '已加入组织，请先退出当前组织' };
  }
  if (state.yuanbao < 100) {
    return { nextState: state, error: '创建组织需要消耗 100 元宝' };
  }
  const power = computeTeamCombatPower(state);
  const name = customName.trim() || '忍界巅峰盟';
  return {
    nextState: {
      ...state,
      yuanbao: state.yuanbao - 100,
      social: {
        ...state.social,
        org: {
          ...state.social.org,
          orgId: `org_custom_${Date.now()}`,
          name,
          level: 1,
          exp: 0,
          contribution: state.social.org.contribution + 120,
          members: [
            { id: 'player_self', name: state.playerName, role: '首领', power, contribution: 120, isPlayer: true },
            { id: 'ai_vp', name: '影分身·疾风', role: '副首领', power: Math.round(power * 0.85), contribution: 80 },
            { id: 'ai_el', name: '暗部·白羽', role: '精英', power: Math.round(power * 0.72), contribution: 50 },
          ],
        },
      },
    },
  };
}

export function joinOrganization(
  state: GameState,
  orgId: string
): { nextState: GameState; error?: string } {
  if (state.social.org.orgId) {
    return { nextState: state, error: '已加入组织，请先退出后再加入' };
  }
  const preset = PRESET_ORGS.find((o) => o.id === orgId);
  if (!preset) return { nextState: state, error: '目标组织不存在' };

  const power = computeTeamCombatPower(state);
  return {
    nextState: {
      ...state,
      social: {
        ...state.social,
        org: {
          ...state.social.org,
          orgId: preset.id,
          name: preset.name,
          level: preset.level,
          exp: 0,
          members: [
            ...preset.members.map((m) => ({ ...m })),
            {
              id: 'player_self',
              name: state.playerName,
              role: '成员',
              power,
              contribution: state.social.org.contribution,
              isPlayer: true,
            },
          ],
        },
      },
    },
  };
}

export function leaveOrganization(state: GameState): { nextState: GameState; error?: string } {
  if (!state.social.org.orgId) {
    return { nextState: state, error: '当前未加入任何组织' };
  }
  return {
    nextState: {
      ...state,
      social: {
        ...state.social,
        org: {
          ...state.social.org,
          orgId: null,
          name: '',
          members: [],
          adoptedBeastId: null,
          adoptedBeastHp: 0,
          adoptedBeastMaxHp: 0,
        },
      },
    },
  };
}

export function orgExpToNext(level: number): number {
  return 200 + level * 150;
}

export function donateToOrg(
  state: GameState,
  mode: 'silver' | 'yuanbao'
): { nextState: GameState; contributionGained: number; leveledUp: boolean; error?: string } {
  const { org } = state.social;
  if (!org.orgId) {
    return { nextState: state, contributionGained: 0, leveledUp: false, error: '请先创建或加入一个组织' };
  }
  if (org.donationsToday >= ORG_DONATE_DAILY_LIMIT) {
    return {
      nextState: state,
      contributionGained: 0,
      leveledUp: false,
      error: `今日捐献次数已用完 (${ORG_DONATE_DAILY_LIMIT}/${ORG_DONATE_DAILY_LIMIT})`,
    };
  }

  let silver = state.silver;
  let yuanbao = state.yuanbao;
  let contributionGained = 0;
  let expGain = 0;

  if (mode === 'silver') {
    if (silver < 5000) {
      return { nextState: state, contributionGained: 0, leveledUp: false, error: '银币不足（银币捐献需 5000）' };
    }
    silver -= 5000;
    contributionGained = 80;
    expGain = 100;
  } else {
    if (yuanbao < 50) {
      return { nextState: state, contributionGained: 0, leveledUp: false, error: '元宝不足（至尊捐献需 50 元宝）' };
    }
    yuanbao -= 50;
    contributionGained = 220;
    expGain = 260;
  }

  let level = org.level;
  let exp = org.exp + expGain;
  let leveledUp = false;
  while (level < 10) {
    const need = orgExpToNext(level);
    if (exp < need) break;
    exp -= need;
    level += 1;
    leveledUp = true;
  }
  if (level >= 10) exp = 0;

  const members = org.members.map((m) =>
    m.isPlayer ? { ...m, contribution: m.contribution + contributionGained } : m
  );

  return {
    nextState: {
      ...state,
      silver,
      yuanbao,
      social: {
        ...state.social,
        org: {
          ...org,
          level,
          exp,
          contribution: org.contribution + contributionGained,
          donationsToday: org.donationsToday + 1,
          members,
        },
      },
    },
    contributionGained,
    leveledUp,
  };
}

export function upgradeOrgTech(
  state: GameState,
  stat: 'atk' | 'def' | 'hp' | 'chakra'
): { nextState: GameState; error?: string } {
  const { org } = state.social;
  if (!org.orgId) return { nextState: state, error: '请先加入组织再研习科技' };
  const current = org.techLevels[stat] ?? 0;
  if (current >= 10) return { nextState: state, error: '该项组织科技已达满级 Lv.10' };
  if (current >= org.level) {
    return { nextState: state, error: `需先将组织提升至 Lv.${current + 1} 才可继续升级该科技` };
  }
  const cost = 60 + current * 35;
  if (org.contribution < cost) {
    return { nextState: state, error: `组织贡献不足（需要 ${cost} 贡献）` };
  }

  const techCfg = ORG_TECHS.find((t) => t.stat === stat);
  void techCfg;

  return {
    nextState: {
      ...state,
      social: {
        ...state.social,
        org: {
          ...org,
          contribution: org.contribution - cost,
          techLevels: {
            ...org.techLevels,
            [stat]: current + 1,
          },
        },
      },
    },
  };
}

export function buyOrgShopItem(
  state: GameState,
  itemId: string
): { nextState: GameState; note?: string; error?: string } {
  const { org } = state.social;
  if (!org.orgId) return { nextState: state, error: '请先加入组织' };
  const item = ORG_SHOP_ITEMS.find((i) => i.id === itemId);
  if (!item) return { nextState: state, error: '商店商品不存在' };
  if (org.contribution < item.cost) {
    return { nextState: state, error: `组织贡献不足（需要 ${item.cost}）` };
  }

  let next: GameState = {
    ...state,
    social: {
      ...state.social,
      org: { ...org, contribution: org.contribution - item.cost },
    },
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
  } else if (item.kind === 'breakthroughStones') {
    next = { ...next, breakthroughStones: next.breakthroughStones + item.amount };
  } else if (item.kind === 'gateScrolls') {
    next = { ...next, gateScrolls: next.gateScrolls + item.amount };
  } else if (item.kind === 'reincarnationDan') {
    next = { ...next, reincarnationDan: next.reincarnationDan + item.amount };
  }

  return { nextState: next, note: item.name };
}

/* ==================== 2. 尾兽领养战 & 组织战 ==================== */

export function adoptOrgBeast(
  state: GameState,
  beastId: string
): { nextState: GameState; error?: string } {
  const { org } = state.social;
  if (!org.orgId) return { nextState: state, error: '请先加入组织' };
  const beast = ORG_ADOPT_BEASTS.find((b) => b.id === beastId);
  if (!beast) return { nextState: state, error: '无效尾兽目标' };
  if (state.silver < 5000) return { nextState: state, error: '领养尾兽需消耗 5000 银币' };

  return {
    nextState: {
      ...state,
      silver: state.silver - 5000,
      social: {
        ...state.social,
        org: {
          ...org,
          adoptedBeastId: beast.id,
          adoptedBeastHp: beast.maxHp,
          adoptedBeastMaxHp: beast.maxHp,
        },
      },
    },
  };
}

export function challengeOrgBeast(
  state: GameState,
  rng: () => number = Math.random
): {
  nextState: GameState;
  battle: BattleResult;
  damageDealt: number;
  killed: boolean;
  loot: string[];
  error?: string;
} {
  const { org } = state.social;
  if (!org.orgId) {
    return { nextState: state, battle: simulateBattle([], []), damageDealt: 0, killed: false, loot: [], error: '请先加入组织' };
  }
  if (!org.adoptedBeastId) {
    return { nextState: state, battle: simulateBattle([], []), damageDealt: 0, killed: false, loot: [], error: '组织尚未领养尾兽，请先领养' };
  }
  if (org.beastChallengesToday >= ORG_BEAST_DAILY_LIMIT) {
    return {
      nextState: state,
      battle: simulateBattle([], []),
      damageDealt: 0,
      killed: false,
      loot: [],
      error: `今日尾兽讨伐次数已用完 (${ORG_BEAST_DAILY_LIMIT}/${ORG_BEAST_DAILY_LIMIT})`,
    };
  }
  const beast = ORG_ADOPT_BEASTS.find((b) => b.id === org.adoptedBeastId) ?? ORG_ADOPT_BEASTS[0];
  const pTeam = buildPlayerCombatants(state);
  if (pTeam.length === 0) {
    return { nextState: state, battle: simulateBattle([], []), damageDealt: 0, killed: false, loot: [], error: '请先上阵忍者！' };
  }

  const battle = simulateBattle(pTeam, buildEnemyCombatants(beast.squad, 0.96), rng, {
    playerPet: getActiveBattlePet(state),
  });
  const power = Math.max(5000, computeTeamCombatPower(state));
  const damageDealt = Math.max(15000, Math.round(power * (battle.victory ? 4.2 : 2.1) * (0.95 + rng() * 0.15)));
  const killed = damageDealt >= org.adoptedBeastHp;
  const nextHp = killed ? 0 : org.adoptedBeastHp - damageDealt;

  const contribGain = 60 + (killed ? 140 : 0);
  const yuanbaoGain = killed ? 80 : 0;
  const fragGain = killed ? 5 : 1;

  const loot = [
    `伤害 ${damageDealt.toLocaleString()}`,
    `组织贡献 +${contribGain}`,
    `通灵碎片 +${fragGain}`,
  ];
  if (killed) loot.push('击杀尾兽！元宝 +80');

  return {
    nextState: {
      ...state,
      yuanbao: state.yuanbao + yuanbaoGain,
      silver: state.silver + 2000,
      petFragments: {
        ...state.petFragments,
        [beast.rewardPetFragId]: (state.petFragments[beast.rewardPetFragId] ?? 0) + fragGain,
      },
      social: {
        ...state.social,
        org: {
          ...org,
          contribution: org.contribution + contribGain,
          adoptedBeastId: killed ? null : org.adoptedBeastId,
          adoptedBeastHp: nextHp,
          beastChallengesToday: org.beastChallengesToday + 1,
        },
      },
    },
    battle,
    damageDealt,
    killed,
    loot,
  };
}

export function fightOrgWar(
  state: GameState,
  rivalIdx: number,
  rng: () => number = Math.random
): { nextState: GameState; battle: BattleResult; loot: string[]; error?: string } {
  const { org } = state.social;
  if (!org.orgId) {
    return { nextState: state, battle: simulateBattle([], []), loot: [], error: '请先加入组织' };
  }
  if (org.orgWarAttemptsToday >= ORG_WAR_DAILY_LIMIT) {
    return {
      nextState: state,
      battle: simulateBattle([], []),
      loot: [],
      error: `今日组织战次数已用完 (${ORG_WAR_DAILY_LIMIT}/${ORG_WAR_DAILY_LIMIT})`,
    };
  }
  const rival = RIVAL_ORGS[rivalIdx];
  if (!rival) {
    return { nextState: state, battle: simulateBattle([], []), loot: [], error: '敌对组织不存在' };
  }
  const pTeam = buildPlayerCombatants(state);
  if (pTeam.length === 0) {
    return { nextState: state, battle: simulateBattle([], []), loot: [], error: '请先上阵忍者！' };
  }

  const battle = simulateBattle(pTeam, buildEnemyCombatants(rival.squad, 0.94), rng, {
    playerPet: getActiveBattlePet(state),
  });

  const contribGain = battle.victory ? 110 + rivalIdx * 25 : 40;
  const soulsGain = battle.victory ? 50 + rivalIdx * 20 : 15;
  const yuanbaoGain = battle.victory ? 45 + rivalIdx * 15 : 0;
  const scoreGain = battle.victory ? 120 + rivalIdx * 40 : 30;

  const loot = [`组织贡献 +${contribGain}`, `忍魂 +${soulsGain}`];
  if (yuanbaoGain > 0) loot.push(`元宝 +${yuanbaoGain}`);

  return {
    nextState: {
      ...state,
      yuanbao: state.yuanbao + yuanbaoGain,
      ninjaSouls: state.ninjaSouls + soulsGain,
      silver: state.silver + (battle.victory ? 4500 : 1200),
      social: {
        ...state.social,
        org: {
          ...org,
          contribution: org.contribution + contribGain,
          orgWarWins: org.orgWarWins + (battle.victory ? 1 : 0),
          orgWarScore: org.orgWarScore + scoreGain,
          orgWarAttemptsToday: org.orgWarAttemptsToday + 1,
        },
      },
    },
    battle,
    loot,
  };
}

/* ==================== 3. 边境战（边界碑） ==================== */

export function setBorderWarMode(
  state: GameState,
  mode: 'peace' | 'provoke' | 'wander',
  targetVillage?: VillageId
): { nextState: GameState; error?: string } {
  return {
    nextState: {
      ...state,
      social: {
        ...state.social,
        borderWar: {
          ...state.social.borderWar,
          mode,
          targetVillage: targetVillage ?? state.social.borderWar.targetVillage,
        },
      },
    },
  };
}

export function healBorderHp(state: GameState): { nextState: GameState; error?: string } {
  const bw = state.social.borderWar;
  if (bw.hp >= bw.maxHp) return { nextState: state, error: '边境阵线血量已满 (100/100)' };
  if (state.silver < 3000) return { nextState: state, error: '银币不足（修复阵线需 3000 银币）' };
  return {
    nextState: {
      ...state,
      silver: state.silver - 3000,
      social: {
        ...state.social,
        borderWar: { ...bw, hp: bw.maxHp },
      },
    },
  };
}

export function executeBorderWarAction(
  state: GameState,
  rng: () => number = Math.random
): { nextState: GameState; battle: BattleResult; loot: string[]; error?: string } {
  const bw = state.social.borderWar;
  if (bw.actionsToday >= BORDER_DAILY_LIMIT) {
    return {
      nextState: state,
      battle: simulateBattle([], []),
      loot: [],
      error: `今日边境巡战次数已用完 (${BORDER_DAILY_LIMIT}/${BORDER_DAILY_LIMIT})`,
    };
  }
  if (bw.hp <= 0) {
    return {
      nextState: state,
      battle: simulateBattle([], []),
      loot: [],
      error: '阵线血量耗尽，请先消耗 3000 银币修复阵线',
    };
  }
  const pTeam = buildPlayerCombatants(state);
  if (pTeam.length === 0) {
    return { nextState: state, battle: simulateBattle([], []), loot: [], error: '请先上阵忍者！' };
  }

  const avgLvl = Math.max(
    5,
    Math.round(
      state.ninjas
        .filter((n) => state.lineup.includes(n.uid))
        .reduce((a, n) => a + n.level, 0) / Math.max(1, pTeam.length)
    )
  );
  const enemyTemplates = ['sand_wind_fan', 'cloud_lightning_scout', 'mist_shark', 'stone_elder'];
  const squad = [0, 1, 2].map((i) => ({
    templateId: enemyTemplates[(i + bw.actionsToday) % enemyTemplates.length],
    level: Math.min(50, avgLvl + (bw.mode === 'provoke' ? 2 : 0)),
    reincarnation: avgLvl >= 42 ? 1 : 0,
  }));

  const scale = bw.mode === 'provoke' ? 1.05 : bw.mode === 'wander' ? 0.85 : 0.92;
  const battle = simulateBattle(pTeam, buildEnemyCombatants(squad, scale), rng, {
    playerPet: getActiveBattlePet(state),
  });

  const isProvoke = bw.mode === 'provoke';
  const hpDelta = battle.victory ? (isProvoke ? -18 : bw.mode === 'wander' ? 10 : -8) : -28;
  const nextHp = Math.max(0, Math.min(bw.maxHp, bw.hp + hpDelta));
  const killsGain = battle.victory ? (isProvoke ? 3 : 1) : 0;
  const scoreGain = battle.victory ? (isProvoke ? 240 : 120) : 40;
  const meritGain = battle.victory ? (isProvoke ? 140 : 75) : 25;

  const loot = [`边境积分 +${scoreGain}`, `功勋 +${meritGain}`, `击敌 +${killsGain}`];

  return {
    nextState: {
      ...state,
      merit: state.merit + meritGain,
      spendableMerit: state.spendableMerit + meritGain,
      silver: state.silver + (battle.victory ? 3200 : 1000),
      social: {
        ...state.social,
        borderWar: {
          ...bw,
          hp: nextHp,
          actionsToday: bw.actionsToday + 1,
          kills: bw.kills + killsGain,
          score: bw.score + scoreGain,
        },
      },
    },
    battle,
    loot,
  };
}

export function claimBorderDailyReward(state: GameState): { nextState: GameState; yuanbaoGained: number; error?: string } {
  const bw = state.social.borderWar;
  if (bw.claimedDailyReward) {
    return { nextState: state, yuanbaoGained: 0, error: '今日边境军功奖已领取' };
  }
  if (bw.score <= 0) {
    return { nextState: state, yuanbaoGained: 0, error: '请先参与边境作战累积积分后再领奖' };
  }
  const yuanbaoGained = bw.score >= 1200 ? 150 : bw.score >= 500 ? 90 : 50;
  return {
    nextState: {
      ...state,
      yuanbao: state.yuanbao + yuanbaoGained,
      breakthroughStones: state.breakthroughStones + 6,
      social: {
        ...state.social,
        borderWar: { ...bw, claimedDailyReward: true },
      },
    },
    yuanbaoGained,
  };
}

export function getBorderLeaderboard(state: GameState): Array<{ name: string; kills: number; score: number; isPlayer: boolean }> {
  const list = [
    ...BORDER_AI_BOARD.map((b) => ({ name: b.name, kills: b.kills, score: b.score, isPlayer: false })),
    {
      name: state.playerName,
      kills: state.social.borderWar.kills,
      score: state.social.borderWar.score,
      isPlayer: true,
    },
  ];
  list.sort((a, b) => b.score - a.score);
  return list;
}

/* ==================== 4. 跨服武道大会 ==================== */

function buildCrossBracket(playerPower: number): CrossServerMatch[] {
  return CROSS_SERVER_POOL.map((cfg) => ({
    roundName: cfg.roundName,
    opponentName: cfg.opponentName,
    opponentServer: cfg.opponentServer,
    opponentPower: Math.round(Math.max(8000, playerPower) * cfg.powerScale),
    squad: cfg.squad,
    result: 'pending',
  }));
}

export function registerCrossServer(state: GameState): { nextState: GameState; error?: string } {
  const cs = state.social.crossServer;
  if (cs.registered) return { nextState: state, error: '本届跨服大会已报名，请直接出战' };
  if (state.silver < 5000) return { nextState: state, error: '跨服大会报名需 5000 银币' };
  const power = computeTeamCombatPower(state);

  return {
    nextState: {
      ...state,
      silver: state.silver - 5000,
      social: {
        ...state.social,
        crossServer: {
          ...cs,
          registered: true,
          currentRound: 0,
          eliminated: false,
          matches: buildCrossBracket(power),
        },
      },
    },
  };
}

export function fightCrossServerRound(
  state: GameState,
  rng: () => number = Math.random
): {
  nextState: GameState;
  battle: BattleResult;
  isChampion: boolean;
  loot: string[];
  error?: string;
} {
  const cs = state.social.crossServer;
  if (!cs.registered) {
    return { nextState: state, battle: simulateBattle([], []), isChampion: false, loot: [], error: '请先报名参赛' };
  }
  if (cs.eliminated || cs.currentRound >= cs.matches.length) {
    return {
      nextState: state,
      battle: simulateBattle([], []),
      isChampion: false,
      loot: [],
      error: '本届赛事已结束，可开启下一赛季再战',
    };
  }
  const pTeam = buildPlayerCombatants(state);
  if (pTeam.length === 0) {
    return { nextState: state, battle: simulateBattle([], []), isChampion: false, loot: [], error: '请先上阵忍者！' };
  }

  const match = cs.matches[cs.currentRound];
  const scale = 0.86 + cs.currentRound * 0.1;
  const battle = simulateBattle(pTeam, buildEnemyCombatants(match.squad, scale), rng, {
    playerPet: getActiveBattlePet(state),
  });

  const nextMatches = cs.matches.map((m, idx) =>
    idx === cs.currentRound ? { ...m, result: (battle.victory ? 'win' : 'lose') as 'win' | 'lose' } : m
  );

  const isChampion = battle.victory && cs.currentRound === cs.matches.length - 1;
  const nextRound = battle.victory ? cs.currentRound + 1 : cs.currentRound;
  const eliminated = !battle.victory;
  const honourGain = battle.victory ? 70 + cs.currentRound * 45 + (isChampion ? 150 : 0) : 25;
  const yuanbaoGain = isChampion ? 300 : battle.victory ? 40 : 0;

  const loot = [`跨服荣誉 +${honourGain}`];
  if (yuanbaoGain > 0) loot.push(`元宝 +${yuanbaoGain}`);
  if (isChampion) loot.push('跨服巅峰总冠军！');

  return {
    nextState: {
      ...state,
      yuanbao: state.yuanbao + yuanbaoGain,
      silver: state.silver + (battle.victory ? 5000 : 1500),
      social: {
        ...state.social,
        crossServer: {
          ...cs,
          currentRound: nextRound,
          eliminated,
          championCount: cs.championCount + (isChampion ? 1 : 0),
          honourPoints: cs.honourPoints + honourGain,
          matches: nextMatches,
        },
      },
    },
    battle,
    isChampion,
    loot,
  };
}

export function startNewCrossServerSeason(state: GameState): { nextState: GameState; error?: string } {
  const cs = state.social.crossServer;
  const finished = cs.eliminated || (cs.registered && cs.currentRound >= cs.matches.length);
  if (!finished) {
    return { nextState: state, error: '当前赛季尚未结束，请完成本轮淘汰赛' };
  }
  if (state.yuanbao < 50) {
    return { nextState: state, error: '元宝不足（开启新赛季需 50 元宝）' };
  }
  return {
    nextState: {
      ...state,
      yuanbao: state.yuanbao - 50,
      social: {
        ...state.social,
        crossServer: {
          ...cs,
          season: cs.season + 1,
          registered: false,
          currentRound: 0,
          eliminated: false,
          matches: [],
        },
      },
    },
  };
}

export function buyCrossHonourItem(
  state: GameState,
  itemId: string
): { nextState: GameState; note?: string; error?: string } {
  const item = CROSS_HONOUR_SHOP.find((i) => i.id === itemId);
  if (!item) return { nextState: state, error: '商品不存在' };
  const cs = state.social.crossServer;
  if (cs.honourPoints < item.cost) {
    return { nextState: state, error: `跨服荣誉点不足（需要 ${item.cost}）` };
  }

  let next: GameState = {
    ...state,
    social: {
      ...state.social,
      crossServer: { ...cs, honourPoints: cs.honourPoints - item.cost },
    },
  };

  if (item.kind === 'ninja_fragment' && item.targetId) {
    next = {
      ...next,
      ninjaFragments: {
        ...next.ninjaFragments,
        [item.targetId]: (next.ninjaFragments[item.targetId] ?? 0) + item.amount,
      },
    };
  } else if (item.kind === 'godCardEssence') {
    next = { ...next, godCardEssence: next.godCardEssence + item.amount };
  } else if (item.kind === 'ninjaSouls') {
    next = { ...next, ninjaSouls: next.ninjaSouls + item.amount };
  } else if (item.kind === 'petAdvanceStones') {
    next = { ...next, petAdvanceStones: next.petAdvanceStones + item.amount };
  } else if (item.kind === 'potentialPills') {
    next = { ...next, potentialPills: next.potentialPills + item.amount };
  }

  return { nextState: next, note: item.name };
}

/* ==================== 5. 国库夺宝 & 转国系统 ==================== */

export function snatchCountryTreasury(
  state: GameState,
  targetVillage: VillageId,
  rng: () => number = Math.random
): { nextState: GameState; battle: BattleResult; loot: string[]; error?: string } {
  if (!state.village) {
    return { nextState: state, battle: simulateBattle([], []), loot: [], error: '请先在国战页选择效力忍村' };
  }
  if (state.village === targetVillage) {
    return { nextState: state, battle: simulateBattle([], []), loot: [], error: '不能劫掠本村国库，请选择敌国国库' };
  }
  if (state.social.treasury.snatchesToday >= TREASURY_DAILY_LIMIT) {
    return {
      nextState: state,
      battle: simulateBattle([], []),
      loot: [],
      error: `今日国库劫掠次数已用完 (${TREASURY_DAILY_LIMIT}/${TREASURY_DAILY_LIMIT})`,
    };
  }
  if (state.energy < 2) {
    return { nextState: state, battle: simulateBattle([], []), loot: [], error: '精力不足（突袭国库需 2 点精力）' };
  }

  const pTeam = buildPlayerCombatants(state);
  if (pTeam.length === 0) {
    return { nextState: state, battle: simulateBattle([], []), loot: [], error: '请先上阵忍者！' };
  }

  const guardTemplates: Record<VillageId, string[]> = {
    leaf: ['silver_mask', 'golden_flash', 'toad_sage'],
    sand: ['sand_emperor', 'red_puppet', 'sand_wind_fan'],
    cloud: ['thunder_king', 'cloud_lightning_scout', 'silver_mask'],
    mist: ['mist_shark', 'mist_demon', 'crimson_moon'],
    stone: ['stone_elder', 'stone_guardian', 'celestial_pain'],
  };
  const avgLvl = Math.max(6, Math.round(pTeam.reduce((a, c) => a + c.level, 0) / pTeam.length));
  const squad = guardTemplates[targetVillage].map((tid) => ({
    templateId: tid,
    level: Math.min(50, avgLvl),
    reincarnation: avgLvl >= 44 ? 1 : 0,
  }));

  const battle = simulateBattle(pTeam, buildEnemyCombatants(squad, 0.92), rng, {
    playerPet: getActiveBattlePet(state),
  });

  const silverGain = battle.victory ? 12000 : 2500;
  const meritGain = battle.victory ? 180 : 50;
  const yuanbaoGain = battle.victory ? 60 : 0;
  const stonesGain = battle.victory ? 5 : 1;

  const targetName = WAR_VILLAGES[targetVillage].name;
  const feed: WarFeedEntry = {
    id: `wf_tr_${Date.now()}_${Math.floor(rng() * 1000)}`,
    village: state.village,
    timestamp: Date.now(),
    text: battle.victory
      ? `【国库急报】${state.playerName}成功奇袭【${targetName}】国库，满载 ${silverGain.toLocaleString()} 银币凯旋！`
      : `${state.playerName}突袭【${targetName}】国库遭伏击撤退`,
  };

  const loot = [`银币 +${silverGain.toLocaleString()}`, `功勋 +${meritGain}`, `突破石 +${stonesGain}`];
  if (yuanbaoGain > 0) loot.push(`元宝 +${yuanbaoGain}`);

  return {
    nextState: {
      ...state,
      energy: state.energy - 2,
      silver: state.silver + silverGain,
      yuanbao: state.yuanbao + yuanbaoGain,
      merit: state.merit + meritGain,
      spendableMerit: state.spendableMerit + meritGain,
      breakthroughStones: state.breakthroughStones + stonesGain,
      warFeed: [feed, ...state.warFeed].slice(0, 15),
      social: {
        ...state.social,
        treasury: {
          snatchesToday: state.social.treasury.snatchesToday + 1,
          totalLootedSilver: state.social.treasury.totalLootedSilver + silverGain,
        },
      },
    },
    battle,
    loot,
  };
}

export function switchVillage(
  state: GameState,
  targetVillage: VillageId
): { nextState: GameState; error?: string } {
  if (state.village === targetVillage) {
    return { nextState: state, error: '当前已效力该忍村，无需转国' };
  }
  const cost = state.village ? 200 : 0;
  if (state.yuanbao < cost) {
    return { nextState: state, error: `转国需要消耗 ${cost} 元宝` };
  }
  const vName = WAR_VILLAGES[targetVillage].name;
  const feed: WarFeedEntry = {
    id: `wf_sw_${Date.now()}`,
    village: targetVillage,
    timestamp: Date.now(),
    text: `【转国公告】${state.playerName}改换门庭，正式效忠【${vName}】！`,
  };

  return {
    nextState: {
      ...state,
      yuanbao: state.yuanbao - cost,
      village: targetVillage,
      warStreak: 0,
      warFeed: [feed, ...state.warFeed].slice(0, 15),
    },
  };
}
