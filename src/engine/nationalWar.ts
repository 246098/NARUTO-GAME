import { EQUIPMENTS } from '../data/equipments';
import { MERIT_SHOP_ITEMS, WAR_VILLAGES } from '../data/nationalWar';
import { BattleResult, EquipmentInstance, GameState, VillageId, WarCity, WarFeedEntry } from '../data/types';
import { buildEnemyCombatants, buildPlayerCombatants, getActiveBattlePet, simulateBattle } from './battle';
import { computeGlobalTreasureBonuses, computeTeamCombatPower, getCurrentWarRank } from './stats';

const VILLAGES: VillageId[] = ['leaf', 'sand', 'cloud', 'mist', 'stone'];

export function getTodayKey(date = new Date()): string {
  return date.toISOString().slice(0, 10);
}

export function executeNationalWarBattle(
  state: GameState,
  cityId: string,
  action: 'attack' | 'defend',
  rng: () => number = Math.random
): {
  nextState: GameState;
  battle: BattleResult;
  meritGained: number;
  cityCaptured: boolean;
  error?: string;
} {
  if (!state.village) {
    return {
      nextState: state,
      battle: simulateBattle([], []),
      meritGained: 0,
      cityCaptured: false,
      error: '请先选择效力忍村',
    };
  }
  if (state.energy < 2) {
    return {
      nextState: state,
      battle: simulateBattle([], []),
      meritGained: 0,
      cityCaptured: false,
      error: '精力不足（国战每次行动消耗 2 点精力）',
    };
  }

  const cityIdx = state.cities.findIndex((c) => c.id === cityId);
  if (cityIdx === -1) {
    return {
      nextState: state,
      battle: simulateBattle([], []),
      meritGained: 0,
      cityCaptured: false,
      error: '城池不存在',
    };
  }

  const city = state.cities[cityIdx];
  const playerPower = Math.max(5000, computeTeamCombatPower(state));
  const avgLvl = Math.max(
    4,
    Math.round(
      state.ninjas
        .filter((n) => state.lineup.includes(n.uid))
        .reduce((acc, n) => acc + n.level, 0) / Math.max(1, state.lineup.filter(Boolean).length)
    )
  );

  const guardTemplates = ['flame_fox', 'sand_emperor', 'thunder_king', 'mist_shark', 'stone_elder', 'silver_mask'];
  const squad = Array.from({ length: Math.min(5, Math.max(2, state.lineup.filter(Boolean).length)) }, (_, i) => ({
    templateId: guardTemplates[(i + cityIdx) % guardTemplates.length],
    level: Math.max(2, Math.min(50, avgLvl - 1 + (i === 0 ? 1 : 0))),
    reincarnation: avgLvl >= 46 ? 1 : 0,
  }));

  const battle = simulateBattle(buildPlayerCombatants(state), buildEnemyCombatants(squad, 0.94), rng, {
    playerPet: getActiveBattlePet(state),
  });

  const nextStreak = battle.victory ? state.warStreak + 1 : 0;
  const streakMult = nextStreak >= 5 ? 2.5 : nextStreak >= 3 ? 1.8 : nextStreak >= 2 ? 1.3 : 1.0;

  const trBonus = computeGlobalTreasureBonuses(state.synthesizedTreasures);
  const villagePerk = WAR_VILLAGES[state.village];
  const meritBonusRatio = 1 + (trBonus.meritPct + villagePerk.meritBonusPct) / 100;

  const baseMerit = battle.victory ? 95 : 35;
  const meritGained = Math.round(baseMerit * city.meritMultiplier * streakMult * meritBonusRatio);

  let cityCaptured = false;
  const cities: WarCity[] = state.cities.map((c) => ({ ...c }));
  const targetCity = cities[cityIdx];

  if (action === 'attack' && battle.victory && targetCity.owner !== state.village) {
    targetCity.hp = Math.max(0, targetCity.hp - (22 + Math.floor(rng() * 14)));
    if (targetCity.hp === 0) {
      targetCity.owner = state.village;
      targetCity.hp = targetCity.maxHp;
      cityCaptured = true;
    }
  } else if (action === 'defend' && battle.victory && targetCity.owner === state.village) {
    targetCity.hp = Math.min(targetCity.maxHp, targetCity.hp + 20);
  }

  // Light AI dynamic war skirmish on one other city
  const aiCityIdx = Math.floor(rng() * cities.length);
  if (aiCityIdx !== cityIdx && rng() < 0.45) {
    const aiCity = cities[aiCityIdx];
    const aiVillage = VILLAGES[Math.floor(rng() * VILLAGES.length)];
    if (aiVillage !== aiCity.owner) {
      aiCity.hp = Math.max(15, aiCity.hp - 12);
    }
  }

  const newFeed: WarFeedEntry = {
    id: `wf_${Date.now()}_${Math.floor(rng() * 1000)}`,
    village: state.village,
    timestamp: Date.now(),
    text: cityCaptured
      ? `【捷报】${state.playerName}率军攻破【${targetCity.name}】，插上${villagePerk.name}战旗！`
      : battle.victory
        ? `${state.playerName}在【${targetCity.name}】${action === 'attack' ? '冲锋破敌' : '浴血守城'}，斩获 ${meritGained} 功勋（${nextStreak}连斩）`
        : `${state.playerName}在【${targetCity.name}】奋战负伤，获得 ${meritGained} 功勋`,
  };

  // Scale player power reference gently without unused lint warning
  void playerPower;

  return {
    nextState: {
      ...state,
      energy: state.energy - 2,
      merit: state.merit + meritGained,
      spendableMerit: state.spendableMerit + meritGained,
      warStreak: nextStreak,
      silver: state.silver + (battle.victory ? 1200 : 400),
      cities,
      warFeed: [newFeed, ...state.warFeed].slice(0, 15),
    },
    battle,
    meritGained,
    cityCaptured,
  };
}

