import { NINJA_MAP } from '../data/ninjas';
import { BattleResult, GachaRecord, GameState } from '../data/types';
import { applyRegen } from '../engine/progression';
import { sound } from '../engine/sound';
import { createInitialGameState, loadInitialState, persistState } from '../engine/store';
import { SnatchTarget } from '../engine/treasure';
import { clearGameRaw, registerWebRewardAdHandler } from '../platform/douyin';
import { RuntimeSurface, createBrowserCanvasSurface, createDouyinSurface } from './platformAdapter';
import { renderHomeScreen } from './screens/homeRenderer';
import { renderBattleOverlay, renderSubScreen } from './screens/subScreens';
import { ActiveBattleState, CultivateSubTab, DouyinAppContext, EventsSubTab, HomeModalType, PveSubTab, SocialSubTab, TapEffectState } from './types';
import {
  DouyinTab,
  FONT_FAMILY,
  HitBox,
  drawBottomDock,
  drawTopBar,
  fillRoundRect,
  fitText,
} from './uiPrimitives';

export function startDouyinRuntime(surfaceFactory: (onAssetReady: () => void) => RuntimeSurface): () => void {
  let state: GameState = loadInitialState();
  sound.muted = state.muted;

  let tab: DouyinTab = 'home';
  let scrollY = 0;
  let maxScrollY = 0;

  let homeScrollOffset: 0 | 1 = 0;
  let homeModal: HomeModalType = null;
  let ringAngle = 0;
  let ringTarget = 0;
  let ringAnimStartAngle = 0;
  let ringAnimStartTime = 0;
  let ringAnimating = false;
  let pressedHitId: string | null = null;
  let tapEffect: TapEffectState | null = null;

  let lineupSlot = 0;
  let lineupModal: null | 'swap' | 'growth' = null;
  let bagSubTab: 'items' | 'fragments' | 'equips' = 'items';
  let campaignChapter = 1;
  let treasureSubTab: 'snatch' | 'arena' = 'snatch';
  let snatchPicker: { treasureId: string; fragIdx: number; targets: SnatchTarget[] } | null = null;
  let shopSubTab: 'gacha' | 'items' = 'gacha';
  let gachaResults: GachaRecord[] | null = null;
  let activeBattle: ActiveBattleState | null = null;

  let cultivateSubTab: CultivateSubTab = 'pet';
  let cultivateNinjaUid = state.lineup.find(Boolean) ?? state.ninjas[0]?.uid ?? '';
  let cultivatePetUid = state.pets[0]?.uid ?? '';
  let inheritSourceUid = state.ninjas[0]?.uid ?? '';
  let inheritTargetUid = state.ninjas[1]?.uid ?? state.ninjas[0]?.uid ?? '';
  let godMat1Uid: string | null = null;
  let godMat2Uid: string | null = null;
  let selectedMarkSlot = 0;

  let pveSubTab: PveSubTab = 'tower';
  let moraDoubleBet = false;

  let socialSubTab: SocialSubTab = 'org';

  let eventsSubTab: EventsSubTab = 'monthCard';

  let toastText: string | null = null;
  let toastUntil = 0;

  let dirty = true;
  const markDirty = () => {
    dirty = true;
  };

  const surface = surfaceFactory(markDirty);

  const showToast = (msg: string) => {
    toastText = msg;
    toastUntil = Date.now() + 2800;
    markDirty();
  };

  const setState = (updater: GameState | ((prev: GameState) => GameState)) => {
    state = typeof updater === 'function' ? updater(state) : updater;
    sound.muted = state.muted;
    persistState(state);
    markDirty();
  };

  registerWebRewardAdHandler((_title, rewardText, onComplete) => {
    onComplete();
    showToast(`空投领奖成功：${rewardText}`);
  });

  const animateRingTo = (targetDeg: number) => {
    ringAnimStartAngle = ringAngle;
    ringTarget = targetDeg;
    ringAnimStartTime = Date.now();
    ringAnimating = true;
    markDirty();
  };

  const rotateRingStep = (deltaDeg: number) => {
    const snappedBase = Math.round(ringAngle / 90) * 90;
    animateRingTo(snappedBase + deltaDeg);
  };

  const rotateStationToFront = (baseAngle: number) => {
    const rawOffset = (((-baseAngle - ringAngle) % 360) + 540) % 360 - 180;
    animateRingTo(ringAngle + rawOffset);
  };

  const hits: HitBox[] = [];

  const appCtx: DouyinAppContext = {
    get state() {
      return state;
    },
    setState,
    get tab() {
      return tab;
    },
    navigate: (nextTab, opts) => {
      sound.playTap();
      if (opts?.treasureSubTab) treasureSubTab = opts.treasureSubTab;
      if (opts?.shopSubTab) shopSubTab = opts.shopSubTab;
      if (typeof opts?.lineupSlot === 'number') lineupSlot = opts.lineupSlot;
      if (opts?.cultivateSubTab) cultivateSubTab = opts.cultivateSubTab;
      if (opts?.pveSubTab) pveSubTab = opts.pveSubTab;
      if (opts?.socialSubTab) socialSubTab = opts.socialSubTab;
      if (opts?.eventsSubTab) eventsSubTab = opts.eventsSubTab;
      tab = nextTab;
      scrollY = 0;
      homeModal = null;
      lineupModal = null;
      snatchPicker = null;
      gachaResults = null;
      markDirty();
    },
    showToast,
    resetSave: () => {
      clearGameRaw();
      state = createInitialGameState();
      persistState(state);
      tab = 'home';
      homeModal = null;
      scrollY = 0;
      showToast('已重置存档，重新开启忍界征程！');
    },

    get scrollY() {
      return scrollY;
    },
    setScrollY: (y) => {
      scrollY = Math.max(0, Math.min(maxScrollY, y));
      markDirty();
    },
    setMaxScrollY: (m) => {
      maxScrollY = m;
      if (scrollY > maxScrollY) scrollY = maxScrollY;
    },

    get homeScrollOffset() {
      return homeScrollOffset;
    },
    setHomeScrollOffset: (o) => {
      homeScrollOffset = o;
      markDirty();
    },
    get homeModal() {
      return homeModal;
    },
    setHomeModal: (m) => {
      homeModal = m;
      markDirty();
    },
    get ringAngle() {
      return ringAngle;
    },
    rotateRingStep,
    rotateStationToFront,
    get pressedHitId() {
      return pressedHitId;
    },
    get tapEffect() {
      return tapEffect;
    },
    triggerTapEffect: (id: string, x: number, y: number) => {
      tapEffect = { id, x, y, startTime: Date.now() };
      markDirty();
    },

    get lineupSlot() {
      return lineupSlot;
    },
    setLineupSlot: (s) => {
      lineupSlot = s;
      markDirty();
    },
    get lineupModal() {
      return lineupModal;
    },
    setLineupModal: (m) => {
      lineupModal = m;
      markDirty();
    },

    get bagSubTab() {
      return bagSubTab;
    },
    setBagSubTab: (t) => {
      bagSubTab = t;
      markDirty();
    },

    get campaignChapter() {
      return campaignChapter;
    },
    setCampaignChapter: (c) => {
      campaignChapter = c;
      markDirty();
    },

    get treasureSubTab() {
      return treasureSubTab;
    },
    setTreasureSubTab: (t) => {
      treasureSubTab = t;
      markDirty();
    },
    get snatchPicker() {
      return snatchPicker;
    },
    setSnatchPicker: (p) => {
      snatchPicker = p;
      markDirty();
    },

    get shopSubTab() {
      return shopSubTab;
    },
    setShopSubTab: (t) => {
      shopSubTab = t;
      markDirty();
    },
    get gachaResults() {
      return gachaResults;
    },
    setGachaResults: (r) => {
      gachaResults = r;
      markDirty();
    },

    get activeBattle() {
      return activeBattle;
    },
    setActiveBattle: (b) => {
      activeBattle = b;
      markDirty();
    },
    startBattle: (title: string, result: BattleResult, loot: string[]) => {
      activeBattle = {
        title,
        result,
        loot,
        eventIdx: 0,
        speed: 1,
        finished: result.events.length <= 1,
        lastTick: Date.now(),
      };
      markDirty();
    },

    get cultivateSubTab() {
      return cultivateSubTab;
    },
    setCultivateSubTab: (t) => {
      cultivateSubTab = t;
      scrollY = 0;
      markDirty();
    },
    get cultivateNinjaUid() {
      return cultivateNinjaUid;
    },
    setCultivateNinjaUid: (uid) => {
      cultivateNinjaUid = uid;
      markDirty();
    },
    get cultivatePetUid() {
      return cultivatePetUid;
    },
    setCultivatePetUid: (uid) => {
      cultivatePetUid = uid;
      markDirty();
    },
    get inheritSourceUid() {
      return inheritSourceUid;
    },
    setInheritSourceUid: (uid) => {
      inheritSourceUid = uid;
      markDirty();
    },
    get inheritTargetUid() {
      return inheritTargetUid;
    },
    setInheritTargetUid: (uid) => {
      inheritTargetUid = uid;
      markDirty();
    },
    get godMat1Uid() {
      return godMat1Uid;
    },
    setGodMat1Uid: (uid) => {
      godMat1Uid = uid;
      markDirty();
    },
    get godMat2Uid() {
      return godMat2Uid;
    },
    setGodMat2Uid: (uid) => {
      godMat2Uid = uid;
      markDirty();
    },
    get selectedMarkSlot() {
      return selectedMarkSlot;
    },
    setSelectedMarkSlot: (slot) => {
      selectedMarkSlot = slot;
      markDirty();
    },

    get pveSubTab() {
      return pveSubTab;
    },
    setPveSubTab: (t) => {
      pveSubTab = t;
      scrollY = 0;
      markDirty();
    },
    get moraDoubleBet() {
      return moraDoubleBet;
    },
    setMoraDoubleBet: (b) => {
      moraDoubleBet = b;
      markDirty();
    },

    get socialSubTab() {
      return socialSubTab;
    },
    setSocialSubTab: (t) => {
      socialSubTab = t;
      scrollY = 0;
      markDirty();
    },

    get eventsSubTab() {
      return eventsSubTab;
    },
    setEventsSubTab: (t) => {
      eventsSubTab = t;
      scrollY = 0;
      markDirty();
    },
  };

  // Touch / Pointer Gesture Routing
  let pointerDown = false;
  let downX = 0;
  let downY = 0;
  let startRingAngle = 0;
  let startScrollY = 0;
  let dragMode: 'none' | 'ring' | 'scroll' = 'none';
  let stageBounds = { y: 170, h: 420 };

  const unsubInput = surface.subscribeInput({
    onDown: (lx, ly) => {
      pointerDown = true;
      downX = lx;
      downY = ly;
      startRingAngle = ringAngle;
      startScrollY = scrollY;
      dragMode = 'none';
      pressedHitId = null;
      for (let i = hits.length - 1; i >= 0; i--) {
        const h = hits[i];
        if (lx >= h.x && lx <= h.x + h.w && ly >= h.y && ly <= h.y + h.h) {
          pressedHitId = h.id;
          markDirty();
          break;
        }
      }
      if (tab === 'home' && !homeModal && !activeBattle && ly >= stageBounds.y && ly <= stageBounds.y + stageBounds.h) {
        ringAnimating = false;
      }
    },
    onMove: (lx, ly) => {
      if (!pointerDown) return;
      const dx = lx - downX;
      const dy = ly - downY;

      if (dragMode === 'none') {
        if (
          tab === 'home' &&
          !homeModal &&
          !activeBattle &&
          downY >= stageBounds.y &&
          downY <= stageBounds.y + stageBounds.h &&
          Math.abs(dx) > 7 &&
          Math.abs(dx) > Math.abs(dy)
        ) {
          dragMode = 'ring';
          if (pressedHitId) {
            pressedHitId = null;
            markDirty();
          }
        } else if (tab !== 'home' && !lineupModal && !snatchPicker && !gachaResults && !activeBattle && Math.abs(dy) > 7) {
          dragMode = 'scroll';
          if (pressedHitId) {
            pressedHitId = null;
            markDirty();
          }
        }
      }

      if (dragMode === 'ring') {
        ringAngle = startRingAngle + dx * 0.55;
        markDirty();
      } else if (dragMode === 'scroll') {
        scrollY = Math.max(0, Math.min(maxScrollY, startScrollY - dy));
        markDirty();
      }
    },
    onUp: (lx, ly) => {
      if (!pointerDown) return;
      pointerDown = false;
      if (pressedHitId) {
        pressedHitId = null;
        markDirty();
      }
      const dx = lx - downX;
      const dy = ly - downY;

      if (dragMode === 'ring') {
        const flickBias = Math.abs(dx) >= 28 ? (dx > 0 ? 32 : -32) : 0;
        const snapped = Math.round((ringAngle + flickBias) / 90) * 90;
        animateRingTo(snapped);
        dragMode = 'none';
        return;
      }

      if (dragMode === 'scroll') {
        dragMode = 'none';
        return;
      }

      // Tap if minimal movement
      if (Math.hypot(dx, dy) <= 10) {
        for (let i = hits.length - 1; i >= 0; i--) {
          const h = hits[i];
          if (lx >= h.x && lx <= h.x + h.w && ly >= h.y && ly <= h.y + h.h) {
            sound.playTap();
            tapEffect = {
              id: h.id,
              x: h.x + h.w / 2,
              y: h.y + h.h / 2,
              startTime: Date.now(),
            };
            h.onTap();
            markDirty();
            break;
          }
        }
      }
      dragMode = 'none';
    },
    onWheel: (deltaY) => {
      if (tab !== 'home' && maxScrollY > 0) {
        scrollY = Math.max(0, Math.min(maxScrollY, scrollY + deltaY * 0.5));
        markDirty();
      }
    },
  });

  // Periodic stamina/energy regen
  const regenTimer = setInterval(() => {
    const next = applyRegen(state);
    if (next !== state) {
      state = next;
      persistState(state);
      markDirty();
    }
  }, 30000);

  let rafId = 0;
  let lastFrameNow = Date.now();

  const renderFrame = () => {
    const now = Date.now();

    if (ringAnimating) {
      const t = Math.min(1, (now - ringAnimStartTime) / 340);
      const eased = 1 - Math.pow(1 - t, 3);
      ringAngle = ringAnimStartAngle + (ringTarget - ringAnimStartAngle) * eased;
      if (t >= 1) ringAnimating = false;
      dirty = true;
    }

    if (toastText && now > toastUntil) {
      toastText = null;
      dirty = true;
    }

    if (tapEffect && now - tapEffect.startTime > 420) {
      tapEffect = null;
      dirty = true;
    }

    // Home animations, cultivate animations & live battle advance smoothly
    if (tab === 'home' || tab === 'cultivate' || tab === 'pve' || tab === 'social' || tab === 'events' || activeBattle || tapEffect || dirty || now - lastFrameNow > 500) {
      lastFrameNow = now;
      dirty = false;
      hits.length = 0;

      const ctx = surface.ctx;
      ctx.clearRect(0, 0, surface.width, surface.height);

      const topY = drawTopBar(ctx, surface, state, hits, {
        onToggleMute: () => {
          setState((prev) => ({ ...prev, muted: !prev.muted }));
        },
        onOpenFeed: () => appCtx.navigate('war'),
        hideAnnouncement: tab === 'home',
      });

      if (tab === 'home') {
        const bounds = renderHomeScreen(ctx, surface, appCtx, hits, topY, now);
        stageBounds = { y: bounds.stageY, h: bounds.stageH };
      } else {
        renderSubScreen(ctx, surface, appCtx, hits, topY, now);
      }

      const hasTreasureSynthReady = Object.values(state.treasureFragments).some((arr) =>
        arr.every((c) => c >= 1)
      );
      const hasNinjaFragReady = Object.entries(state.ninjaFragments).some(([tid, cnt]) => {
        const tpl = NINJA_MAP[tid];
        return Boolean(tpl && cnt >= tpl.fragmentsNeeded);
      });

      drawBottomDock(
        ctx,
        surface,
        tab,
        {
          bag: hasNinjaFragReady,
          treasure: hasTreasureSynthReady,
          shop: state.recruitTokens > 0,
        },
        hits,
        (nextTab) => appCtx.navigate(nextTab)
      );

      if (activeBattle) {
        renderBattleOverlay(ctx, surface, appCtx, hits, now);
      }

      if (toastText) {
        const tw = Math.min(surface.width - 28, 340);
        const tx = (surface.width - tw) / 2;
        const ty = topY + 8;
        fillRoundRect(ctx, tx, ty, tw, 28, 14, 'rgba(40, 14, 24, 0.94)', '#fbbf24', 1.3);
        ctx.font = `800 11px ${FONT_FAMILY}`;
        ctx.fillStyle = '#fef08a';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(fitText(ctx, toastText, tw - 18, ctx.font), surface.width / 2, ty + 14.5);
      }
    }

    rafId = surface.scheduleFrame(renderFrame);
  };

  rafId = surface.scheduleFrame(renderFrame);

  return () => {
    surface.cancelFrame(rafId);
    unsubInput();
    clearInterval(regenTimer);
  };
}

export function bootDouyinMiniGame(): () => void {
  return startDouyinRuntime((onAssetReady) => createDouyinSurface(onAssetReady));
}

export function mountDouyinGameOnCanvas(canvas: HTMLCanvasElement): () => void {
  return startDouyinRuntime((onAssetReady) => createBrowserCanvasSurface(canvas, onAssetReady));
}
