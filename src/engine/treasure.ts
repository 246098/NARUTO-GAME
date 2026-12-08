import { TREASURE_MAP } from '../data/treasures';
import { BattleResult, GameState, RaidLogEntry, VillageId } from '../data/types';
import { buildEnemyCombatants, buildPlayerCombatants, getActiveBattlePet, simulateBattle } from './battle';
import { computeTeamCombatPower } from './stats';

export interface SnatchTarget {
  id: string;
  name: string;
  village: VillageId;
  level: number;
  power: number;
  dropTier: '极高' | '较高' | '一般';
  dropChance: number; // e.g., 0.72, 0.48, 0.28
  squad: Array<{ templateId: string; level: number; reincarnation: number }>;
}

const AI_NAMES = [
  '雾月暗部', '砂尘浪人', '雷鸣特攻', '红莲行者', '千手后裔',
  '晓影潜行', '疾风斥候', '岩壁守卫', '金狐游侠', '鸦羽刺客',
];

const VILLAGES: VillageId[] = ['leaf', 'sand', 'cloud', 'mist', 'stone'];

export function generateSnatchTargets(
  state: GameState,
  treasureId: string,
  rng: () => number = Math.random
): SnatchTarget[] {
  const playerPower = Math.max(4000, computeTeamCombatPower(state));
  const tiers: Array<{ label: '极高' | '较高' | '一般'; chance: number; scale: number }> = [
    { label: '极高', chance: 0.72, scale: 0.8 },
    { label: '较高', chance: 0.48, scale: 0.98 },
    { label: '一般', chance: 0.28, scale: 1.15 },
  ];

  const avgLvl = Math.max(
    3,
    Math.round(
      state.ninjas
        .filter((n) => state.lineup.includes(n.uid))
        .reduce((acc, n) => acc + n.level, 0) / Math.max(1, state.lineup.filter(Boolean).length)
    )
  );

  const pool4 = ['shadow_strategist', 'white_eye_prodigy', 'green_beast', 'mist_shark', 'red_puppet', 'bone_dancer'];
  const pool5 = ['flame_fox', 'crimson_raven', 'silver_mask', 'sand_emperor', 'cherry_fist', 'toad_sage'];

  return tiers.map((tier, idx) => {
    const village = VILLAGES[(idx + Math.floor(rng() * 5)) % 5];
    const name = AI_NAMES[Math.floor(rng() * AI_NAMES.length)] + `#${100 + Math.floor(rng() * 899)}`;
    const lvl = Math.max(2, Math.min(50, Math.round(avgLvl * tier.scale)));
    const rein = lvl >= 45 ? 1 : 0;
    const squadCount = Math.min(6, Math.max(2, state.lineup.filter(Boolean).length));
    const squad: Array<{ templateId: string; level: number; reincarnation: number }> = [];
    for (let i = 0; i < squadCount; i++) {
      const use5 = idx === 2 || i === 0;
      const list = use5 ? pool5 : pool4;
      const tid = list[(i + idx + Math.floor(rng() * list.length)) % list.length];
      squad.push({ templateId: tid, level: lvl, reincarnation: rein });
    }
    return {
      id: `snatch_${treasureId}_${idx}_${Date.now()}`,
      name,
      village,
      level: state.playerLevel + idx - 1,
      power: Math.round(playerPower * tier.scale),
      dropTier: tier.label,
      dropChance: tier.chance,
      squad,
    };
  });
}

