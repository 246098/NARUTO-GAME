import { NINJA_MAP } from '../../data/ninjas';
import {
  BOSS_SHOP_ITEMS,
  EXAM_MILESTONES,
  NINJA_EXAM_STAGES,
  RAMEN_SLOTS,
  SUPER_NINJA_BOSSES,
  TOWER_MAX_FLOOR,
} from '../../data/pve';
import {
  BOSS_COOLDOWN_MS,
  BOSS_DAILY_LIMIT,
  EXAM_DAILY_LIMIT,
  MONEY_TREE_DAILY_LIMIT,
  MoraChoice,
  SUPER_DAILY_LIMIT,
  batchRefineSouls,
  buyBossShopItem,
  buyMoraLife,
  buySecretShopSlot,
  challengeNinjaExam,
  challengeSuperNinja,
  challengeTowerFloor,
  challengeWorldBoss,
  claimExamMilestone,
  claimMoraChest,
  claimRamen,
  clearBossCooldown,
  enhanceBossBuff,
  ensurePveDailyReset,
  getMoraLeaderboard,
  getTowerFloorConfig,
  getWorldBossConfig,
  getWorldBossLeaderboard,
  playMoraRound,
  refreshSecretShop,
  shakeMoneyTree,
  sweepTower,
} from '../../engine/pve';
import { RuntimeSurface } from '../platformAdapter';
import { DouyinAppContext, PveSubTab } from '../types';
import {
  FONT_FAMILY,
  HitBox,
  addHitBox,
  drawButton,
  drawNinjaCard,
  fillRoundRect,
  fitText,
} from '../uiPrimitives';
import {
  drawMoneyTreeVector,
  drawMoraHandVector,
  drawPveGlyph,
  drawRamenBowlVector,
  drawTowerVector,
  drawWorldBossVector,
} from '../vectorArt';

const PVE_TABS: Array<{ id: PveSubTab; label: string }> = [
  { id: 'tower', label: '爬塔' },
  { id: 'boss', label: 'Boss' },
  { id: 'exam', label: '忍考' },
  { id: 'super', label: '超忍' },
  { id: 'daily', label: '日常' },
  { id: 'secret', label: '秘店' },
];

export function renderPveContent(
  ctx: CanvasRenderingContext2D,
  surface: RuntimeSurface,
  app: DouyinAppContext,
  hits: HitBox[],
  y0: number,
  now: number
): number {
  const X = 10;
  const CW = surface.width - 20;
  let y = y0;

  // Ensure daily reset seamlessly if crossing midnight
  const synced = ensurePveDailyReset(app.state);
  if (synced !== app.state) {
    app.setState(synced);
  }

  // 6 compact sub-tabs
  const gap = 4;
  const tw = (CW - gap * 5) / 6;
  PVE_TABS.forEach((t, idx) => {
    const tx = X + idx * (tw + gap);
    const active = app.pveSubTab === t.id;
    fillRoundRect(
      ctx,
      tx,
      y,
      tw,
      34,
      8,
      active ? '#b91c1c' : '#1d162c',
      active ? '#fde047' : 'rgba(255,255,255,0.12)',
      1.2
    );
    drawPveGlyph(ctx, t.id, tx + tw / 2, y + 11, 13, active ? '#fef08a' : '#94a3b8');
    ctx.font = `800 10px ${FONT_FAMILY}`;
    ctx.fillStyle = active ? '#fffbeb' : '#cbd5e1';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(t.label, tx + tw / 2, y + 25.5);
    addHitBox(hits, `pve_tab_${t.id}`, tx, y, tw, 34, () => {
      app.setPveSubTab(t.id);
    });
  });
  y += 42;

  if (app.pveSubTab === 'tower') return renderTowerTab(ctx, app, hits, X, CW, y);
  if (app.pveSubTab === 'boss') return renderBossTab(ctx, app, hits, X, CW, y, now);
  if (app.pveSubTab === 'exam') return renderExamTab(ctx, app, hits, X, CW, y);
  if (app.pveSubTab === 'super') return renderSuperTab(ctx, surface, app, hits, X, CW, y);
  if (app.pveSubTab === 'daily') return renderDailyTab(ctx, app, hits, X, CW, y, now);
  return renderSecretTab(ctx, app, hits, X, CW, y);
}

/* ==================== 1. 无尽爬塔 & 扫荡 ==================== */

