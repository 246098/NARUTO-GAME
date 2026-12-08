import React, { useMemo, useRef, useState } from 'react';
import { Rocket, RotateCcw, ShieldCheck, Sparkles, CalendarCheck, Tv, Trophy, Award, Volume2, VolumeX } from 'lucide-react';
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
  HomeLeftEdgeMonument,
  HomeMansionSvg,
  HomeRightEdgeArena,
  PlazaVillageSealSvg,
  PortalArenaIcon,
  PortalOrgIcon,
  PortalStageIcon,
  PortalTreasureIcon,
  PortalWarIcon,
  SubStripIcon,
  SubStripKey,
} from '../components/ClassicHomeIcons';
import { SCENE_ASSETS, SUB_STRIP_BG_ASSET } from '../data/homeAssets';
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
  const [tapRipple, setTapRipple] = useState<{ x: number; y: number; key: number } | null>(null);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const rippleTimerRef = useRef<number | null>(null);

  const spawnStageRipple = (e?: React.MouseEvent<HTMLElement>) => {
    const stageEl = stageRef.current;
    if (!stageEl) return;
    const sRect = stageEl.getBoundingClientRect();
    let rx = sRect.width / 2;
    let ry = sRect.height * 0.56;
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

  const handleToggleMute = () => {
    setState((prev) => ({ ...prev, muted: !prev.muted }));
  };

  const visibleSlots = [0, 1, 2, 3, 4].map((offset) => {
    const realIdx = offset + scrollOffset;
    const uid = state.lineup[realIdx] ?? null;
    const ninja = uid ? ninjaByUid[uid] : undefined;
    const tpl = ninja ? NINJA_MAP[ninja.templateId] : undefined;
    return { realIdx, ninja, tpl };
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', minHeight: 0 }}>
      {/* 1. Unified Parchment Combat Stat Ribbon (3 dark recessed pills) */}
      <div
        style={{
          height: 24,
          flexShrink: 0,
          background: 'linear-gradient(180deg, #cda97b 0%, #be9667 100%)',
          borderBottom: '2px solid #2b3f16',
          padding: '0 8px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 6,
        }}
      >
        <div style={statPillWrapStyle}>
          <div style={statPillIconWrapStyle}>
            <ClassicSwordStatIcon size={17} />
          </div>
          <div style={statPillBoxStyle}>
            <span className="outline-white" style={statRibbonTextStyle}>
              {Math.round(teamAtk * 0.96).toLocaleString()}-{Math.round(teamAtk * 1.04).toLocaleString()}
            </span>
          </div>
        </div>

        <div style={statPillWrapStyle}>
          <div style={statPillIconWrapStyle}>
            <ClassicShieldStatIcon size={17} />
          </div>
          <div style={statPillBoxStyle}>
            <span className="outline-white" style={statRibbonTextStyle}>
              {Math.round(teamDef * 0.96).toLocaleString()}-{Math.round(teamDef * 1.04).toLocaleString()}
            </span>
          </div>
        </div>

        <div style={{ ...statPillWrapStyle, flex: 0.72 }}>
          <div style={statPillIconWrapStyle}>
            <ClassicMedalStatIcon size={17} />
          </div>
          <div style={statPillBoxStyle}>
            <span className="outline-white" style={statRibbonTextStyle}>
              {teamPower.toLocaleString()}
            </span>
          </div>
        </div>
      </div>

      {/* 2. Horizontal 5-Slot Ninja Lineup Bamboo Scroll */}
      <div
        style={{
          flexShrink: 0,
          display: 'flex',
          alignItems: 'stretch',
          background: 'linear-gradient(180deg, #324a18 0%, #1c2c0c 100%)',
          borderBottom: '2.5px solid #1e160c',
          padding: '2px 0',
          boxShadow: '0 3px 10px rgba(0,0,0,0.45)',
          zIndex: 12,
        }}
      >
        <div className="scroll-roller-left" />

        <div
          style={{
            position: 'relative',
            flex: 1,
            minWidth: 0,
            background: 'linear-gradient(180deg, #f8edd5 0%, #e7d1a3 100%)',
            borderTop: '2px solid #2b2312',
            borderBottom: '2px solid #2b2312',
            padding: '4px 12px',
            display: 'flex',
            alignItems: 'center',
          }}
        >
          <button
            onClick={() => setScrollOffset(0)}
            aria-label="查看前五位上阵忍者"
            className="home-pressable"
            style={{
              ...scrollChevronBtnStyle,
              left: -3,
              opacity: scrollOffset === 0 ? 0.55 : 1,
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
              gap: 4,
            }}
          >
            {visibleSlots.map(({ realIdx, ninja, tpl }) => {
              const showFallback = !tpl || brokenCardImgs[tpl.id];
              return (
                <button
                  key={realIdx}
                  onClick={() => onNavigate('lineup', { lineupSlot: realIdx })}
                  className="home-pressable"
                  style={{
                    position: 'relative',
                    height: 75,
                    padding: 0,
                    borderRadius: 4,
                    overflow: 'hidden',
                    background: tpl ? '#181124' : 'linear-gradient(180deg, #d7b881, #b89154)',
                    border: tpl ? '2px solid #59160d' : '1.5px dashed #785027',
                    boxShadow: tpl
                      ? 'inset 0 0 0 1.5px #e6a844, 0 2px 5px rgba(0,0,0,0.45)'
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
                            objectPosition: '50% 20%',
                            transform: 'scale(1.26)',
                            transformOrigin: '50% 22%',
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
                          fontSize: ninja.reincarnation > 0 ? 14 : 11.5,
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
                          background: 'linear-gradient(180deg, transparent, rgba(12,6,4,0.88))',
                          padding: '7px 3px 1px',
                          textAlign: 'left',
                        }}
                      >
                        <span
                          className="outline-lv"
                          style={{ fontSize: 11, fontWeight: 900, lineHeight: 1 }}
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
              right: -3,
              opacity: scrollOffset === 1 ? 0.55 : 1,
            }}
          >
            ›
          </button>
        </div>

        <div className="scroll-roller-right" />
      </div>

      {/* 3. Full-Bleed Classic Village Stage (1:1 Static Scenic Composition) */}
      <div
        ref={stageRef}
        style={{
          position: 'relative',
          flex: 1,
          minHeight: 0,
          overflow: 'hidden',
          background: 'linear-gradient(180deg, #0091eb 0%, #24aeff 34%, #82d7ff 56%, #4c3b2e 64%)',
        }}
      >
        {/* Layer 0: Clean Azure Sky & Soft White Cloud Horizon */}
        <img
          src={SCENE_ASSETS.sky}
          alt=""
          aria-hidden
          draggable={false}
          style={{
            position: 'absolute',
            left: '50%',
            top: 0,
            width: '115%',
            height: '58%',
            objectFit: 'cover',
            objectPosition: '50% 60%',
            transform: 'translateX(-50%)',
            opacity: 0.72,
            pointerEvents: 'none',
            userSelect: 'none',
            zIndex: 0,
          }}
        />
        <div
          aria-hidden
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'linear-gradient(180deg, rgba(0, 145, 235, 0.55) 0%, rgba(28, 173, 255, 0.15) 30%, transparent 56%)',
            pointerEvents: 'none',
            zIndex: 0,
          }}
        />

        {/* Layer 1: Hokage Rock Monument Faces Centered in Sky Gap */}
        <img
          src={SCENE_ASSETS.farMountains}
          alt=""
          aria-hidden
          draggable={false}
          style={{
            position: 'absolute',
            left: '50%',
            bottom: '34%',
            width: '122%',
            height: 'auto',
            transform: 'translateX(-50%)',
            filter: 'saturate(0.88) brightness(0.98)',
            opacity: 0.92,
            pointerEvents: 'none',
            userSelect: 'none',
            zIndex: 1,
          }}
        />

        {/* Layer 2: Midground Village Rooftops & Cherry Blossoms Flanking Mansion */}
        <img
          src={SCENE_ASSETS.midVillage}
          alt=""
          aria-hidden
          draggable={false}
          style={{
            position: 'absolute',
            left: '50%',
            bottom: '30%',
            width: '120%',
            height: 'auto',
            transform: 'translateX(-50%)',
            pointerEvents: 'none',
            userSelect: 'none',
            zIndex: 2,
          }}
        />

        {/* Layer 3: Semicircular Dark-Stone Arena Plaza with Pale Sandstone Outer Curb */}
        <div
          aria-hidden
          style={{
            position: 'absolute',
            left: '-14%',
            right: '-14%',
            bottom: 0,
            height: '44%',
            borderRadius: '52% 52% 0 0 / 32% 32% 0 0',
            background:
              'radial-gradient(ellipse at 50% 62%, #6d5b4d 0%, #52443a 42%, #3a2f27 78%, #261e19 100%)',
            borderTop: '5px solid #d5c7ab',
            boxShadow: 'inset 0 6px 14px rgba(0,0,0,0.48), 0 -4px 12px rgba(0,0,0,0.35)',
            overflow: 'hidden',
            pointerEvents: 'none',
            zIndex: 3,
          }}
        >
          {/* Concentric stone lane rings + traditional swirl lines + crimson magic circle */}
          <svg
            viewBox="0 0 500 240"
            preserveAspectRatio="none"
            style={{ width: '100%', height: '100%', display: 'block' }}
          >
            {/* Outer lane ring */}
            <ellipse
              cx="250"
              cy="176"
              rx="236"
              ry="136"
              fill="none"
              stroke="#9a8976"
              strokeOpacity="0.45"
              strokeWidth="2.5"
            />
            <ellipse
              cx="250"
              cy="176"
              rx="192"
              ry="110"
              fill="none"
              stroke="#8c7a67"
              strokeOpacity="0.4"
              strokeWidth="1.8"
            />
            {/* Inner lane ring */}
            <ellipse
              cx="250"
              cy="178"
              rx="132"
              ry="76"
              fill="rgba(78, 56, 44, 0.35)"
              stroke="#a4927f"
              strokeOpacity="0.45"
              strokeWidth="2"
            />
            {/* Crimson glowing magic circle around central crest */}
            <ellipse
              cx="250"
              cy="182"
              rx="114"
              ry="65"
              fill="rgba(185, 28, 28, 0.14)"
              stroke="#ef4444"
              strokeOpacity="0.62"
              strokeWidth="2.5"
              strokeDasharray="18 8 6 8"
            />
            <ellipse
              cx="250"
              cy="182"
              rx="92"
              ry="52"
              fill="none"
              stroke="#f87171"
              strokeOpacity="0.5"
              strokeWidth="1.8"
            />
            {/* Decorative white-stone corner cloud curls */}
            <path
              d="M112 162C122 154 136 156 138 164C140 172 130 176 124 170"
              fill="none"
              stroke="#dfd4c3"
              strokeOpacity="0.45"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <path
              d="M388 162C378 154 364 156 362 164C360 172 370 176 376 170"
              fill="none"
              stroke="#dfd4c3"
              strokeOpacity="0.45"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          </svg>
        </div>

        {/* Mid-Foreground Left Cropped Stone Monument + Brazier */}
        <button
          onClick={(e) => {
            sound.playTap();
            spawnStageRipple(e);
            setModal('stele');
          }}
          aria-label="忍界碑"
          className="portal-btn-textured"
          style={{
            position: 'absolute',
            left: -8,
            bottom: '22.5%',
            zIndex: 4,
          }}
        >
          <HomeLeftEdgeMonument />
        </button>

        {/* Mid-Foreground Right Cropped Martial Pavilion ("跨" / "武") */}
        <button
          onClick={(e) => {
            sound.playTap();
            spawnStageRipple(e);
            onNavigate('treasure', { treasureSubTab: 'arena' });
          }}
          aria-label="跨服演武馆"
          className="portal-btn-textured"
          style={{
            position: 'absolute',
            right: -6,
            bottom: '23%',
            zIndex: 4,
          }}
        >
          <HomeRightEdgeArena />
        </button>

        {/* Center Background Mansion ("宅") with Blue Chakra Flame */}
        <button
          onClick={(e) => {
            sound.playTap();
            spawnStageRipple(e);
            setModal('mansion');
          }}
          aria-label="忍宅总览"
          className="portal-btn-textured"
          style={{
            position: 'absolute',
            left: '50%',
            bottom: '32%',
            transform: 'translateX(-50%)',
            zIndex: 4,
          }}
        >
          <HomeMansionSvg width={150} />
        </button>

        {/* ==================== Plaza 5 Portals + Center "火" Crest ==================== */}

        {/* Upper Arc Left: 夺宝 */}
        <button
          onClick={(e) => {
            sound.playTap();
            spawnStageRipple(e);
            onNavigate('treasure', { treasureSubTab: 'snatch' });
          }}
          className="portal-btn-textured"
          style={{
            ...portalContainerStyle,
            left: '27.5%',
            bottom: '24%',
            zIndex: 6,
          }}
        >
          <PortalTreasureIcon size={58} />
          <span className="portal-label-gold" style={{ fontSize: 16, lineHeight: 1, marginTop: -12 }}>
            夺宝
          </span>
        </button>

        {/* Upper Arc Center: 组织 */}
        <button
          onClick={(e) => {
            sound.playTap();
            spawnStageRipple(e);
            setModal('mansion');
          }}
          className="portal-btn-textured"
          style={{
            ...portalContainerStyle,
            left: '50%',
            bottom: '25.5%',
            zIndex: 6,
          }}
        >
          <PortalOrgIcon size={80} />
          <span className="portal-label-org" style={{ fontSize: 19, lineHeight: 1, marginTop: -15 }}>
            组织
          </span>
        </button>

        {/* Upper Arc Right: 国战 */}
        <button
          onClick={(e) => {
            sound.playTap();
            spawnStageRipple(e);
            onNavigate('war');
          }}
          className="portal-btn-textured"
          style={{
            ...portalContainerStyle,
            left: '72.5%',
            bottom: '24%',
            zIndex: 6,
          }}
        >
          <PortalWarIcon size={58} />
          <span className="portal-label-gold" style={{ fontSize: 16, lineHeight: 1, marginTop: -12 }}>
            国战
          </span>
        </button>

        {/* Lower Arc Left: 闯关 */}
        <button
          onClick={(e) => {
            sound.playTap();
            spawnStageRipple(e);
            onNavigate('campaign');
          }}
          className="portal-btn-textured"
          style={{
            ...portalContainerStyle,
            left: '15%',
            bottom: '13%',
            zIndex: 6,
          }}
        >
          <PortalStageIcon size={54} />
          <span className="portal-label-gold" style={{ fontSize: 15, lineHeight: 1, marginTop: -11 }}>
            闯关
          </span>
        </button>

        {/* Lower Arc Center: Big Shinobi Village Crest ("火") */}
        <button
          onClick={(e) => {
            sound.playTap();
            spawnStageRipple(e);
            onNavigate('war');
          }}
          aria-label={village ? `${village.name}徽记` : '选择忍村'}
          className="portal-btn-textured"
          style={{
            ...portalContainerStyle,
            left: '50%',
            bottom: '10%',
            zIndex: 5,
          }}
        >
          <PlazaVillageSealSvg
            kanji={village?.kanji ?? '火'}
            color={village?.color ?? '#ef4444'}
            size={88}
          />
        </button>

        {/* Lower Arc Right: 竞技 */}
        <button
          onClick={(e) => {
            sound.playTap();
            spawnStageRipple(e);
            onNavigate('treasure', { treasureSubTab: 'arena' });
          }}
          className="portal-btn-textured"
          style={{
            ...portalContainerStyle,
            left: '85%',
            bottom: '13%',
            zIndex: 6,
          }}
        >
          <PortalArenaIcon size={54} />
          <span className="portal-label-gold" style={{ fontSize: 15, lineHeight: 1, marginTop: -11 }}>
            竞技
          </span>
        </button>

        {/* ==================== Floating Sky Activity Icons ==================== */}

        {/* Top Row: Left Rank Scroll "榜" + Right-Center 5 Activity Tiles */}
        <div
          style={{
            position: 'absolute',
            top: 4,
            left: 6,
            right: 5,
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            zIndex: 7,
            pointerEvents: 'none',
          }}
        >
          {/* Top-Left: Rank Scroll "榜" */}
          <button
            onClick={() => {
              sound.playTap();
              onNavigate('treasure', { treasureSubTab: 'arena' });
            }}
            className="home-pressable"
            style={{ ...floatBtnStyle, pointerEvents: 'auto' }}
          >
            <FloatRankIcon size={46} />
          </button>

          {/* Top-Right 5 Icons: EXP, 每日奖励, 交易, 继承, 活动 */}
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 5, pointerEvents: 'auto' }}>
            <button
              onClick={() => {
                sound.playTap();
                onNavigate('lineup');
              }}
              className="home-pressable"
              style={floatBtnStyle}
            >
              <FloatExpIcon size={43} />
            </button>

            <button onClick={handleCheckIn} className="home-pressable" style={floatBtnStyle}>
              <FloatDailyIcon size={42} />
              <span className="float-label-orange" style={{ fontSize: 10.5, lineHeight: 1, marginTop: -7 }}>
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
              <FloatTradeIcon size={43} />
            </button>

            <button
              onClick={() => {
                sound.playTap();
                setModal('inherit');
              }}
              className="home-pressable"
              style={floatBtnStyle}
            >
              <FloatInheritIcon size={43} />
            </button>

            <button
              onClick={() => {
                sound.playTap();
                setModal('activity');
              }}
              className="home-pressable"
              style={floatBtnStyle}
            >
              <FloatEventIcon size={44} />
              <span className="float-label-orange" style={{ fontSize: 11.5, lineHeight: 1, marginTop: -8 }}>
                活动
              </span>
              <span style={redDotStyle} />
            </button>
          </div>
        </div>

        {/* Left Edge Vertical Column: Chest, 超忍, Wheel */}
        <div
          style={{
            position: 'absolute',
            top: 58,
            left: 6,
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
            zIndex: 7,
          }}
        >
          <button onClick={() => setModal('activity')} className="home-pressable" style={floatBtnStyle}>
            <FloatChestIcon size={44} />
            <span style={redDotStyle} />
          </button>

          <button onClick={() => setModal('codex')} className="home-pressable" style={floatBtnStyle}>
            <FloatSuperNinjaIcon size={44} />
            <span style={redDotStyle} />
          </button>

          <button onClick={handleAdWelfare} className="home-pressable" style={floatBtnStyle}>
            <FloatWheelIcon size={44} />
            <span style={redDotStyle} />
          </button>
        </div>

        {/* Right Edge Vertical Column: 七日目标 + Framed Captain "领取" */}
        <div
          style={{
            position: 'absolute',
            top: 56,
            right: 6,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 8,
            zIndex: 7,
          }}
        >
          <button onClick={() => setModal('sevenDay')} className="home-pressable" style={floatBtnStyle}>
            <FloatSevenDayIcon size={42} />
            <span className="outline-white" style={{ fontSize: 10.5, fontWeight: 900, lineHeight: 1, marginTop: -7 }}>
              七日目标
            </span>
          </button>

          {/* Framed Captain Portrait + inner bottom "领取" banner */}
          <button
            onClick={() => onNavigate('bag')}
            className="home-pressable"
            style={{ ...floatBtnStyle, marginTop: 2 }}
          >
            <div
              style={{
                position: 'relative',
                width: 46,
                height: 48,
                borderRadius: 6,
                overflow: 'hidden',
                border: '2px solid #f59e0b',
                outline: '1.5px solid #1e3a8a',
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
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    objectPosition: '50% 20%',
                    transform: 'scale(1.26)',
                    transformOrigin: '50% 22%',
                    display: 'block',
                  }}
                />
              ) : (
                <NinjaPortrait template={captainTpl} size="xs" />
              )}
              <div
                style={{
                  position: 'absolute',
                  left: 0,
                  right: 0,
                  bottom: 0,
                  background: 'linear-gradient(180deg, rgba(220,38,38,0.92), rgba(127,29,29,0.98))',
                  borderTop: '1px solid #fbbf24',
                  padding: '1px 0',
                  textAlign: 'center',
                }}
              >
                <span className="outline-gold" style={{ fontSize: 10.5, fontWeight: 900, lineHeight: 1 }}>
                  领取
                </span>
              </div>
            </div>
            {totalFragmentsReady > 0 && <span style={redDotStyle} />}
          </button>
        </div>

        {/* Expanding Golden Tap Ripple Feedback */}
        {tapRipple && (
          <div
            key={tapRipple.key}
            className="tap-ripple-ring"
            style={{ left: tapRipple.x, top: tapRipple.y }}
          />
        )}

        {/* 4. Horizontal 8-Icon Sub-Feature Strip */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 0,
            height: 50,
            backgroundColor: 'rgba(32, 18, 11, 0.88)',
            backgroundImage: `url(${SUB_STRIP_BG_ASSET})`,
            backgroundSize: '100% 100%',
            backgroundRepeat: 'no-repeat',
            display: 'flex',
            alignItems: 'center',
            padding: '0 2px',
            zIndex: 8,
          }}
        >
          <span className="outline-gold" style={{ fontSize: 13, fontWeight: 900, padding: '0 1px', flexShrink: 0 }}>
            ‹
          </span>
          <div
            style={{
              flex: 1,
              minWidth: 0,
              height: '100%',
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
                  position: 'relative',
                  height: '100%',
                  background: 'transparent',
                  border: 'none',
                  padding: 0,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                }}
              >
                <div
                  style={{
                    position: 'relative',
                    zIndex: 1,
                    marginTop: -6,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    pointerEvents: 'none',
                  }}
                >
                  <SubStripIcon kind={item.key} size={40} />
                </div>
                <span
                  className="sub-strip-label"
                  style={{
                    position: 'absolute',
                    bottom: 1,
                    left: 0,
                    right: 0,
                    textAlign: 'center',
                    zIndex: 2,
                    fontSize: 11.5,
                    lineHeight: 1.05,
                    pointerEvents: 'none',
                  }}
                >
                  {item.label}
                </span>
              </button>
            ))}
          </div>
          <span className="outline-gold" style={{ fontSize: 13, fontWeight: 900, padding: '0 1px', flexShrink: 0 }}>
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

      {/* Mansion & Org Overview Modal ("宅" / "组织") */}
      {modal === 'mansion' && (
        <div className="modal-backdrop" onClick={() => setModal(null)}>
          <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
            <div style={modalHeaderStyle}>
              <strong style={{ fontSize: 15, color: '#fef3c7' }}>忍宅总览 · 统帅府</strong>
              <div style={{ display: 'flex', gap: 6 }}>
                <button className="btn-ghost" onClick={handleToggleMute}>
                  {state.muted ? <VolumeX size={13} /> : <Volume2 size={13} />}
                  {state.muted ? '已静音' : '音效开'}
                </button>
                <button className="btn-ghost" onClick={() => setModal(null)}>关闭</button>
              </div>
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
              <div style={{ display: 'flex', gap: 6 }}>
                <button className="btn-ghost" onClick={handleToggleMute}>
                  {state.muted ? <VolumeX size={13} /> : <Volume2 size={13} />}
                  {state.muted ? '已静音' : '音效开'}
                </button>
                <button className="btn-ghost" onClick={() => setModal(null)}>关闭</button>
              </div>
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

const statPillWrapStyle: React.CSSProperties = {
  flex: 1,
  minWidth: 0,
  display: 'flex',
  alignItems: 'center',
};

const statPillIconWrapStyle: React.CSSProperties = {
  position: 'relative',
  zIndex: 2,
  marginRight: -7,
  flexShrink: 0,
  display: 'flex',
  alignItems: 'center',
};

const statPillBoxStyle: React.CSSProperties = {
  flex: 1,
  minWidth: 0,
  height: 16,
  background: 'linear-gradient(180deg, #4b2d18 0%, #2f1a0c 100%)',
  border: '1px solid #8f6739',
  borderRadius: 8,
  padding: '0 6px 0 10px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'flex-start',
  boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.75)',
};

const statRibbonTextStyle: React.CSSProperties = {
  fontSize: 10.5,
  fontWeight: 900,
  fontVariantNumeric: 'tabular-nums',
  whiteSpace: 'nowrap',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
};

const scrollChevronBtnStyle: React.CSSProperties = {
  position: 'absolute',
  top: '50%',
  transform: 'translateY(-50%)',
  width: 16,
  height: 54,
  padding: 0,
  background: 'transparent',
  border: 'none',
  color: '#dc2626',
  fontSize: 24,
  fontWeight: 900,
  lineHeight: 1,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  zIndex: 4,
  textShadow: '-1px -1px 0 #fffbeb, 1px 1px 0 #fffbeb, 0 2px 4px rgba(0,0,0,0.65)',
};

const portalContainerStyle: React.CSSProperties = {
  position: 'absolute',
  transform: 'translateX(-50%)',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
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
  background: 'rgba(15, 23, 42, 0.55)',
  border: '1px solid rgba(255,255,255,0.08)',
  borderRadius: 10,
  padding: '6px 4px',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: 2,
};
