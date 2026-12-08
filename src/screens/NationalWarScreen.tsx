import React, { useState } from 'react';
import { Flag, Swords, Shield, Award, ShoppingCart, Gift } from 'lucide-react';
import { MERIT_SHOP_ITEMS, WAR_RANKS, WAR_VILLAGES } from '../data/nationalWar';
import { BattleResult, GameState, VillageId } from '../data/types';
import {
  claimDailyWarSalary,
  executeNationalWarBattle,
  getTodayKey,
  purchaseMeritItem,
} from '../engine/nationalWar';
import { getCurrentWarRank } from '../engine/stats';
import { BattleCanvas } from '../components/BattleCanvas';
import {
  DanIcon,
  PeaceShieldIcon,
  RecruitTokenIcon,
  VillageCrestIcon,
} from '../components/GameIcons';

interface NationalWarScreenProps {
  state: GameState;
  setState: React.Dispatch<React.SetStateAction<GameState>>;
  onToast: (msg: string) => void;
}

export const NationalWarScreen: React.FC<NationalWarScreenProps> = ({
  state,
  setState,
  onToast,
}) => {
  const [warTab, setWarTab] = useState<'map' | 'shop'>('map');
  const [selectedCityId, setSelectedCityId] = useState<string>(state.cities[0]?.id ?? 'city_rain_center');
  const [activeBattle, setActiveBattle] = useState<{
    title: string;
    result: BattleResult;
    loot: string[];
  } | null>(null);

  const currentRank = getCurrentWarRank(state.merit);
  const nextRank = WAR_RANKS.find((r) => r.minMerit > state.merit);
  const salaryClaimed = state.lastSalaryDay === getTodayKey();

  const handleJoinVillage = (v: VillageId) => {
    setState((prev) => ({
      ...prev,
      village: v,
    }));
    onToast(`已效忠【${WAR_VILLAGES[v].name}】！阵营增益立即生效`);
  };

  if (!state.village) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div
          className="panel-card-gold"
          style={{
            textAlign: 'center',
            padding: 16,
            backgroundImage:
              'linear-gradient(180deg, rgba(20,12,26,0.75), rgba(14,10,20,0.92)), url(./assets/bg/war_map_bg.jpg)',
            backgroundSize: 'cover',
          }}
        >
          <div style={{ fontSize: 18, fontWeight: 900, color: '#fef3c7', textShadow: '0 2px 6px #000' }}>
            五大忍村 · 阵营宣誓
          </div>
          <div style={{ fontSize: 11, color: '#e2e8f0', marginTop: 4 }}>
            选择你效忠的国家！攻城略地可刷海量功勋、兑换五星忍者碎片并晋升“一村之影”。
          </div>
        </div>
        {(Object.keys(WAR_VILLAGES) as VillageId[]).map((vId) => {
          const v = WAR_VILLAGES[vId];
          return (
            <div
              key={vId}
              className="panel-card"
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 10,
                borderLeft: `4px solid ${v.color}`,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                <VillageCrestIcon village={vId} size={36} />
                <div>
                  <div style={{ fontSize: 14, fontWeight: 900, color: v.color }}>
                    {v.name}（{v.shortName}）
                  </div>
                  <div style={{ fontSize: 11, color: '#e2e8f0', marginTop: 2 }}>{v.perkLabel}</div>
                </div>
              </div>
              <button className="btn-gold" onClick={() => handleJoinVillage(vId)}>
                加入本村
              </button>
            </div>
          );
        })}
      </div>
    );
  }

  const selectedCity = state.cities.find((c) => c.id === selectedCityId) ?? state.cities[0];
  const isOwnCity = selectedCity.owner === state.village;

  const handleWarAction = (action: 'attack' | 'defend') => {
    const res = executeNationalWarBattle(state, selectedCity.id, action);
    if (res.error) {
      onToast(res.error);
      return;
    }
    setState(res.nextState);
    const loot = [`功勋 +${res.meritGained}`, `银币 +${res.battle.victory ? 1200 : 400}`];
    if (res.cityCaptured) loot.push(`攻克【${selectedCity.name}】！全村士气大振`);

    setActiveBattle({
      title: `国战${action === 'attack' ? '进攻' : '防守'} · ${selectedCity.name}`,
      result: res.battle,
      loot,
    });
  };

  const handleClaimSalary = () => {
    const res = claimDailyWarSalary(state);
    if (res.error) {
      onToast(res.error);
      return;
    }
    setState(res.nextState);
    onToast(
      `领取【${currentRank.title}】俸禄：元宝+${currentRank.dailyYuanbao}、银币+${currentRank.dailySilver}、转生丹+${currentRank.dailyDan}`
    );
  };

  const handleBuyMeritItem = (itemId: string) => {
    const res = purchaseMeritItem(state, itemId);
    if (res.error) {
      onToast(res.error);
      return;
    }
    setState(res.nextState);
    onToast(`功勋兑换成功：${res.rewardNote}`);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {/* Ornate Rank & Salary Banner */}
      <div className="panel-card-gold" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
          <VillageCrestIcon village={state.village} size={38} />
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <Award size={14} color="#fbbf24" />
              <strong style={{ fontSize: 14, color: '#fef3c7' }}>{currentRank.title}</strong>
              {state.warStreak >= 2 && (
                <span style={{ fontSize: 10, background: '#dc2626', color: '#fff', padding: '1px 6px', borderRadius: 99, fontWeight: 800 }}>
                  {state.warStreak}连斩
                </span>
              )}
            </div>
            <div style={{ fontSize: 11, color: '#cbd5e1', marginTop: 2 }}>
              总功勋 {state.merit} · 可兑功勋 <strong style={{ color: '#4ade80' }}>{state.spendableMerit}</strong>
            </div>
            {nextRank && (
              <div style={{ fontSize: 10, color: '#fbbf24' }}>
                距【{nextRank.title}】还差 {nextRank.minMerit - state.merit} 功勋
              </div>
            )}
          </div>
        </div>
        <button
          className={salaryClaimed ? 'btn-ghost' : 'btn-gold'}
          style={{ fontSize: 11, padding: '6px 10px' }}
          disabled={salaryClaimed}
          onClick={handleClaimSalary}
        >
          <Gift size={12} /> {salaryClaimed ? '已领俸禄' : '领每日俸禄'}
        </button>
      </div>

      {/* Sub-tab */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
        <button className={warTab === 'map' ? 'btn-gold' : 'btn-ghost'} onClick={() => setWarTab('map')}>
          <Flag size={13} /> 五国沙盘攻防
        </button>
        <button className={warTab === 'shop' ? 'btn-gold' : 'btn-ghost'} onClick={() => setWarTab('shop')}>
          <ShoppingCart size={13} /> 功勋军需阁
        </button>
      </div>

      {warTab === 'map' ? (
        <>
          {/* Illustrated Antique Parchment Tactical Map */}
          <div
            className="panel-card-gold"
            style={{
              position: 'relative',
              height: 235,
              backgroundImage: 'url(./assets/bg/war_map_bg.jpg)',
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              overflow: 'hidden',
              padding: 0,
            }}
          >
            {state.cities.map((city) => {
              const ownerMeta = WAR_VILLAGES[city.owner];
              const isSel = city.id === selectedCity.id;
              return (
                <button
                  key={city.id}
                  onClick={() => setSelectedCityId(city.id)}
                  style={{
                    position: 'absolute',
                    left: `${city.x}%`,
                    top: `${city.y}%`,
                    transform: 'translate(-50%, -50%)',
                    background: isSel
                      ? 'linear-gradient(180deg, #fef08a, #f59e0b)'
                      : `linear-gradient(180deg, ${ownerMeta.color}, rgba(15,15,25,0.92))`,
                    color: isSel ? '#111827' : '#fff',
                    border: isSel ? '2px solid #dc2626' : '1.5px solid rgba(254,240,138,0.75)',
                    borderRadius: 9,
                    padding: '3px 7px',
                    fontSize: 10,
                    fontWeight: 900,
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                    boxShadow: '0 4px 10px rgba(0,0,0,0.75)',
                    animation: isSel ? 'pulseRing 1.8s infinite' : undefined,
                    zIndex: isSel ? 5 : 2,
                  }}
                >
                  {ownerMeta.kanji}·{city.name.slice(0, 3)}
                </button>
              );
            })}
          </div>

          {/* Selected City Action Box */}
          <div className="panel-card-gold" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <VillageCrestIcon village={selectedCity.owner} size={32} />
                <div>
                  <div style={{ fontSize: 15, fontWeight: 900, color: '#fff' }}>
                    {selectedCity.name}
                    <span style={{ fontSize: 11, color: WAR_VILLAGES[selectedCity.owner].color, marginLeft: 6 }}>
                      [{WAR_VILLAGES[selectedCity.owner].name}]
                    </span>
                  </div>
                  <div style={{ fontSize: 11, color: '#cbd5e1' }}>
                    {selectedCity.region} · 功勋倍率{' '}
                    <strong style={{ color: '#fbbf24' }}>{selectedCity.meritMultiplier}x</strong> · 城防 {selectedCity.hp}/{selectedCity.maxHp}
                  </div>
                </div>
              </div>
            </div>

            <div style={{ height: 8, background: '#0f172a', borderRadius: 99, overflow: 'hidden', border: '1px solid rgba(255,255,255,0.12)' }}>
              <div
                style={{
                  width: `${(selectedCity.hp / selectedCity.maxHp) * 100}%`,
                  height: '100%',
                  background: `linear-gradient(90deg, ${WAR_VILLAGES[selectedCity.owner].color}, #fde047)`,
                }}
              />
            </div>

            <div style={{ display: 'flex', gap: 8 }}>
              {isOwnCity ? (
                <button className="btn-gold" style={{ flex: 1 }} onClick={() => handleWarAction('defend')}>
                  <Shield size={14} /> 驻守御敌（消耗2精力 · 赚功勋）
                </button>
              ) : (
                <button className="btn-primary" style={{ flex: 1 }} onClick={() => handleWarAction('attack')}>
                  <Swords size={14} /> 攻城夺旗（消耗2精力 · 赚功勋）
                </button>
              )}
            </div>
          </div>

          {/* Live War Feed */}
          <div className="panel-card" style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
            <div style={{ fontSize: 12, fontWeight: 900, color: '#fef3c7' }}>前线战报</div>
            {state.warFeed.slice(0, 4).map((wf) => (
              <div key={wf.id} style={{ fontSize: 11, color: '#cbd5e1', lineHeight: 1.45 }}>
                <span style={{ color: WAR_VILLAGES[wf.village].color, fontWeight: 800 }}>[{WAR_VILLAGES[wf.village].kanji}]</span> {wf.text}
              </div>
            ))}
          </div>
        </>
      ) : (
        /* Merit Shop */
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {MERIT_SHOP_ITEMS.map((item) => (
            <div
              key={item.id}
              className="panel-card"
              style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                {item.kind === 'dan' ? (
                  <DanIcon size={30} />
                ) : item.kind === 'peace_shield' ? (
                  <PeaceShieldIcon size={30} />
                ) : (
                  <RecruitTokenIcon size={30} />
                )}
                <div>
                  <div style={{ fontSize: 13, fontWeight: 800, color: '#fef3c7' }}>{item.name}</div>
                  <div style={{ fontSize: 11, color: '#94a3b8' }}>{item.desc}</div>
                </div>
              </div>
              <button
                className={state.spendableMerit >= item.cost ? 'btn-gold' : 'btn-ghost'}
                disabled={state.spendableMerit < item.cost}
                onClick={() => handleBuyMeritItem(item.id)}
                style={{ flexShrink: 0, fontSize: 11 }}
              >
                {item.cost} 功勋
              </button>
            </div>
          ))}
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
