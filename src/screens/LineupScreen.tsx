import React, { useEffect, useMemo, useState } from 'react';
import { Sparkles, ArrowUpCircle, ShieldCheck, Wand2, Link2, Swords } from 'lucide-react';
import { BOND_MAP } from '../data/bonds';
import { EQUIPMENT_MAP } from '../data/equipments';
import { NINJA_MAP } from '../data/ninjas';
import { SKILLS } from '../data/skills';
import { EquipSlot, GameState, NinjaInstance } from '../data/types';
import {
  MAX_NINJA_LEVEL,
  MAX_REINCARNATION,
  autoEquipBestForNinja,
  expNeededForLevel,
  feedFodderNinjas,
  feedPillsToNinja,
  getReincarnationCost,
  reincarnateNinja,
  upgradeEquipment,
} from '../engine/progression';
import { computeNinjaStats, getEquipStats } from '../engine/stats';
import { NinjaPortrait } from '../components/NinjaPortrait';
import { DanIcon, EquipmentIcon, PillIcon } from '../components/GameIcons';

interface LineupScreenProps {
  state: GameState;
  setState: React.Dispatch<React.SetStateAction<GameState>>;
  onToast: (msg: string) => void;
  initialSlot?: number;
}

const SLOT_LABELS: Record<EquipSlot, string> = {
  weapon: '武器',
  armor: '防具',
  scroll: '卷轴',
  accessory: '饰品',
};

