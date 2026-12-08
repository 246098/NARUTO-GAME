import {
  COLLECT_CARD_TYPES,
  COLLECT_EXCHANGE_RECIPES,
  DAILY_ACTIVITY_CHESTS,
  DAILY_TASKS,
  GROWTH_FUND_COST,
  GROWTH_FUND_TIERS,
  LEVEL_PACKS,
  MONOPOLY_TILES,
  MONTH_CARD_CONFIGS,
  MONTH_SIGN_REWARDS,
  ROULETTE_SECTORS,
  SEVEN_DAY_CARNIVAL,
  VIP_TIERS,
} from '../../data/events';
import {
  activateMonthCard,
  buyGrowthFund,
  buyLotteryNumber,
  claimDailyActivityChest,
  claimGrowthFundTier,
  claimLevelPack,
  claimMonthCardDaily,
  claimMonthSign,
  claimSevenDayReward,
  claimVipDailyReward,
  completeDailyTask,
  drawCollectCardPack,
  drawLottery,
  ensureEventsDailyReset,
  exchangeCollectCards,
  flipActivityCard,
  getLevelLeaderboard,
  getPowerLeaderboard,
  getVipLevel,
  playScratchCard,
  pullLimitedGodBanner,
  rollMonopolyDice,
  spinRoulette,
} from '../../engine/events';
import { RuntimeSurface } from '../platformAdapter';
import { DouyinAppContext, EventsSubTab } from '../types';
import {
  FONT_FAMILY,
  HitBox,
  addHitBox,
  drawButton,
  fillRoundRect,
  fitText,
} from '../uiPrimitives';
import {
  drawEventsGlyph,
  drawMonopolyBoardVector,
  drawMonthCardVector,
  drawRouletteWheelVector,
  drawScratchTicketVector,
} from '../vectorArt';

const EVENTS_TABS: Array<{ id: EventsSubTab; label: string }> = [
  { id: 'monthCard', label: '月卡' },
  { id: 'welfare', label: '福利' },
  { id: 'ranks', label: '榜单' },
  { id: 'games', label: '游乐' },
  { id: 'limited', label: '限时' },
];

export function renderEventsContent(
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

  const synced = ensureEventsDailyReset(app.state);
  if (synced !== app.state) {
    app.setState(synced);
  }

  const gap = 5;
  const tw = (CW - gap * 4) / 5;
  EVENTS_TABS.forEach((t, idx) => {
    const tx = X + idx * (tw + gap);
    const active = app.eventsSubTab === t.id;
    fillRoundRect(
      ctx,
      tx,
      y,
      tw,
      34,
      8,
      active ? '#d97706' : '#1d162c',
      active ? '#fef08a' : 'rgba(255,255,255,0.12)',
      1.2
    );
    drawEventsGlyph(ctx, t.id, tx + 13, y + 17, 14, active ? '#fffbeb' : '#94a3b8');
    ctx.font = `800 11px ${FONT_FAMILY}`;
    ctx.fillStyle = active ? '#fffbeb' : '#cbd5e1';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(t.label, tx + 23, y + 17.5);
    addHitBox(hits, `ev_tab_${t.id}`, tx, y, tw, 34, () => {
      app.setEventsSubTab(t.id);
    });
  });
  y += 42;

  if (app.eventsSubTab === 'monthCard') return renderMonthCardTab(ctx, app, hits, X, CW, y);
  if (app.eventsSubTab === 'welfare') return renderWelfareTab(ctx, app, hits, X, CW, y);
  if (app.eventsSubTab === 'ranks') return renderRanksTab(ctx, app, hits, X, CW, y);
  if (app.eventsSubTab === 'games') return renderGamesTab(ctx, app, hits, X, CW, y, now);
  return renderLimitedTab(ctx, app, hits, X, CW, y);
}

/* ==================== 1. 三档月卡（含剩余天数） & VIP 特权 ==================== */