function renderTowerTab(
  ctx: CanvasRenderingContext2D,
  app: DouyinAppContext,
  hits: HitBox[],
  X: number,
  CW: number,
  y0: number
): number {
  const { state } = app;
  const { pve } = state;
  let y = y0;

  const curFloor = Math.min(TOWER_MAX_FLOOR, pve.towerFloor);
  const clearedAll = pve.towerFloor > TOWER_MAX_FLOOR;
  const cfg = getTowerFloorConfig(curFloor);

  fillRoundRect(ctx, X, y, CW, 176, 12, '#24182e', '#f59e0b', 1.4);
  fillRoundRect(ctx, X + 10, y + 12, 86, 98, 10, 'rgba(0,0,0,0.42)', '#f59e0b', 1.2);
  drawTowerVector(ctx, X + 53, y + 60, 82, curFloor);

  const rx = X + 106;
  const rw = CW - 116;
  ctx.font = `900 14px ${FONT_FAMILY}`;
  ctx.fillStyle = '#fef3c7';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(clearedAll ? `试炼塔已全破 (${TOWER_MAX_FLOOR}层)` : cfg.name, rx, y + 22);

  ctx.font = `700 10.5px ${FONT_FAMILY}`;
  ctx.fillStyle = '#fbbf24';
  ctx.fillText(`历史最高层数：第 ${pve.towerBestFloor} / ${TOWER_MAX_FLOOR} 层`, rx, y + 42);

  ctx.font = `600 10.5px ${FONT_FAMILY}`;
  ctx.fillStyle = '#cbd5e1';
  ctx.fillText(`推荐战力：${cfg.recommendedPower.toLocaleString()} · 免费挑战`, rx, y + 61);
  ctx.fillStyle = '#4ade80';
  ctx.fillText(
    fitText(
      ctx,
      `本层奖励：银+${cfg.rewards.silver} 突破石+${cfg.rewards.breakthroughStones}${cfg.rewards.yuanbao > 0 ? ` 元宝+${cfg.rewards.yuanbao}` : ''}`,
      rw,
      ctx.font
    ),
    rx,
    y + 80
  );
  ctx.fillStyle = '#94a3b8';
  ctx.fillText(
    pve.towerSweepsToday === 0 ? '今日首次一键扫荡免费！' : '再次扫荡消耗 50 元宝',
    rx,
    y + 98
  );

  const hw = (CW - 26) / 2;
  drawButton(ctx, hits, {
    id: 'tower_challenge',
    x: X + 10,
    y: y + 124,
    w: hw,
    h: 36,
    label: clearedAll ? '已通关全塔' : `挑战第 ${curFloor} 层`,
    variant: clearedAll ? 'ghost' : 'red',
    disabled: clearedAll,
    onTap: () => {
      const res = challengeTowerFloor(app.state);
      if (res.error) app.showToast(res.error);
      else {
        app.setState(res.nextState);
        app.startBattle(cfg.name, res.battle, res.loot);
      }
    },
  });
  drawButton(ctx, hits, {
    id: 'tower_sweep',
    x: X + 16 + hw,
    y: y + 124,
    w: hw,
    h: 36,
    label: pve.towerSweepsToday === 0 ? '免费扫荡' : '扫荡 (50元宝)',
    variant: 'gold',
    disabled: pve.towerBestFloor <= 0,
    onTap: () => {
      const res = sweepTower(app.state);
      if (res.error) app.showToast(res.error);
      else {
        app.setState(res.nextState);
        app.showToast(
          `扫荡至第${pve.towerBestFloor}层！银+${res.silverGained} 突破石+${res.stonesGained} 元宝+${res.yuanbaoGained}`
        );
      }
    },
  });
  y += 186;

  // Upcoming 4 floors preview
  ctx.font = `800 12px ${FONT_FAMILY}`;
  ctx.fillStyle = '#fde68a';
  ctx.textAlign = 'left';
  ctx.fillText('前方楼层奖励预览（每5层首领必掉元宝与神卡精粹）', X + 2, y + 10);
  y += 22;

  for (let i = 0; i < 4; i++) {
    const f = curFloor + i;
    if (f > TOWER_MAX_FLOOR) break;
    const fCfg = getTowerFloorConfig(f);
    fillRoundRect(ctx, X, y, CW, 46, 9, '#1d162c', fCfg.isBoss ? '#ef4444' : 'rgba(255,255,255,0.1)', 1);
    ctx.font = `800 11.5px ${FONT_FAMILY}`;
    ctx.fillStyle = fCfg.isBoss ? '#fca5a5' : '#fef3c7';
    ctx.fillText(fCfg.name, X + 10, y + 16);
    ctx.font = `600 10px ${FONT_FAMILY}`;
    ctx.fillStyle = '#94a3b8';
    ctx.fillText(
      `银币+${fCfg.rewards.silver} · 突破石+${fCfg.rewards.breakthroughStones} · 口粮+${fCfg.rewards.petFood}${fCfg.isBoss ? ` · 元宝+${fCfg.rewards.yuanbao}` : ''}`,
      X + 10,
      y + 33
    );
    y += 52;
  }

  return y + 10;
}

/* ==================== 2. 世界 Boss 战 ==================== */

