import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Rocket, RotateCcw, ShieldCheck, Sparkles, CalendarCheck, Tv, Trophy, Award } from 'lucide-react';
import { NINJAS, NINJA_MAP } from '../data/ninjas';
import { WAR_VILLAGES } from '../data/nationalWar';
import { GameState, NinjaInstance } from '../data/types';
import { computeNinjaStats, computeTeamCombatPower, getCurrentWarRank } from '../engine/stats';
import { synthesizeNinjaFromFragments } from '../engine/progression';
import { getTodayKey } from '../engine/nationalWar';
import { showRewardedAd } from '../platform/douyin';
import { NavTab } from '../components/BottomNav';
import { NinjaPortrait } from '../components/NinjaPortrait';
import {
  ClassicMedalStatIcon,
  ClassicShieldStatIcon,
  ClassicSwordStatIcon,
  FloatChestIcon,
  FloatDailyIcon,
  FloatEventIcon,
  FloatExpIcon,
  FloatInheritIcon,
  FloatRankIcon,
  FloatSevenDayIcon,
  FloatSuperNinjaIcon,
  FloatTradeIcon,
  FloatWheelIcon,
  HomeBoundarySteleSvg,
  HomeDojoSvg,
  HomeMansionSvg,
  HomeRelicAltarSvg,
  PlazaVillageSealSvg,
  SubStripIcon,
  SubStripKey,
} from '../components/ClassicHomeIcons';
import { SCENE_ASSETS, STATION_META, StationId, StationMeta } from '../data/homeAssets';
import { sound } from '../engine/sound';
import { DanIcon, PeaceShieldIcon, PillIcon, RecruitTokenIcon } from '../components/GameIcons';

export interface NavigateOptions {
  treasureSubTab?: 'snatch' | 'arena';
  shopSubTab?: 'gacha' | 'items';
  lineupSlot?: number;
}

interface HomeScreenProps {
  state: GameState;
  setState: React.Dispatch<React.SetStateAction<GameState>>;
  onNavigate: (tab: NavTab, opts?: NavigateOptions) => void;
  onToast: (msg: string) => void;
  onResetSave: () => void;
}

type HomeModal = null | 'codex' | 'feed' | 'activity' | 'sevenDay' | 'mansion' | 'stele' | 'inherit';

const SUB_STRIP_ITEMS: Array<{ key: SubStripKey; label: string }> = [
  { key: 'ninshu', label: '忍书' },
  { key: 'intel', label: '情报' },
  { key: 'evolve', label: '进化' },
  { key: 'dunjia', label: '遁甲' },
  { key: 'soul', label: '炼魂' },
  { key: 'temper', label: '淬炼' },
  { key: 'train', label: '培养' },
  { key: 'reincarnate', label: '转生' },
];

const STATION_MOOD_GLAZE: Record<StationId, string> = {
  mansion: 'radial-gradient(circle at 50% 44%, rgba(56, 189, 248, 0.16) 0%, rgba(16, 185, 129, 0.08) 45%, transparent 74%)',
  stele: 'radial-gradient(circle at 50% 44%, rgba(251, 191, 36, 0.24) 0%, rgba(245, 158, 11, 0.1) 46%, transparent 76%)',
  relic: 'radial-gradient(circle at 50% 44%, rgba(168, 85, 247, 0.22) 0%, rgba(16, 185, 129, 0.1) 48%, transparent 76%)',
  dojo: 'radial-gradient(circle at 50% 44%, rgba(56, 189, 248, 0.24) 0%, rgba(30, 64, 175, 0.1) 48%, transparent 76%)',
};

