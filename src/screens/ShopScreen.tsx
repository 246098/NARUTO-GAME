import React, { useEffect, useState } from 'react';
import { Sparkles, ShoppingBag, Tv, Ticket } from 'lucide-react';
import { NINJA_MAP } from '../data/ninjas';
import { GachaRecord, GameState } from '../data/types';
import { BANNERS, BannerId, performGacha } from '../engine/gacha';
import { getTodayKey } from '../engine/nationalWar';
import { sound } from '../engine/sound';
import { showRewardedAd } from '../platform/douyin';
import { NinjaPortrait } from '../components/NinjaPortrait';
import {
  ChakraEnergyIcon,
  DanIcon,
  PillIcon,
  RamenStaminaIcon,
  RecruitTokenIcon,
  SilverCoinIcon,
} from '../components/GameIcons';

interface ShopScreenProps {
  state: GameState;
  setState: React.Dispatch<React.SetStateAction<GameState>>;
  onToast: (msg: string) => void;
  initialSubTab?: 'gacha' | 'items';
}

const BANNER_SHOWCASE: Record<BannerId, { featuredIds: string[]; tag: string }> = {
  ten_thousand: { featuredIds: ['golden_flash', 'crimson_moon', 'flame_fox'], tag: 'UP! 50抽必出5★' },
  hundred: { featuredIds: ['silver_mask', 'crimson_raven'], tag: '精锐4★高爆率' },
  genin: { featuredIds: ['cherry_fist', 'sand_emperor'], tag: '银币畅抽狗粮' },
};

