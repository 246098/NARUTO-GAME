import { INITIAL_WAR_CITIES } from '../data/nationalWar';
import { GameState, NinjaInstance } from '../data/types';
import { loadGameRaw, saveGameRaw } from '../platform/douyin';
import { applyRegen } from './progression';

export function createInitialGameState(): GameState {
  const now = Date.now();
  const starterNinjas: NinjaInstance[] = [
    {
      uid: 'nj_starter_cherry',
      templateId: 'cherry_fist',
      level: 8,
      exp: 0,
      reincarnation: 0,
      equips: {},
    },
    {
      uid: 'nj_starter_fox',
      templateId: 'flame_fox',
      level: 8,
      exp: 0,
      reincarnation: 0,
      equips: { scroll: 'eq_starter_scroll' },
    },
    {
      uid: 'nj_starter_flash',
      templateId: 'golden_flash',
      level: 7,
      exp: 0,
      reincarnation: 0,
      equips: { weapon: 'eq_starter_kunai' },
    },
    {
      uid: 'nj_starter_moon',
      templateId: 'crimson_moon',
      level: 7,
      exp: 0,
      reincarnation: 0,
      equips: {},
    },
    {
      uid: 'nj_starter_sage',
      templateId: 'toad_sage',
      level: 6,
      exp: 0,
      reincarnation: 0,
      equips: {},
    },
  ];

  return {
    version: 1,
    playerName: '木叶新星·旅人',
    playerLevel: 5,
    playerExp: 0,
    village: null,
    silver: 25000,
    yuanbao: 3000,
    stamina: 120,
    maxStamina: 120,
    energy: 30,
    maxEnergy: 30,
    lastRegenAt: now,
    pills: 28,
    reincarnationDan: 8,
    peaceShieldUntil: 0,
    peaceShieldCount: 2,
    recruitTokens: 2,
    ninjas: starterNinjas,
    lineup: ['nj_starter_cherry', 'nj_starter_fox', 'nj_starter_flash', 'nj_starter_moon', 'nj_starter_sage', null],
    equipments: [
      { uid: 'eq_starter_kunai', templateId: 'eq_weapon_steel_kunai', level: 5 },
      { uid: 'eq_starter_scroll', templateId: 'eq_scroll_chakra', level: 5 },
      { uid: 'eq_starter_armor', templateId: 'eq_armor_mesh', level: 4 },
      { uid: 'eq_starter_vest', templateId: 'eq_armor_jonin_vest', level: 3 },
    ],
    ninjaFragments: {
      crimson_raven: 15,
      silver_mask: 10,
    },
    treasureFragments: {
      tr_nine_tails: [1, 1, 0, 1],
      tr_one_tail: [1, 0, 1, 0],
      tr_eight_tails: [0, 1, 0, 0],
      tr_sharingan_seal: [1, 0, 0, 0],
      tr_sage_stone: [0, 1, 1, 0],
      tr_kage_edict: [0, 0, 1, 0],
    },
    synthesizedTreasures: {},
    stageStars: {},
    claimedChapterChests: {},
    merit: 0,
    spendableMerit: 200,
    warStreak: 0,
    lastSalaryDay: '',
    lastCheckInDay: '',
    checkInCount: 0,
    arenaRank: 99,
    bestArenaRank: 99,
    gachaPity: 0,
    totalPulls: 0,
    adClaimsToday: 0,
    lastAdDay: '',
    cities: INITIAL_WAR_CITIES.map((c) => ({ ...c })),
    warFeed: [
      {
        id: 'wf_init_1',
        village: 'leaf',
        timestamp: now - 120000,
        text: '【战报】木叶隐村精锐正在集结，准备争夺雨隐高塔！',
      },
      {
        id: 'wf_init_2',
        village: 'sand',
        timestamp: now - 60000,
        text: '【战报】砂隐罗砂坐镇风影高塔，砂壁阵线稳固。',
      },
    ],
    raidLogs: [],
    codexUnlocked: ['cherry_fist', 'flame_fox', 'golden_flash', 'crimson_moon', 'toad_sage'],
    muted: false,
  };
}

export function loadInitialState(): GameState {
  const raw = loadGameRaw();
  if (!raw) return createInitialGameState();
  try {
    const parsed = JSON.parse(raw) as GameState;
    if (!parsed || typeof parsed.version !== 'number' || !Array.isArray(parsed.ninjas)) {
      return createInitialGameState();
    }
    return applyRegen(parsed);
  } catch {
    return createInitialGameState();
  }
}

export function persistState(state: GameState): void {
  saveGameRaw(JSON.stringify(state));
}

export function playerExpToNext(level: number): number {
  return 80 + level * 45;
}

export function grantPlayerExp(state: GameState, expGain: number): GameState {
  let playerLevel = state.playerLevel;
  let playerExp = state.playerExp + expGain;
  let maxStamina = state.maxStamina;
  let stamina = state.stamina;

  while (playerLevel < 80) {
    const need = playerExpToNext(playerLevel);
    if (playerExp < need) break;
    playerExp -= need;
    playerLevel += 1;
    maxStamina = 110 + playerLevel * 2;
    stamina = Math.min(maxStamina + 40, stamina + 20);
  }

  return {
    ...state,
    playerLevel,
    playerExp,
    maxStamina,
    stamina,
  };
}