function renderMonthCardTab(
  ctx: CanvasRenderingContext2D,
  app: DouyinAppContext,
  hits: HitBox[],
  X: number,
  CW: number,
  y0: number
): number {
  const { state } = app;
  const { events } = state;
  let y = y0;

  MONTH_CARD_CONFIGS.forEach((cfg) => {
    const cardState = events.monthCards[cfg.tierId];
    const active = cardState.daysRemaining > 0;
    fillRoundRect(ctx, X, y, CW, 114, 12, '#24182e', cfg.color, active ? 1.6 : 1.1);
    drawMonthCardVector(ctx, cfg.tierId, X + 36, y + 57, 56);

    const rx = X + 72;
    const rw = CW - 82;
    ctx.font = `900 13.5px ${FONT_FAMILY}`;
    ctx.fillStyle = cfg.color;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(cfg.name, rx, y + 20);

    // Prominent remaining days badge
    ctx.font = `900 11.5px ${FONT_FAMILY}`;
    ctx.textAlign = 'right';
    ctx.fillStyle = active ? '#4ade80' : '#94a3b8';
    ctx.fillText(active ? `剩余 ${cardState.daysRemaining} 天` : '未开通', X + CW - 10, y + 20);
    ctx.textAlign = 'left';

    ctx.font = `600 10.5px ${FONT_FAMILY}`;
    ctx.fillStyle = '#fef3c7';
    ctx.fillText(cfg.subtitle, rx, y + 40);
    ctx.fillStyle = '#94a3b8';
    ctx.fillText(
      `开通立返 ${cfg.instantBonusYuanbao} 元宝 · 累计已领 ${cardState.totalClaimedDays} 天`,
      rx,
      y + 58
    );

    const hw = (rw - 8) / 2;
    drawButton(ctx, hits, {
      id: `mc_buy_${cfg.tierId}`,
      x: rx,
      y: y + 72,
      w: hw,
      h: 30,
      label: active ? `续费+30天 (${cfg.activateCostYuanbao}元)` : `开通 (${cfg.activateCostYuanbao}元宝)`,
      variant: 'gold',
      fontSize: 10,
      onTap: () => {
        const res = activateMonthCard(app.state, cfg.tierId);
        if (res.error) app.showToast(res.error);
        else {
          app.setState(res.nextState);
          app.showToast(`【${cfg.name}】时长+30天！立返 ${cfg.instantBonusYuanbao} 元宝`);
        }
      },
    });
    drawButton(ctx, hits, {
      id: `mc_claim_${cfg.tierId}`,
      x: rx + hw + 8,
      y: y + 72,
      w: hw,
      h: 30,
      label: !active ? '未激活' : cardState.claimedToday ? '今日已领' : `领 ${cfg.dailyYuanbao} 元宝`,
      variant: active && !cardState.claimedToday ? 'green' : 'ghost',
      fontSize: 10,
      disabled: !active || cardState.claimedToday,
      onTap: () => {
        const res = claimMonthCardDaily(app.state, cfg.tierId);
        if (res.error) app.showToast(res.error);
        else {
          app.setState(res.nextState);
          app.showToast(`领取成功！元宝+${res.yuanbaoGained} 银币+${res.silverGained}（剩余 ${Math.max(0, cardState.daysRemaining - 1)} 天）`);
        }
      },
    });

    y += 122;
  });

  // VIP Card
  const vipLv = getVipLevel(events.vipExp);
  const vipCfg = VIP_TIERS[vipLv] ?? VIP_TIERS[0];
  const nextVip = VIP_TIERS[Math.min(10, vipLv + 1)];
  fillRoundRect(ctx, X, y, CW, 92, 12, '#1d162c', '#f59e0b', 1.2);
  ctx.font = `900 13.5px ${FONT_FAMILY}`;
  ctx.fillStyle = '#fde047';
  ctx.textAlign = 'left';
  ctx.fillText(`尊贵特权 · VIP ${vipLv}（经验 ${events.vipExp}/${nextVip.needExp}）`, X + 12, y + 20);
  ctx.font = `600 10.5px ${FONT_FAMILY}`;
  ctx.fillStyle = '#cbd5e1';
  ctx.fillText(`完成日常、签到、开通月卡或基金均可免费提升 VIP 等级！`, X + 12, y + 40);
  ctx.fillStyle = '#4ade80';
  ctx.fillText(`今日特权礼：元宝+${vipCfg.dailyYuanbao} · 银币+${vipCfg.dailySilver} · 兵粮丸+${vipCfg.dailyPills}`, X + 12, y + 58);

  drawButton(ctx, hits, {
    id: 'vip_claim_btn',
    x: X + CW - 88,
    y: y + 12,
    w: 78,
    h: 32,
    label: events.vipDailyClaimedToday ? '今日已领' : '领VIP礼',
    variant: events.vipDailyClaimedToday ? 'ghost' : 'gold',
    disabled: events.vipDailyClaimedToday,
    onTap: () => {
      const res = claimVipDailyReward(app.state);
      if (res.error) app.showToast(res.error);
      else {
        app.setState(res.nextState);
        app.showToast(`VIP ${res.vipLevel} 每日福利到账！元宝+${res.yuanbaoGained}`);
      }
    },
  });

  return y + 102;
}

