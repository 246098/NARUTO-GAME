import React, { useState } from 'react';
import { Package, Sparkles, Shield, ArrowUpCircle } from 'lucide-react';
import { EQUIPMENT_MAP } from '../data/equipments';
import { NINJAS, NINJA_MAP } from '../data/ninjas';
import { GameState } from '../data/types';
import { synthesizeNinjaFromFragments, upgradeEquipment } from '../engine/progression';
import { getEquipStats } from '../engine/stats';
import { activatePeaceShield } from '../engine/treasure';
import { NavTab } from '../components/BottomNav';
import { NinjaPortrait } from '../components/NinjaPortrait';
import { DanIcon, EquipmentIcon, PeaceShieldIcon, PillIcon, RecruitTokenIcon } from '../components/GameIcons';

interface BagScreenProps {
  state: GameState;
  setState: React.Dispatch<React.SetStateAction<GameState>>;
  onNavigate: (tab: NavTab) => void;
  onToast: (msg: string) => void;
}

export const BagScreen: React.FC<BagScreenProps> = ({ state, setState, onNavigate, onToast }) => {
  const [subTab, setSubTab] = useState<'items' | 'fragments' | 'equips'>('items');

  const fragmentEntries = Object.entries(state.ninjaFragments).filter(([, c]) => c > 0);
  const readyCount = fragmentEntries.filter(([tid, c]) => {
    const tpl = NINJA_MAP[tid];
    return tpl && c >= tpl.fragmentsNeeded;
  }).length;

  const shieldActive = state.peaceShieldUntil > Date.now();
  const shieldRemainMin = Math.max(0, Math.ceil((state.peaceShieldUntil - Date.now()) / 60000));

  const handleSynthesize = (templateId: string) => {
    const res = synthesizeNinjaFromFragments(state, templateId);
    if (res.error) {
      onToast(res.error);
      return;
    }
    setState(res.nextState);
    onToast(`成功合成【${NINJA_MAP[templateId]?.name ?? templateId}】！`);
  };

  const handleActivateShield = () => {
    const res = activatePeaceShield(state, true);
    if (res.error) {
      onToast(res.error);
      return;
    }
    setState(res.nextState);
    onToast('已开启 4 小时免战牌，期间宝物碎片不会被掠夺！');
  };

  const handleUpgradeEquip = (equipUid: string) => {
    const res = upgradeEquipment(state, equipUid, 1);
    if (res.error) {
      onToast(res.error);
      return;
    }
    setState(res.nextState);
    onToast(`忍具强化 +${res.upgraded} 级！`);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {/* Sub-navigation */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6 }}>
        <button
          className={subTab === 'items' ? 'btn-gold' : 'btn-ghost'}
          style={{ fontSize: 11.5, padding: '7px 6px', whiteSpace: 'nowrap' }}
          onClick={() => setSubTab('items')}
        >
          <Package size={13} /> 道具行囊
        </button>
        <button
          className={subTab === 'fragments' ? 'btn-gold' : 'btn-ghost'}
          style={{ fontSize: 11.5, padding: '7px 6px', whiteSpace: 'nowrap', position: 'relative' }}
          onClick={() => setSubTab('fragments')}
        >
          <Sparkles size={13} /> 忍者碎片
          {readyCount > 0 && (
            <span
              style={{
                position: 'absolute',
                top: -4,
                right: -2,
                background: '#ef4444',
                color: '#fff',
                fontSize: 9,
                fontWeight: 900,
                padding: '0 5px',
                borderRadius: 99,
                border: '1px solid #fef08a',
              }}
            >
              {readyCount}
            </span>
          )}
        </button>
        <button
          className={subTab === 'equips' ? 'btn-gold' : 'btn-ghost'}
          style={{ fontSize: 11.5, padding: '7px 6px', whiteSpace: 'nowrap' }}
          onClick={() => setSubTab('equips')}
        >
          <ArrowUpCircle size={13} /> 忍具装备
        </button>
      </div>

      {subTab === 'items' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div className="panel-card-gold" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontSize: 13, fontWeight: 900, color: '#fef3c7' }}>行囊密宝总览</div>
              <div style={{ fontSize: 11, color: '#cbd5e1' }}>
                图鉴收录 {state.codexUnlocked.length} / {NINJAS.length} · 忍者总数 {state.ninjas.length}
              </div>
            </div>
            <button className="btn-gold" style={{ fontSize: 11, whiteSpace: 'nowrap', flexShrink: 0 }} onClick={() => onNavigate('lineup')}>
              前往队伍培养
            </button>
          </div>

          <div className="panel-card" style={itemRowStyle}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <PillIcon size={34} />
              <div>
                <div style={{ fontSize: 13, fontWeight: 800, color: '#4ade80' }}>兵粮丸 ×{state.pills}</div>
                <div style={{ fontSize: 11, color: '#94a3b8' }}>在队伍界面用于快速提升忍者等级（每颗 +240 EXP）</div>
              </div>
            </div>
            <button className="btn-ghost" style={{ fontSize: 11, whiteSpace: 'nowrap', flexShrink: 0 }} onClick={() => onNavigate('lineup')}>
              去喂养
            </button>
          </div>

          <div className="panel-card" style={itemRowStyle}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <DanIcon size={34} />
              <div>
                <div style={{ fontSize: 13, fontWeight: 800, color: '#fb923c' }}>转生丹 ×{state.reincarnationDan}</div>
                <div style={{ fontSize: 11, color: '#94a3b8' }}>忍者达到 50 级后进行转生突破（+1~+5）</div>
              </div>
            </div>
            <button className="btn-ghost" style={{ fontSize: 11, whiteSpace: 'nowrap', flexShrink: 0 }} onClick={() => onNavigate('lineup')}>
              去转生
            </button>
          </div>

          <div className="panel-card" style={itemRowStyle}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <PeaceShieldIcon size={34} />
              <div>
                <div style={{ fontSize: 13, fontWeight: 800, color: '#38bdf8' }}>
                  免战牌 ×{state.peaceShieldCount}
                </div>
                <div style={{ fontSize: 11, color: '#94a3b8' }}>
                  {shieldActive ? `保护生效中（剩余约 ${shieldRemainMin} 分钟）` : '开启后 4 小时内防止宝物碎片被掠夺'}
                </div>
              </div>
            </div>
            <button
              className={state.peaceShieldCount > 0 ? 'btn-primary' : 'btn-ghost'}
              style={{ fontSize: 11, whiteSpace: 'nowrap', flexShrink: 0 }}
              onClick={handleActivateShield}
            >
              <Shield size={12} /> 使用
            </button>
          </div>

          <div className="panel-card" style={itemRowStyle}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <RecruitTokenIcon size={34} />
              <div>
                <div style={{ fontSize: 13, fontWeight: 800, color: '#fde047' }}>
                  万里招募令 ×{state.recruitTokens}
                </div>
                <div style={{ fontSize: 11, color: '#94a3b8' }}>可在商城免费兑换一次【万里挑一】十连/单抽</div>
              </div>
            </div>
            <button className="btn-gold" style={{ fontSize: 11, whiteSpace: 'nowrap', flexShrink: 0 }} onClick={() => onNavigate('shop')}>
              去招募
            </button>
          </div>
        </div>
      )}

      {subTab === 'fragments' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {fragmentEntries.length === 0 ? (
            <div className="panel-card" style={{ textAlign: 'center', padding: 24, color: '#94a3b8', fontSize: 12 }}>
              暂无忍者碎片，可通过【商城招募】重复抽卡、历练 BOSS 掉落或国战功勋商店获取！
            </div>
          ) : (
            fragmentEntries.map(([tid, count]) => {
              const tpl = NINJA_MAP[tid];
              if (!tpl) return null;
              const ready = count >= tpl.fragmentsNeeded;
              return (
                <div key={tid} className="panel-card" style={itemRowStyle}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                    <NinjaPortrait template={tpl} size="xs" />
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 800, color: '#fef3c7' }}>{tpl.name}</div>
                      <div style={{ fontSize: 11, color: ready ? '#4ade80' : '#94a3b8' }}>
                        碎片进度：{count} / {tpl.fragmentsNeeded}
                      </div>
                    </div>
                  </div>
                  <button
                    className={ready ? 'btn-gold' : 'btn-ghost'}
                    disabled={!ready}
                    style={{ fontSize: 11, whiteSpace: 'nowrap', flexShrink: 0 }}
                    onClick={() => handleSynthesize(tid)}
                  >
                    {ready ? '立即合成' : '碎片不足'}
                  </button>
                </div>
              );
            })
          )}
        </div>
      )}

      {subTab === 'equips' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {state.equipments.length === 0 ? (
            <div className="panel-card" style={{ textAlign: 'center', padding: 24, color: '#94a3b8', fontSize: 12 }}>
              暂无忍具装备，可通过历练闯关获取！
            </div>
          ) : (
            state.equipments.map((eq) => {
              const tpl = EQUIPMENT_MAP[eq.templateId];
              if (!tpl) return null;
              const stats = getEquipStats(eq);
              const owner = state.ninjas.find((n) => Object.values(n.equips).includes(eq.uid));
              const ownerTpl = owner ? NINJA_MAP[owner.templateId] : null;
              return (
                <div key={eq.uid} className="panel-card" style={itemRowStyle}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 9, minWidth: 0 }}>
                    <EquipmentIcon templateId={tpl.id} slot={tpl.slot} rarity={tpl.rarity} size={36} />
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: 12.5, fontWeight: 800, color: '#fef3c7' }}>
                        {tpl.name} <span style={{ color: '#fbbf24' }}>Lv.{eq.level}</span>
                      </div>
                      <div style={{ fontSize: 10.5, color: '#cbd5e1' }}>
                        {stats.atk > 0 && `攻+${stats.atk} `}
                        {stats.def > 0 && `防+${stats.def} `}
                        {stats.hp > 0 && `血+${stats.hp} `}
                        {stats.chakra > 0 && `查+${stats.chakra}`}
                      </div>
                      {ownerTpl && (
                        <div style={{ fontSize: 10, color: '#4ade80' }}>
                          已装备：{ownerTpl.name.split('·')[0]}
                        </div>
                      )}
                    </div>
                  </div>
                  <button className="btn-ghost" style={{ fontSize: 11, whiteSpace: 'nowrap', flexShrink: 0 }} onClick={() => handleUpgradeEquip(eq.uid)}>
                    强化 +1
                  </button>
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
};

const itemRowStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 8,
};
