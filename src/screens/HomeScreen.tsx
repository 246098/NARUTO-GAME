import React, { useState } from 'react';
import {
  Sparkles,
  BookOpen,
  Package,
  CalendarCheck,
  Tv,
  Rocket,
  RotateCcw,
  Swords,
  ShieldAlert,
} from 'lucide-react';
import { NINJAS, NINJA_MAP } from '../data/ninjas';
import { SKILLS } from '../data/skills';
import { GameState } from '../data/types';
import { computeNinjaStats, computeTeamCombatPower } from '../engine/stats';
import { synthesizeNinjaFromFragments } from '../engine/progression';
import { getTodayKey } from '../engine/nationalWar';
import { showRewardedAd } from '../platform/douyin';
import { NavTab } from '../components/BottomNav';
import { NinjaPortrait } from '../components/NinjaPortrait';
import { DanIcon, PeaceShieldIcon, PillIcon, RecruitTokenIcon } from '../components/GameIcons';

interface HomeScreenProps {
  state: GameState;
  setState: React.Dispatch<React.SetStateAction<GameState>>;
  onNavigate: (tab: NavTab) => void;
  onToast: (msg: string) => void;
  onResetSave: () => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  state,
  setState,
  onNavigate,
  onToast,
  onResetSave,
}) => {
  const [modal, setModal] = useState<'bag' | 'codex' | null>(null);

  const captainUid = state.lineup.find(Boolean);
  const captain = state.ninjas.find((n) => n.uid === captainUid) ?? state.ninjas[0];
  const captainTpl = captain ? NINJA_MAP[captain.templateId] : null;
  const captainStats = captain ? computeNinjaStats(captain, state) : null;
  const teamPower = computeTeamCombatPower(state);
  const today = getTodayKey();
  const checkedInToday = state.lastCheckInDay === today;

  const totalFragmentsReady = Object.entries(state.ninjaFragments).filter(([tid, cnt]) => {
    const tpl = NINJA_MAP[tid];
    return tpl && cnt >= tpl.fragmentsNeeded;
  }).length;

  const handleCheckIn = () => {
    if (checkedInToday) {
      onToast('今日已签到，明天再来领取忍界补给！');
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
    onToast('签到成功！元宝+220、银币+5000、兵粮丸+6、转生丹+2');
  };

  const handleAdWelfare = () => {
    showRewardedAd('忍界补给空投', '元宝 ×180 + 兵粮丸 ×8 + 精力 ×10', () => {
      setState((prev) => ({
        ...prev,
        yuanbao: prev.yuanbao + 180,
        pills: prev.pills + 8,
        energy: Math.min(prev.maxEnergy + 15, prev.energy + 10),
      }));
      onToast('空投领奖成功！元宝+180、兵粮丸+8、精力+10');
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

  const handleSynthesize = (templateId: string) => {
    const res = synthesizeNinjaFromFragments(state, templateId);
    if (res.error) {
      onToast(res.error);
      return;
    }
    setState(res.nextState);
    onToast(`成功合成【${NINJA_MAP[templateId].name}】！`);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {/* Live War Ticker */}
      <div
        onClick={() => onNavigate('war')}
        style={{
          background: 'linear-gradient(90deg, rgba(153,27,27,0.42), rgba(30,20,38,0.88))',
          border: '1px solid rgba(248, 113, 113, 0.45)',
          borderRadius: 10,
          padding: '6px 10px',
          fontSize: 11,
          color: '#fecaca',
          display: 'flex',
          alignItems: 'center',
          gap: 6,
          cursor: 'pointer',
        }}
      >
        <ShieldAlert size={14} color="#fbbf24" style={{ flexShrink: 0 }} />
        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontWeight: 700 }}>
          {state.warFeed[0]?.text ?? '五大忍村国战激战正酣，点击前往赚取功勋！'}
        </span>
      </div>

      {/* Captain Showcase with Illustrated Dusk Village Backdrop */}
      {captain && captainTpl && captainStats && (
        <div
          className="panel-card-gold"
          style={{
            position: 'relative',
            overflow: 'hidden',
            display: 'flex',
            gap: 12,
            alignItems: 'center',
            padding: 12,
            backgroundImage:
              'linear-gradient(95deg, rgba(16,12,24,0.88) 0%, rgba(16,12,24,0.55) 55%, rgba(16,12,24,0.82) 100%), url(/assets/bg/home_village_bg.svg)',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        >
          {/* Glowing Chakra Halo behind portrait */}
          <div
            aria-hidden
            style={{
              position: 'relative',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <div
              style={{
                position: 'absolute',
                width: 142,
                height: 142,
                borderRadius: '50%',
                background: 'radial-gradient(circle, rgba(245,158,11,0.34) 0%, transparent 70%)',
                pointerEvents: 'none',
              }}
            />
            <NinjaPortrait
              template={captainTpl}
              level={captain.level}
              reincarnation={captain.reincarnation}
              size="lg"
            />
          </div>

          <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 6, zIndex: 2 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
              <span
                style={{
                  fontSize: 10,
                  fontWeight: 900,
                  padding: '2px 6px',
                  borderRadius: 99,
                  background: 'rgba(220, 38, 38, 0.85)',
                  border: '1px solid rgba(254, 240, 138, 0.6)',
                  color: '#fef08a',
                }}
              >
                主阵统帅
              </span>
              <span style={{ fontSize: 10, color: '#fde68a', fontWeight: 700 }}>{captainTpl.title}</span>
            </div>

            <div style={{ fontSize: 17, fontWeight: 900, color: '#fff', textShadow: '0 2px 6px #000' }}>
              {captainTpl.name}
            </div>
            <div style={{ fontSize: 11, color: '#e2e8f0' }}>
              奥义：{SKILLS[captainTpl.skillId]?.name}（{Math.round(captainStats.triggerRate * 100)}%）
            </div>

            {/* Golden Scroll Power Plaque */}
            <div
              style={{
                background: 'linear-gradient(135deg, rgba(245,158,11,0.22), rgba(15,10,22,0.85))',
                borderRadius: 9,
                padding: '6px 9px',
                border: '1px solid rgba(254, 240, 138, 0.48)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'baseline',
              }}
            >
              <span style={{ fontSize: 10, color: '#fde68a', fontWeight: 700 }}>全阵战力</span>
              <span style={{ fontSize: 19, fontWeight: 900, color: '#fbbf24', textShadow: '0 1px 4px #000' }}>
                {teamPower.toLocaleString()}
              </span>
            </div>

            <div style={{ display: 'flex', gap: 6 }}>
              <button className="btn-primary" style={{ flex: 1, fontSize: 12 }} onClick={() => onNavigate('campaign')}>
                <Swords size={13} /> 出征历练
              </button>
              <button className="btn-gold" style={{ flex: 1, fontSize: 12 }} onClick={() => onNavigate('shop')}>
                <Sparkles size={13} /> 招募忍者
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Ornate Circular Medallion Quick Actions */}
      <div className="panel-card" style={{ padding: '10px 8px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6 }}>
          <button onClick={handleCheckIn} style={medallionBtnStyle}>
            <div
              style={{
                ...medallionCircleStyle,
                background: checkedInToday
                  ? 'linear-gradient(145deg, #334155, #1e293b)'
                  : 'linear-gradient(145deg, #059669, #065f46)',
              }}
            >
              <CalendarCheck size={19} color="#fff" />
            </div>
            <span>{checkedInToday ? '已签到' : '每日签到'}</span>
          </button>

          <button onClick={() => setModal('bag')} style={{ ...medallionBtnStyle, position: 'relative' }}>
            <div style={{ ...medallionCircleStyle, background: 'linear-gradient(145deg, #d97706, #92400e)' }}>
              <Package size={19} color="#fef3c7" />
            </div>
            <span>背包碎片</span>
            {totalFragmentsReady > 0 && <span style={dotBadgeStyle}>{totalFragmentsReady}</span>}
          </button>

          <button onClick={() => setModal('codex')} style={medallionBtnStyle}>
            <div style={{ ...medallionCircleStyle, background: 'linear-gradient(145deg, #0284c7, #1e3a8a)' }}>
              <BookOpen size={19} color="#e0f2fe" />
            </div>
            <span>忍者图鉴</span>
          </button>

          <button onClick={handleAdWelfare} style={medallionBtnStyle}>
            <div style={{ ...medallionCircleStyle, background: 'linear-gradient(145deg, #db2777, #831843)' }}>
              <Tv size={19} color="#fce7f3" />
            </div>
            <span>激励空投</span>
          </button>
        </div>
      </div>

      {/* Illustrated Inventory & Progression Overview */}
      <div className="panel-card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: 13, fontWeight: 900, color: '#fef3c7' }}>行囊密宝</span>
          <span style={{ fontSize: 11, color: '#fbbf24', fontWeight: 700 }}>
            图鉴收录 {state.codexUnlocked.length}/{NINJAS.length}
          </span>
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
      </div>

      {/* Fast Test & Reset */}
      <div className="panel-card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <div style={{ fontSize: 12, fontWeight: 800, color: '#fde68a' }}>怀旧试玩便捷通道</div>
        <div style={{ fontSize: 11, color: '#cbd5e1', lineHeight: 1.5 }}>
          一键补充资源可快速体验十连招募、激活多组羁绊与冲击 50 级转生；如需替换自定义立绘，放进{' '}
          <code>public/assets/cards/</code> 即可自动加载。
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn-gold" style={{ flex: 1.4, fontSize: 12 }} onClick={handleFastExperiencePack}>
            <Rocket size={13} /> 领取极速体验包
          </button>
          <button className="btn-ghost" style={{ flex: 0.8, fontSize: 12 }} onClick={onResetSave}>
            <RotateCcw size={13} /> 重置存档
          </button>
        </div>
      </div>

      {/* Bag / Fragment Synthesis Modal */}
      {modal === 'bag' && (
        <div className="modal-backdrop" onClick={() => setModal(null)}>
          <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <strong style={{ fontSize: 15, color: '#fef3c7' }}>忍者碎片合成</strong>
              <button className="btn-ghost" onClick={() => setModal(null)}>关闭</button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {Object.entries(state.ninjaFragments).filter(([, c]) => c > 0).length === 0 ? (
                <div style={{ textAlign: 'center', padding: 24, color: '#94a3b8', fontSize: 12 }}>
                  暂无忍者碎片，可通过【万里挑一】重复抽卡、历练BOSS或国战功勋商店获取！
                </div>
              ) : (
                Object.entries(state.ninjaFragments)
                  .filter(([, c]) => c > 0)
                  .map(([tid, count]) => {
                    const tpl = NINJA_MAP[tid];
                    if (!tpl) return null;
                    const ready = count >= tpl.fragmentsNeeded;
                    return (
                      <div
                        key={tid}
                        className="panel-card"
                        style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <NinjaPortrait template={tpl} size="xs" />
                          <div>
                            <div style={{ fontSize: 13, fontWeight: 700 }}>{tpl.name}</div>
                            <div style={{ fontSize: 11, color: ready ? '#4ade80' : '#94a3b8' }}>
                              碎片进度：{count} / {tpl.fragmentsNeeded}
                            </div>
                          </div>
                        </div>
                        <button
                          className={ready ? 'btn-gold' : 'btn-ghost'}
                          disabled={!ready}
                          onClick={() => handleSynthesize(tid)}
                        >
                          {ready ? '立即合成' : '碎片不足'}
                        </button>
                      </div>
                    );
                  })
              )}
            </div>
          </div>
        </div>
      )}

      {/* Codex Modal */}
      {modal === 'codex' && (
        <div className="modal-backdrop" onClick={() => setModal(null)}>
          <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <strong style={{ fontSize: 15, color: '#fef3c7' }}>
                忍界图鉴（{state.codexUnlocked.length}/{NINJAS.length}）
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
    </div>
  );
};

const medallionBtnStyle: React.CSSProperties = {
  background: 'transparent',
  border: 'none',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 5,
  fontSize: 11,
  fontWeight: 800,
  color: '#f8fafc',
  cursor: 'pointer',
  padding: 2,
};

const medallionCircleStyle: React.CSSProperties = {
  width: 44,
  height: 44,
  borderRadius: '50%',
  border: '1.5px solid rgba(254, 240, 138, 0.65)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  boxShadow: '0 4px 12px rgba(0, 0, 0, 0.5), inset 0 2px 4px rgba(255,255,255,0.28)',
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

const dotBadgeStyle: React.CSSProperties = {
  position: 'absolute',
  top: 0,
  right: 10,
  background: '#ef4444',
  color: '#fff',
  borderRadius: '999px',
  fontSize: 9,
  fontWeight: 900,
  padding: '1px 5px',
  border: '1px solid #fef08a',
};