export const ShopScreen: React.FC<ShopScreenProps> = ({ state, setState, onToast, initialSubTab }) => {
  const [subTab, setSubTab] = useState<'gacha' | 'items'>(initialSubTab ?? 'gacha');

  useEffect(() => {
    if (initialSubTab) {
      setSubTab(initialSubTab);
    }
  }, [initialSubTab]);
  const [pullResults, setPullResults] = useState<GachaRecord[] | null>(null);

  const handlePull = (bannerId: BannerId, count: 1 | 10, useToken = false) => {
    const res = performGacha(state, bannerId, count, useToken);
    if (res.error) {
      onToast(res.error);
      return;
    }
    sound.playVictory();
    setState(res.nextState);
    setPullResults(res.records);
  };

  const handleBuyItem = (
    name: string,
    yuanbaoCost: number,
    applyFn: (prev: GameState) => GameState
  ) => {
    if (state.yuanbao < yuanbaoCost) {
      onToast('元宝不足！');
      return;
    }
    setState((prev) => applyFn({ ...prev, yuanbao: prev.yuanbao - yuanbaoCost }));
    onToast(`购买成功：【${name}】`);
  };

  const today = getTodayKey();
  const adsToday = state.lastAdDay === today ? state.adClaimsToday : 0;

  const handleWatchAdForPull = () => {
    if (adsToday >= 5) {
      onToast('今日免费观看次数已达上限 (5/5)');
      return;
    }
    showRewardedAd('免费万里招募令', '万里招募令 ×1 + 元宝 ×100', () => {
      setState((prev) => ({
        ...prev,
        recruitTokens: prev.recruitTokens + 1,
        yuanbao: prev.yuanbao + 100,
        lastAdDay: today,
        adClaimsToday: (prev.lastAdDay === today ? prev.adClaimsToday : 0) + 1,
      }));
      onToast('已发放万里招募令 ×1 与 元宝 ×100！');
    });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
        <button className={subTab === 'gacha' ? 'btn-gold' : 'btn-ghost'} onClick={() => setSubTab('gacha')}>
          <Sparkles size={14} /> 忍者招募馆
        </button>
        <button className={subTab === 'items' ? 'btn-gold' : 'btn-ghost'} onClick={() => setSubTab('items')}>
          <ShoppingBag size={14} /> 珍宝道具铺
        </button>
      </div>

      {subTab === 'gacha' ? (
        <>
          <div className="panel-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <RecruitTokenIcon size={30} />
              <div>
                <div style={{ fontSize: 12, fontWeight: 900, color: '#fbbf24' }}>
                  万里保底进度：{state.gachaPity} / 50
                </div>
                <div style={{ fontSize: 10, color: '#cbd5e1' }}>
                  持有招募令 {state.recruitTokens} 枚 · 重复高星卡自动转碎片
                </div>
              </div>
            </div>
            <button className="btn-primary" style={{ fontSize: 11, flexShrink: 0 }} onClick={handleWatchAdForPull}>
              <Tv size={12} /> 领招募令 ({adsToday}/5)
            </button>
          </div>

          {(['ten_thousand', 'hundred', 'genin'] as BannerId[]).map((bId) => {
            const b = BANNERS[bId];
            const showcase = BANNER_SHOWCASE[bId];
            const unitLabel = b.currency === 'silver' ? '银币' : '元宝';
            return (
              <div
                key={b.id}
                className={b.id === 'ten_thousand' ? 'panel-card-gold' : 'panel-card'}
                style={{
                  position: 'relative',
                  overflow: 'hidden',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10,
                  backgroundImage:
                    b.id === 'ten_thousand'
                      ? 'linear-gradient(120deg, rgba(16,10,22,0.86) 0%, rgba(28,12,26,0.58) 100%), url(/assets/bg/gacha_banner_bg.svg)'
                      : 'linear-gradient(120deg, rgba(18,14,28,0.92) 0%, rgba(30,20,44,0.82) 100%), url(/assets/bg/gacha_banner_bg.svg)',
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 3 }}>
                      <span
                        style={{
                          fontSize: 10,
                          fontWeight: 900,
                          padding: '2px 7px',
                          borderRadius: 99,
                          background: b.id === 'ten_thousand' ? '#dc2626' : '#334155',
                          border: '1px solid rgba(254,240,138,0.55)',
                          color: '#fef08a',
                        }}
                      >
                        {showcase.tag}
                      </span>
                      <span style={{ fontSize: 10, color: '#4ade80', fontWeight: 800 }}>
                        5★ {(b.rates[5] * 100).toFixed(0)}%
                      </span>
                    </div>
                    <div style={{ fontSize: 16, fontWeight: 900, color: b.id === 'ten_thousand' ? '#fde047' : '#fff', textShadow: '0 2px 4px #000' }}>
                      {b.name}
                    </div>
                    <div style={{ fontSize: 11, color: '#cbd5e1', marginTop: 2 }}>{b.subtitle}</div>
                  </div>

                  {/* Overlapping Hero Portrait Collage */}
                  <div style={{ display: 'flex', alignItems: 'center', paddingRight: 4 }}>
                    {showcase.featuredIds.map((nid, idx) => {
                      const tpl = NINJA_MAP[nid];
                      if (!tpl) return null;
                      return (
                        <div
                          key={nid}
                          style={{
                            marginLeft: idx === 0 ? 0 : -18,
                            transform: `rotate(${(idx - 1) * 5}deg)`,
                            zIndex: idx + 1,
                          }}
                        >
                          <NinjaPortrait template={tpl} size="xs" />
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 7 }}>
                  {b.id === 'ten_thousand' && state.recruitTokens > 0 && (
                    <button
                      className="btn-primary"
                      style={{ flex: 1, fontSize: 12 }}
                      onClick={() => handlePull('ten_thousand', 1, true)}
                    >
                      <Ticket size={13} /> 用令单抽
                    </button>
                  )}
                  <button
                    className="btn-ghost"
                    style={{ flex: 1, fontSize: 12 }}
                    onClick={() => handlePull(b.id, 1)}
                  >
                    单抽 ({b.singleCost}{unitLabel})
                  </button>
                  <button
                    className="btn-gold"
                    style={{ flex: 1.25, fontSize: 12 }}
                    onClick={() => handlePull(b.id, 10)}
                  >
                    十连招募 ({b.tenCost}{unitLabel})
                  </button>
                </div>
              </div>
            );
          })}
        </>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div className="panel-card" style={shopRowStyle}>
            <div style={shopLeftStyle}>
              <RamenStaminaIcon size={30} />
              <div>
                <div style={shopTitleStyle}>豪华一乐拉面（体力+60）</div>
                <div style={shopDescStyle}>立即恢复大量体力用于刷本历练</div>
              </div>
            </div>
            <button
              className="btn-gold"
              onClick={() =>
                handleBuyItem('豪华一乐拉面', 60, (p) => ({ ...p, stamina: p.stamina + 60 }))
              }
            >
              60 元宝
            </button>
          </div>

          <div className="panel-card" style={shopRowStyle}>
            <div style={shopLeftStyle}>
              <ChakraEnergyIcon size={30} />
              <div>
                <div style={shopTitleStyle}>秘制精力丸（精力+20）</div>
                <div style={shopDescStyle}>用于夺宝抢碎片、竞技场切磋与国战</div>
              </div>
            </div>
            <button
              className="btn-gold"
              onClick={() =>
                handleBuyItem('秘制精力丸', 50, (p) => ({ ...p, energy: p.energy + 20 }))
              }
            >
              50 元宝
            </button>
          </div>

          <div className="panel-card" style={shopRowStyle}>
            <div style={shopLeftStyle}>
              <PillIcon size={30} />
              <div>
                <div style={shopTitleStyle}>兵粮丸大礼包 ×25</div>
                <div style={shopDescStyle}>快速将主力忍者升至满级 50 级</div>
              </div>
            </div>
            <button
              className="btn-gold"
              onClick={() =>
                handleBuyItem('兵粮丸×25', 160, (p) => ({ ...p, pills: p.pills + 25 }))
              }
            >
              160 元宝
            </button>
          </div>

          <div className="panel-card" style={shopRowStyle}>
            <div style={shopLeftStyle}>
              <DanIcon size={30} />
              <div>
                <div style={shopTitleStyle}>转生仙丹 ×6</div>
                <div style={shopDescStyle}>50级满级忍者转生突破必备道具</div>
              </div>
            </div>
            <button
              className="btn-gold"
              onClick={() =>
                handleBuyItem('转生仙丹×6', 240, (p) => ({
                  ...p,
                  reincarnationDan: p.reincarnationDan + 6,
                }))
              }
            >
              240 元宝
            </button>
          </div>

          <div className="panel-card" style={shopRowStyle}>
            <div style={shopLeftStyle}>
              <SilverCoinIcon size={30} />
              <div>
                <div style={shopTitleStyle}>银币钱庄宝匣（+30,000 银币）</div>
                <div style={shopDescStyle}>强化装备与转生不再缺银币</div>
              </div>
            </div>
            <button
              className="btn-gold"
              onClick={() =>
                handleBuyItem('3万银币', 120, (p) => ({ ...p, silver: p.silver + 30000 }))
              }
            >
              120 元宝
            </button>
          </div>
        </div>
      )}

      {/* Compact Dazzling Gacha Reveal Modal */}
      {pullResults && (
        <div className="modal-backdrop" onClick={() => setPullResults(null)}>
          <div
            className="modal-sheet"
            style={{
              padding: 12,
              backgroundImage:
                'radial-gradient(circle at 50% 25%, rgba(245,158,11,0.22), rgba(16,11,26,0.98) 68%)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ textAlign: 'center', marginBottom: 8 }}>
              <div style={{ fontSize: 16, fontWeight: 900, color: '#fde047' }}>
                {pullResults.length > 1 ? '✦ 忍界十连招募揭晓 ✦' : '✦ 招募成功 ✦'}
              </div>
              <div style={{ fontSize: 10, color: '#cbd5e1' }}>重复四/五星卡牌已自动转化为合成碎片</div>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: pullResults.length === 1 ? '1fr' : 'repeat(5, 1fr)',
                gap: 5,
                justifyItems: 'center',
                marginBottom: 10,
              }}
            >
              {pullResults.map((rec, i) => {
                const tpl = NINJA_MAP[rec.templateId];
                return (
                  <div
                    key={i}
                    style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}
                  >
                    <NinjaPortrait
                      template={tpl}
                      size={pullResults.length === 1 ? 'lg' : 'xs'}
                      showName={pullResults.length === 1}
                    />
                    <span
                      style={{
                        fontSize: 9,
                        color: rec.rarity === 5 ? '#fbbf24' : rec.rarity === 4 ? '#c084fc' : '#94a3b8',
                        fontWeight: 700,
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {tpl.name.split('·')[0]}
                    </span>
                    {rec.isDuplicate && (
                      <span style={{ fontSize: 8, color: '#4ade80', fontWeight: 800 }}>
                        碎片+{rec.fragmentsGained}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>

            <button className="btn-gold" style={{ width: '100%' }} onClick={() => setPullResults(null)}>
              收入麾下
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

const shopRowStyle: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  gap: 8,
};
const shopLeftStyle: React.CSSProperties = { display: 'flex', alignItems: 'center', gap: 9 };
const shopTitleStyle: React.CSSProperties = { fontSize: 13, fontWeight: 800, color: '#fef3c7' };
const shopDescStyle: React.CSSProperties = { fontSize: 11, color: '#94a3b8', marginTop: 2 };