function renderBossTab(
  ctx: CanvasRenderingContext2D,
  app: DouyinAppContext,
  hits: HitBox[],
  X: number,
  CW: number,
  y0: number,
  now: number
): number {
  const { state } = app;
  const { pve } = state;
  let y = y0;

  const boss = getWorldBossConfig(pve.bossId);
  const remainCd = Math.max(0, Math.ceil((pve.bossLastChallengeAt + BOSS_COOLDOWN_MS - now) / 1000));
  const hpPct = Math.max(0, Math.min(1, pve.bossHp / Math.max(1, pve.bossMaxHp)));

  fillRoundRect(ctx, X, y, CW, 198, 12, '#24182e', boss.accentColor, 1.4);
  fillRoundRect(ctx, X + 10, y + 12, 82, 82, 10, 'rgba(0,0,0,0.45)', boss.accentColor, 1.2);
  drawWorldBossVector(ctx, boss.id, X + 51, y + 53, 74, now);

  const rx = X + 102;
  const rw = CW - 112;
  ctx.font = `900 14px ${FONT_FAMILY}`;
  ctx.fillStyle = '#fef3c7';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(`${boss.name} · ${boss.title}`, rx, y + 20);

  // Boss HP bar
  fillRoundRect(ctx, rx, y + 34, rw, 14, 6, '#1f1215', boss.accentColor, 1);
  fillRoundRect(ctx, rx + 1, y + 35, Math.max(4, (rw - 2) * hpPct), 12, 5, boss.accentColor);
  ctx.font = `800 9.5px ${FONT_FAMILY}`;
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.fillText(`${pve.bossHp.toLocaleString()} / ${pve.bossMaxHp.toLocaleString()}`, rx + rw / 2, y + 41.5);

  ctx.textAlign = 'left';
  ctx.font = `600 10.5px ${FONT_FAMILY}`;
  ctx.fillStyle = '#fbbf24';
  ctx.fillText(
    `鼓舞加成：+${pve.bossBuffPct}% · 今日次数：${BOSS_DAILY_LIMIT - pve.bossChallengesToday}/${BOSS_DAILY_LIMIT}`,
    rx,
    y + 62
  );
  ctx.fillStyle = '#4ade80';
  ctx.fillText(
    `累计伤害：${pve.bossTotalDamage.toLocaleString()} · 积分：${pve.bossPoints}`,
    rx,
    y + 80
  );

  const hw = (CW - 26) / 2;
  drawButton(ctx, hits, {
    id: 'boss_buff_silver',
    x: X + 10,
    y: y + 104,
    w: hw,
    h: 32,
    label: '银币鼓舞 +15% (3000银)',
    variant: 'ghost',
    fontSize: 10,
    onTap: () => {
      const res = enhanceBossBuff(app.state, 'silver');
      if (res.error) app.showToast(res.error);
      else {
        app.setState(res.nextState);
        app.showToast('战意沸腾！攻击与查克拉 +15%');
      }
    },
  });
  drawButton(ctx, hits, {
    id: 'boss_buff_yuanbao',
    x: X + 16 + hw,
    y: y + 104,
    w: hw,
    h: 32,
    label: '元宝鼓舞 +25% (30元宝)',
    variant: 'gold',
    fontSize: 10,
    onTap: () => {
      const res = enhanceBossBuff(app.state, 'yuanbao');
      if (res.error) app.showToast(res.error);
      else {
        app.setState(res.nextState);
        app.showToast('至尊鼓舞！攻击与查克拉 +25%');
      }
    },
  });

  drawButton(ctx, hits, {
    id: 'boss_fight',
    x: X + 10,
    y: y + 144,
    w: remainCd > 0 ? hw : CW - 20,
    h: 38,
    label: remainCd > 0 ? `冷却中 (${remainCd}s)` : '讨伐世界 Boss',
    variant: remainCd > 0 ? 'ghost' : 'red',
    disabled: remainCd > 0 || pve.bossChallengesToday >= BOSS_DAILY_LIMIT,
    onTap: () => {
      const res = challengeWorldBoss(app.state);
      if (res.error) app.showToast(res.error);
      else {
        app.setState(res.nextState);
        app.startBattle(`世界Boss · ${boss.name}`, res.battle, res.loot);
      }
    },
  });
  if (remainCd > 0) {
    drawButton(ctx, hits, {
      id: 'boss_clear_cd',
      x: X + 16 + hw,
      y: y + 144,
      w: hw,
      h: 38,
      label: '消除冷却 (20元宝)',
      variant: 'gold',
      onTap: () => {
        const res = clearBossCooldown(app.state);
        if (res.error) app.showToast(res.error);
        else {
          app.setState(res.nextState);
          app.showToast('已清除讨伐冷却，可立即再战！');
        }
      },
    });
  }
  y += 206;

  // Leaderboard
  ctx.font = `800 12px ${FONT_FAMILY}`;
  ctx.fillStyle = '#fde68a';
  ctx.textAlign = 'left';
  ctx.fillText('全服讨伐伤害排行榜（拟真榜）', X + 2, y + 10);
  y += 22;

  const board = getWorldBossLeaderboard(state).slice(0, 6);
  board.forEach((row, idx) => {
    fillRoundRect(
      ctx,
      X,
      y,
      CW,
      32,
      7,
      row.isPlayer ? '#2b1d40' : '#171124',
      row.isPlayer ? '#fbbf24' : 'rgba(255,255,255,0.08)',
      1
    );
    ctx.font = `800 11px ${FONT_FAMILY}`;
    ctx.fillStyle = idx === 0 ? '#fbbf24' : row.isPlayer ? '#4ade80' : '#cbd5e1';
    ctx.textAlign = 'left';
    ctx.fillText(`#${idx + 1}  ${row.name}`, X + 10, y + 16);
    ctx.textAlign = 'right';
    ctx.fillText(`${row.damage.toLocaleString()} 伤害`, X + CW - 10, y + 16);
    y += 37;
  });

  y += 6;
  ctx.font = `800 12px ${FONT_FAMILY}`;
  ctx.fillStyle = '#fde68a';
  ctx.textAlign = 'left';
  ctx.fillText(`Boss 积分军需阁（当前积分：${pve.bossPoints}）`, X + 2, y + 10);
  y += 22;

  BOSS_SHOP_ITEMS.forEach((it) => {
    fillRoundRect(ctx, X, y, CW, 46, 9, '#1d162c', 'rgba(255,255,255,0.1)', 1);
    ctx.font = `800 11.5px ${FONT_FAMILY}`;
    ctx.fillStyle = '#fef3c7';
    ctx.fillText(it.name, X + 10, y + 16);
    ctx.font = `600 10px ${FONT_FAMILY}`;
    ctx.fillStyle = '#94a3b8';
    ctx.fillText(it.desc, X + 10, y + 33);
    drawButton(ctx, hits, {
      id: `bs_buy_${it.id}`,
      x: X + CW - 84,
      y: y + 8,
      w: 74,
      h: 30,
      label: `${it.cost} 积分`,
      variant: 'gold',
      fontSize: 10.5,
      onTap: () => {
        const res = buyBossShopItem(app.state, it.id);
        if (res.error) app.showToast(res.error);
        else {
          app.setState(res.nextState);
          app.showToast(`兑换成功：【${res.note}】`);
        }
      },
    });
    y += 52;
  });

  return y + 10;
}