export function resolveTreasureSnatch(
  state: GameState,
  treasureId: string,
  fragmentIdx: number,
  target: SnatchTarget,
  rng: () => number = Math.random
): {
  nextState: GameState;
  battle: BattleResult;
  fragmentWon: boolean;
  error?: string;
} {
  if (state.energy < 2) {
    return {
      nextState: state,
      battle: simulateBattle([], []),
      fragmentWon: false,
      error: '精力不足（夺宝需消耗 2 点精力）',
    };
  }

  const playerTeam = buildPlayerCombatants(state);
  const enemyTeam = buildEnemyCombatants(target.squad, 0.92);
  const battle = simulateBattle(playerTeam, enemyTeam, rng, { playerPet: getActiveBattlePet(state) });

  let fragmentWon = false;
  const nextFrags = { ...state.treasureFragments };
  const arr = [...(nextFrags[treasureId] ?? [0, 0, 0, 0])];

  if (battle.victory && rng() < target.dropChance) {
    arr[fragmentIdx] = (arr[fragmentIdx] ?? 0) + 1;
    nextFrags[treasureId] = arr;
    fragmentWon = true;
  }

  const silverGain = battle.victory ? 650 : 200;
  const expGain = battle.victory ? 45 : 15;

  // Chance of triggering a simulated offline raid notification if peace shield isn't active
  const now = Date.now();
  let raidLogs = state.raidLogs;
  if (state.peaceShieldUntil < now && rng() < 0.25) {
    const stealable: Array<{ tid: string; fIdx: number }> = [];
    for (const [tid, counts] of Object.entries(nextFrags)) {
      counts.forEach((c, i) => {
        if (c > 0) stealable.push({ tid, fIdx: i });
      });
    }
    if (stealable.length > 0) {
      const pick = stealable[Math.floor(rng() * stealable.length)];
      const atkName = AI_NAMES[Math.floor(rng() * AI_NAMES.length)];
      const atkVillage = VILLAGES[Math.floor(rng() * VILLAGES.length)];
      const success = rng() < 0.45;
      if (success) {
        const curArr = [...nextFrags[pick.tid]];
        curArr[pick.fIdx] = Math.max(0, curArr[pick.fIdx] - 1);
        nextFrags[pick.tid] = curArr;
      }
      const entry: RaidLogEntry = {
        id: `raid_${now}_${Math.floor(rng() * 1000)}`,
        attackerName: atkName,
        attackerVillage: atkVillage,
        treasureId: pick.tid,
        fragmentIndex: pick.fIdx,
        success,
        timestamp: now,
        revenged: false,
        attackerPower: Math.round(computeTeamCombatPower(state) * 0.95),
      };
      raidLogs = [entry, ...state.raidLogs].slice(0, 12);
    }
  }

  return {
    nextState: {
      ...state,
      energy: state.energy - 2,
      silver: state.silver + silverGain,
      playerExp: state.playerExp + expGain,
      treasureFragments: nextFrags,
      raidLogs,
    },
    battle,
    fragmentWon,
  };
}

export function synthesizeTreasure(
  state: GameState,
  treasureId: string
): { nextState: GameState; error?: string } {
  const tpl = TREASURE_MAP[treasureId];
  if (!tpl) return { nextState: state, error: '宝物不存在' };
  const counts = state.treasureFragments[treasureId] ?? [0, 0, 0, 0];
  if (counts.some((c) => c < 1)) {
    return { nextState: state, error: '需集齐全部4块印记碎片才可合成' };
  }
  const updatedCounts = counts.map((c) => c - 1);
  const currentLevel = state.synthesizedTreasures[treasureId] ?? 0;

  return {
    nextState: {
      ...state,
      treasureFragments: {
        ...state.treasureFragments,
        [treasureId]: updatedCounts,
      },
      synthesizedTreasures: {
        ...state.synthesizedTreasures,
        [treasureId]: currentLevel + 1,
      },
    },
  };
}

export function activatePeaceShield(state: GameState, useYuanbaoIfEmpty = false): { nextState: GameState; error?: string } {
  const now = Date.now();
  const baseUntil = Math.max(now, state.peaceShieldUntil);
  const fourHours = 4 * 60 * 60 * 1000;

  if (state.peaceShieldCount > 0) {
    return {
      nextState: {
        ...state,
        peaceShieldCount: state.peaceShieldCount - 1,
        peaceShieldUntil: baseUntil + fourHours,
      },
    };
  }
  if (useYuanbaoIfEmpty && state.yuanbao >= 40) {
    return {
      nextState: {
        ...state,
        yuanbao: state.yuanbao - 40,
        peaceShieldUntil: baseUntil + fourHours,
      },
    };
  }
  return { nextState: state, error: '免战牌不足（可消耗40元宝购买开启）' };
}
