import React, { useState } from 'react';
import { Swords, Star, Gift, Repeat, Skull } from 'lucide-react';
import { CHAPTERS } from '../data/chapters';
import { EQUIPMENT_MAP } from '../data/equipments';
import { NINJA_MAP } from '../data/ninjas';
import { BattleResult, GameState, StageTemplate } from '../data/types';
import { buildEnemyCombatants, buildPlayerCombatants, simulateBattle } from '../engine/battle';
import { grantPlayerExp } from '../engine/store';
import { BattleCanvas } from '../components/BattleCanvas';
import { NinjaPortrait } from '../components/NinjaPortrait';

interface CampaignScreenProps {
  state: GameState;
  setState: React.Dispatch<React.SetStateAction<GameState>>;
  onToast: (msg: string) => void;
}

export const CampaignScreen: React.FC<CampaignScreenProps> = ({ state, setState, onToast }) => {
  const [chapterId, setChapterId] = useState<number>(1);
  const [activeBattle, setActiveBattle] = useState<{
    title: string;
    result: BattleResult;
    loot: string[];
  } | null>(null);

  const chapter = CHAPTERS.find((c) => c.id === chapterId) ?? CHAPTERS[0];
  const chapterStars = chapter.stages.reduce((acc, s) => acc + (state.stageStars[s.id] ?? 0), 0);
  const bossStage = chapter.stages[chapter.stages.length - 1];
  const bossTpl = NINJA_MAP[bossStage.enemySquad[0]?.templateId];

  const isStageUnlocked = (stage: StageTemplate): boolean => {
    if (stage.chapterId === 1 && stage.index === 1) return true;
    const allStages = CHAPTERS.flatMap((c) => c.stages);
    const idx = allStages.findIndex((s) => s.id === stage.id);
    if (idx <= 0) return true;
    const prev = allStages[idx - 1];
    return (state.stageStars[prev.id] ?? 0) > 0;
  };

  const applyStageRewards = (
    prev: GameState,
    stage: StageTemplate,
    starsEarned: number,
    isSweep: boolean
  ): { next: GameState; loot: string[] } => {
    const loot: string[] = [
      `银币 +${stage.rewards.silver}`,
      `主角经验 +${stage.rewards.playerExp}`,
      `兵粮丸 +${stage.rewards.pills}`,
    ];
    let next: GameState = {
      ...prev,
      stamina: prev.stamina - stage.staminaCost,
      silver: prev.silver + stage.rewards.silver,
      pills: prev.pills + stage.rewards.pills,
      reincarnationDan: prev.reincarnationDan + (stage.rewards.reincarnationDan ?? 0),
    };

    if (stage.rewards.reincarnationDan) {
      loot.push(`转生丹 +${stage.rewards.reincarnationDan}`);
    }

    if (stage.rewards.dropNinjaId && Math.random() < (stage.rewards.dropNinjaChance ?? 0.35)) {
      const frags = 4;
      next = {
        ...next,
        ninjaFragments: {
          ...next.ninjaFragments,
          [stage.rewards.dropNinjaId]: (next.ninjaFragments[stage.rewards.dropNinjaId] ?? 0) + frags,
        },
      };
      loot.push(`${NINJA_MAP[stage.rewards.dropNinjaId]?.name.split('·')[0]}碎片 +${frags}`);
    }

    if (stage.rewards.dropEquipId && Math.random() < (stage.rewards.dropEquipChance ?? 0.3)) {
      const eqTpl = EQUIPMENT_MAP[stage.rewards.dropEquipId];
      if (eqTpl) {
        next = {
          ...next,
          equipments: [
            ...next.equipments,
            {
              uid: `eq_drop_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
              templateId: eqTpl.id,
              level: 1,
            },
          ],
        };
        loot.push(`掉落装备【${eqTpl.name}】`);
      }
    }

    if (!isSweep) {
      const prevStars = prev.stageStars[stage.id] ?? 0;
      next = {
        ...next,
        stageStars: {
          ...next.stageStars,
          [stage.id]: Math.max(prevStars, starsEarned),
        },
      };
    }

    next = grantPlayerExp(next, stage.rewards.playerExp);
    return { next, loot };
  };

  const handleBattleStage = (stage: StageTemplate) => {
    if (!isStageUnlocked(stage)) {
      onToast('请先通关前置关卡！');
      return;
    }
    if (state.stamina < stage.staminaCost) {
      onToast(`体力不足（需要 ${stage.staminaCost} 点体力）`);
      return;
    }
    const pTeam = buildPlayerCombatants(state);
    if (pTeam.length === 0) {
      onToast('请先在阵容中上阵至少 1 名忍者！');
      return;
    }
    const eTeam = buildEnemyCombatants(stage.enemySquad, 1.0);
    const result = simulateBattle(pTeam, eTeam);

    if (result.victory) {
      const { next, loot } = applyStageRewards(state, stage, result.stars, false);
      setState(next);
      setActiveBattle({ title: stage.name, result, loot });
    } else {
      setState((prev) => ({
        ...prev,
        stamina: Math.max(0, prev.stamina - Math.ceil(stage.staminaCost / 2)),
      }));
      setActiveBattle({
        title: stage.name,
        result,
        loot: ['返还一半体力', '建议提升装备或招募五星忍者后再战'],
      });
    }
  };

  const handleSweepStage = (stage: StageTemplate) => {
    if ((state.stageStars[stage.id] ?? 0) < 3) {
      onToast('需先以三星通关该关卡才可扫荡！');
      return;
    }
    if (state.stamina < stage.staminaCost) {
      onToast(`体力不足（需要 ${stage.staminaCost} 点体力）`);
      return;
    }
    const { next, loot } = applyStageRewards(state, stage, 3, true);
    setState(next);
    onToast(`扫荡完成：${loot.join(' · ')}`);
  };

  const handleClaimChest = (idx: number) => {
    const key = `${chapter.id}_${idx}`;
    if (state.claimedChapterChests[key]) return;
    const target = chapter.starChestTargets[idx];
    if (chapterStars < target) {
      onToast(`本章节需累计 ${target} 星才可开启宝箱！`);
      return;
    }
    const reward = chapter.starChestRewards[idx];
    setState((prev) => {
      const nextFrags = { ...prev.ninjaFragments };
      if (reward.fragmentNinjaId && reward.fragmentCount) {
        nextFrags[reward.fragmentNinjaId] = (nextFrags[reward.fragmentNinjaId] ?? 0) + reward.fragmentCount;
      }
      return {
        ...prev,
        yuanbao: prev.yuanbao + reward.yuanbao,
        pills: prev.pills + reward.pills,
        reincarnationDan: prev.reincarnationDan + reward.dan,
        ninjaFragments: nextFrags,
        claimedChapterChests: { ...prev.claimedChapterChests, [key]: true },
      };
    });
    const fragTxt =
      reward.fragmentNinjaId && reward.fragmentCount
        ? `、${NINJA_MAP[reward.fragmentNinjaId]?.name.split('·')[0]}碎片+${reward.fragmentCount}`
        : '';
    onToast(`星级宝箱开启！元宝+${reward.yuanbao}、兵粮丸+${reward.pills}、转生丹+${reward.dan}${fragTxt}`);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {/* Chapter Selector */}
      <div style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingBottom: 2 }}>
        {CHAPTERS.map((c) => {
          const active = c.id === chapterId;
          return (
            <button
              key={c.id}
              className={active ? 'btn-gold' : 'btn-ghost'}
              style={{ flexShrink: 0, fontSize: 12, padding: '6px 10px' }}
              onClick={() => setChapterId(c.id)}
            >
              第{c.id}章
            </button>
          );
        })}
      </div>

      {/* Illustrated Chapter Banner with Boss Portrait & Progress */}
      <div
        className="panel-card-gold"
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 9,
          backgroundImage:
            'linear-gradient(125deg, rgba(16,12,24,0.88) 0%, rgba(28,16,32,0.72) 100%), url(/assets/bg/battle_arena.jpg)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
            {bossTpl && <NinjaPortrait template={bossTpl} size="xs" />}
            <div>
              <div style={{ fontSize: 15, fontWeight: 900, color: '#fef3c7', textShadow: '0 2px 4px #000' }}>
                {chapter.name}
              </div>
              <div style={{ fontSize: 11, color: '#cbd5e1' }}>{chapter.subtitle}</div>
            </div>
          </div>
          <div
            style={{
              fontSize: 13,
              fontWeight: 900,
              color: '#fbbf24',
              display: 'flex',
              alignItems: 'center',
              gap: 3,
              background: 'rgba(0,0,0,0.48)',
              padding: '4px 8px',
              borderRadius: 99,
              border: '1px solid rgba(245,158,11,0.4)',
            }}
          >
            <Star size={14} fill="#fbbf24" /> {chapterStars}/15
          </div>
        </div>

        {/* Star Progress Bar */}
        <div style={{ height: 6, background: 'rgba(0,0,0,0.5)', borderRadius: 99, overflow: 'hidden' }}>
          <div
            style={{
              width: `${(chapterStars / 15) * 100}%`,
              height: '100%',
              background: 'linear-gradient(90deg, #f59e0b, #fde047)',
            }}
          />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6 }}>
          {chapter.starChestTargets.map((target, idx) => {
            const claimed = !!state.claimedChapterChests[`${chapter.id}_${idx}`];
            const ready = chapterStars >= target && !claimed;
            return (
              <button
                key={target}
                className={ready ? 'btn-gold' : 'btn-ghost'}
                style={{ fontSize: 11, padding: '6px 4px', opacity: claimed ? 0.55 : 1 }}
                onClick={() => handleClaimChest(idx)}
              >
                <Gift size={13} /> {claimed ? '已领取' : `${target}星宝箱`}
              </button>
            );
          })}
        </div>
      </div>

      {/* Stages List with Enemy Commander Portrait */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {chapter.stages.map((stage) => {
          const stars = state.stageStars[stage.id] ?? 0;
          const unlocked = isStageUnlocked(stage);
          const leadEnemyTpl = NINJA_MAP[stage.enemySquad[0]?.templateId];
          return (
            <div
              key={stage.id}
              className={stage.isBoss ? 'panel-card-gold' : 'panel-card'}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 9,
                opacity: unlocked ? 1 : 0.55,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 9, flex: 1, minWidth: 0 }}>
                {leadEnemyTpl && <NinjaPortrait template={leadEnemyTpl} size="xs" />}
                <div style={{ minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                    {stage.isBoss && <Skull size={14} color="#ef4444" />}
                    <span style={{ fontSize: 13, fontWeight: 900, color: stage.isBoss ? '#fde68a' : '#f8fafc' }}>
                      {stage.name}
                    </span>
                  </div>
                  <div style={{ fontSize: 10, color: '#94a3b8', marginTop: 2 }}>
                    推荐战力 {stage.recommendedPower.toLocaleString()} · 体力 {stage.staminaCost} · 银币 {stage.rewards.silver}
                  </div>
                  {stage.rewards.dropNinjaId && (
                    <div style={{ fontSize: 10, color: '#4ade80', marginTop: 2 }}>
                      掉落：{NINJA_MAP[stage.rewards.dropNinjaId]?.name.split('·')[0]}碎片
                      {stage.rewards.dropEquipId ? ` / ${EQUIPMENT_MAP[stage.rewards.dropEquipId]?.name}` : ''}
                    </div>
                  )}
                  <div style={{ display: 'flex', gap: 2, marginTop: 3 }}>
                    {[1, 2, 3].map((s) => (
                      <Star
                        key={s}
                        size={12}
                        fill={s <= stars ? '#fbbf24' : 'transparent'}
                        color={s <= stars ? '#fbbf24' : '#475569'}
                      />
                    ))}
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 5, flexShrink: 0 }}>
                <button
                  className="btn-primary"
                  style={{ padding: '6px 11px', fontSize: 12 }}
                  disabled={!unlocked}
                  onClick={() => handleBattleStage(stage)}
                >
                  <Swords size={12} /> 挑战
                </button>
                {stars >= 3 && (
                  <button
                    className="btn-ghost"
                    style={{ padding: '4px 9px', fontSize: 11 }}
                    onClick={() => handleSweepStage(stage)}
                  >
                    <Repeat size={11} /> 扫荡
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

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