export const LineupScreen: React.FC<LineupScreenProps> = ({ state, setState, onToast, initialSlot }) => {
  const [selectedSlot, setSelectedSlot] = useState<number>(initialSlot ?? 0);

  useEffect(() => {
    if (typeof initialSlot === 'number' && initialSlot >= 0 && initialSlot < 6) {
      setSelectedSlot(initialSlot);
    }
  }, [initialSlot]);
  const [swapPickerSlot, setSwapPickerSlot] = useState<number | null>(null);
  const [growthModalUid, setGrowthModalUid] = useState<string | null>(null);
  const [selectedFodder, setSelectedFodder] = useState<string[]>([]);

  const ninjaByUid = useMemo(() => {
    const map: Record<string, NinjaInstance> = {};
    for (const n of state.ninjas) map[n.uid] = n;
    return map;
  }, [state.ninjas]);

  const equipByUid = useMemo(() => {
    const map: Record<string, (typeof state.equipments)[number]> = {};
    for (const e of state.equipments) map[e.uid] = e;
    return map;
  }, [state.equipments]);

  const activeUid = state.lineup[selectedSlot];
  const activeNinja = activeUid ? ninjaByUid[activeUid] : undefined;
  const activeTpl = activeNinja ? NINJA_MAP[activeNinja.templateId] : undefined;
  const activeStats = activeNinja ? computeNinjaStats(activeNinja, state) : undefined;

  const deployedSet = new Set(state.lineup.filter(Boolean) as string[]);
  const lineupTemplateSet = useMemo(() => {
    const s = new Set<string>();
    for (const uid of state.lineup) {
      if (uid && ninjaByUid[uid]) s.add(ninjaByUid[uid].templateId);
    }
    return s;
  }, [state.lineup, ninjaByUid]);

  const handleAssignSlot = (slotIdx: number, uid: string | null) => {
    setState((prev) => {
      const next = [...prev.lineup];
      if (uid) {
        const existingIdx = next.indexOf(uid);
        if (existingIdx !== -1 && existingIdx !== slotIdx) {
          next[existingIdx] = next[slotIdx];
        }
      }
      next[slotIdx] = uid;
      return { ...prev, lineup: next };
    });
    setSwapPickerSlot(null);
    setSelectedSlot(slotIdx);
  };

  const handleAutoEquip = (uid: string) => {
    setState((prev) => autoEquipBestForNinja(prev, uid));
    onToast('已一键装备当前最优忍具！');
  };

  const handleUpgradeEquip = (equipUid: string, times: 1 | 5) => {
    const res = upgradeEquipment(state, equipUid, times);
    if (res.error) {
      onToast(res.error);
      return;
    }
    setState(res.nextState);
    onToast(`装备强化 +${res.upgraded} 级！`);
  };

  const handleFeedPills = (uid: string, count: number) => {
    const res = feedPillsToNinja(state, uid, count);
    if (res.error) {
      onToast(res.error);
      return;
    }
    setState(res.nextState);
  };

  const handleFeedFodder = (uid: string) => {
    const res = feedFodderNinjas(state, uid, selectedFodder);
    if (res.error) {
      onToast(res.error);
      return;
    }
    setSelectedFodder([]);
    setState(res.nextState);
    onToast('吞噬训练完成，经验大幅上涨！');
  };

  const handleReincarnate = (uid: string) => {
    const res = reincarnateNinja(state, uid);
    if (res.error) {
      onToast(res.error);
      return;
    }
    setState(res.nextState);
    onToast('转生成功！忍者全属性成长与忍术触发率永久暴涨！');
  };

  const growthNinja = growthModalUid ? ninjaByUid[growthModalUid] : undefined;
  const growthTpl = growthNinja ? NINJA_MAP[growthNinja.templateId] : undefined;
  const growthStats = growthNinja ? computeNinjaStats(growthNinja, state) : undefined;
  const fodderCandidates = state.ninjas.filter(
    (n) => n.uid !== growthModalUid && !deployedSet.has(n.uid)
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {/* 6-Slot Lineup Stage */}
      <div className="panel-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
          <span style={{ fontSize: 13, fontWeight: 900, color: '#fef3c7' }}>出战阵型（6人接力）</span>
          <span style={{ fontSize: 11, color: '#94a3b8' }}>点击查看 · 空位点击上阵</span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 5 }}>
          {state.lineup.map((uid, idx) => {
            const nj = uid ? ninjaByUid[uid] : undefined;
            const tpl = nj ? NINJA_MAP[nj.templateId] : undefined;
            const isSel = selectedSlot === idx;
            return (
              <div
                key={idx}
                onClick={() => {
                  if (nj) setSelectedSlot(idx);
                  else setSwapPickerSlot(idx);
                }}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 3,
                  cursor: 'pointer',
                }}
              >
                {nj && tpl ? (
                  <NinjaPortrait
                    template={tpl}
                    level={nj.level}
                    reincarnation={nj.reincarnation}
                    size="xs"
                    selected={isSel}
                  />
                ) : (
                  <div
                    style={{
                      width: 48,
                      height: 60,
                      borderRadius: 8,
                      border: '1.5px dashed rgba(245,158,11,0.45)',
                      background: 'rgba(0,0,0,0.34)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 18,
                      color: '#fbbf24',
                    }}
                  >
                    +
                  </div>
                )}
                <span style={{ fontSize: 9, color: isSel ? '#fbbf24' : '#94a3b8', fontWeight: isSel ? 800 : 600 }}>
                  {idx === 0 ? '先锋' : `${idx + 1}号位`}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Selected Ninja Inspector */}
      {activeNinja && activeTpl && activeStats ? (
        <>
          <div className="panel-card-gold" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'flex', gap: 10 }}>
              <NinjaPortrait
                template={activeTpl}
                level={activeNinja.level}
                reincarnation={activeNinja.reincarnation}
                size="md"
              />
              <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 5 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 4 }}>
                  <span style={{ fontSize: 15, fontWeight: 900, color: '#fff' }}>{activeTpl.name}</span>
                  <span style={{ fontSize: 11, color: '#fbbf24', fontWeight: 900 }}>
                    战力 {activeStats.combatPower.toLocaleString()}
                  </span>
                </div>
                <div style={{ fontSize: 11, color: '#cbd5e1' }}>
                  {activeTpl.title} · {activeTpl.role}型 · 奥义【{SKILLS[activeTpl.skillId]?.name}】
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 4, fontSize: 11 }}>
                  <div style={miniStatBox}>
                    <span style={{ color: '#94a3b8', fontSize: 9 }}>攻击</span>
                    <strong style={{ color: '#fb7185' }}>{activeStats.atk}</strong>
                  </div>
                  <div style={miniStatBox}>
                    <span style={{ color: '#94a3b8', fontSize: 9 }}>防御</span>
                    <strong style={{ color: '#60a5fa' }}>{activeStats.def}</strong>
                  </div>
                  <div style={miniStatBox}>
                    <span style={{ color: '#94a3b8', fontSize: 9 }}>生命</span>
                    <strong style={{ color: '#4ade80' }}>{activeStats.hp}</strong>
                  </div>
                  <div style={miniStatBox}>
                    <span style={{ color: '#94a3b8', fontSize: 9 }}>查克拉</span>
                    <strong style={{ color: '#c084fc' }}>{activeStats.chakra}</strong>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 6, marginTop: 2 }}>
                  <button
                    className="btn-primary"
                    style={{ flex: 1, fontSize: 12 }}
                    onClick={() => setGrowthModalUid(activeNinja.uid)}
                  >
                    <ArrowUpCircle size={13} /> 升级 / 转生
                  </button>
                  <button
                    className="btn-ghost"
                    style={{ flex: 0.85, fontSize: 12 }}
                    onClick={() => setSwapPickerSlot(selectedSlot)}
                  >
                    更换忍者
                  </button>
                </div>
              </div>
            </div>

            {/* 4 Illustrated Equipment Slots */}
            <div style={{ borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                <span style={{ fontSize: 12, fontWeight: 900, color: '#fef3c7' }}>忍具装备栏</span>
                <button
                  className="btn-gold"
                  style={{ padding: '4px 9px', fontSize: 11 }}
                  onClick={() => handleAutoEquip(activeNinja.uid)}
                >
                  <Wand2 size={12} /> 一键穿戴最优
                </button>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 6 }}>
                {(['weapon', 'armor', 'scroll', 'accessory'] as EquipSlot[]).map((slot) => {
                  const eqUid = activeNinja.equips[slot];
                  const eq = eqUid ? equipByUid[eqUid] : undefined;
                  const eqTpl = eq ? EQUIPMENT_MAP[eq.templateId] : undefined;
                  const eqStat = eq ? getEquipStats(eq) : null;
                  return (
                    <div
                      key={slot}
                      style={{
                        background: 'rgba(0,0,0,0.38)',
                        border: eqTpl
                          ? `1px solid ${eqTpl.rarity === 5 ? 'rgba(245,158,11,0.58)' : 'rgba(168,85,247,0.45)'}`
                          : '1px dashed rgba(255,255,255,0.16)',
                        borderRadius: 9,
                        padding: '6px 7px',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: 6,
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, minWidth: 0 }}>
                        <EquipmentIcon
                          templateId={eqTpl?.id}
                          slot={slot}
                          rarity={eqTpl?.rarity ?? 3}
                          size={30}
                        />
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontSize: 9, color: '#94a3b8' }}>{SLOT_LABELS[slot]}</div>
                          {eqTpl && eq && eqStat ? (
                            <>
                              <div
                                style={{
                                  fontSize: 11,
                                  fontWeight: 800,
                                  color: eqTpl.rarity === 5 ? '#fbbf24' : '#e2e8f0',
                                  whiteSpace: 'nowrap',
                                  overflow: 'hidden',
                                  textOverflow: 'ellipsis',
                                }}
                              >
                                {eqTpl.name}+{eq.level}
                              </div>
                              <div style={{ fontSize: 9, color: '#4ade80' }}>
                                攻+{eqStat.atk} 防+{eqStat.def}
                              </div>
                            </>
                          ) : (
                            <div style={{ fontSize: 11, color: '#64748b' }}>空槽位</div>
                          )}
                        </div>
                      </div>
                      {eq && (
                        <button
                          className="btn-ghost"
                          style={{ padding: '3px 6px', fontSize: 10, flexShrink: 0 }}
                          onClick={() => handleUpgradeEquip(eq.uid, 1)}
                        >
                          强化
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Bonds Panel with Partner Preview Dots */}
          <div className="panel-card" style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 900, color: '#fef3c7' }}>
              <Link2 size={14} color="#fbbf24" /> 缘分羁绊（已激活 {activeStats.activeBonds.length}/{activeTpl.bondIds.length}）
            </div>
            {activeTpl.bondIds.map((bId) => {
              const bond = BOND_MAP[bId];
              if (!bond) return null;
              const lit = activeStats.activeBonds.some((ab) => ab.id === bond.id);
              return (
                <div
                  key={bId}
                  style={{
                    background: lit
                      ? 'linear-gradient(135deg, rgba(245,158,11,0.2), rgba(20,14,28,0.85))'
                      : 'rgba(0,0,0,0.3)',
                    border: lit ? '1px solid rgba(245, 158, 11, 0.55)' : '1px solid rgba(255,255,255,0.07)',
                    borderRadius: 9,
                    padding: '7px 9px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 8,
                  }}
                >
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: 12, fontWeight: 800, color: lit ? '#fde68a' : '#94a3b8' }}>
                      {lit ? '✦ ' : '○ '}
                      {bond.name}
                    </div>
                    <div style={{ fontSize: 10, color: lit ? '#e2e8f0' : '#64748b', marginTop: 2 }}>{bond.description}</div>
                    {bond.requiredNinjaIds && (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 4 }}>
                        {bond.requiredNinjaIds.map((reqId) => {
                          const reqTpl = NINJA_MAP[reqId];
                          const inTeam = lineupTemplateSet.has(reqId);
                          return (
                            <span
                              key={reqId}
                              style={{
                                fontSize: 9,
                                padding: '1px 5px',
                                borderRadius: 99,
                                background: inTeam ? 'rgba(16,185,129,0.24)' : 'rgba(255,255,255,0.06)',
                                border: inTeam ? '1px solid #34d399' : '1px solid rgba(255,255,255,0.14)',
                                color: inTeam ? '#6ee7b7' : '#94a3b8',
                              }}
                            >
                              {reqTpl?.name.split('·')[0]}
                            </span>
                          );
                        })}
                      </div>
                    )}
                  </div>
                  <span style={{ fontSize: 10, fontWeight: 900, color: lit ? '#4ade80' : '#64748b', flexShrink: 0 }}>
                    {lit ? '已点亮' : '未达成'}
                  </span>
                </div>
              );
            })}
          </div>
        </>
      ) : (
        <div className="panel-card" style={{ textAlign: 'center', padding: 20 }}>
          <div style={{ color: '#94a3b8', fontSize: 12, marginBottom: 10 }}>当前位置尚无忍者上阵</div>
          <button className="btn-gold" onClick={() => setSwapPickerSlot(selectedSlot)}>
            选择上阵忍者
          </button>
        </div>
      )}

      {/* Swap / Deploy Ninja Modal */}
      {swapPickerSlot !== null && (
        <div className="modal-backdrop" onClick={() => setSwapPickerSlot(null)}>
          <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <strong style={{ fontSize: 15, color: '#fef3c7' }}>
                选择忍者上阵（{swapPickerSlot + 1}号位）
              </strong>
              <div style={{ display: 'flex', gap: 6 }}>
                {state.lineup[swapPickerSlot] && state.lineup.filter(Boolean).length > 1 && (
                  <button className="btn-ghost" onClick={() => handleAssignSlot(swapPickerSlot, null)}>
                    下阵
                  </button>
                )}
                <button className="btn-ghost" onClick={() => setSwapPickerSlot(null)}>关闭</button>
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {state.ninjas
                .slice()
                .sort((a, b) => {
                  const ra = NINJA_MAP[a.templateId].rarity;
                  const rb = NINJA_MAP[b.templateId].rarity;
                  if (rb !== ra) return rb - ra;
                  return b.level - a.level;
                })
                .map((nj) => {
                  const tpl = NINJA_MAP[nj.templateId];
                  const isDeployed = deployedSet.has(nj.uid);
                  const st = computeNinjaStats(nj, state);
                  return (
                    <div
                      key={nj.uid}
                      className="panel-card"
                      style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <NinjaPortrait template={tpl} level={nj.level} reincarnation={nj.reincarnation} size="xs" />
                        <div>
                          <div style={{ fontSize: 13, fontWeight: 700 }}>{tpl.name}</div>
                          <div style={{ fontSize: 11, color: '#94a3b8' }}>
                            战力 {st.combatPower.toLocaleString()} · {isDeployed ? '已在阵中(可互换)' : '备战中'}
                          </div>
                        </div>
                      </div>
                      <button
                        className={isDeployed ? 'btn-ghost' : 'btn-gold'}
                        onClick={() => handleAssignSlot(swapPickerSlot, nj.uid)}
                      >
                        {isDeployed ? '换位' : '上阵'}
                      </button>
                    </div>
                  );
                })}
            </div>
          </div>
        </div>
      )}

      {/* Level Up & Lv.50 Reincarnation Modal */}
      {growthNinja && growthTpl && growthStats && (
        <div className="modal-backdrop" onClick={() => setGrowthModalUid(null)}>
          <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <strong style={{ fontSize: 15, color: '#fef3c7' }}>忍者修炼与50级转生</strong>
              <button className="btn-ghost" onClick={() => setGrowthModalUid(null)}>关闭</button>
            </div>

            <div className="panel-card-gold" style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 10 }}>
              <NinjaPortrait
                template={growthTpl}
                level={growthNinja.level}
                reincarnation={growthNinja.reincarnation}
                size="sm"
              />
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 14, fontWeight: 900 }}>{growthTpl.name}</div>
                <div style={{ fontSize: 11, color: '#fbbf24' }}>
                  等级 Lv.{growthNinja.level}/{MAX_NINJA_LEVEL} · 转生 +{growthNinja.reincarnation}/{MAX_REINCARNATION}
                </div>
                <div style={{ fontSize: 11, color: '#cbd5e1', marginTop: 2 }}>
                  奥义触发率：<strong style={{ color: '#4ade80' }}>{Math.round(growthStats.triggerRate * 100)}%</strong>
                </div>
                {growthNinja.level < MAX_NINJA_LEVEL && (
                  <div style={{ marginTop: 4 }}>
                    <div style={{ height: 6, background: '#0f172a', borderRadius: 99, overflow: 'hidden' }}>
                      <div
                        style={{
                          width: `${Math.min(100, (growthNinja.exp / expNeededForLevel(growthNinja.level)) * 100)}%`,
                          height: '100%',
                          background: '#22c55e',
                        }}
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>

            {growthNinja.level < MAX_NINJA_LEVEL ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 800, color: '#e2e8f0' }}>
                  <PillIcon size={20} /> 兵粮丸修炼（库存：{state.pills} 颗，每颗 +240 经验）
                </div>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button
                    className="btn-gold"
                    style={{ flex: 1 }}
                    disabled={state.pills < 1}
                    onClick={() => handleFeedPills(growthNinja.uid, 1)}
                  >
                    吃 1 颗
                  </button>
                  <button
                    className="btn-gold"
                    style={{ flex: 1 }}
                    disabled={state.pills < 5}
                    onClick={() => handleFeedPills(growthNinja.uid, 5)}
                  >
                    吃 5 颗
                  </button>
                  <button
                    className="btn-primary"
                    style={{ flex: 1.2 }}
                    disabled={state.pills < 10}
                    onClick={() => handleFeedPills(growthNinja.uid, Math.min(20, state.pills))}
                  >
                    连吃 20 颗
                  </button>
                </div>

                <div style={{ fontSize: 12, fontWeight: 700, color: '#e2e8f0', marginTop: 6 }}>
                  吞噬多余卡牌提升经验（已选 {selectedFodder.length} 张）
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, maxHeight: 140, overflowY: 'auto' }}>
                  {fodderCandidates.length === 0 ? (
                    <span style={{ fontSize: 11, color: '#64748b' }}>暂无未上阵的多余卡牌</span>
                  ) : (
                    fodderCandidates.map((fc) => {
                      const fTpl = NINJA_MAP[fc.templateId];
                      const picked = selectedFodder.includes(fc.uid);
                      return (
                        <div
                          key={fc.uid}
                          onClick={() =>
                            setSelectedFodder((prev) =>
                              picked ? prev.filter((x) => x !== fc.uid) : [...prev, fc.uid]
                            )
                          }
                        >
                          <NinjaPortrait template={fTpl} level={fc.level} size="xs" selected={picked} />
                        </div>
                      );
                    })
                  )}
                </div>
                {fodderCandidates.length > 0 && (
                  <button
                    className="btn-primary"
                    disabled={selectedFodder.length === 0}
                    onClick={() => handleFeedFodder(growthNinja.uid)}
                  >
                    <Swords size={13} /> 吞噬选中忍者卡
                  </button>
                )}
              </div>
            ) : (
              <div className="panel-card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#fbbf24', fontWeight: 900, fontSize: 13 }}>
                  <Sparkles size={15} /> 已达 50 级满级！可进行转生突破
                </div>
                <div style={{ fontSize: 11, color: '#cbd5e1', lineHeight: 1.5 }}>
                  每次转生永久提高 <strong style={{ color: '#4ade80' }}>+28% 基础成长</strong> 与{' '}
                  <strong style={{ color: '#facc15' }}>+7% 奥义触发率</strong>，最多转生 5 次！
                </div>
                {growthNinja.reincarnation < MAX_REINCARNATION ? (
                  <>
                    {(() => {
                      const cost = getReincarnationCost(growthNinja);
                      return (
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: '#fde68a' }}>
                          <DanIcon size={20} />
                          本次消耗：转生丹 {cost.dan} 颗（现有 {state.reincarnationDan}） · 银币 {cost.silver}
                        </div>
                      );
                    })()}
                    <button className="btn-gold" onClick={() => handleReincarnate(growthNinja.uid)}>
                      <ShieldCheck size={14} /> 立即转生（+{growthNinja.reincarnation + 1}）
                    </button>
                  </>
                ) : (
                  <div style={{ color: '#4ade80', fontWeight: 800, fontSize: 13 }}>
                    已修炼至巅峰转生境界 (+5)！
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

const miniStatBox: React.CSSProperties = {
  background: 'rgba(0,0,0,0.38)',
  borderRadius: 7,
  padding: '4px 5px',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
};
