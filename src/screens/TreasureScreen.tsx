import React, { useEffect, useMemo, useState } from 'react';
import { Shield, Swords, RefreshCw, Sparkles, Trophy, History } from 'lucide-react';
import { ARENA_LADDER_PRESETS } from '../data/nationalWar';
import { NINJA_MAP } from '../data/ninjas';
import { TREASURES } from '../data/treasures';
import { ArenaOpponent, BattleResult, GameState } from '../data/types';
import { buildEnemyCombatants, buildPlayerCombatants, simulateBattle } from '../engine/battle';
import { computeTeamCombatPower } from '../engine/stats';
import { grantPlayerExp } from '../engine/store';
import {
  SnatchTarget,
  activatePeaceShield,
  generateSnatchTargets,
  resolveTreasureSnatch,
  synthesizeTreasure,
} from '../engine/treasure';
import { BattleCanvas } from '../components/BattleCanvas';
import { NinjaPortrait } from '../components/NinjaPortrait';
import { PeaceShieldIcon, TreasureIcon, VillageCrestIcon } from '../components/GameIcons';

interface TreasureScreenProps {
  state: GameState;
  setState: React.Dispatch<React.SetStateAction<GameState>>;
  onToast: (msg: string) => void;
  initialSubTab?: 'snatch' | 'arena';
}

const FRAG_POSITIONS = [
  { label: '天之印', x: 50, y: 15 },
  { label: '火之印', x: 85, y: 50 },
  { label: '地之印', x: 50, y: 85 },
  { label: '风之印', x: 15, y: 50 },
];