/* ==================== 2. 每日任务 / 30天签到 / 七日 / 成长基金 ==================== */

function renderWelfareTab(
  ctx: CanvasRenderingContext2D,
  app: DouyinAppContext,
  hits: HitBox[],
  X: number,
  CW: number,
  y0: number
): number {
  const { state } = app;
  const { events } = state;
  let y = y0;

  // 1. 30-day Month Sign
  const nextSignDay = (events.monthSignCount % 30) + 1;
  const signReward = MONTH_SIGN_REWARDS[nextSignDay - 1];
  fillRoundRect(ctx, X, y, CW, 66, 10, '#24182e', '#fbbf24', 1.2);
  ctx.font = `800 12.5px ${FONT_FAMILY}`;
  ctx.fillStyle = '#fef3c7';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(`30天月签到 · 已签 ${events.monthSignCount}/30 天`, X + 10, y + 20);
  ctx.font = `600 10px ${FONT_FAMILY}`;
  ctx.fillStyle = '#4ade80';
  ctx.fillText(`第 ${nextSignDay} 天奖励：元宝+${signReward.yuanbao} 银币+${signReward.silver} 兵粮丸+${signReward.pills}`, X + 10, y + 43);
  drawButton(ctx, hits, {
    id: 'ev_month_sign',
    x: X + CW - 84,
    y: y + 16,
    w: 74,
    h: 34,
    label: events.monthSignedToday ? '今日已签' : '立即签到',
    variant: events.monthSignedToday ? 'ghost' : 'gold',
    disabled: events.monthSignedToday,
    onTap: () => {
      const res = claimMonthSign(app.state);
      if (res.error) app.showToast(res.error);
      else {
        app.setState(res.nextState);
        app.showToast(`第 ${res.day} 天签到成功！元宝+${res.yuanbaoGained}`);
      }
    },
  });
  y += 74;

  // 2. Daily Tasks & Activity Chests
  fillRoundRect(ctx, X, y, CW, 76, 10, '#1d162c', '#38bdf8', 1.1);
  ctx.font = `800 12px ${FONT_FAMILY}`;
  ctx.fillStyle = '#7dd3fc';
  ctx.fillText(`每日活跃度：${events.dailyActivityPoints} / 100（点击下方宝箱领元宝）`, X + 10, y + 17);
  const cw = (CW - 20 - 12) / 4;
  DAILY_ACTIVITY_CHESTS.forEach((ch, idx) => {
    const claimed = events.dailyActivityChestsClaimed.includes(ch.index);
    const ready = !claimed && events.dailyActivityPoints >= ch.target;
    drawButton(ctx, hits, {
      id: `act_chest_${ch.index}`,
      x: X + 10 + idx * (cw + 4),
      y: y + 34,
      w: cw,
      h: 32,
      label: claimed ? '已领' : `${ch.label}(${ch.yuanbao}元)`,
      variant: claimed ? 'ghost' : ready ? 'gold' : 'ghost',
      fontSize: 9.5,
      disabled: !ready,
      onTap: () => {
        const res = claimDailyActivityChest(app.state, ch.index);
        if (res.error) app.showToast(res.error);
        else {
          app.setState(res.nextState);
          app.showToast(`开启活跃宝箱！元宝+${ch.yuanbao} 突破石+${ch.breakthroughStones}`);
        }
      },
    });
  });
  y += 84;

  DAILY_TASKS.forEach((tk) => {
    const done = events.dailyTasksCompleted.includes(tk.id);
    fillRoundRect(ctx, X, y, CW, 44, 8, '#1d162c', 'rgba(255,255,255,0.08)', 1);
    ctx.font = `700 11px ${FONT_FAMILY}`;
    ctx.fillStyle = done ? '#64748b' : '#fef3c7';
    ctx.fillText(tk.name, X + 10, y + 15);
    ctx.font = `600 9.5px ${FONT_FAMILY}`;
    ctx.fillStyle = '#94a3b8';
    ctx.fillText(`活跃+${tk.activity} · 银币+${tk.silver} · 兵粮丸+${tk.pills}`, X + 10, y + 31);
    drawButton(ctx, hits, {
      id: `dt_do_${tk.id}`,
      x: X + CW - 72,
      y: y + 7,
      w: 62,
      h: 30,
      label: done ? '已完成' : '领奖',
      variant: done ? 'ghost' : 'green',
      fontSize: 10.5,
      disabled: done,
      onTap: () => {
        const res = completeDailyTask(app.state, tk.id);
        if (res.error) app.showToast(res.error);
        else {
          app.setState(res.nextState);
          app.showToast(`日常完成！活跃+${res.activityGained}`);
        }
      },
    });
    y += 50;
  });

  y += 6;
  // 3. Seven-Day Carnival
  ctx.font = `800 12px ${FONT_FAMILY}`;
  ctx.fillStyle = '#fde68a';
  ctx.fillText(`七日狂欢目标（当前累计登录：${events.loginDays}/7 天）`, X + 2, y + 10);
  y += 22;

  SEVEN_DAY_CARNIVAL.forEach((sd) => {
    const claimed = events.sevenDayClaimed.includes(sd.day);
    const ready = !claimed && events.loginDays >= sd.day;
    fillRoundRect(ctx, X, y, CW, 44, 8, '#1d162c', ready ? '#4ade80' : 'rgba(255,255,255,0.08)', 1);
    ctx.font = `800 11px ${FONT_FAMILY}`;
    ctx.fillStyle = '#fef3c7';
    ctx.fillText(sd.title, X + 10, y + 15);
    ctx.font = `600 9.5px ${FONT_FAMILY}`;
    ctx.fillStyle = '#fbbf24';
    ctx.fillText(sd.rewardText, X + 10, y + 31);
    drawButton(ctx, hits, {
      id: `sd_claim_${sd.day}`,
      x: X + CW - 72,
      y: y + 7,
      w: 62,
      h: 30,
      label: claimed ? '已领' : ready ? '领取' : `第${sd.day}天`,
      variant: claimed ? 'ghost' : ready ? 'gold' : 'ghost',
      fontSize: 10,
      disabled: !ready,
      onTap: () => {
        const res = claimSevenDayReward(app.state, sd.day);
        if (res.error) app.showToast(res.error);
        else {
          app.setState(res.nextState);
          app.showToast(`领取【${sd.title}】成功！`);
        }
      },
    });
    y += 50;
  });

  y += 6;
  // 4. Growth Fund & Level Packs
  fillRoundRect(ctx, X, y, CW, 56, 10, '#24182e', '#f59e0b', 1.2);
  ctx.font = `800 12.5px ${FONT_FAMILY}`;
  ctx.fillStyle = '#fef3c7';
  ctx.fillText('忍界成长基金（十倍元宝返利 · 累计返 3840 元宝）', X + 10, y + 18);
  ctx.font = `600 10px ${FONT_FAMILY}`;
  ctx.fillStyle = '#cbd5e1';
  ctx.fillText(`当前主角等级：Lv.${state.playerLevel}`, X + 10, y + 38);
  drawButton(ctx, hits, {
    id: 'gf_buy',
    x: X + CW - 96,
    y: y + 13,
    w: 86,
    h: 30,
    label: events.growthFundBought ? '已开通基金' : `开通(${GROWTH_FUND_COST}元)`,
    variant: events.growthFundBought ? 'ghost' : 'red',
    fontSize: 10,
    disabled: events.growthFundBought,
    onTap: () => {
      const res = buyGrowthFund(app.state);
      if (res.error) app.showToast(res.error);
      else {
        app.setState(res.nextState);
        app.showToast('成功开通忍界成长基金！');
      }
    },
  });
  y += 64;

  GROWTH_FUND_TIERS.forEach((gf) => {
    const claimed = events.growthFundClaimed.includes(gf.level);
    const ready = events.growthFundBought && !claimed && state.playerLevel >= gf.level;
    fillRoundRect(ctx, X, y, CW, 40, 8, '#171124', 'rgba(255,255,255,0.08)', 1);
    ctx.font = `700 11px ${FONT_FAMILY}`;
    ctx.fillStyle = '#fef3c7';
    ctx.fillText(`基金 Lv.${gf.level} 返利 · 元宝 +${gf.yuanbao}`, X + 10, y + 20);
    drawButton(ctx, hits, {
      id: `gf_c_${gf.level}`,
      x: X + CW - 72,
      y: y + 5,
      w: 62,
      h: 30,
      label: claimed ? '已领' : ready ? '领取' : '未达',
      variant: ready ? 'gold' : 'ghost',
      disabled: !ready,
      onTap: () => {
        const res = claimGrowthFundTier(app.state, gf.level);
        if (res.error) app.showToast(res.error);
        else {
          app.setState(res.nextState);
          app.showToast(`成长基金到账：元宝 +${res.yuanbaoGained}！`);
        }
      },
    });
    y += 46;
  });

  LEVEL_PACKS.forEach((lp) => {
    const claimed = events.levelPacksClaimed.includes(lp.level);
    const ready = !claimed && state.playerLevel >= lp.level;
    fillRoundRect(ctx, X, y, CW, 40, 8, '#1d162c', 'rgba(255,255,255,0.08)', 1);
    ctx.font = `700 11px ${FONT_FAMILY}`;
    ctx.fillStyle = '#7dd3fc';
    ctx.fillText(`${lp.label} · 元宝+${lp.yuanbao} 突破石+${lp.breakthroughStones}`, X + 10, y + 20);
    drawButton(ctx, hits, {
      id: `lp_c_${lp.level}`,
      x: X + CW - 72,
      y: y + 5,
      w: 62,
      h: 30,
      label: claimed ? '已领' : ready ? '免费领' : `Lv.${lp.level}`,
      variant: ready ? 'green' : 'ghost',
      fontSize: 10,
      disabled: !ready,
      onTap: () => {
        const res = claimLevelPack(app.state, lp.level);
        if (res.error) app.showToast(res.error);
        else {
          app.setState(res.nextState);
          app.showToast(`领取【${lp.label}】成功！`);
        }
      },
    });
    y += 46;
  });

  return y + 10;
}