/* ==================== 3. 忍者考试 ==================== */

function renderExamTab(
  ctx: CanvasRenderingContext2D,
  app: DouyinAppContext,
  hits: HitBox[],
  X: number,
  CW: number,
  y0: number
): number {
  const { pve } = app.state;
  let y = y0;

  const cfg = NINJA_EXAM_STAGES[Math.max(0, Math.min(NINJA_EXAM_STAGES.length - 1, pve.examStage - 1))];
  fillRoundRect(ctx, X, y, CW, 128, 12, '#24182e', '#38bdf8', 1.3);
  ctx.font = `900 14px ${FONT_FAMILY}`;
  ctx.fillStyle = '#fef3c7';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(cfg.name, X + 10, y + 20);
  ctx.font = `700 10.5px ${FONT_FAMILY}`;
  ctx.fillStyle = '#7dd3fc';
  ctx.fillText(
    `当前积分：${pve.examScore} · 今日剩余次数：${EXAM_DAILY_LIMIT - pve.examAttemptsToday}/${EXAM_DAILY_LIMIT}`,
    X + 10,
    y + 42
  );
  ctx.font = `600 10px ${FONT_FAMILY}`;
  ctx.fillStyle = '#cbd5e1';
  ctx.fillText(`最高通过第 ${pve.examBestStage} 关 · 难度越高积分倍率越高`, X + 10, y + 61);

  const bw = (CW - 28) / 3;
  const diffs: Array<{ id: 'normal' | 'hard' | 'hell'; label: string; var: 'green' | 'gold' | 'red' }> = [
    { id: 'normal', label: '普通 (1x分)', var: 'green' },
    { id: 'hard', label: '困难 (1.5x)', var: 'gold' },
    { id: 'hell', label: '炼狱 (2.2x)', var: 'red' },
  ];
  diffs.forEach((d, idx) => {
    drawButton(ctx, hits, {
      id: `exam_${d.id}`,
      x: X + 10 + idx * (bw + 4),
      y: y + 78,
      w: bw,
      h: 36,
      label: d.label,
      variant: d.var,
      fontSize: 10.5,
      disabled: pve.examAttemptsToday >= EXAM_DAILY_LIMIT,
      onTap: () => {
        const res = challengeNinjaExam(app.state, d.id);
        if (res.error) app.showToast(res.error);
        else {
          app.setState(res.nextState);
          app.startBattle(`${cfg.name} (${d.label})`, res.battle, res.loot);
        }
      },
    });
  });
  y += 138;

  ctx.font = `800 12px ${FONT_FAMILY}`;
  ctx.fillStyle = '#fde68a';
  ctx.fillText('忍考积分里程碑宝箱', X + 2, y + 10);
  y += 22;

  EXAM_MILESTONES.forEach((m) => {
    const claimed = pve.examMilestonesClaimed.includes(m.index);
    const ready = !claimed && pve.examScore >= m.targetScore;
    fillRoundRect(ctx, X, y, CW, 50, 9, '#1d162c', ready ? '#4ade80' : 'rgba(255,255,255,0.1)', 1.1);
    ctx.font = `800 11.5px ${FONT_FAMILY}`;
    ctx.fillStyle = '#fef3c7';
    ctx.fillText(`${m.label}（需 ${m.targetScore} 积分）`, X + 10, y + 17);
    ctx.font = `600 10px ${FONT_FAMILY}`;
    ctx.fillStyle = '#94a3b8';
    ctx.fillText(`元宝+${m.yuanbao} · 兵粮丸+${m.pills} · 忍术卷+${m.jutsuScrolls}`, X + 10, y + 35);
    drawButton(ctx, hits, {
      id: `exam_m_${m.index}`,
      x: X + CW - 74,
      y: y + 10,
      w: 64,
      h: 30,
      label: claimed ? '已领取' : ready ? '领取' : '未达成',
      variant: claimed ? 'ghost' : ready ? 'gold' : 'ghost',
      disabled: !ready,
      onTap: () => {
        const res = claimExamMilestone(app.state, m.index);
        if (res.error) app.showToast(res.error);
        else {
          app.setState(res.nextState);
          app.showToast(`领取【${m.label}】成功！元宝+${m.yuanbao}`);
        }
      },
    });
    y += 56;
  });

  return y + 10;
}