export const TreasureScreen: React.FC<TreasureScreenProps> = ({
  state,
  setState,
  onToast,
  initialSubTab,
}) => {
  const [subTab, setSubTab] = useState<'snatch' | 'arena'>(initialSubTab ?? 'snatch');

  useEffect(() => {
    if (initialSubTab) {
      setSubTab(initialSubTab);
    }
  }, [initialSubTab]);
  const [selectedTreasureId, setSelectedTreasureId] = useState<string>(TREASURES[0].id);
  const [pickingFragIdx, setPickingFragIdx] = useState<number | null>(null);
  const [targets, setTargets] = useState<SnatchTarget[]>([]);
  const [activeBattle, setActiveBattle] = useState<{
    title: string;
    result: BattleResult;
    loot: string[];
  } | null>(null);

  const selectedTreasure = TREASURES.find((t) => t.id === selectedTreasureId) ?? TREASURES[0];
  const counts = state.treasureFragments[selectedTreasure.id] ?? [0, 0, 0, 0];
  const treasureLvl = state.synthesizedTreasures[selectedTreasure.id] ?? 0;
  const canSynth = counts.every((c) => c >= 1);

  const shieldActive = state.peaceShieldUntil > Date.now();
  const shieldRemainMin = Math.max(0, Math.ceil((state.peaceShieldUntil - Date.now()) / 60000));

  const teamPower = useMemo(() => computeTeamCombatPower(state), [state]);

  const openSnatchPicker = (fragIdx: number) => {
    setPickingFragIdx(fragIdx);
    setTargets(generateSnatchTargets(state, selectedTreasure.id));
  };

  const handleSnatch = (target: SnatchTarget) => {
    if (pickingFragIdx === null) return;
    const res = resolveTreasureSnatch(state, selectedTreasure.id, pickingFragIdx, target);
    if (res.error) {
      onToast(res.error);
      return;
    }
    const nextWithExp = grantPlayerExp(res.nextState, res.battle.victory ? 45 : 15);
    setState(nextWithExp);
    setPickingFragIdx(null);

    const loot: string[] = [res.battle.victory ? '银币 +650' : '银币 +200'];
    if (res.fragmentWon) {
      loot.push(`成功抢到【${selectedTreasure.name}·${FRAG_POSITIONS[pickingFragIdx].label}】！`);
    } else if (res.battle.victory) {
      loot.push('战斗胜利但对方未掉落碎片（可再次抢夺）');
    }

    setActiveBattle({
      title: `夺宝切磋 · ${target.name}`,
      result: res.battle,
      loot,
    });
  };

  const handleSynthesize = () => {
    const res = synthesizeTreasure(state, selectedTreasure.id);
    if (res.error) {
      onToast(res.error);
      return;
    }
    setState(res.nextState);
    onToast(`合成成功！【${selectedTreasure.name}】升至 ${treasureLvl + 1} 级，全队永久生效！`);
  };

  const handleActivateShield = () => {
    const res = activatePeaceShield(state, true);
    if (res.error) {
      onToast(res.error);
      return;
    }
    setState(res.nextState);
    onToast('已开启 4 小时免战牌，期间碎片不会被其他玩家掠夺！');
  };

  const handleRevenge = (logId: string) => {
    const log = state.raidLogs.find((l) => l.id === logId);
    if (!log || log.revenged) return;
    if (state.energy < 2) {
      onToast('精力不足（复仇需 2 点精力）');
      return;
    }
    const mockSquad = [
      { templateId: 'flame_fox', level: Math.max(5, state.playerLevel), reincarnation: 0 },
      { templateId: 'crimson_raven', level: Math.max(5, state.playerLevel), reincarnation: 0 },
      { templateId: 'cherry_fist', level: Math.max(4, state.playerLevel - 1), reincarnation: 0 },
    ];
    const battle = simulateBattle(buildPlayerCombatants(state), buildEnemyCombatants(mockSquad, 0.88));
    setState((prev) => {
      const nextFrags = { ...prev.treasureFragments };
      if (battle.victory) {
        const arr = [...(nextFrags[log.treasureId] ?? [0, 0, 0, 0])];
        arr[log.fragmentIndex] = (arr[log.fragmentIndex] ?? 0) + 1;
        nextFrags[log.treasureId] = arr;
      }
      return {
        ...prev,
        energy: prev.energy - 2,
        silver: prev.silver + (battle.victory ? 900 : 250),
        treasureFragments: nextFrags,
        raidLogs: prev.raidLogs.map((r) => (r.id === logId ? { ...r, revenged: true } : r)),
      };
    });
    setActiveBattle({
      title: `夺宝复仇 · ${log.attackerName}`,
      result: battle,
      loot: battle.victory ? ['成功夺回印记碎片！', '银币 +900'] : ['复仇惜败，银币 +250'],
    });
  };

  const handleArenaChallenge = (opp: ArenaOpponent) => {
    if (state.energy < 2) {
      onToast('精力不足（切磋需消耗 2 点精力）');
      return;
    }
    const pTeam = buildPlayerCombatants(state);
    if (pTeam.length === 0) {
      onToast('请先上阵忍者！');
      return;
    }
    const eTeam = buildEnemyCombatants(opp.squad, 1.0);
    const battle = simulateBattle(pTeam, eTeam);

    let newRank = state.arenaRank;
    let rankBreakBonus = 0;
    const loot: string[] = [];

    if (battle.victory && opp.rank < state.arenaRank) {
      newRank = opp.rank;
      if (newRank < state.bestArenaRank) {
        rankBreakBonus = Math.min(350, (state.bestArenaRank - newRank) * 8);
      }
      loot.push(`排名跃升至第 ${newRank} 名！`);
      if (rankBreakBonus > 0) loot.push(`历史突破奖励：元宝 +${rankBreakBonus}`);
    }
    const meritWin = battle.victory ? 60 : 20;
    loot.push(`功勋 +${meritWin}`, `银币 +${battle.victory ? 1000 : 300}`);

    setState((prev) => ({
      ...prev,
      energy: prev.energy - 2,
      arenaRank: newRank,
      bestArenaRank: Math.min(prev.bestArenaRank, newRank),
      yuanbao: prev.yuanbao + rankBreakBonus,
      merit: prev.merit + meritWin,
      spendableMerit: prev.spendableMerit + meritWin,
      silver: prev.silver + (battle.victory ? 1000 : 300),
    }));

    setActiveBattle({
      title: `忍界切磋 · 挑战 ${opp.name}`,
      result: battle,
      loot,
    });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
        <button className={subTab === 'snatch' ? 'btn-gold' : 'btn-ghost'} onClick={() => setSubTab('snatch')}>
          <Sparkles size={14} /> 夺宝抢碎片
        </button>
        <button className={subTab === 'arena' ? 'btn-gold' : 'btn-ghost'} onClick={() => setSubTab('arena')}>
          <Trophy size={14} /> 切磋竞技场
        </button>
      </div>

      {subTab === 'snatch' ? (
        <>
          {/* Peace Shield Bar */}
          <div className="panel-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <PeaceShieldIcon size={30} />
              <div>
                <div style={{ fontSize: 12, fontWeight: 800, color: shieldActive ? '#4ade80' : '#f8fafc' }}>
                  {shieldActive ? `免战守护中（剩 ${shieldRemainMin} 分）` : '未开启免战牌（有被抢风险）'}
                </div>
                <div style={{ fontSize: 10, color: '#94a3b8' }}>
                  免战牌：{state.peaceShieldCount} 张（或 40 元宝开启 4 小时）
                </div>
              </div>
            </div>
            <button className="btn-primary" style={{ fontSize: 11, padding: '6px 10px', flexShrink: 0 }} onClick={handleActivateShield}>
              <Shield size={12} /> 开启免战
            </button>
          </div>

          {/* Treasure Selector */}
          <div style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingBottom: 2 }}>
            {TREASURES.map((tr) => {
              const lvl = state.synthesizedTreasures[tr.id] ?? 0;
              const active = tr.id === selectedTreasure.id;
              return (
                <button
                  key={tr.id}
                  className={active ? 'btn-gold' : 'btn-ghost'}
                  style={{ flexShrink: 0, fontSize: 11, padding: '6px 9px' }}
                  onClick={() => setSelectedTreasureId(tr.id)}
                >
                  {tr.name.split('·')[0]} {lvl > 0 ? `Lv.${lvl}` : ''}
                </button>
              );
            })}
          </div>

          {/* Ornate Circular Chakra Seal Altar */}
          <div className="panel-card-gold" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontSize: 15, fontWeight: 900, color: '#fef3c7' }}>{selectedTreasure.name}</div>
                <div style={{ fontSize: 11, color: '#4ade80' }}>{selectedTreasure.bonusLabel}</div>
              </div>
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 800,
                  padding: '3px 8px',
                  borderRadius: 99,
                  background: 'rgba(245,158,11,0.2)',
                  color: '#fbbf24',
                }}
              >
                Lv.{treasureLvl}
              </span>
            </div>

            <div
              style={{
                position: 'relative',
                height: 220,
                background: 'radial-gradient(circle at 50% 50%, rgba(245,158,11,0.16), rgba(10,8,18,0.85) 72%)',
                borderRadius: 14,
                border: '1px solid rgba(245,158,11,0.25)',
                overflow: 'hidden',
              }}
            >
              {/* Altar Rune Geometry */}
              <svg viewBox="0 0 220 220" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0.55 }}>
                <circle cx="110" cy="110" r="76" fill="none" stroke={selectedTreasure.color} strokeWidth="1.4" strokeDasharray="5 4" />
                <circle cx="110" cy="110" r="48" fill="none" stroke="#fde68a" strokeOpacity="0.4" strokeWidth="1" />
                <line x1="110" y1="34" x2="110" y2="186" stroke={selectedTreasure.color} strokeOpacity="0.35" strokeWidth="1.2" />
                <line x1="34" y1="110" x2="186" y2="110" stroke={selectedTreasure.color} strokeOpacity="0.35" strokeWidth="1.2" />
              </svg>

              {/* Center Relic */}
              <div
                style={{
                  position: 'absolute',
                  left: '50%',
                  top: '50%',
                  transform: 'translate(-50%, -50%)',
                  zIndex: 3,
                  filter: `drop-shadow(0 0 12px ${selectedTreasure.color})`,
                }}
              >
                <TreasureIcon treasureId={selectedTreasure.id} color={selectedTreasure.color} size={64} />
              </div>

              {/* 4 Fragment Seal Medallions */}
              {FRAG_POSITIONS.map((pos, idx) => {
                const count = counts[idx] ?? 0;
                const has = count > 0;
                return (
                  <button
                    key={pos.label}
                    onClick={() => openSnatchPicker(idx)}
                    style={{
                      position: 'absolute',
                      left: `${pos.x}%`,
                      top: `${pos.y}%`,
                      transform: 'translate(-50%, -50%)',
                      width: 66,
                      height: 54,
                      borderRadius: 12,
                      background: has
                        ? 'linear-gradient(160deg, rgba(245,158,11,0.34), rgba(20,14,28,0.95))'
                        : 'linear-gradient(160deg, rgba(30,24,44,0.92), rgba(12,10,18,0.96))',
                      border: has ? `1.5px solid ${selectedTreasure.color}` : '1.5px dashed rgba(255,255,255,0.28)',
                      cursor: 'pointer',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 1,
                      zIndex: 4,
                      boxShadow: has ? `0 0 10px ${selectedTreasure.color}` : '0 4px 10px rgba(0,0,0,0.6)',
                    }}
                  >
                    <span style={{ fontSize: 10, fontWeight: 800, color: has ? '#fef08a' : '#cbd5e1' }}>{pos.label}</span>
                    <span style={{ fontSize: 14, fontWeight: 900, color: has ? '#4ade80' : '#f87171' }}>
                      {has ? `×${count}` : '抢夺'}
                    </span>
                  </button>
                );
              })}
            </div>

            <button className="btn-gold" disabled={!canSynth} onClick={handleSynthesize}>
              <Sparkles size={14} /> {canSynth ? '集齐四印 · 立即合成宝物！' : '点击四象印记抢夺碎片，集齐即可合成'}
            </button>
          </div>

          {state.raidLogs.length > 0 && (
            <div className="panel-card" style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, fontWeight: 800, color: '#fca5a5' }}>
                <History size={13} /> 夺宝战报与复仇
              </div>
              {state.raidLogs.slice(0, 4).map((log) => (
                <div
                  key={log.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    fontSize: 11,
                    background: 'rgba(0,0,0,0.32)',
                    padding: '6px 8px',
                    borderRadius: 7,
                    gap: 6,
                  }}
                >
                  <span style={{ color: '#cbd5e1' }}>
                    {log.attackerName} 试图抢夺你的印记（{log.success ? '被抢走1块' : '防守成功'}）
                  </span>
                  {!log.revenged && (
                    <button className="btn-primary" style={{ padding: '3px 8px', fontSize: 10 }} onClick={() => handleRevenge(log.id)}>
                      复仇
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </>
      ) : (
        /* Arena Tab with Lead Ninja Avatars */
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div className="panel-card-gold" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontSize: 12, color: '#94a3b8' }}>当前竞技场排名</div>
              <div style={{ fontSize: 22, fontWeight: 900, color: '#fbbf24' }}>第 {state.arenaRank} 名</div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: 11, color: '#94a3b8' }}>我方总战力</div>
              <div style={{ fontSize: 15, fontWeight: 900, color: '#4ade80' }}>{teamPower.toLocaleString()}</div>
              <div style={{ fontSize: 10, color: '#cbd5e1' }}>历史最高第 {state.bestArenaRank} 名</div>
            </div>
          </div>

          {ARENA_LADDER_PRESETS.map((opp) => {
            const leadTpl = NINJA_MAP[opp.squad[0]?.templateId];
            return (
              <div
                key={opp.id}
                className="panel-card"
                style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                  {leadTpl && <NinjaPortrait template={leadTpl} size="xs" />}
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                      <span
                        style={{
                          background: opp.rank <= 3 ? 'linear-gradient(135deg, #fbbf24, #d97706)' : '#334155',
                          color: opp.rank <= 3 ? '#111827' : '#f8fafc',
                          fontSize: 10,
                          fontWeight: 900,
                          padding: '2px 6px',
                          borderRadius: 5,
                        }}
                      >
                        #{opp.rank}
                      </span>
                      <span style={{ fontSize: 13, fontWeight: 800 }}>{opp.name}</span>
                      <VillageCrestIcon village={opp.village} size={18} />
                    </div>
                    <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 3 }}>
                      Lv.{opp.level} · 战力 {opp.power.toLocaleString()} · 2精力
                    </div>
                  </div>
                </div>
                <button className="btn-primary" style={{ fontSize: 12, flexShrink: 0 }} onClick={() => handleArenaChallenge(opp)}>
                  <Swords size={12} /> 切磋
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Snatch Target Picker Modal */}
      {pickingFragIdx !== null && (
        <div className="modal-backdrop" onClick={() => setPickingFragIdx(null)}>
          <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <strong style={{ fontSize: 14, color: '#fef3c7' }}>
                抢夺【{selectedTreasure.name} · {FRAG_POSITIONS[pickingFragIdx].label}】
              </strong>
              <div style={{ display: 'flex', gap: 6 }}>
                <button
                  className="btn-ghost"
                  onClick={() => setTargets(generateSnatchTargets(state, selectedTreasure.id))}
                >
                  <RefreshCw size={12} /> 换一批
                </button>
                <button className="btn-ghost" onClick={() => setPickingFragIdx(null)}>关闭</button>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {targets.map((t) => {
                const leadTpl = NINJA_MAP[t.squad[0]?.templateId];
                return (
                  <div
                    key={t.id}
                    className="panel-card"
                    style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      {leadTpl && <NinjaPortrait template={leadTpl} size="xs" />}
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 5 }}>
                          {t.name}
                          <VillageCrestIcon village={t.village} size={16} />
                        </div>
                        <div style={{ fontSize: 11, color: '#94a3b8' }}>
                          战力 {t.power.toLocaleString()} · 掉率：
                          <strong
                            style={{
                              color: t.dropTier === '极高' ? '#4ade80' : t.dropTier === '较高' ? '#fbbf24' : '#f87171',
                            }}
                          >
                            {t.dropTier} ({Math.round(t.dropChance * 100)}%)
                          </strong>
                        </div>
                      </div>
                    </div>
                    <button className="btn-primary" style={{ flexShrink: 0 }} onClick={() => handleSnatch(t)}>
                      <Swords size={12} /> 抢夺
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {activeBattle && (
        <BattleCanvas
          title={activeBattle.title}
          result={activeBattle.result}
          lootSummary={activeBattle.loot}
          onClose={() => setActiveBattle(null)}
        />
      )}
    </div>
  );
};