/* ==================== 3. 名人堂排行榜 ==================== */

function renderRanksTab(
  ctx: CanvasRenderingContext2D,
  app: DouyinAppContext,
  _hits: HitBox[],
  X: number,
  CW: number,
  y0: number
): number {
  const { state } = app;
  let y = y0;

  ctx.font = `800 12.5px ${FONT_FAMILY}`;
  ctx.fillStyle = '#fde68a';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('忍界名人堂 · 全服战力天梯榜', X + 2, y + 10);
  y += 22;

  getPowerLeaderboard(state).forEach((row, idx) => {
    fillRoundRect(
      ctx,
      X,
      y,
      CW,
      36,
      8,
      row.isPlayer ? '#2b1d40' : '#1d162c',
      row.isPlayer ? '#fbbf24' : 'rgba(255,255,255,0.1)',
      1.1
    );
    ctx.font = `800 11.5px ${FONT_FAMILY}`;
    ctx.fillStyle = idx === 0 ? '#fbbf24' : row.isPlayer ? '#4ade80' : '#fef3c7';
    ctx.textAlign = 'left';
    ctx.fillText(`#${idx + 1}  ${row.name} (Lv.${row.level})`, X + 10, y + 18);
    ctx.textAlign = 'right';
    ctx.fillText(`战力 ${row.power.toLocaleString()}`, X + CW - 10, y + 18);
    y += 42;
  });

  y += 8;
  ctx.font = `800 12.5px ${FONT_FAMILY}`;
  ctx.fillStyle = '#7dd3fc';
  ctx.textAlign = 'left';
  ctx.fillText('忍界名人堂 · 宗师等级排行榜', X + 2, y + 10);
  y += 22;

  getLevelLeaderboard(state).forEach((row, idx) => {
    fillRoundRect(
      ctx,
      X,
      y,
      CW,
      34,
      8,
      row.isPlayer ? '#2b1d40' : '#171124',
      row.isPlayer ? '#38bdf8' : 'rgba(255,255,255,0.08)',
      1
    );
    ctx.font = `700 11px ${FONT_FAMILY}`;
    ctx.fillStyle = row.isPlayer ? '#4ade80' : '#cbd5e1';
    ctx.textAlign = 'left';
    ctx.fillText(`#${idx + 1}  ${row.name}`, X + 10, y + 17);
    ctx.textAlign = 'right';
    ctx.fillText(`Lv.${row.level}`, X + CW - 10, y + 17);
    y += 39;
  });

  return y + 10;
}

