import { INITIAL_WAR_CITIES } from '../data/nationalWar';
import { GameState, NinjaInstance } from '../data/types';
import { loadGameRaw, saveGameRaw } from '../platform/douyin';
import { applyRegen } from './progression';
import { createInitialPveState, ensurePveDailyReset } from './pve';
import { createInitialSocialWarState, ensureSocialDailyReset } from './socialWar';
import { createInitialEventsState, ensureEventsDailyReset } from './events';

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
    {
      uid: 'nj_spare_shadow',
      templateId: 'shadow_strategist',
      level: 4,
      exp: 0,
      reincarnation: 0,
      equips: {},
    },
    {
      uid: 'nj_spare_hyuga',
      templateId: 'white_eye_prodigy',
      level: 4,
      exp: 0,
      reincarnation: 0,
      equips: {},
    },
    {
      uid: 'nj_spare_genin',
      templateId: 'leaf_flame_genin',
      level: 2,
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
    codexUnlocked: [
      'cherry_fist',
      'flame_fox',
      'golden_flash',
      'crimson_moon',
      'toad_sage',
      'shadow_strategist',
      'white_eye_prodigy',
      'leaf_flame_genin',
    ],
    muted: false,
    breakthroughStones: 20,
    potentialPills: 18,
    gateScrolls: 15,
    attrDans: { atk: 6, def: 6, hp: 6, chakra: 6 },
    petFood: 35,
    petAdvanceStones: 12,
    equipRefineStones: 18,
    jutsuScrolls: 16,
    ninjaSouls: 260,
    godCardEssence: 12,
    pets: [
      { uid: 'pet_init_toad', templateId: 'pet_toad_king', level: 5, star: 2, starExp: 20, rank: 0 },
      { uid: 'pet_init_hound', templateId: 'pet_thunder_hound', level: 3, star: 1, starExp: 0, rank: 0 },
    ],
    petFragments: {
      pet_jade_slug: 10,
      pet_gale_hawk: 12,
      pet_nine_spirit: 5,
    },
    psychicArray: ['pet_init_toad', 'pet_init_hound', null, null, null, null],
    marks: [
      { uid: 'mk_init_1', templateId: 'mk_crimson_fang', tier: 1 },
      { uid: 'mk_init_2', templateId: 'mk_crimson_fang', tier: 1 },
      { uid: 'mk_init_3', templateId: 'mk_crimson_flame', tier: 1 },
      { uid: 'mk_init_4', templateId: 'mk_sage_chakra', tier: 1 },
    ],
    equippedMarks: ['mk_init_1', 'mk_init_3', null, null],
    pve: createInitialPveState(),
    social: createInitialSocialWarState(),
    events: createInitialEventsState(),
  };
}