/* ==================== 4. 超忍挑战 ==================== */

function renderSuperTab(
  ctx: CanvasRenderingContext2D,
  surface: RuntimeSurface,
  app: DouyinAppContext,
  hits: HitBox[],
  X: number,
  CW: number,
  y0: number
): number {
  const { pve } = app.state;
  let y = y0;

  fillRoundRect(ctx, X, y, CW, 40, 9, '#24182e', '#a855f7', 1.1);
  ctx.font = `800 12px ${FONT_FAMILY}`;
  ctx.fillStyle = '#f3e8ff';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(
    `传说超忍试炼 · 今日剩余次数：${SUPER_DAILY_LIMIT - pve.superChallengeAttemptsToday}/${SUPER_DAILY_LIMIT}`,
    X + 10,
    y + 20
  );
  y += 48;

  SUPER_NINJA_BOSSES.forEach((boss) => {
    const tpl = NINJA_MAP[boss.templateId];
    const clearedDiff = pve.superCleared[boss.id] ?? 0;
    fillRoundRect(ctx, X, y, CW, 118, 12, '#1d162c', '#f59e0b', 1.2);
    if (tpl) {
      drawNinjaCard(ctx, surface, tpl, { x: X + 10, y: y + 12, w: 62, h: 80, showStar: false });
    }
    const rx = X + 82;
    ctx.font = `900 13px ${FONT_FAMILY}`;
    ctx.fillStyle = '#fef3c7';
    ctx.textAlign = 'left';
    ctx.fillText(boss.name, rx, y + 20);
    ctx.font = `600 10.5px ${FONT_FAMILY}`;
    ctx.fillStyle = '#fbbf24';
    ctx.fillText(`${boss.title} · 最高通关：${clearedDiff > 0 ? `${clearedDiff}★难度` : '未首通'}`, rx, y + 40);
    ctx.fillStyle = '#94a3b8';
    ctx.fillText('掉落：忍魂 · 元宝 · 五星专属碎片 · 属性丹', rx, y + 58);

    const bw = (CW - 96 - 8) / 3;
    ([1, 2, 3] as const).forEach((diff, i) => {
      drawButton(ctx, hits, {
        id: `super_${boss.id}_${diff}`,
        x: rx + i * (bw + 4),
        y: y + 74,
        w: bw,
        h: 32,
        label: `${diff}★难度`,
        variant: diff === 3 ? 'red' : diff === 2 ? 'gold' : 'green',
        fontSize: 10.5,
        disabled: pve.superChallengeAttemptsToday >= SUPER_DAILY_LIMIT,
        onTap: () => {
          const res = challengeSuperNinja(app.state, boss.id, diff);
          if (res.error) app.showToast(res.error);
          else {
            app.setState(res.nextState);
            app.startBattle(`${boss.name} (${diff}★)`, res.battle, res.loot);
          }
        },
      });
    });

    y += 126;
  });

  return y + 10;
}