/* ==================== 4. 游乐活动：大富翁 / 大转盘 / 刮刮乐 ==================== */

function renderGamesTab(
  ctx: CanvasRenderingContext2D,
  app: DouyinAppContext,
  hits: HitBox[],
  X: number,
  CW: number,
  y0: number,
  now: number
): number {
  const { events } = app.state;
  let y = y0;

  // 1. Monopoly 20-tile board
  fillRoundRect(ctx, X, y, CW, 210, 12, '#24182e', '#fbbf24', 1.3);
  ctx.font = `800 12.5px ${FONT_FAMILY}`;
  ctx.fillStyle = '#fef3c7';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(`忍界大富翁（当前第 ${events.monopolyPos + 1} 格 · 绕圈奖120元宝）`, X + 10, y + 18);

  drawMonopolyBoardVector(ctx, X + 10, y + 32, CW - 20, 132, events.monopolyPos);

  const curTile = MONOPOLY_TILES[events.monopolyPos];
  ctx.font = `700 10.5px ${FONT_FAMILY}`;
  ctx.fillStyle = '#fde047';
  ctx.textAlign = 'center';
  ctx.fillText(`当前所在：${curTile.label}`, X + CW / 2, y + 98);
  ctx.textAlign = 'left';

  drawButton(ctx, hits, {
    id: 'mono_roll',
    x: X + 10,
    y: y + 170,
    w: CW - 20,
    h: 32,
    label: events.monopolyFreeToday > 0 ? `免费掷骰子 (剩 ${events.monopolyFreeToday} 次)` : '掷骰子 (30元宝)',
    variant: 'gold',
    onTap: () => {
      const res = rollMonopolyDice(app.state);
      if (res.error) app.showToast(res.error);
      else {
        app.setState(res.nextState);
        app.showToast(`掷出 ${res.steps} 点！获得 ${res.tileLabel}${res.lapped ? ' + 绕圈120元宝！' : ''}`);
      }
    },
  });
  y += 220;

  // 2. Lucky Roulette
  fillRoundRect(ctx, X, y, CW, 166, 12, '#1d162c', '#a855f7', 1.2);
  drawRouletteWheelVector(ctx, X + 76, y + 83, 60, events.rouletteLastIdx, now);

  const rx = X + 150;
  const rw = CW - 160;
  ctx.font = `900 13.5px ${FONT_FAMILY}`;
  ctx.fillStyle = '#f3e8ff';
  ctx.fillText('幸运大转盘', rx, y + 24);
  ctx.font = `600 10.5px ${FONT_FAMILY}`;
  ctx.fillStyle = '#fbbf24';
  ctx.fillText(`上次命中：${ROULETTE_SECTORS[events.rouletteLastIdx]?.label ?? '待抽奖'}`, rx, y + 48);
  ctx.fillStyle = '#94a3b8';
  ctx.fillText('最高必出 288 元宝与招募令', rx, y + 68);
  drawButton(ctx, hits, {
    id: 'roulette_spin',
    x: rx,
    y: y + 96,
    w: rw,
    h: 38,
    label: events.rouletteFreeToday > 0 ? `免费转盘 (${events.rouletteFreeToday})` : '转一次 (50元)',
    variant: 'red',
    onTap: () => {
      const res = spinRoulette(app.state);
      if (res.error) app.showToast(res.error);
      else {
        app.setState(res.nextState);
        app.showToast(`转盘停在【${res.sectorLabel}】！`);
      }
    },
  });
  y += 174;

  // 3. Scratch Card
  fillRoundRect(ctx, X, y, CW, 118, 12, '#24182e', '#fbbf24', 1.2);
  drawScratchTicketVector(ctx, X + 10, y + 12, CW - 20, 56, events.scratchLastWin);
  drawButton(ctx, hits, {
    id: 'scratch_play',
    x: X + 10,
    y: y + 76,
    w: CW - 20,
    h: 32,
    label: events.scratchFreeToday > 0 ? `免费刮一张 (剩 ${events.scratchFreeToday} 次)` : '刮一张 (40元宝)',
    variant: 'gold',
    onTap: () => {
      const res = playScratchCard(app.state);
      if (res.error) app.showToast(res.error);
      else {
        app.setState(res.nextState);
        app.showToast(`恭喜！金箔刮出 ${res.winYuanbao} 元宝！`);
      }
    },
  });

  return y + 128;
}