export function migrateGameState(raw: Partial<GameState>): GameState {
  const def = createInitialGameState();
  const mergedAttrDans = {
    atk: raw.attrDans?.atk ?? def.attrDans.atk,
    def: raw.attrDans?.def ?? def.attrDans.def,
    hp: raw.attrDans?.hp ?? def.attrDans.hp,
    chakra: raw.attrDans?.chakra ?? def.attrDans.chakra,
  };
  const psychicArray = Array.isArray(raw.psychicArray) ? [...raw.psychicArray] : [...def.psychicArray];
  while (psychicArray.length < 6) psychicArray.push(null);

  const equippedMarks = Array.isArray(raw.equippedMarks) ? [...raw.equippedMarks] : [...def.equippedMarks];
  while (equippedMarks.length < 4) equippedMarks.push(null);

  const mergedPve = {
    ...def.pve,
    ...(raw.pve ?? {}),
    ramenClaimedToday:
      Array.isArray(raw.pve?.ramenClaimedToday) && raw.pve.ramenClaimedToday.length === 3
        ? raw.pve.ramenClaimedToday
        : def.pve.ramenClaimedToday,
    examMilestonesClaimed: Array.isArray(raw.pve?.examMilestonesClaimed)
      ? raw.pve.examMilestonesClaimed
      : def.pve.examMilestonesClaimed,
    superCleared: raw.pve?.superCleared ?? def.pve.superCleared,
    secretShopSlots:
      Array.isArray(raw.pve?.secretShopSlots) && raw.pve.secretShopSlots.length > 0
        ? raw.pve.secretShopSlots
        : def.pve.secretShopSlots,
  };

  const mergedSocial = {
    ...def.social,
    ...(raw.social ?? {}),
    org: {
      ...def.social.org,
      ...(raw.social?.org ?? {}),
      techLevels: {
        ...def.social.org.techLevels,
        ...(raw.social?.org?.techLevels ?? {}),
      },
      members: Array.isArray(raw.social?.org?.members) ? raw.social.org.members : def.social.org.members,
    },
    borderWar: {
      ...def.social.borderWar,
      ...(raw.social?.borderWar ?? {}),
    },
    crossServer: {
      ...def.social.crossServer,
      ...(raw.social?.crossServer ?? {}),
      matches: Array.isArray(raw.social?.crossServer?.matches)
        ? raw.social.crossServer.matches
        : def.social.crossServer.matches,
    },
    treasury: {
      ...def.social.treasury,
      ...(raw.social?.treasury ?? {}),
    },
  };

  const mergedEvents = {
    ...def.events,
    ...(raw.events ?? {}),
    monthCards: {
      1: { ...def.events.monthCards[1], ...(raw.events?.monthCards?.[1] ?? {}) },
      2: { ...def.events.monthCards[2], ...(raw.events?.monthCards?.[2] ?? {}) },
      3: { ...def.events.monthCards[3], ...(raw.events?.monthCards?.[3] ?? {}) },
    },
    dailyTasksCompleted: Array.isArray(raw.events?.dailyTasksCompleted)
      ? raw.events.dailyTasksCompleted
      : def.events.dailyTasksCompleted,
    dailyActivityChestsClaimed: Array.isArray(raw.events?.dailyActivityChestsClaimed)
      ? raw.events.dailyActivityChestsClaimed
      : def.events.dailyActivityChestsClaimed,
    sevenDayClaimed: Array.isArray(raw.events?.sevenDayClaimed)
      ? raw.events.sevenDayClaimed
      : def.events.sevenDayClaimed,
    levelPacksClaimed: Array.isArray(raw.events?.levelPacksClaimed)
      ? raw.events.levelPacksClaimed
      : def.events.levelPacksClaimed,
    growthFundClaimed: Array.isArray(raw.events?.growthFundClaimed)
      ? raw.events.growthFundClaimed
      : def.events.growthFundClaimed,
    collectCards: {
      ...def.events.collectCards,
      ...(raw.events?.collectCards ?? {}),
    },
    flipCards:
      Array.isArray(raw.events?.flipCards) && raw.events.flipCards.length === 9
        ? raw.events.flipCards
        : def.events.flipCards,
    lotteryNumbers: Array.isArray(raw.events?.lotteryNumbers)
      ? raw.events.lotteryNumbers
      : def.events.lotteryNumbers,
  };

  const merged: GameState = {
    ...def,
    ...raw,
    version: Math.max(def.version, raw.version ?? 1),
    breakthroughStones: raw.breakthroughStones ?? def.breakthroughStones,
    potentialPills: raw.potentialPills ?? def.potentialPills,
    gateScrolls: raw.gateScrolls ?? def.gateScrolls,
    attrDans: mergedAttrDans,
    petFood: raw.petFood ?? def.petFood,
    petAdvanceStones: raw.petAdvanceStones ?? def.petAdvanceStones,
    equipRefineStones: raw.equipRefineStones ?? def.equipRefineStones,
    jutsuScrolls: raw.jutsuScrolls ?? def.jutsuScrolls,
    ninjaSouls: raw.ninjaSouls ?? def.ninjaSouls,
    godCardEssence: raw.godCardEssence ?? def.godCardEssence,
    pets: Array.isArray(raw.pets) ? raw.pets : def.pets,
    petFragments: raw.petFragments ?? def.petFragments,
    psychicArray: psychicArray.slice(0, 6),
    marks: Array.isArray(raw.marks) ? raw.marks : def.marks,
    equippedMarks: equippedMarks.slice(0, 4),
    pve: mergedPve,
    social: mergedSocial,
    events: mergedEvents,
  };

  return ensureEventsDailyReset(ensureSocialDailyReset(ensurePveDailyReset(merged)));
}

export function loadInitialState(): GameState {
  const raw = loadGameRaw();
  if (!raw) return createInitialGameState();
  try {
    const parsed = JSON.parse(raw) as Partial<GameState>;
    if (!parsed || typeof parsed.version !== 'number' || !Array.isArray(parsed.ninjas)) {
      return createInitialGameState();
    }
    return applyRegen(migrateGameState(parsed));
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