/* ==================== 5. 日常三件套：一乐拉面 / 摇钱树 / 猜拳 Mora ==================== */

function renderDailyTab(
  ctx: CanvasRenderingContext2D,
  app: DouyinAppContext,
  hits: HitBox[],
  X: number,
  CW: number,
  y0: number,
  now: number
): number {
  const { state } = app;
  const { pve } = state;
  let y = y0;

  // 1. Ichiraku Ramen
  fillRoundRect(ctx, X, y, CW, 128, 12, '#24182e', '#fb923c', 1.2);
  ctx.font = `800 12.5px ${FONT_FAMILY}`;
  ctx.fillStyle = '#fed7aa';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('一乐拉面馆（每日三碗补充高额体力与银币）', X + 10, y + 17);

  const rw = (CW - 28) / 3;
  RAMEN_SLOTS.forEach((slot, idx) => {
    const rx = X + 10 + idx * (rw + 4);
    const ry = y + 32;
    const claimed = pve.ramenClaimedToday[idx];
    fillRoundRect(ctx, rx, ry, rw, 86, 8, 'rgba(0,0,0,0.38)', claimed ? 'rgba(255,255,255,0.1)' : '#fb923c', 1);
    drawRamenBowlVector(ctx, rx + rw / 2, ry + 26, 36, claimed ? 0 : now);
    ctx.font = `700 10px ${FONT_FAMILY}`;
    ctx.fillStyle = '#fef3c7';
    ctx.textAlign = 'center';
    ctx.fillText(`体力+${slot.stamina}`, rx + rw / 2, ry + 50);
    drawButton(ctx, hits, {
      id: `ramen_${idx}`,
      x: rx + 6,
      y: ry + 59,
      w: rw - 12,
      h: 22,
      label: claimed ? '已享用' : '吃面',
      variant: claimed ? 'ghost' : 'gold',
      fontSize: 10,
      disabled: claimed,
      onTap: () => {
        const res = claimRamen(app.state, slot.index);
        if (res.error) app.showToast(res.error);
        else {
          app.setState(res.nextState);
          app.showToast(`享用【${slot.name}】！体力+${res.staminaGained}、银币+${slot.silver}`);
        }
      },
    });
  });
  y += 136;

  // 2. Money Tree
  const freeLeft = Math.max(0, 3 - pve.moneyTreeShakesToday);
  const shakesLeft = MONEY_TREE_DAILY_LIMIT - pve.moneyTreeShakesToday;
  fillRoundRect(ctx, X, y, CW, 92, 12, '#1d162c', '#eab308', 1.2);
  drawMoneyTreeVector(ctx, X + 42, y + 48, 62, now);
  ctx.font = `800 13px ${FONT_FAMILY}`;
  ctx.fillStyle = '#fef08a';
  ctx.textAlign = 'left';
  ctx.fillText('忍界摇钱树 · 最高 10 倍暴击', X + 84, y + 22);
  ctx.font = `600 10.5px ${FONT_FAMILY}`;
  ctx.fillStyle = '#cbd5e1';
  ctx.fillText(`今日可摇 ${shakesLeft}/${MONEY_TREE_DAILY_LIMIT} 次（免费剩余 ${freeLeft} 次）`, X + 84, y + 43);
  drawButton(ctx, hits, {
    id: 'money_tree_shake',
    x: X + 84,
    y: y + 56,
    w: CW - 96,
    h: 28,
    label: freeLeft > 0 ? '免费摇一摇' : '摇钱 (20元宝)',
    variant: 'gold',
    disabled: shakesLeft <= 0,
    onTap: () => {
      const res = shakeMoneyTree(app.state);
      if (res.error) app.showToast(res.error);
      else {
        app.setState(res.nextState);
        app.showToast(
          `${res.multiplier > 1 ? `${res.multiplier}倍暴击！` : ''}摇落银币 +${res.silverGained.toLocaleString()}`
        );
      }
    },
  });
  y += 100;

  // 3. Mora (猜拳大作战)
  fillRoundRect(ctx, X, y, CW, 198, 12, '#24182e', '#38bdf8', 1.3);
  ctx.font = `800 13px ${FONT_FAMILY}`;
  ctx.fillStyle = '#7dd3fc';
  ctx.textAlign = 'left';
  ctx.fillText(`猜拳试炼（生命 ${'♥'.repeat(pve.moraLives)}${'♡'.repeat(3 - pve.moraLives)} · 连胜 ${pve.moraStreak}）`, X + 10, y + 18);
  ctx.font = `700 10.5px ${FONT_FAMILY}`;
  ctx.fillStyle = '#fbbf24';
  ctx.fillText(`当前累积积分：${pve.moraScore} · 历史最高连胜：${pve.moraBestStreak}`, X + 10, y + 37);

  drawButton(ctx, hits, {
    id: 'mora_double_toggle',
    x: X + 10,
    y: y + 50,
    w: CW - 20,
    h: 24,
    label: app.moraDoubleBet ? '✓ 已开启双倍积分押注 (每局消耗20元宝)' : '点击开启双倍积分押注 (20元宝/局)',
    variant: app.moraDoubleBet ? 'red' : 'ghost',
    fontSize: 10,
    onTap: () => app.setMoraDoubleBet(!app.moraDoubleBet),
  });

  const choices: Array<{ id: MoraChoice; label: string }> = [
    { id: 'rock', label: '石头' },
    { id: 'scissors', label: '剪刀' },
    { id: 'paper', label: '布' },
  ];
  const cw = (CW - 28) / 3;
  choices.forEach((c, idx) => {
    const cx = X + 10 + idx * (cw + 4);
    const cy = y + 82;
    fillRoundRect(ctx, cx, cy, cw, 68, 9, 'rgba(0,0,0,0.38)', 'rgba(255,255,255,0.16)', 1);
    drawMoraHandVector(ctx, c.id, cx + cw / 2, cy + 25, 38);
    ctx.font = `800 11px ${FONT_FAMILY}`;
    ctx.fillStyle = '#fef3c7';
    ctx.textAlign = 'center';
    ctx.fillText(`出${c.label}`, cx + cw / 2, cy + 56);
    addHitBox(hits, `mora_play_${c.id}`, cx, cy, cw, 68, () => {
      const res = playMoraRound(app.state, c.id, app.moraDoubleBet);
      if (res.error) app.showToast(res.error);
      else {
        app.setState(res.nextState);
        const cname = { rock: '石头', scissors: '剪刀', paper: '布' }[res.aiChoice];
        if (res.outcome === 'win') {
          app.showToast(`对手出【${cname}】— 胜！积分+${res.scoreGained}`);
        } else if (res.outcome === 'draw') {
          app.showToast(`对手出【${cname}】— 平局！不损生命`);
        } else {
          app.showToast(`对手出【${cname}】— 惜败！生命 -1`);
        }
      }
    });
  });

  const hw = (CW - 26) / 2;
  drawButton(ctx, hits, {
    id: 'mora_revive',
    x: X + 10,
    y: y + 158,
    w: hw,
    h: 30,
    label: '元宝续命 (30元宝)',
    variant: 'ghost',
    fontSize: 10.5,
    disabled: pve.moraLives >= 3,
    onTap: () => {
      const res = buyMoraLife(app.state);
      if (res.error) app.showToast(res.error);
      else {
        app.setState(res.nextState);
        app.showToast('猜拳生命已恢复至 3/3！');
      }
    },
  });
  drawButton(ctx, hits, {
    id: 'mora_claim',
    x: X + 16 + hw,
    y: y + 158,
    w: hw,
    h: 30,
    label: '领取积分宝箱',
    variant: 'gold',
    fontSize: 10.5,
    disabled: pve.moraScore <= 0,
    onTap: () => {
      const res = claimMoraChest(app.state);
      if (res.error) app.showToast(res.error);
      else {
        app.setState(res.nextState);
        app.showToast(`开启猜拳宝箱！元宝+${res.yuanbaoGained} 银+${res.silverGained} 潜能丹+${res.pillsGained}`);
      }
    },
  });
  y += 206;

  // Mora AI Leaderboard
  ctx.font = `800 11.5px ${FONT_FAMILY}`;
  ctx.fillStyle = '#fde68a';
  ctx.textAlign = 'left';
  ctx.fillText('猜拳连胜风云榜', X + 2, y + 10);
  y += 22;

  getMoraLeaderboard(state).slice(0, 4).forEach((row, idx) => {
    fillRoundRect(ctx, X, y, CW, 30, 7, row.isPlayer ? '#2b1d40' : '#171124', 'rgba(255,255,255,0.08)', 1);
    ctx.font = `700 11px ${FONT_FAMILY}`;
    ctx.fillStyle = row.isPlayer ? '#4ade80' : '#cbd5e1';
    ctx.textAlign = 'left';
    ctx.fillText(`#${idx + 1} ${row.name}`, X + 10, y + 15);
    ctx.textAlign = 'right';
    ctx.fillText(`最高 ${row.bestStreak} 连胜`, X + CW - 10, y + 15);
    y += 35;
  });

  return y + 10;
}

