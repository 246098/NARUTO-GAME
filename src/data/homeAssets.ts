export type StationId = 'mansion' | 'stele' | 'relic' | 'dojo';

export const SCENE_ASSETS = {
  sky: './assets/scene/sky_backdrop.jpg',
  farMountains: './assets/scene/far_mountains.png',
  midVillage: './assets/scene/mid_village.png',
  plazaDisc: './assets/scene/plaza_disc.png',
  lineupScrollBg: './assets/scene/lineup_scroll_bg.png',
} as const;

export const BUILDING_ASSETS: Record<StationId | 'villageSealBase', string> = {
  mansion: './assets/buildings/mansion_zhai.png',
  stele: './assets/buildings/boundary_stele.png',
  relic: './assets/buildings/relic_altar.png',
  dojo: './assets/buildings/dojo_wuguan.png',
  villageSealBase: './assets/buildings/village_seal_base.png',
};

export const VILLAGE_SEAL_ASSETS: Record<string, string> = {
  火: './assets/buildings/seal_fire.png',
  风: './assets/buildings/seal_wind.png',
  水: './assets/buildings/seal_water.png',
  土: './assets/buildings/seal_earth.png',
  雷: './assets/buildings/seal_lightning.png',
};

export interface StationMeta {
  id: StationId;
  shortLabel: string;
  title: string;
  actionHint: string;
  baseAngle: number;
  width: number;
  accentColor: string;
  glowColor: string;
  plaqueTop: string;
  plaqueTextColor: string;
  asset: string;
}

export const STATION_META: StationMeta[] = [
  {
    id: 'mansion',
    shortLabel: '宅',
    title: '忍宅总览',
    actionHint: '点击查看统帅府',
    baseAngle: 0,
    width: 158,
    accentColor: '#4ade80',
    glowColor: 'rgba(56, 189, 248, 0.55)',
    plaqueTop: '33%',
    plaqueTextColor: '#14532d',
    asset: BUILDING_ASSETS.mansion,
  },
  {
    id: 'stele',
    shortLabel: '界碑',
    title: '忍界碑',
    actionHint: '点击瞻仰界碑',
    baseAngle: 90,
    width: 138,
    accentColor: '#fbbf24',
    glowColor: 'rgba(251, 191, 36, 0.58)',
    plaqueTop: '48%',
    plaqueTextColor: '#92400e',
    asset: BUILDING_ASSETS.stele,
  },
  {
    id: 'relic',
    shortLabel: '秘宝',
    title: '秘宝殿',
    actionHint: '点击前往夺宝',
    baseAngle: 180,
    width: 142,
    accentColor: '#c084fc',
    glowColor: 'rgba(52, 211, 153, 0.52)',
    plaqueTop: '36%',
    plaqueTextColor: '#6d28d9',
    asset: BUILDING_ASSETS.relic,
  },
  {
    id: 'dojo',
    shortLabel: '武馆',
    title: '演武馆',
    actionHint: '点击前往竞技',
    baseAngle: 270,
    width: 144,
    accentColor: '#38bdf8',
    glowColor: 'rgba(56, 189, 248, 0.52)',
    plaqueTop: '34%',
    plaqueTextColor: '#1e3a8a',
    asset: BUILDING_ASSETS.dojo,
  },
];

export const PORTAL_ASSETS = {
  treasure: './assets/portals/portal_treasure.png',
  org: './assets/portals/portal_org.png',
  war: './assets/portals/portal_war.png',
  stage: './assets/portals/portal_stage.png',
  arena: './assets/portals/portal_arena.png',
} as const;

export const FLOAT_ICON_ASSETS = {
  rank: './assets/icons/float/rank.png',
  exp: './assets/icons/float/exp.png',
  daily: './assets/icons/float/daily.png',
  trade: './assets/icons/float/trade.png',
  inherit: './assets/icons/float/inherit.png',
  event: './assets/icons/float/event.png',
  chest: './assets/icons/float/chest.png',
  superNinja: './assets/icons/float/super_ninja.png',
  wheel: './assets/icons/float/wheel.png',
  sevenDay: './assets/icons/float/seven_day.png',
} as const;

export const DOCK_BG_ASSETS = {
  bar: './assets/icons/dock/dock_bg.png',
  activeSlot: './assets/icons/dock/active_slot.png',
} as const;

export const DOCK_ICON_ASSETS = {
  home: './assets/icons/dock/home.png',
  lineup: './assets/icons/dock/lineup.png',
  bag: './assets/icons/dock/bag.png',
  campaign: './assets/icons/dock/campaign.png',
  treasure: './assets/icons/dock/duel.png',
  shop: './assets/icons/dock/shop.png',
} as const;

export type SubStripAssetKey =
  | 'ninshu'
  | 'intel'
  | 'evolve'
  | 'dunjia'
  | 'soul'
  | 'temper'
  | 'train'
  | 'reincarnate';

export const SUB_STRIP_BG_ASSET = './assets/icons/sub/sub_strip_bg.png';

export const SUB_STRIP_ASSETS: Record<SubStripAssetKey, string> = {
  ninshu: './assets/icons/sub/ninshu.png',
  intel: './assets/icons/sub/intel.png',
  evolve: './assets/icons/sub/evolve.png',
  dunjia: './assets/icons/sub/dunjia.png',
  soul: './assets/icons/sub/soul.png',
  temper: './assets/icons/sub/temper.png',
  train: './assets/icons/sub/train.png',
  reincarnate: './assets/icons/sub/reincarnate.png',
};