export const HomeScreen: React.FC<HomeScreenProps> = ({
  state,
  setState,
  onNavigate,
  onToast,
  onResetSave,
}) => {
  const [scrollOffset, setScrollOffset] = useState<0 | 1>(0);
  const [modal, setModal] = useState<HomeModal>(null);
  const [brokenCardImgs, setBrokenCardImgs] = useState<Record<string, boolean>>({});
  const [ringAngle, setRingAngle] = useState<number>(0);
  const [isDraggingRing, setIsDraggingRing] = useState(false);
  const [activeTapFx, setActiveTapFx] = useState<{
    id: string;
    key: number;
    mode: 'press' | 'activate';
  } | null>(null);
  const [tapRipple, setTapRipple] = useState<{ x: number; y: number; key: number } | null>(null);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const tapTimerRef = useRef<number | null>(null);
  const rippleTimerRef = useRef<number | null>(null);
  const ringAngleRef = useRef<number>(0);
  const animFrameRef = useRef<number | null>(null);
  const dragRef = useRef<{
    active: boolean;
    startX: number;
    startAngle: number;
    lastDeltaX: number;
    moved: boolean;
  }>({
    active: false,
    startX: 0,
    startAngle: 0,
    lastDeltaX: 0,
    moved: false,
  });

  const animateRingTo = (targetDeg: number) => {
    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }
    const startDeg = ringAngleRef.current;
    const diff = targetDeg - startDeg;
    if (Math.abs(diff) < 0.25) {
      ringAngleRef.current = targetDeg;
      setRingAngle(targetDeg);
      return;
    }
    const duration = 340;
    const startTime = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const val = startDeg + diff * eased;
      ringAngleRef.current = val;
      setRingAngle(val);
      if (t < 1) {
        animFrameRef.current = requestAnimationFrame(tick);
      } else {
        animFrameRef.current = null;
      }
    };
    animFrameRef.current = requestAnimationFrame(tick);
  };

  useEffect(() => {
    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      if (tapTimerRef.current) window.clearTimeout(tapTimerRef.current);
      if (rippleTimerRef.current) window.clearTimeout(rippleTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!isDraggingRing) return;
    const onMove = (ev: PointerEvent) => {
      if (!dragRef.current.active) return;
      const dx = ev.clientX - dragRef.current.startX;
      dragRef.current.lastDeltaX = dx;
      if (Math.abs(dx) > 6) {
        dragRef.current.moved = true;
      }
      const next = dragRef.current.startAngle + dx * 0.55;
      ringAngleRef.current = next;
      setRingAngle(next);
    };
    const onEnd = () => {
      if (!dragRef.current.active) return;
      dragRef.current.active = false;
      setIsDraggingRing(false);
      const dx = dragRef.current.lastDeltaX;
      const current = ringAngleRef.current;
      const flickBias = Math.abs(dx) >= 28 ? (dx > 0 ? 32 : -32) : 0;
      const snapped = Math.round((current + flickBias) / 90) * 90;
      animateRingTo(snapped);
      window.setTimeout(() => {
        dragRef.current.moved = false;
      }, 60);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onEnd);
    window.addEventListener('pointercancel', onEnd);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onEnd);
      window.removeEventListener('pointercancel', onEnd);
    };
  }, [isDraggingRing]);

  const handleStagePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startAngle: ringAngleRef.current,
      lastDeltaX: 0,
      moved: false,
    };
    setIsDraggingRing(true);
  };

  const rotateStationToFront = (baseAngle: number) => {
    const current = ringAngleRef.current;
    const rawOffset = (((-baseAngle - current) % 360) + 540) % 360 - 180;
    animateRingTo(current + rawOffset);
  };

  const spawnStageRipple = (e?: React.MouseEvent<HTMLElement>, fallbackCenter?: { x: number; y: number }) => {
    const stageEl = stageRef.current;
    if (!stageEl) return;
    const sRect = stageEl.getBoundingClientRect();
    let rx = fallbackCenter?.x ?? sRect.width / 2;
    let ry = fallbackCenter?.y ?? sRect.height * 0.52;
    if (e && e.clientX > 0 && e.clientY > 0) {
      rx = e.clientX - sRect.left;
      ry = e.clientY - sRect.top;
    } else if (e?.currentTarget) {
      const bRect = e.currentTarget.getBoundingClientRect();
      rx = bRect.left + bRect.width / 2 - sRect.left;
      ry = bRect.top + bRect.height / 2 - sRect.top;
    }
    const key = Date.now() + Math.random();
    setTapRipple({ x: rx, y: ry, key });
    if (rippleTimerRef.current) window.clearTimeout(rippleTimerRef.current);
    rippleTimerRef.current = window.setTimeout(() => setTapRipple(null), 430);
  };

  const triggerStationTapFx = (id: string, mode: 'press' | 'activate', onDone?: () => void) => {
    const key = Date.now() + Math.random();
    setActiveTapFx({ id, key, mode });
    if (tapTimerRef.current) window.clearTimeout(tapTimerRef.current);
    tapTimerRef.current = window.setTimeout(() => {
      setActiveTapFx(null);
      onDone?.();
    }, mode === 'activate' ? 140 : 180);
  };

  const handleStationClick = (
    station: StationMeta,
    depth: number,
    e: React.MouseEvent<HTMLButtonElement>
  ) => {
    sound.playTap();
    spawnStageRipple(e);

    if (depth < 0.85) {
      triggerStationTapFx(station.id, 'press');
      rotateStationToFront(station.baseAngle);
      return;
    }

    triggerStationTapFx(station.id, 'activate', () => {
      if (station.id === 'mansion') setModal('mansion');
      else if (station.id === 'stele') setModal('stele');
      else if (station.id === 'relic') onNavigate('treasure', { treasureSubTab: 'snatch' });
      else if (station.id === 'dojo') onNavigate('treasure', { treasureSubTab: 'arena' });
    });
  };

  const today = getTodayKey();
  const checkedInToday = state.lastCheckInDay === today;

  const ninjaByUid = useMemo(() => {
    const map: Record<string, NinjaInstance> = {};
    for (const n of state.ninjas) map[n.uid] = n;
    return map;
  }, [state.ninjas]);

  const { teamAtk, teamDef, teamPower } = useMemo(() => {
    let atk = 0;
    let def = 0;
    for (const uid of state.lineup) {
      if (!uid || !ninjaByUid[uid]) continue;
      const st = computeNinjaStats(ninjaByUid[uid], state);
      atk += st.atk;
      def += st.def;
    }
    return {
      teamAtk: atk,
      teamDef: def,
      teamPower: computeTeamCombatPower(state),
    };
  }, [state, ninjaByUid]);

  const captainUid = state.lineup.find(Boolean);
  const captain = captainUid ? ninjaByUid[captainUid] : state.ninjas[0];
  const captainTpl = captain ? NINJA_MAP[captain.templateId] : NINJAS[0];

  const totalFragmentsReady = Object.entries(state.ninjaFragments).filter(([tid, cnt]) => {
    const tpl = NINJA_MAP[tid];
    return tpl && cnt >= tpl.fragmentsNeeded;
  }).length;

  const totalStageStars = Object.values(state.stageStars).reduce((a, b) => a + b, 0);
  const rank = getCurrentWarRank(state.merit);
  const village = state.village ? WAR_VILLAGES[state.village] : null;
  const shieldActive = state.peaceShieldUntil > Date.now();

  const handleCheckIn = () => {
    if (checkedInToday) {
      onToast('今日已领取每日奖励，明天再来领取忍界补给！');
      return;
    }
    setState((prev) => ({
      ...prev,
      lastCheckInDay: today,
      checkInCount: prev.checkInCount + 1,
      yuanbao: prev.yuanbao + 220,
      silver: prev.silver + 5000,
      pills: prev.pills + 6,
      reincarnationDan: prev.reincarnationDan + 2,
    }));
    onToast('每日奖励领取成功！元宝+220、银币+5000、兵粮丸+6、转生丹+2');
  };

  const handleAdWelfare = () => {
    showRewardedAd('幸运转盘空投', '元宝 ×180 + 兵粮丸 ×8 + 精力 ×10', () => {
      setState((prev) => ({
        ...prev,
        yuanbao: prev.yuanbao + 180,
        pills: prev.pills + 8,
        energy: Math.min(prev.maxEnergy + 15, prev.energy + 10),
      }));
      onToast('幸运转盘领奖成功！元宝+180、兵粮丸+8、精力+10');
    });
  };

  const handleFastExperiencePack = () => {
    setState((prev) => ({
      ...prev,
      yuanbao: prev.yuanbao + 5000,
      silver: prev.silver + 80000,
      pills: prev.pills + 120,
      reincarnationDan: prev.reincarnationDan + 25,
      stamina: Math.max(prev.stamina, 150),
      energy: Math.max(prev.energy, 40),
      recruitTokens: prev.recruitTokens + 3,
    }));
    onToast('已领取【极速体验包】！可直接去十连抽与冲击50级转生');
  };

  const handleSubStripClick = (key: SubStripKey) => {
    switch (key) {
      case 'ninshu':
        setModal('codex');
        break;
      case 'intel':
        setModal('feed');
        break;
      case 'soul':
        onNavigate('bag');
        break;
      case 'evolve':
      case 'dunjia':
      case 'temper':
      case 'train':
      case 'reincarnate':
        onNavigate('lineup');
        break;
    }
  };

  const handleSynthesize = (templateId: string) => {
    const res = synthesizeNinjaFromFragments(state, templateId);
    if (res.error) {
      onToast(res.error);
      return;
    }
    setState(res.nextState);
    onToast(`成功合成【${NINJA_MAP[templateId]?.name ?? templateId}】！`);
  };

  const visibleSlots = [0, 1, 2, 3, 4].map((offset) => {
    const realIdx = offset + scrollOffset;
    const uid = state.lineup[realIdx] ?? null;
    const ninja = uid ? ninjaByUid[uid] : undefined;
    const tpl = ninja ? NINJA_MAP[ninja.templateId] : undefined;
    return { realIdx, ninja, tpl };
  });

  const ringRad = (ringAngle * Math.PI) / 180;
  const parallax = Math.sin(ringRad) * 28 + Math.cos(ringRad) * 14;
  const activeStation = STATION_META.reduce((best, st) => {
    const d = Math.cos(((st.baseAngle + ringAngle) * Math.PI) / 180);
    const bestD = Math.cos(((best.baseAngle + ringAngle) * Math.PI) / 180);
    return d > bestD ? st : best;
  }, STATION_META[0]);
  const activeStationId = activeStation.id;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', minHeight: 0 }}>
      {/* 1. Combat Stat Ribbon */}
      <div
        style={{
          height: 22,
          flexShrink: 0,
          background: 'linear-gradient(180deg, #52331b 0%, #311c0d 100%)',
          borderBottom: '1.5px solid #966c33',
          padding: '0 8px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-around',
          gap: 6,
          boxShadow: 'inset 0 1px 0 rgba(254, 240, 138, 0.2)',
        }}
      >
        <div style={statRibbonItemStyle}>
          <ClassicSwordStatIcon size={15} />
          <span className="outline-white" style={statRibbonTextStyle}>
            {Math.round(teamAtk * 0.96).toLocaleString()}-{Math.round(teamAtk * 1.04).toLocaleString()}
          </span>
        </div>
        <div style={statRibbonItemStyle}>
          <ClassicShieldStatIcon size={15} />
          <span className="outline-white" style={statRibbonTextStyle}>
            {Math.round(teamDef * 0.96).toLocaleString()}-{Math.round(teamDef * 1.04).toLocaleString()}
          </span>
        </div>
        <div style={statRibbonItemStyle}>
          <ClassicMedalStatIcon size={15} />
          <span className="outline-gold" style={statRibbonTextStyle}>
            战力 {teamPower.toLocaleString()}
          </span>
        </div>
      </div>

      {/* 2. Horizontal 5-Slot Ninja Lineup Scroll */}
      <div
        style={{
          flexShrink: 0,
          display: 'flex',
          alignItems: 'stretch',
          background: 'linear-gradient(180deg, #4b6e24 0%, #2b4513 100%)',
          borderBottom: '2.5px solid #2b180a',
          padding: '3px 0',
          boxShadow: '0 3px 10px rgba(0,0,0,0.45)',
          zIndex: 12,
        }}
      >
        <div className="scroll-roller-left" />

        <div
          style={{
            flex: 1,
            minWidth: 0,
            background: 'linear-gradient(180deg, #f3e4bf 0%, #dfc38d 100%)',
            borderTop: '1.5px solid #6b4220',
            borderBottom: '1.5px solid #6b4220',
            padding: '3px 2px',
            display: 'flex',
            alignItems: 'center',
            gap: 2,
          }}
        >
          <button
            onClick={() => setScrollOffset(0)}
            aria-label="查看前五位上阵忍者"
            className="home-pressable"
            style={{
              ...scrollChevronBtnStyle,
              opacity: scrollOffset === 0 ? 0.45 : 1,
            }}
          >
            ‹
          </button>

          <div
            style={{
              flex: 1,
              minWidth: 0,
              display: 'grid',
              gridTemplateColumns: 'repeat(5, 1fr)',
              gap: 3,
            }}
          >
            {visibleSlots.map(({ realIdx, ninja, tpl }) => {
              const borderColor =
                tpl?.rarity === 5 ? '#f59e0b' : tpl?.rarity === 4 ? '#a855f7' : '#38bdf8';
              const showFallback = !tpl || brokenCardImgs[tpl.id];
              return (
                <button
                  key={realIdx}
                  onClick={() => onNavigate('lineup', { lineupSlot: realIdx })}
                  className="home-pressable"
                  style={{
                    position: 'relative',
                    height: 68,
                    padding: 0,
                    borderRadius: 5,
                    overflow: 'hidden',
                    background: tpl ? '#181124' : 'linear-gradient(180deg, #d7b881, #b89154)',
                    border: tpl ? `2px solid ${borderColor}` : '1.5px dashed #785027',
                    boxShadow: tpl
                      ? 'inset 0 0 0 1px rgba(254,240,138,0.65), 0 2px 5px rgba(0,0,0,0.45)'
                      : 'inset 0 2px 5px rgba(67,38,16,0.35)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {tpl && ninja ? (
                    <>
                      {!showFallback ? (
                        <img
                          src={tpl.portrait}
                          alt={tpl.name}
                          onError={() =>
                            setBrokenCardImgs((prev) => ({ ...prev, [tpl.id]: true }))
                          }
                          style={{
                            width: '100%',
                            height: '100%',
                            objectFit: 'cover',
                            display: 'block',
                          }}
                        />
                      ) : (
                        <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <NinjaPortrait template={tpl} size="xs" />
                        </div>
                      )}

                      {/* Top-Right Reincarnation / Star Badge */}
                      <span
                        className="outline-fire"
                        style={{
                          position: 'absolute',
                          top: 0,
                          right: 2,
                          fontSize: ninja.reincarnation > 0 ? 14 : 11,
                          fontWeight: 900,
                          lineHeight: 1.05,
                        }}
                      >
                        {ninja.reincarnation > 0 ? `+${ninja.reincarnation}` : `★${tpl.rarity}`}
                      </span>

                      {/* Bottom-Left Level Label */}
                      <div
                        style={{
                          position: 'absolute',
                          left: 0,
                          right: 0,
                          bottom: 0,
                          background: 'linear-gradient(180deg, transparent, rgba(12,6,4,0.85))',
                          padding: '6px 3px 1px',
                          textAlign: 'left',
                        }}
                      >
                        <span
                          className="outline-lv"
                          style={{ fontSize: 10.5, fontWeight: 900, lineHeight: 1 }}
                        >
                          Lv:{ninja.level}
                        </span>
                      </div>
                    </>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1 }}>
                      <span className="outline-white" style={{ fontSize: 16, fontWeight: 900, lineHeight: 1 }}>
                        +
                      </span>
                      <span style={{ fontSize: 9.5, fontWeight: 800, color: '#451a03' }}>上阵</span>
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          <button
            onClick={() => setScrollOffset(1)}
            aria-label="查看更多上阵位"
            className="home-pressable"
            style={{
              ...scrollChevronBtnStyle,
              opacity: scrollOffset === 1 ? 0.45 : 1,
            }}
          >
            ›
          </button>
        </div>

        <div className="scroll-roller-right" />
      </div>

      {/* 3. Full-Bleed Modular Layered Village Stage (360° Orbital Turntable) */}
      <div
        ref={stageRef}
        onPointerDown={handleStagePointerDown}
        onClickCapture={(e) => {
          if (dragRef.current.moved) {
            e.stopPropagation();
            e.preventDefault();
          }
        }}
        style={{
          position: 'relative',
          flex: 1,
          minHeight: 0,
          overflow: 'hidden',
          touchAction: 'pan-y',
          cursor: isDraggingRing ? 'grabbing' : 'grab',
          background: 'linear-gradient(180deg, #0c9be8 0%, #34b3f7 38%, #87d6fb 60%, #5b3e24 100%)',
        }}
      >
        {/* Layer 0: Panoramic Sunlit Sky Backdrop */}
        <img
          src={SCENE_ASSETS.sky}
          alt=""
          aria-hidden
          draggable={false}
          style={{
            position: 'absolute',
            left: '50%',
            top: 0,
            width: '136%',
            height: '76%',
            objectFit: 'cover',
            transform: `translateX(calc(-50% + ${(parallax * 0.42).toFixed(1)}px))`,
            pointerEvents: 'none',
            userSelect: 'none',
            zIndex: 0,
          }}
        />

        {/* Layer 1: Far Carved Cliff Monuments & Pine Ridges */}
        <img
          src={SCENE_ASSETS.farMountains}
          alt=""
          aria-hidden
          draggable={false}
          style={{
            position: 'absolute',
            left: '50%',
            bottom: 168,
            width: '132%',
            height: 'auto',
            transform: `translateX(calc(-50% + ${(parallax * 0.85).toFixed(1)}px))`,
            pointerEvents: 'none',
            userSelect: 'none',
            zIndex: 1,
          }}
        />

        {/* Layer 2: Midground Village Rooftops & Sakura Framing */}
        <img
          src={SCENE_ASSETS.midVillage}
          alt=""
          aria-hidden
          draggable={false}
          style={{
            position: 'absolute',
            left: '50%',
            bottom: 138,
            width: '138%',
            height: 'auto',
            transform: `translateX(calc(-50% + ${(parallax * 1.35).toFixed(1)}px))`,
            pointerEvents: 'none',
            userSelect: 'none',
            zIndex: 2,
          }}
        />

        {/* Atmospheric Station Mood Glaze */}
        <div
          aria-hidden
          style={{
            position: 'absolute',
            inset: 0,
            background: STATION_MOOD_GLAZE[activeStationId],
            transition: 'background 0.35s ease',
            pointerEvents: 'none',
            zIndex: 2,
          }}
        />

        {/* Layer 3: Stationary Underside Sandstone Bevel Rim + Perspective Rotating Stone Disc */}
        <div
          aria-hidden
          style={{
            position: 'absolute',
            left: '50%',
            bottom: 16,
            width: 386,
            height: 178,
            transform: 'translateX(-50%)',
            borderRadius: '50%',
            background: 'radial-gradient(ellipse at 50% 42%, #7c5634 62%, #4a2f18 86%, #241409 100%)',
            boxShadow: '0 -4px 18px rgba(0,0,0,0.45), 0 8px 20px rgba(0,0,0,0.65)',
            pointerEvents: 'none',
            zIndex: 3,
          }}
        />
        <div
          aria-hidden
          style={{
            position: 'absolute',
            left: '50%',
            bottom: -82,
            width: 384,
            height: 384,
            transform: 'translateX(-50%) scaleY(0.46)',
            pointerEvents: 'none',
            zIndex: 3,
          }}
        >
          <img
            src={SCENE_ASSETS.plazaDisc}
            alt=""
            draggable={false}
            style={{
              width: '100%',
              height: '100%',
              display: 'block',
              userSelect: 'none',
              transform: `rotate(${ringAngle.toFixed(2)}deg)`,
            }}
          />
        </div>

        {/* Top Row Floating Activity Icons */}
        <div
          style={{
            position: 'absolute',
            top: 4,
            left: 5,
            right: 5,
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            zIndex: 7,
            pointerEvents: 'none',
          }}
        >
          {/* Left: Rank Scroll "榜" */}
          <button
            onClick={() => {
              sound.playTap();
              onNavigate('treasure', { treasureSubTab: 'arena' });
            }}
            className="home-pressable"
            style={{ ...floatBtnStyle, pointerEvents: 'auto' }}
          >
            <FloatRankIcon size={40} />
          </button>

          {/* Right-Center 5 Icons */}
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 5, pointerEvents: 'auto' }}>
            <button
              onClick={() => {
                sound.playTap();
                onNavigate('lineup');
              }}
              className="home-pressable"
              style={floatBtnStyle}
            >
              <FloatExpIcon size={36} />
            </button>

            <button onClick={handleCheckIn} className="home-pressable" style={floatBtnStyle}>
              <FloatDailyIcon size={36} />
              <span className="outline-white" style={floatLabelStyle}>
                {checkedInToday ? '已领奖' : '每日奖励'}
              </span>
              {!checkedInToday && <span style={redDotStyle} />}
            </button>

            <button
              onClick={() => {
                sound.playTap();
                onNavigate('shop', { shopSubTab: 'items' });
              }}
              className="home-pressable"
              style={floatBtnStyle}
            >
              <FloatTradeIcon size={35} />
              <span className="outline-white" style={floatLabelStyle}>
                交易
              </span>
            </button>

            <button
              onClick={() => {
                sound.playTap();
                setModal('inherit');
              }}
              className="home-pressable"
              style={floatBtnStyle}
            >
              <FloatInheritIcon size={35} />
              <span className="outline-white" style={floatLabelStyle}>
                继承
              </span>
            </button>

            <button
              onClick={() => {
                sound.playTap();
                setModal('activity');
              }}
              className="home-pressable"
              style={floatBtnStyle}
            >
              <FloatEventIcon size={38} />
              <span className="outline-white" style={floatLabelStyle}>
                活动
              </span>
              <span style={redDotStyle} />
            </button>
          </div>
        </div>

        {/* Compact 4-Landmark Switcher Strip ("宅 | 界碑 | 秘宝 | 武馆") */}
        <div
          style={{
            position: 'absolute',
            top: 52,
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 7,
          }}
        >
          <div className="station-pill-bar">
            {STATION_META.map((st) => (
              <button
                key={st.id}
                type="button"
                onClick={() => {
                  sound.playTap();
                  rotateStationToFront(st.baseAngle);
                }}
                className={`station-pill ${activeStationId === st.id ? 'is-active' : ''}`}
              >
                {st.shortLabel}
              </button>
            ))}
          </div>
        </div>

        {/* Left Edge Vertical Column */}
        <div
          style={{
            position: 'absolute',
            top: 52,
            left: 6,
            display: 'flex',
            flexDirection: 'column',
            gap: 6,
            zIndex: 7,
          }}
        >
          <button onClick={() => setModal('activity')} className="home-pressable" style={floatBtnStyle}>
            <FloatChestIcon size={38} />
            <span style={redDotStyle} />
          </button>

          <button onClick={() => setModal('codex')} className="home-pressable" style={floatBtnStyle}>
            <FloatSuperNinjaIcon size={38} />
            <span style={redDotStyle} />
          </button>

          <button onClick={handleAdWelfare} className="home-pressable" style={floatBtnStyle}>
            <FloatWheelIcon size={38} />
            <span style={redDotStyle} />
          </button>
        </div>

        {/* Right Edge Vertical Column */}
        <div
          style={{
            position: 'absolute',
            top: 50,
            right: 6,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 6,
            zIndex: 7,
          }}
        >
          <button onClick={() => setModal('sevenDay')} className="home-pressable" style={floatBtnStyle}>
            <FloatSevenDayIcon size={36} />
            <span className="outline-white" style={floatLabelStyle}>
              七日目标
            </span>
          </button>

          {/* Framed Captain Portrait + "领取" */}
          <button
            onClick={() => onNavigate('bag')}
            className="home-pressable"
            style={{ ...floatBtnStyle, marginTop: 1 }}
          >
            <div
              style={{
                width: 40,
                height: 38,
                borderRadius: 6,
                overflow: 'hidden',
                border: '2px solid #f59e0b',
                background: '#1e1b4b',
                boxShadow: '0 2px 6px rgba(0,0,0,0.65)',
              }}
            >
              {!brokenCardImgs[`claim_${captainTpl.id}`] ? (
                <img
                  src={captainTpl.portrait}
                  alt={captainTpl.name}
                  onError={() =>
                    setBrokenCardImgs((prev) => ({ ...prev, [`claim_${captainTpl.id}`]: true }))
                  }
                  style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                />
              ) : (
                <NinjaPortrait template={captainTpl} size="xs" />
              )}
            </div>
            <div
              style={{
                marginTop: -6,
                background: 'linear-gradient(180deg, #dc2626, #7f1d1d)',
                border: '1px solid #fbbf24',
                borderRadius: 4,
                padding: '0px 7px',
                boxShadow: '0 2px 4px rgba(0,0,0,0.6)',
              }}
            >
              <span className="outline-white" style={{ fontSize: 10, fontWeight: 900 }}>
                领取
              </span>
            </div>
            {totalFragmentsReady > 0 && <span style={redDotStyle} />}
          </button>
        </div>

        {/* Left / Right Subtle Turntable Rotation Nudge Buttons */}
        <button
          onClick={() => {
            sound.playTap();
            animateRingTo(Math.round(ringAngleRef.current / 90) * 90 + 90);
          }}
          aria-label="向右旋转转盘"
          className="home-pressable"
          style={{ ...ringNudgeBtnStyle, left: 6, zIndex: 7 }}
        >
          ‹
        </button>
        <button
          onClick={() => {
            sound.playTap();
            animateRingTo(Math.round(ringAngleRef.current / 90) * 90 - 90);
          }}
          aria-label="向左旋转转盘"
          className="home-pressable"
          style={{ ...ringNudgeBtnStyle, right: 6, zIndex: 7 }}
        >
          ›
        </button>

        {/* 360° Orbiting Ring Stations: Top-Center Crown + Left & Right Oval Flanks */}
        {STATION_META.map((station) => {
          const deg = station.baseAngle + ringAngle;
          const rad = (deg * Math.PI) / 180;
          const depth = Math.cos(rad);
          const x = Math.sin(rad) * 130;
          const bottom = 74 + depth * 78;
          const scale = depth >= 0 ? 0.82 + depth * 0.2 : Math.max(0.55, 0.82 + depth * 0.4);
          const opacity = depth >= -0.05 ? 1 : Math.max(0, 1 + (depth + 0.05) * 2.4);
          const zIndex = Math.round(6 - depth * 1.2);
          const isFront = depth >= 0.85;
          const tapMode = activeTapFx?.id === station.id ? activeTapFx.mode : null;

          if (opacity <= 0.01) return null;

          return (
            <div
              key={station.id}
              style={{
                position: 'absolute',
                left: `calc(50% + ${x.toFixed(1)}px)`,
                bottom: Number(bottom.toFixed(1)),
                transform: `translateX(-50%) scale(${scale.toFixed(3)})`,
                transformOrigin: 'bottom center',
                opacity: Number(opacity.toFixed(3)),
                zIndex,
                pointerEvents: depth > -0.15 ? 'auto' : 'none',
                filter: isFront ? 'none' : 'brightness(0.92)',
              }}
            >
              {isFront && (
                <div
                  className="station-front-aura"
                  style={{
                    background: `radial-gradient(ellipse at center, ${station.glowColor} 0%, transparent 72%)`,
                  }}
                />
              )}

              <button
                onClick={(e) => handleStationClick(station, depth, e)}
                aria-label={station.title}
                className={`station-btn ${tapMode === 'press' ? 'is-pressed' : ''} ${
                  tapMode === 'activate' ? 'is-activating' : ''
                }`}
              >
                {station.id === 'mansion' && <HomeMansionSvg width={station.width} />}
                {station.id === 'stele' && <HomeBoundarySteleSvg width={station.width} />}
                {station.id === 'relic' && <HomeRelicAltarSvg width={station.width} />}
                {station.id === 'dojo' && <HomeDojoSvg width={station.width} />}
              </button>

              {isFront && (
                <div
                  style={{
                    position: 'absolute',
                    left: '50%',
                    bottom: -6,
                    transform: 'translateX(-50%)',
                    padding: '1px 9px',
                    borderRadius: 999,
                    background: 'rgba(24, 12, 6, 0.9)',
                    border: `1px solid ${station.accentColor}`,
                    boxShadow: '0 2px 6px rgba(0,0,0,0.6)',
                    whiteSpace: 'nowrap',
                    pointerEvents: 'none',
                    zIndex: 8,
                  }}
                >
                  <span className="outline-gold" style={{ fontSize: 10, fontWeight: 900 }}>
                    {station.title} · 点击进入
                  </span>
                </div>
              )}
            </div>
          );
        })}

        {/* Expanding Golden Tap Ripple Feedback */}
        {tapRipple && (
          <div
            key={tapRipple.key}
            className="tap-ripple-ring"
            style={{ left: tapRipple.x, top: tapRipple.y }}
          />
        )}

        {/* Center Stone Disc Emblem: Big Shinobi Village Crest ("火") */}
        <div
          style={{
            position: 'absolute',
            left: '50%',
            bottom: 54,
            transform: 'translateX(-50%)',
            zIndex: 5,
          }}
        >
          <button
            onClick={(e) => {
              sound.playTap();
              spawnStageRipple(e);
              onNavigate('war');
            }}
            aria-label={village ? `${village.name}徽记` : '选择忍村'}
            className="portal-btn-textured"
            style={{
              background: 'transparent',
              border: 'none',
              padding: 0,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
            }}
          >
            <PlazaVillageSealSvg
              kanji={village?.kanji ?? '火'}
              color={village?.color ?? '#ef4444'}
              size={88}
            />
            <span
              className="outline-gold"
              style={{ fontSize: 10.5, fontWeight: 900, lineHeight: 1.05, marginTop: -6 }}
            >
              忍村 · 国战
            </span>
          </button>
        </div>

        {/* 4. Horizontal 8-Icon Sub-Feature Strip */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 0,
            height: 44,
            background: 'linear-gradient(180deg, rgba(44, 24, 12, 0.88) 0%, rgba(20, 10, 5, 0.94) 100%)',
            borderTop: '1.5px solid #c09349',
            display: 'flex',
            alignItems: 'center',
            padding: '0 2px',
            zIndex: 8,
          }}
        >
          <span className="outline-gold" style={{ fontSize: 14, fontWeight: 900, padding: '0 2px', flexShrink: 0 }}>
            ‹
          </span>
          <div
            style={{
              flex: 1,
              minWidth: 0,
              display: 'grid',
              gridTemplateColumns: 'repeat(8, 1fr)',
              alignItems: 'center',
            }}
          >
            {SUB_STRIP_ITEMS.map((item) => (
              <button
                key={item.key}
                onClick={() => handleSubStripClick(item.key)}
                className="home-pressable"
                style={{
                  background: 'transparent',
                  border: 'none',
                  padding: '1px 0',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 0,
                }}
              >
                <SubStripIcon kind={item.key} size={24} />
                <span className="outline-white" style={{ fontSize: 9.5, fontWeight: 800, lineHeight: 1.05 }}>
                  {item.label}
                </span>
              </button>
            ))}
          </div>
          <span className="outline-gold" style={{ fontSize: 14, fontWeight: 900, padding: '0 2px', flexShrink: 0 }}>
            ›
          </span>
        </div>
      </div>

      {/* ==================== Modals ==================== */}

      {/* Codex Modal ("超忍" / "忍书") */}
      {modal === 'codex' && (
        <div className="modal-backdrop" onClick={() => setModal(null)}>
          <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
            <div style={modalHeaderStyle}>
              <strong style={{ fontSize: 15, color: '#fef3c7' }}>
                超忍图鉴（{state.codexUnlocked.length}/{NINJAS.length}）
              </strong>
              <button className="btn-ghost" onClick={() => setModal(null)}>关闭</button>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
              {NINJAS.map((tpl) => {
                const unlocked = state.codexUnlocked.includes(tpl.id);
                return (
                  <div
                    key={tpl.id}
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: 4,
                      opacity: unlocked ? 1 : 0.48,
                      filter: unlocked ? 'none' : 'grayscale(0.75)',
                    }}
                  >
                    <NinjaPortrait template={tpl} size="sm" showName />
                    <span style={{ fontSize: 10, color: unlocked ? '#fbbf24' : '#64748b' }}>
                      {unlocked ? '已收录' : '未获得'}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* War Feed & Raid Logs Modal ("情报") */}
      {modal === 'feed' && (
        <div className="modal-backdrop" onClick={() => setModal(null)}>
          <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
            <div style={modalHeaderStyle}>
              <strong style={{ fontSize: 15, color: '#fef3c7' }}>忍界情报 · 战报总览</strong>
              <button className="btn-ghost" onClick={() => setModal(null)}>关闭</button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ fontSize: 12, fontWeight: 800, color: '#fbbf24' }}>五大忍村前线战报</div>
              {state.warFeed.map((entry) => (
                <div key={entry.id} className="panel-card" style={{ fontSize: 11.5, color: '#e2e8f0' }}>
                  {entry.text}
                </div>
              ))}
              <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
                <button
                  className="btn-primary"
                  style={{ flex: 1, fontSize: 12 }}
                  onClick={() => {
                    setModal(null);
                    onNavigate('war');
                  }}
                >
                  前往国战前线
                </button>
                <button
                  className="btn-gold"
                  style={{ flex: 1, fontSize: 12 }}
                  onClick={() => {
                    setModal(null);
                    onNavigate('treasure', { treasureSubTab: 'snatch' });
                  }}
                >
                  前往夺宝护宝
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Activity & Welfare Hub Modal ("活动" / "宝箱") */}
      {modal === 'activity' && (
        <div className="modal-backdrop" onClick={() => setModal(null)}>
          <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
            <div style={modalHeaderStyle}>
              <strong style={{ fontSize: 15, color: '#fef3c7' }}>忍界福利活动中心</strong>
              <button className="btn-ghost" onClick={() => setModal(null)}>关闭</button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
              <div className="panel-card" style={modalRowStyle}>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 800, color: '#4ade80' }}>每日签到补给</div>
                  <div style={{ fontSize: 11, color: '#cbd5e1' }}>元宝+220 · 银币+5000 · 兵粮丸+6 · 转生丹+2</div>
                </div>
                <button
                  className={checkedInToday ? 'btn-ghost' : 'btn-gold'}
                  style={{ fontSize: 11 }}
                  onClick={handleCheckIn}
                >
                  <CalendarCheck size={12} /> {checkedInToday ? '已领取' : '领取'}
                </button>
              </div>

              <div className="panel-card" style={modalRowStyle}>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 800, color: '#f472b6' }}>幸运转盘空投</div>
                  <div style={{ fontSize: 11, color: '#cbd5e1' }}>元宝+180 · 兵粮丸+8 · 精力+10</div>
                </div>
                <button className="btn-primary" style={{ fontSize: 11 }} onClick={handleAdWelfare}>
                  <Tv size={12} /> 抽奖
                </button>
              </div>

              <div className="panel-card-gold" style={modalRowStyle}>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 800, color: '#fde047' }}>怀旧极速体验包</div>
                  <div style={{ fontSize: 11, color: '#cbd5e1' }}>元宝+5000 · 银币+8万 · 兵粮丸+120 · 转生丹+25 · 招募令+3</div>
                </div>
                <button className="btn-gold" style={{ fontSize: 11 }} onClick={handleFastExperiencePack}>
                  <Rocket size={12} /> 一键领取
                </button>
              </div>

              {Object.entries(state.ninjaFragments).some(([tid, cnt]) => {
                const tpl = NINJA_MAP[tid];
                return tpl && cnt >= tpl.fragmentsNeeded;
              }) && (
                <div className="panel-card">
                  <div style={{ fontSize: 12, fontWeight: 800, color: '#fbbf24', marginBottom: 6 }}>
                    可合成忍者碎片
                  </div>
                  {Object.entries(state.ninjaFragments)
                    .filter(([tid, cnt]) => {
                      const tpl = NINJA_MAP[tid];
                      return tpl && cnt >= tpl.fragmentsNeeded;
                    })
                    .map(([tid, cnt]) => (
                      <div key={tid} style={{ ...modalRowStyle, marginTop: 4 }}>
                        <span style={{ fontSize: 12 }}>{NINJA_MAP[tid].name} ({cnt}/{NINJA_MAP[tid].fragmentsNeeded})</span>
                        <button className="btn-gold" style={{ fontSize: 11 }} onClick={() => handleSynthesize(tid)}>
                          合成
                        </button>
                      </div>
                    ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Seven-Day Goals Modal ("七日目标") */}
      {modal === 'sevenDay' && (
        <div className="modal-backdrop" onClick={() => setModal(null)}>
          <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
            <div style={modalHeaderStyle}>
              <strong style={{ fontSize: 15, color: '#fef3c7' }}>七日成长目标</strong>
              <button className="btn-ghost" onClick={() => setModal(null)}>关闭</button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div className="panel-card" style={modalRowStyle}>
                <div>
                  <div style={{ fontSize: 12.5, fontWeight: 800 }}>累计签到天数</div>
                  <div style={{ fontSize: 11, color: '#94a3b8' }}>当前已签到 {state.checkInCount} 天</div>
                </div>
                <Trophy size={18} color="#fbbf24" />
              </div>
              <div className="panel-card" style={modalRowStyle}>
                <div>
                  <div style={{ fontSize: 12.5, fontWeight: 800 }}>历练关卡星数</div>
                  <div style={{ fontSize: 11, color: '#94a3b8' }}>已获得 {totalStageStars} 颗通关星级</div>
                </div>
                <button
                  className="btn-primary"
                  style={{ fontSize: 11 }}
                  onClick={() => {
                    setModal(null);
                    onNavigate('campaign');
                  }}
                >
                  去闯关
                </button>
              </div>
              <div className="panel-card" style={modalRowStyle}>
                <div>
                  <div style={{ fontSize: 12.5, fontWeight: 800 }}>图鉴收录与招募</div>
                  <div style={{ fontSize: 11, color: '#94a3b8' }}>
                    已解锁 {state.codexUnlocked.length}/{NINJAS.length} 名忍者 · 累计招募 {state.totalPulls} 次
                  </div>
                </div>
                <button
                  className="btn-gold"
                  style={{ fontSize: 11 }}
                  onClick={() => {
                    setModal(null);
                    onNavigate('shop', { shopSubTab: 'gacha' });
                  }}
                >
                  去招募
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Mansion Overview Modal ("宅") */}
      {modal === 'mansion' && (
        <div className="modal-backdrop" onClick={() => setModal(null)}>
          <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
            <div style={modalHeaderStyle}>
              <strong style={{ fontSize: 15, color: '#fef3c7' }}>忍宅总览 · 统帅府</strong>
              <button className="btn-ghost" onClick={() => setModal(null)}>关闭</button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
              <div className="panel-card-gold" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontSize: 12, color: '#fde68a' }}>
                    {village ? `${village.name} · ${rank.title}` : '未加入忍村（可前往国战选村）'}
                  </div>
                  <div style={{ fontSize: 18, fontWeight: 900, color: '#fbbf24' }}>
                    全阵战力：{teamPower.toLocaleString()}
                  </div>
                </div>
                <ShieldCheck size={24} color={shieldActive ? '#4ade80' : '#94a3b8'} />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6, fontSize: 11 }}>
                <div style={statBoxStyle}>
                  <PillIcon size={24} />
                  <span style={{ color: '#94a3b8', fontSize: 10 }}>兵粮丸</span>
                  <strong style={{ color: '#4ade80', fontSize: 13 }}>{state.pills}</strong>
                </div>
                <div style={statBoxStyle}>
                  <DanIcon size={24} />
                  <span style={{ color: '#94a3b8', fontSize: 10 }}>转生丹</span>
                  <strong style={{ color: '#fb923c', fontSize: 13 }}>{state.reincarnationDan}</strong>
                </div>
                <div style={statBoxStyle}>
                  <PeaceShieldIcon size={24} />
                  <span style={{ color: '#94a3b8', fontSize: 10 }}>免战牌</span>
                  <strong style={{ color: '#38bdf8', fontSize: 13 }}>{state.peaceShieldCount}</strong>
                </div>
                <div style={statBoxStyle}>
                  <RecruitTokenIcon size={24} />
                  <span style={{ color: '#94a3b8', fontSize: 10 }}>招募令</span>
                  <strong style={{ color: '#fde047', fontSize: 13 }}>{state.recruitTokens}</strong>
                </div>
              </div>

              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  className="btn-primary"
                  style={{ flex: 1, fontSize: 12 }}
                  onClick={() => {
                    setModal(null);
                    onNavigate('lineup');
                  }}
                >
                  整备队伍
                </button>
                <button
                  className="btn-gold"
                  style={{ flex: 1, fontSize: 12 }}
                  onClick={() => {
                    setModal(null);
                    onNavigate('shop', { shopSubTab: 'gacha' });
                  }}
                >
                  <Sparkles size={13} /> 招募忍者
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Boundary Stele Modal ("界碑") */}
      {modal === 'stele' && (
        <div className="modal-backdrop" onClick={() => setModal(null)}>
          <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
            <div style={modalHeaderStyle}>
              <strong style={{ fontSize: 15, color: '#fef3c7' }}>忍界碑 · 传说碑铭</strong>
              <button className="btn-ghost" onClick={() => setModal(null)}>关闭</button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
              <div className="panel-card-gold" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontSize: 12, color: '#fde68a' }}>
                    当前称号：{village ? `${village.name} · ${rank.title}` : '自由忍者 · 旅人'}
                  </div>
                  <div style={{ fontSize: 18, fontWeight: 900, color: '#fbbf24' }}>
                    碑铭战力：{teamPower.toLocaleString()}
                  </div>
                </div>
                <Award size={26} color="#fbbf24" />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6, fontSize: 11 }}>
                <div style={statBoxStyle}>
                  <span style={{ color: '#94a3b8', fontSize: 10 }}>竞技排名</span>
                  <strong style={{ color: '#fde047', fontSize: 14 }}>第 {state.arenaRank} 名</strong>
                </div>
                <div style={statBoxStyle}>
                  <span style={{ color: '#94a3b8', fontSize: 10 }}>历练星数</span>
                  <strong style={{ color: '#4ade80', fontSize: 14 }}>{totalStageStars} ★</strong>
                </div>
                <div style={statBoxStyle}>
                  <span style={{ color: '#94a3b8', fontSize: 10 }}>图鉴收录</span>
                  <strong style={{ color: '#38bdf8', fontSize: 14 }}>
                    {state.codexUnlocked.length}/{NINJAS.length}
                  </strong>
                </div>
              </div>

              <div className="panel-card" style={{ fontSize: 11.5, color: '#cbd5e1', lineHeight: 1.5 }}>
                忍界碑铭刻着全服强者的荣耀印记。提升阵型战力、冲击竞技榜首与争夺五大忍村城池，可将你的忍名永远镌刻于界碑之巅！
              </div>

              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  className="btn-primary"
                  style={{ flex: 1, fontSize: 12 }}
                  onClick={() => {
                    setModal(null);
                    onNavigate('treasure', { treasureSubTab: 'arena' });
                  }}
                >
                  前往竞技排行
                </button>
                <button
                  className="btn-gold"
                  style={{ flex: 1, fontSize: 12 }}
                  onClick={() => {
                    setModal(null);
                    onNavigate('war');
                  }}
                >
                  前往忍村国战
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Inherit / Save & Fast Test Modal ("继承") */}
      {modal === 'inherit' && (
        <div className="modal-backdrop" onClick={() => setModal(null)}>
          <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
            <div style={modalHeaderStyle}>
              <strong style={{ fontSize: 15, color: '#fef3c7' }}>忍术继承 · 存档与试玩通道</strong>
              <button className="btn-ghost" onClick={() => setModal(null)}>关闭</button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div className="panel-card" style={{ fontSize: 12, color: '#cbd5e1', lineHeight: 1.55 }}>
                可通过【极速体验包】一键获取大量元宝、银币、兵粮丸、转生丹与招募令，体验十连抽卡、激活羁绊与 50 级转生突破。
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="btn-gold" style={{ flex: 1.4, fontSize: 12 }} onClick={handleFastExperiencePack}>
                  <Rocket size={13} /> 领取极速体验包
                </button>
                <button
                  className="btn-ghost"
                  style={{ flex: 0.8, fontSize: 12 }}
                  onClick={() => {
                    setModal(null);
                    onResetSave();
                  }}
                >
                  <RotateCcw size={13} /> 重置存档
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const statRibbonItemStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 3,
  minWidth: 0,
};

const statRibbonTextStyle: React.CSSProperties = {
  fontSize: 10.5,
  fontWeight: 900,
  fontVariantNumeric: 'tabular-nums',
  whiteSpace: 'nowrap',
};

const scrollChevronBtnStyle: React.CSSProperties = {
  width: 16,
  height: 54,
  padding: 0,
  background: 'transparent',
  border: 'none',
  color: '#dc2626',
  fontSize: 22,
  fontWeight: 900,
  lineHeight: 1,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  flexShrink: 0,
  textShadow: '0 1px 0 #fef08a, 0 2px 3px rgba(0,0,0,0.45)',
};

const floatBtnStyle: React.CSSProperties = {
  position: 'relative',
  background: 'transparent',
  border: 'none',
  padding: 0,
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
};

const floatLabelStyle: React.CSSProperties = {
  fontSize: 10.5,
  fontWeight: 900,
  lineHeight: 1.05,
  marginTop: -2,
  whiteSpace: 'nowrap',
};

const redDotStyle: React.CSSProperties = {
  position: 'absolute',
  top: -1,
  right: -1,
  width: 9,
  height: 9,
  borderRadius: '50%',
  background: 'radial-gradient(circle at 30% 30%, #fca5a5, #dc2626 70%)',
  border: '1px solid #fff',
  boxShadow: '0 1px 4px rgba(0,0,0,0.75)',
};

const modalHeaderStyle: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  marginBottom: 10,
};

const modalRowStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 8,
};

const statBoxStyle: React.CSSProperties = {
  background: 'rgba(0,0,0,0.38)',
  border: '1px solid rgba(255,255,255,0.08)',
  borderRadius: 9,
  padding: '7px 4px',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: 2,
};

const ringNudgeBtnStyle: React.CSSProperties = {
  position: 'absolute',
  bottom: 186,
  width: 22,
  height: 28,
  borderRadius: 12,
  background: 'rgba(30, 16, 8, 0.56)',
  border: '1px solid rgba(254, 240, 138, 0.5)',
  color: '#fef08a',
  fontSize: 18,
  fontWeight: 900,
  lineHeight: 1,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  zIndex: 6,
  padding: 0,
  boxShadow: '0 2px 6px rgba(0,0,0,0.45)',
};