export function claimDailyWarSalary(state: GameState): { nextState: GameState; error?: string } {
  const today = getTodayKey();
  if (state.lastSalaryDay === today) {
    return { nextState: state, error: '今日官职俸禄已领取' };
  }
  const rank = getCurrentWarRank(state.merit);
  return {
    nextState: {
      ...state,
      yuanbao: state.yuanbao + rank.dailyYuanbao,
      silver: state.silver + rank.dailySilver,
      reincarnationDan: state.reincarnationDan + rank.dailyDan,
      lastSalaryDay: today,
    },
  };
}

export function purchaseMeritItem(
  state: GameState,
  itemId: string
): { nextState: GameState; rewardNote: string; error?: string } {
  const item = MERIT_SHOP_ITEMS.find((i) => i.id === itemId);
  if (!item) return { nextState: state, rewardNote: '', error: '商品不存在' };
  if (state.spendableMerit < item.cost) {
    return { nextState: state, rewardNote: '', error: `功勋不足（需要 ${item.cost}）` };
  }

  let next = {
    ...state,
    spendableMerit: state.spendableMerit - item.cost,
  };
  let rewardNote = item.name;

  if (item.kind === 'ninja_fragment' && item.targetId) {
    next = {
      ...next,
      ninjaFragments: {
        ...next.ninjaFragments,
        [item.targetId]: (next.ninjaFragments[item.targetId] ?? 0) + item.amount,
      },
    };
  } else if (item.kind === 'dan') {
    next = { ...next, reincarnationDan: next.reincarnationDan + item.amount };
  } else if (item.kind === 'peace_shield') {
    next = { ...next, peaceShieldCount: next.peaceShieldCount + item.amount };
  } else if (item.kind === 'recruit_token') {
    next = { ...next, recruitTokens: next.recruitTokens + item.amount };
  } else if (item.kind === 'equip_box_5') {
    const pool5 = EQUIPMENTS.filter((e) => e.rarity === 5);
    const pick = pool5[Math.floor(Math.random() * pool5.length)];
    const inst: EquipmentInstance = {
      uid: `eq_merit_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      templateId: pick.id,
      level: 1,
    };
    next = { ...next, equipments: [...next.equipments, inst] };
    rewardNote = `五星神装【${pick.name}】`;
  }

  return { nextState: next, rewardNote };
}