/* ==================== 6. 神秘商店 & 批量炼魂 ==================== */

function renderSecretTab(
  ctx: CanvasRenderingContext2D,
  app: DouyinAppContext,
  hits: HitBox[],
  X: number,
  CW: number,
  y0: number
): number {
  const { state } = app;
  const { pve } = state;
  let y = y0;

  const freeRefLeft = Math.max(0, 3 - pve.secretShopFreeRefreshToday);
  fillRoundRect(ctx, X, y, CW, 48, 10, '#24182e', '#a855f7', 1.2);
  ctx.font = `800 12px ${FONT_FAMILY}`;
  ctx.fillStyle = '#f3e8ff';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(`神秘黑市 · 持有忍魂：${state.ninjaSouls}`, X + 10, y + 24);
  drawButton(ctx, hits, {
    id: 'secret_refresh',
    x: X + CW - 122,
    y: y + 9,
    w: 112,
    h: 30,
    label: freeRefLeft > 0 ? `免费刷新 (${freeRefLeft})` : '刷新 (30元宝)',
    variant: 'gold',
    fontSize: 10.5,
    onTap: () => {
      const res = refreshSecretShop(app.state);
      if (res.error) app.showToast(res.error);
      else {
        app.setState(res.nextState);
        app.showToast('神秘商店货架已刷新！');
      }
    },
  });
  y += 56;

  // 6 slots grid (2 columns x 3 rows)
  const cw = (CW - 8) / 2;
  pve.secretShopSlots.forEach((slot, idx) => {
    const r = Math.floor(idx / 2);
    const c = idx % 2;
    const sx = X + c * (cw + 8);
    const sy = y + r * 78;
    const unit = slot.currency === 'ninjaSouls' ? '忍魂' : slot.currency === 'silver' ? '银币' : '元宝';

    fillRoundRect(ctx, sx, sy, cw, 70, 10, '#1d162c', slot.bought ? 'rgba(255,255,255,0.08)' : '#f59e0b', 1.1);
    ctx.font = `800 11.5px ${FONT_FAMILY}`;
    ctx.fillStyle = slot.bought ? '#64748b' : '#fef3c7';
    ctx.textAlign = 'left';
    ctx.fillText(fitText(ctx, slot.name, cw - 16, ctx.font), sx + 8, sy + 16);
    ctx.font = `600 9.5px ${FONT_FAMILY}`;
    ctx.fillStyle = '#94a3b8';
    ctx.fillText(fitText(ctx, slot.desc, cw - 16, ctx.font), sx + 8, sy + 32);

    drawButton(ctx, hits, {
      id: `ss_buy_${idx}`,
      x: sx + 8,
      y: sy + 42,
      w: cw - 16,
      h: 22,
      label: slot.bought ? '已售罄' : `${slot.cost} ${unit}`,
      variant: slot.bought ? 'ghost' : 'gold',
      fontSize: 10,
      disabled: slot.bought,
      onTap: () => {
        const res = buySecretShopSlot(app.state, idx);
        if (res.error) app.showToast(res.error);
        else {
          app.setState(res.nextState);
          app.showToast(`购买成功：【${res.note}】`);
        }
      },
    });
  });
  y += Math.ceil(pve.secretShopSlots.length / 2) * 78 + 8;

  // Batch soul refine
  fillRoundRect(ctx, X, y, CW, 92, 12, '#1d162c', '#f43f5e', 1.2);
  ctx.font = `800 12.5px ${FONT_FAMILY}`;
  ctx.fillStyle = '#fecdd3';
  ctx.textAlign = 'left';
  ctx.fillText('魂魄快捷炼化（自动保护已上阵忍者，安全不误删）', X + 10, y + 18);
  ctx.font = `600 10px ${FONT_FAMILY}`;
  ctx.fillStyle = '#94a3b8';
  ctx.fillText('将闲置中忍/上忍卡一键炼化为忍魂、兵粮丸与突破石', X + 10, y + 36);

  const hw = (CW - 26) / 2;
  drawButton(ctx, hits, {
    id: 'batch_soul_3',
    x: X + 10,
    y: y + 50,
    w: hw,
    h: 32,
    label: '一键炼化 3★ 闲置卡',
    variant: 'ghost',
    fontSize: 10.5,
    onTap: () => {
      const res = batchRefineSouls(app.state, 3);
      if (res.error) app.showToast(res.error);
      else {
        app.setState(res.nextState);
        app.showToast(`炼化 ${res.count} 张忍者！忍魂+${res.soulsGained}、突破石+${res.stonesGained}`);
      }
    },
  });
  drawButton(ctx, hits, {
    id: 'batch_soul_4',
    x: X + 16 + hw,
    y: y + 50,
    w: hw,
    h: 32,
    label: '炼化 4★及以下闲置卡',
    variant: 'red',
    fontSize: 10.5,
    onTap: () => {
      const res = batchRefineSouls(app.state, 4);
      if (res.error) app.showToast(res.error);
      else {
        app.setState(res.nextState);
        app.showToast(`炼化 ${res.count} 张忍者！忍魂+${res.soulsGained}、突破石+${res.stonesGained}`);
      }
    },
  });

  return y + 102;
}