/* ==================== 5. 限时活动：神忍 / 集卡 / 九宫翻牌 / 彩票 ==================== */

function renderLimitedTab(
  ctx: CanvasRenderingContext2D,
  app: DouyinAppContext,
  hits: HitBox[],
  X: number,
  CW: number,
  y0: number
): number {
  const { events } = app.state;
  let y = y0;

  // 1. Limited God Ninja
  fillRoundRect(ctx, X, y, CW, 86, 12, '#2c1824', '#f43f5e', 1.3);
  ctx.font = `900 13.5px ${FONT_FAMILY}`;
  ctx.fillStyle = '#fecdd3';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(`限时神忍卡池 · 累计积分 ${events.limitedGodPoints}`, X + 10, y + 20);
  ctx.font = `600 10.5px ${FONT_FAMILY}`;
  ctx.fillStyle = '#cbd5e1';
  ctx.fillText('必掉 5★ 核心碎片 + 忍魂 / 神卡精粹', X + 10, y + 40);
  drawButton(ctx, hits, {
    id: 'lim_god_pull',
    x: X + 10,
    y: y + 52,
    w: CW - 20,
    h: 28,
    label: '限时召唤 1 次 (180元宝)',
    variant: 'red',
    onTap: () => {
      const res = pullLimitedGodBanner(app.state);
      if (res.error) app.showToast(res.error);
      else {
        app.setState(res.nextState);
        app.showToast(res.rewardNote);
      }
    },
  });
  y += 94;

  // 2. Collect Five-Element Cards & Exchange
  fillRoundRect(ctx, X, y, CW, 148, 12, '#1d162c', '#38bdf8', 1.2);
  ctx.font = `800 12.5px ${FONT_FAMILY}`;
  ctx.fillStyle = '#7dd3fc';
  ctx.fillText('五行集卡兑换（集齐金木水火土兑换5★碎片）', X + 10, y + 17);

  const cw = (CW - 20 - 16) / 5;
  COLLECT_CARD_TYPES.forEach((c, idx) => {
    const cx = X + 10 + idx * (cw + 4);
    fillRoundRect(ctx, cx, y + 32, cw, 40, 7, 'rgba(0,0,0,0.4)', c.color, 1);
    ctx.font = `800 10px ${FONT_FAMILY}`;
    ctx.fillStyle = c.color;
    ctx.textAlign = 'center';
    ctx.fillText(c.name.slice(0, 2), cx + cw / 2, y + 45);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(`×${events.collectCards[c.id] ?? 0}`, cx + cw / 2, y + 61);
  });
  ctx.textAlign = 'left';

  drawButton(ctx, hits, {
    id: 'cc_draw',
    x: X + 10,
    y: y + 80,
    w: CW - 20,
    h: 26,
    label: '抽五行卡包 (2000银币)',
    variant: 'ghost',
    fontSize: 10.5,
    onTap: () => {
      const res = drawCollectCardPack(app.state);
      if (res.error) app.showToast(res.error);
      else {
        app.setState(res.nextState);
        app.showToast(`获得【${res.cardName}】！`);
      }
    },
  });

  const hw = (CW - 26) / 2;
  COLLECT_EXCHANGE_RECIPES.forEach((rec, i) => {
    drawButton(ctx, hits, {
      id: `cc_ex_${rec.id}`,
      x: X + 10 + i * (hw + 6),
      y: y + 112,
      w: hw,
      h: 28,
      label: fitText(ctx, rec.name, hw - 8, `800 9.5px ${FONT_FAMILY}`),
      variant: 'gold',
      fontSize: 9.5,
      onTap: () => {
        const res = exchangeCollectCards(app.state, rec.id);
        if (res.error) app.showToast(res.error);
        else {
          app.setState(res.nextState);
          app.showToast(`兑换成功！获得 ${rec.name}`);
        }
      },
    });
  });
  y += 156;

  // 3. 3x3 Flip Cards
  fillRoundRect(ctx, X, y, CW, 148, 12, '#24182e', '#fbbf24', 1.2);
  ctx.font = `800 12px ${FONT_FAMILY}`;
  ctx.fillStyle = '#fef3c7';
  ctx.fillText(
    `幸运九宫翻牌（${events.flipFreeToday > 0 ? `免费${events.flipFreeToday}次` : '35元宝/次'} · 全翻重置）`,
    X + 10,
    y + 17
  );
  const fw = (CW - 20 - 12) / 3;
  events.flipCards.forEach((cell, idx) => {
    const r = Math.floor(idx / 3);
    const c = idx % 3;
    const fx = X + 10 + c * (fw + 6);
    const fy = y + 32 + r * 36;
    drawButton(ctx, hits, {
      id: `flip_${idx}`,
      x: fx,
      y: fy,
      w: fw,
      h: 30,
      label: cell.flipped ? cell.rewardLabel : '点击翻牌',
      variant: cell.flipped ? 'ghost' : 'gold',
      fontSize: 9.5,
      disabled: cell.flipped,
      onTap: () => {
        const res = flipActivityCard(app.state, idx);
        if (res.error) app.showToast(res.error);
        else {
          app.setState(res.nextState);
          app.showToast(`翻出【${res.rewardLabel}】！${res.resetBoard ? ' 全翻开，牌面已刷新！' : ''}`);
        }
      },
    });
  });
  y += 156;

  // 4. Lucky Lottery (1..10 quick picks + draw)
  fillRoundRect(ctx, X, y, CW, 126, 12, '#1d162c', '#4ade80', 1.2);
  ctx.font = `800 12px ${FONT_FAMILY}`;
  ctx.fillStyle = '#4ade80';
  ctx.fillText(
    `幸运数字彩票（已选：[${events.lotteryNumbers.join(',') || '无'}]${events.lotteryLastDrawn ? ` · 上期:${events.lotteryLastDrawn}` : ''}）`,
    X + 10,
    y + 17
  );

  const nw = (CW - 20 - 16) / 5;
  for (let n = 1; n <= 10; n++) {
    const r = Math.floor((n - 1) / 5);
    const c = (n - 1) % 5;
    const picked = events.lotteryNumbers.includes(n);
    drawButton(ctx, hits, {
      id: `lot_n_${n}`,
      x: X + 10 + c * (nw + 4),
      y: y + 32 + r * 28,
      w: nw,
      h: 24,
      label: `${n}号`,
      variant: picked ? 'gold' : 'ghost',
      fontSize: 10,
      onTap: () => {
        const res = buyLotteryNumber(app.state, n);
        if (res.error) app.showToast(res.error);
        else {
          app.setState(res.nextState);
          app.showToast(`已购买 ${n} 号彩票 (2000银币)`);
        }
      },
    });
  }

  drawButton(ctx, hits, {
    id: 'lot_draw',
    x: X + 10,
    y: y + 90,
    w: CW - 20,
    h: 28,
    label: '立即开奖（命中赢 500 元宝 · 未中奖安慰 15 元宝）',
    variant: 'green',
    fontSize: 10,
    disabled: events.lotteryNumbers.length === 0,
    onTap: () => {
      const res = drawLottery(app.state);
      if (res.error) app.showToast(res.error);
      else {
        app.setState(res.nextState);
        app.showToast(
          res.won
            ? `开奖号码 ${res.drawnNum} 号！恭喜中大奖 +${res.yuanbaoGained} 元宝！`
            : `开奖号码 ${res.drawnNum} 号，未中大奖，赠送安慰奖 +${res.yuanbaoGained} 元宝`
        );
      }
    },
  });

  return y + 136;
}
