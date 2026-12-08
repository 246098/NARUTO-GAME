import { CHAPTERS } from '../../data/chapters';
import { EQUIPMENT_MAP } from '../../data/equipments';
import { ARENA_LADDER_PRESETS, MERIT_SHOP_ITEMS, WAR_RANKS, WAR_VILLAGES } from '../../data/nationalWar';
import { NINJAS, NINJA_MAP } from '../../data/ninjas';
import { SKILLS } from '../../data/skills';
import { TREASURES } from '../../data/treasures';
import { EquipSlot, GameState, NinjaInstance, VillageId } from '../../data/types';
import { buildEnemyCombatants, buildPlayerCombatants, getActiveBattlePet, simulateBattle } from '../../engine/battle';
import { BANNERS, BannerId, performGacha } from '../../engine/gacha';
import {
  claimDailyWarSalary,
  executeNationalWarBattle,
  getTodayKey,
  purchaseMeritItem,
} from '../../engine/nationalWar';
import {
  MAX_NINJA_LEVEL,
  MAX_REINCARNATION,
  autoEquipBestForNinja,
  expNeededForLevel,
  feedPillsToNinja,
  getReincarnationCost,
  reincarnateNinja,
  synthesizeNinjaFromFragments,
  upgradeEquipment,
} from '../../engine/progression';
import { computeNinjaStats, computeTeamCombatPower, getCurrentWarRank, getEquipStats } from '../../engine/stats';
import { grantPlayerExp } from '../../engine/store';
import {
  activatePeaceShield,
  generateSnatchTargets,
  resolveTreasureSnatch,
  synthesizeTreasure,
} from '../../engine/treasure';
import { showRewardedAd } from '../../platform/douyin';
import { RuntimeSurface } from '../platformAdapter';
import { DouyinAppContext } from '../types';
import {
  DOCK_H,
  FONT_FAMILY,
  HitBox,
  addHitBox,
  drawButton,
  drawModalFrame,
  drawNinjaCard,
  drawOutlineText,
  fillRoundRect,
  fitText,
} from '../uiPrimitives';
import { renderCultivationContent } from './cultivationScreen';
import { renderEventsContent } from './eventsScreen';
import { renderPveContent } from './pveScreen';
import { renderSocialWarContent } from './socialWarScreen';

const SLOT_LABELS: Record<EquipSlot, string> = {
  weapon: '武器',
  armor: '防具',
  scroll: '卷轴',
  accessory: '饰品',
};

export function renderSubScreen(
  ctx: CanvasRenderingContext2D,
  surface: RuntimeSurface,
  app: DouyinAppContext,
  hits: HitBox[],
  topY: number,
  now = Date.now()
) {
  const W = surface.width;
  const viewH = surface.height - DOCK_H - topY;

  ctx.save();
  ctx.beginPath();
  ctx.rect(0, topY, W, viewH);
  ctx.clip();

  // Dark shinobi parchment backdrop
  const bg = ctx.createLinearGradient(0, topY, 0, topY + viewH);
  bg.addColorStop(0, '#161022');
  bg.addColorStop(1, '#0b0812');
  ctx.fillStyle = bg;
  ctx.fillRect(0, topY, W, viewH);

  let contentEnd = topY + 20;
  const startY = topY + 10 - app.scrollY;

  if (app.tab === 'lineup') contentEnd = renderLineupContent(ctx, surface, app, hits, startY);
  else if (app.tab === 'bag') contentEnd = renderBagContent(ctx, surface, app, hits, startY);
  else if (app.tab === 'campaign') contentEnd = renderCampaignContent(ctx, surface, app, hits, startY);
  else if (app.tab === 'treasure') contentEnd = renderTreasureContent(ctx, surface, app, hits, startY);
  else if (app.tab === 'war') contentEnd = renderWarContent(ctx, surface, app, hits, startY);
  else if (app.tab === 'shop') contentEnd = renderShopContent(ctx, surface, app, hits, startY);
  else if (app.tab === 'cultivate') contentEnd = renderCultivationContent(ctx, surface, app, hits, startY, now);
  else if (app.tab === 'pve') contentEnd = renderPveContent(ctx, surface, app, hits, startY, now);
  else if (app.tab === 'social') contentEnd = renderSocialWarContent(ctx, surface, app, hits, startY, now);
  else if (app.tab === 'events') contentEnd = renderEventsContent(ctx, surface, app, hits, startY, now);

  const totalHeight = contentEnd - startY + 28;
  app.setMaxScrollY(Math.max(0, totalHeight - viewH));

  ctx.restore();

  // Overlays / Modals
  if (app.tab === 'lineup' && app.lineupModal) {
    renderLineupModal(ctx, surface, app, hits);
  }
  if (app.tab === 'treasure' && app.snatchPicker) {
    renderSnatchModal(ctx, surface, app, hits);
  }
  if (app.tab === 'shop' && app.gachaResults) {
    renderGachaResultModal(ctx, surface, app, hits);
  }
}

/* ==================== 1. Lineup Screen ("队伍") ==================== */

function renderLineupContent(
  ctx: CanvasRenderingContext2D,
  surface: RuntimeSurface,
  app: DouyinAppContext,
  hits: HitBox[],
  y0: number
): number {
  const { state } = app;
  const X = 10;
  const CW = surface.width - 20;
  const ninjaByUid: Record<string, NinjaInstance> = {};
  for (const n of state.ninjas) ninjaByUid[n.uid] = n;
  const equipByUid: Record<string, (typeof state.equipments)[number]> = {};
  for (const e of state.equipments) equipByUid[e.uid] = e;

  let y = y0;

  // 6-Slot Relay Panel
  fillRoundRect(ctx, X, y, CW, 118, 12, '#1d162c', 'rgba(255,255,255,0.12)', 1);
  ctx.font = `800 12px ${FONT_FAMILY}`;
  ctx.fillStyle = '#fde68a';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('出战阵型（6人接力）', X + 10, y + 17);
  ctx.font = `600 10px ${FONT_FAMILY}`;
  ctx.fillStyle = '#94a3b8';
  ctx.textAlign = 'right';
  ctx.fillText('点击查看 · 空位上阵', X + CW - 10, y + 17);

  const sw = (CW - 20 - 5 * 5) / 6;
  for (let i = 0; i < 6; i++) {
    const sx = X + 10 + i * (sw + 5);
    const sy = y + 30;
    const uid = state.lineup[i];
    const nj = uid ? ninjaByUid[uid] : undefined;
    const tpl = nj ? NINJA_MAP[nj.templateId] : undefined;
    const selected = app.lineupSlot === i;

    if (tpl && nj) {
      drawNinjaCard(ctx, surface, tpl, {
        x: sx,
        y: sy,
        w: sw,
        h: 64,
        level: nj.level,
        reincarnation: nj.reincarnation,
        selected,
        showStar: false,
      });
    } else {
      fillRoundRect(ctx, sx, sy, sw, 64, 6, 'rgba(0,0,0,0.35)', selected ? '#fbbf24' : 'rgba(255,255,255,0.16)', 1.4);
      drawOutlineText(ctx, '+', sx + sw / 2, sy + 32, { size: 16, color: '#94a3b8' });
    }
    ctx.font = `700 9.5px ${FONT_FAMILY}`;
    ctx.fillStyle = selected ? '#fbbf24' : '#94a3b8';
    ctx.textAlign = 'center';
    ctx.fillText(i === 0 ? '先锋' : `${i + 1}号`, sx + sw / 2, sy + 75);

    addHitBox(hits, `lineup_slot_${i}`, sx, sy, sw, 82, () => {
      app.setLineupSlot(i);
      if (!nj) app.setLineupModal('swap');
    });
  }
  y += 126;

  const activeUid = state.lineup[app.lineupSlot];
  const activeNinja = activeUid ? ninjaByUid[activeUid] : undefined;
  const activeTpl = activeNinja ? NINJA_MAP[activeNinja.templateId] : undefined;

  if (!activeNinja || !activeTpl) {
    fillRoundRect(ctx, X, y, CW, 76, 12, '#1d162c', 'rgba(255,255,255,0.1)', 1);
    drawButton(ctx, hits, {
      id: 'lineup_pick_empty',
      x: X + CW / 2 - 60,
      y: y + 20,
      w: 120,
      h: 36,
      label: '选择上阵忍者',
      variant: 'gold',
      onTap: () => app.setLineupModal('swap'),
    });
    return y + 86;
  }

  const stats = computeNinjaStats(activeNinja, state);
  const skill = SKILLS[activeTpl.skillId];

  // Active Ninja Detail Card
  fillRoundRect(ctx, X, y, CW, 206, 12, '#24182e', '#f59e0b', 1.4);
  drawNinjaCard(ctx, surface, activeTpl, {
    x: X + 10,
    y: y + 12,
    w: 94,
    h: 124,
    level: activeNinja.level,
    reincarnation: activeNinja.reincarnation,
  });

  const rx = X + 114;
  const rw = CW - 124;
  ctx.font = `900 15px ${FONT_FAMILY}`;
  ctx.fillStyle = '#fef3c7';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(fitText(ctx, activeTpl.name, rw - 64, ctx.font), rx, y + 22);

  ctx.font = `900 13px ${FONT_FAMILY}`;
  ctx.fillStyle = '#fbbf24';
  ctx.textAlign = 'right';
  ctx.fillText(`战力 ${stats.combatPower.toLocaleString()}`, X + CW - 10, y + 22);

  ctx.font = `600 10.5px ${FONT_FAMILY}`;
  ctx.fillStyle = '#cbd5e1';
  ctx.textAlign = 'left';
  ctx.fillText(
    fitText(ctx, `${activeTpl.title} · 奥义【${skill?.name ?? '秘术'}】`, rw, ctx.font),
    rx,
    y + 42
  );

  // 4 stats boxes
  const statItems = [
    { label: '攻击', val: stats.atk, col: '#f43f5e' },
    { label: '防御', val: stats.def, col: '#38bdf8' },
    { label: '生命', val: stats.hp, col: '#4ade80' },
    { label: '查克拉', val: stats.chakra, col: '#c084fc' },
  ];
  const stw = (rw - 12) / 4;
  statItems.forEach((st, idx) => {
    const bx = rx + idx * (stw + 4);
    fillRoundRect(ctx, bx, y + 56, stw, 40, 6, 'rgba(0,0,0,0.35)', 'rgba(255,255,255,0.08)', 1);
    ctx.font = `600 9.5px ${FONT_FAMILY}`;
    ctx.fillStyle = '#94a3b8';
    ctx.textAlign = 'center';
    ctx.fillText(st.label, bx + stw / 2, y + 68);
    ctx.font = `900 11.5px ${FONT_FAMILY}`;
    ctx.fillStyle = st.col;
    ctx.fillText(String(st.val), bx + stw / 2, y + 85);
  });

  drawButton(ctx, hits, {
    id: 'lineup_growth',
    x: rx,
    y: y + 106,
    w: rw * 0.56,
    h: 32,
    label: '升级 / 转生',
    variant: 'red',
    onTap: () => app.setLineupModal('growth'),
  });
  drawButton(ctx, hits, {
    id: 'lineup_swap',
    x: rx + rw * 0.56 + 6,
    y: y + 106,
    w: rw * 0.44 - 6,
    h: 32,
    label: '更换忍者',
    variant: 'ghost',
    onTap: () => app.setLineupModal('swap'),
  });

  // Auto equip + Active Bonds summary
  drawButton(ctx, hits, {
    id: 'lineup_auto_eq',
    x: X + 10,
    y: y + 144,
    w: 94,
    h: 26,
    label: '一键穿戴',
    variant: 'gold',
    fontSize: 10.5,
    onTap: () => {
      app.setState((prev) => autoEquipBestForNinja(prev, activeNinja.uid));
      app.showToast('已一键装备当前最优忍具！');
    },
  });
  ctx.font = `700 11px ${FONT_FAMILY}`;
  ctx.fillStyle = stats.activeBonds.length > 0 ? '#4ade80' : '#94a3b8';
  ctx.textAlign = 'left';
  ctx.fillText(
    stats.activeBonds.length > 0
      ? `已激活羁绊：${stats.activeBonds.map((b) => b.name).join('、')}`
      : '暂无激活羁绊（收集对应忍者/装备可点亮）',
    rx,
    y + 157
  );

  ctx.font = `700 10.5px ${FONT_FAMILY}`;
  ctx.fillStyle = '#7dd3fc';
  ctx.fillText(
    `突破 +${activeNinja.breakthrough ?? 0} · 八门 ${activeNinja.eightGates ?? 0}/8 · 忍术 Lv.${activeNinja.skillLevel ?? 1}`,
    X + 10,
    y + 186
  );
  drawButton(ctx, hits, {
    id: 'lineup_deep_cultivate',
    x: X + CW - 104,
    y: y + 172,
    w: 94,
    h: 26,
    label: '深度养成',
    variant: 'green',
    fontSize: 10.5,
    onTap: () => {
      app.setCultivateNinjaUid(activeNinja.uid);
      app.navigate('cultivate', { cultivateSubTab: 'breakthrough' });
    },
  });
  y += 214;

  // Equipment 4 Slots
  fillRoundRect(ctx, X, y, CW, 118, 12, '#1d162c', 'rgba(255,255,255,0.1)', 1);
  ctx.font = `800 12px ${FONT_FAMILY}`;
  ctx.fillStyle = '#fef3c7';
  ctx.textAlign = 'left';
  ctx.fillText('忍具装备栏（点击可强化 +1）', X + 10, y + 17);

  const slots: EquipSlot[] = ['weapon', 'armor', 'scroll', 'accessory'];
  const ew = (CW - 26) / 2;
  slots.forEach((slot, idx) => {
    const r = Math.floor(idx / 2);
    const c = idx % 2;
    const ex = X + 10 + c * (ew + 6);
    const ey = y + 30 + r * 40;
    const eqUid = activeNinja.equips[slot];
    const eq = eqUid ? equipByUid[eqUid] : undefined;
    const eqTpl = eq ? EQUIPMENT_MAP[eq.templateId] : undefined;

    fillRoundRect(ctx, ex, ey, ew, 34, 7, 'rgba(0,0,0,0.35)', eqTpl ? '#f59e0b' : 'rgba(255,255,255,0.12)', 1);
    ctx.font = `700 10.5px ${FONT_FAMILY}`;
    ctx.fillStyle = eqTpl ? '#fef3c7' : '#64748b';
    ctx.textAlign = 'left';
    ctx.fillText(
      eqTpl && eq ? `${SLOT_LABELS[slot]} · ${eqTpl.name} Lv.${eq.level}` : `${SLOT_LABELS[slot]} · 空槽位`,
      ex + 8,
      ey + 17
    );
    if (eq) {
      addHitBox(hits, `lineup_eq_${slot}`, ex, ey, ew, 34, () => {
        const res = upgradeEquipment(app.state, eq.uid, 1);
        if (res.error) app.showToast(res.error);
        else {
          app.setState(res.nextState);
          app.showToast(`装备强化 +${res.upgraded} 级！`);
        }
      });
    }
  });

  return y + 126;
}

function renderLineupModal(
  ctx: CanvasRenderingContext2D,
  surface: RuntimeSurface,
  app: DouyinAppContext,
  hits: HitBox[]
) {
  const { state } = app;
  const close = () => app.setLineupModal(null);

  if (app.lineupModal === 'swap') {
    const box = drawModalFrame(ctx, surface, hits, `选择 ${app.lineupSlot + 1} 号位上阵忍者`, close, 0.72);
    const deployedSet = new Set(state.lineup.filter(Boolean) as string[]);
    const list = state.ninjas.slice(0, 8);
    list.forEach((nj, i) => {
      const tpl = NINJA_MAP[nj.templateId];
      if (!tpl) return;
      const ry = box.contentY + i * 50;
      if (ry + 44 > box.contentY + box.contentH) return;
      const isHere = state.lineup[app.lineupSlot] === nj.uid;
      const isDeployed = deployedSet.has(nj.uid);

      fillRoundRect(ctx, box.contentX, ry, box.contentW, 44, 8, '#241a35', isHere ? '#fbbf24' : 'rgba(255,255,255,0.1)', 1);
      drawNinjaCard(ctx, surface, tpl, { x: box.contentX + 5, y: ry + 4, w: 30, h: 36, showStar: false });
      ctx.font = `800 12px ${FONT_FAMILY}`;
      ctx.fillStyle = '#fef3c7';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${tpl.name} Lv.${nj.level}`, box.contentX + 42, ry + 15);
      ctx.font = `600 10px ${FONT_FAMILY}`;
      ctx.fillStyle = '#94a3b8';
      ctx.fillText(`${tpl.role} · 转生 +${nj.reincarnation}`, box.contentX + 42, ry + 32);

      drawButton(ctx, hits, {
        id: `swap_nj_${nj.uid}`,
        x: box.contentX + box.contentW - 68,
        y: ry + 8,
        w: 60,
        h: 28,
        label: isHere ? '已上阵' : isDeployed ? '换位' : '上阵',
        variant: isHere ? 'ghost' : 'gold',
        disabled: isHere,
        onTap: () => {
          app.setState((prev) => {
            const next = [...prev.lineup];
            const oldIdx = next.indexOf(nj.uid);
            if (oldIdx !== -1 && oldIdx !== app.lineupSlot) next[oldIdx] = next[app.lineupSlot];
            next[app.lineupSlot] = nj.uid;
            return { ...prev, lineup: next };
          });
          close();
        },
      });
    });
  } else if (app.lineupModal === 'growth') {
    const uid = state.lineup[app.lineupSlot];
    const nj = state.ninjas.find((n) => n.uid === uid);
    const tpl = nj ? NINJA_MAP[nj.templateId] : undefined;
    if (!nj || !tpl) {
      close();
      return;
    }

    const box = drawModalFrame(ctx, surface, hits, `${tpl.name} · 升级与转生`, close, 0.56);
    const needExp = expNeededForLevel(nj.level);
    fillRoundRect(ctx, box.contentX, box.contentY, box.contentW, 58, 9, '#241a35', '#f59e0b', 1);
    ctx.font = `800 13px ${FONT_FAMILY}`;
    ctx.fillStyle = '#fef3c7';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(`等级 Lv.${nj.level}/${MAX_NINJA_LEVEL} · 转生 +${nj.reincarnation}/${MAX_REINCARNATION}`, box.contentX + 10, box.contentY + 19);
    ctx.font = `600 11px ${FONT_FAMILY}`;
    ctx.fillStyle = '#cbd5e1';
    ctx.fillText(`持有兵粮丸：${state.pills} · 转生丹：${state.reincarnationDan} · 经验：${nj.exp}/${needExp}`, box.contentX + 10, box.contentY + 41);

    const hw = (box.contentW - 8) / 2;
    drawButton(ctx, hits, {
      id: 'feed_1',
      x: box.contentX,
      y: box.contentY + 72,
      w: hw,
      h: 36,
      label: '喂 1 颗兵粮丸',
      variant: 'green',
      onTap: () => {
        const res = feedPillsToNinja(app.state, nj.uid, 1);
        if (res.error) app.showToast(res.error);
        else app.setState(res.nextState);
      },
    });
    drawButton(ctx, hits, {
      id: 'feed_5',
      x: box.contentX + hw + 8,
      y: box.contentY + 72,
      w: hw,
      h: 36,
      label: '喂 5 颗兵粮丸',
      variant: 'gold',
      onTap: () => {
        const res = feedPillsToNinja(app.state, nj.uid, 5);
        if (res.error) app.showToast(res.error);
        else app.setState(res.nextState);
      },
    });

    const cost = getReincarnationCost(nj);
    drawButton(ctx, hits, {
      id: 'reincarnate_btn',
      x: box.contentX,
      y: box.contentY + 120,
      w: box.contentW,
      h: 38,
      label: `50级转生突破（需转生丹 ${cost.dan} + 银币 ${cost.silver}）`,
      variant: 'red',
      onTap: () => {
        const res = reincarnateNinja(app.state, nj.uid);
        if (res.error) app.showToast(res.error);
        else {
          app.setState(res.nextState);
          app.showToast(`转生突破成功！晋升至转生 +${nj.reincarnation + 1}`);
        }
      },
    });
  }
}

/* ==================== 2. Bag Screen ("背包") ==================== */

function renderBagContent(
  ctx: CanvasRenderingContext2D,
  surface: RuntimeSurface,
  app: DouyinAppContext,
  hits: HitBox[],
  y0: number
): number {
  const { state } = app;
  const X = 10;
  const CW = surface.width - 20;
  let y = y0;

  const tw = (CW - 12) / 3;
  const tabs: Array<{ id: 'items' | 'fragments' | 'equips'; label: string }> = [
    { id: 'items', label: '道具行囊' },
    { id: 'fragments', label: '忍者碎片' },
    { id: 'equips', label: '忍具装备' },
  ];
  tabs.forEach((t, i) => {
    drawButton(ctx, hits, {
      id: `bag_tab_${t.id}`,
      x: X + i * (tw + 6),
      y,
      w: tw,
      h: 32,
      label: t.label,
      variant: app.bagSubTab === t.id ? 'gold' : 'ghost',
      onTap: () => {
        app.setBagSubTab(t.id);
        app.setScrollY(0);
      },
    });
  });
  y += 42;

  if (app.bagSubTab === 'items') {
    const rows = [
      { title: `兵粮丸 ×${state.pills}`, desc: '用于队伍界面提升忍者等级', btn: '去喂养', onTap: () => app.navigate('lineup') },
      { title: `转生丹 ×${state.reincarnationDan}`, desc: '忍者满50级后进行转生突破', btn: '去转生', onTap: () => app.navigate('lineup') },
      {
        title: `免战牌 ×${state.peaceShieldCount}`,
        desc: '开启4小时免战防止宝物碎片被抢',
        btn: '使用',
        onTap: () => {
          const res = activatePeaceShield(app.state, true);
          if (res.error) app.showToast(res.error);
          else {
            app.setState(res.nextState);
            app.showToast('已开启 4 小时免战牌！');
          }
        },
      },
      { title: `万里招募令 ×${state.recruitTokens}`, desc: '前往商城免费抽卡招募忍者', btn: '去招募', onTap: () => app.navigate('shop') },
    ];
    rows.forEach((r, i) => {
      const ry = y + i * 60;
      fillRoundRect(ctx, X, ry, CW, 52, 10, '#1d162c', 'rgba(255,255,255,0.1)', 1);
      ctx.font = `800 13px ${FONT_FAMILY}`;
      ctx.fillStyle = '#fef3c7';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(r.title, X + 12, ry + 18);
      ctx.font = `600 11px ${FONT_FAMILY}`;
      ctx.fillStyle = '#94a3b8';
      ctx.fillText(r.desc, X + 12, ry + 36);
      drawButton(ctx, hits, {
        id: `bag_item_${i}`,
        x: X + CW - 74,
        y: ry + 11,
        w: 64,
        h: 30,
        label: r.btn,
        variant: 'gold',
        onTap: r.onTap,
      });
    });
    return y + rows.length * 60;
  }

  if (app.bagSubTab === 'fragments') {
    const frags = Object.entries(state.ninjaFragments).filter(([, c]) => c > 0);
    if (frags.length === 0) {
      fillRoundRect(ctx, X, y, CW, 64, 10, '#1d162c', 'rgba(255,255,255,0.1)', 1);
      ctx.font = `600 12px ${FONT_FAMILY}`;
      ctx.fillStyle = '#94a3b8';
      ctx.textAlign = 'center';
      ctx.fillText('暂无忍者碎片，可通过招募或历练掉落获取！', X + CW / 2, y + 32);
      return y + 70;
    }
    frags.forEach(([tid, cnt], i) => {
      const tpl = NINJA_MAP[tid];
      if (!tpl) return;
      const ry = y + i * 58;
      const ready = cnt >= tpl.fragmentsNeeded;
      fillRoundRect(ctx, X, ry, CW, 50, 10, '#1d162c', ready ? '#4ade80' : 'rgba(255,255,255,0.1)', 1);
      drawNinjaCard(ctx, surface, tpl, { x: X + 8, y: ry + 5, w: 32, h: 40, showStar: false });
      ctx.font = `800 12.5px ${FONT_FAMILY}`;
      ctx.fillStyle = '#fef3c7';
      ctx.textAlign = 'left';
      ctx.fillText(tpl.name, X + 48, ry + 17);
      ctx.font = `600 11px ${FONT_FAMILY}`;
      ctx.fillStyle = ready ? '#4ade80' : '#94a3b8';
      ctx.fillText(`碎片进度：${cnt} / ${tpl.fragmentsNeeded}`, X + 48, ry + 35);
      drawButton(ctx, hits, {
        id: `bag_frag_${tid}`,
        x: X + CW - 78,
        y: ry + 10,
        w: 68,
        h: 30,
        label: ready ? '立即合成' : '不足',
        variant: ready ? 'gold' : 'ghost',
        disabled: !ready,
        onTap: () => {
          const res = synthesizeNinjaFromFragments(app.state, tid);
          if (res.error) app.showToast(res.error);
          else {
            app.setState(res.nextState);
            app.showToast(`成功合成【${tpl.name}】！`);
          }
        },
      });
    });
    return y + frags.length * 58;
  }

  // Equips
  state.equipments.forEach((eq, i) => {
    const tpl = EQUIPMENT_MAP[eq.templateId];
    if (!tpl) return;
    const ry = y + i * 56;
    const st = getEquipStats(eq);
    fillRoundRect(ctx, X, ry, CW, 48, 10, '#1d162c', 'rgba(255,255,255,0.1)', 1);
    ctx.font = `800 12.5px ${FONT_FAMILY}`;
    ctx.fillStyle = '#fef3c7';
    ctx.textAlign = 'left';
    ctx.fillText(`${tpl.name} Lv.${eq.level}`, X + 10, ry + 16);
    ctx.font = `600 10.5px ${FONT_FAMILY}`;
    ctx.fillStyle = '#cbd5e1';
    ctx.fillText(`攻+${st.atk} 防+${st.def} 血+${st.hp} 查+${st.chakra}`, X + 10, ry + 34);
    drawButton(ctx, hits, {
      id: `bag_eq_${eq.uid}`,
      x: X + CW - 68,
      y: ry + 9,
      w: 58,
      h: 30,
      label: '强化+1',
      variant: 'ghost',
      onTap: () => {
        const res = upgradeEquipment(app.state, eq.uid, 1);
        if (res.error) app.showToast(res.error);
        else {
          app.setState(res.nextState);
          app.showToast(`强化成功 +${res.upgraded}！`);
        }
      },
    });
  });
  return y + state.equipments.length * 56;
}

/* ==================== 3. Campaign Screen ("历练") ==================== */

function renderCampaignContent(
  ctx: CanvasRenderingContext2D,
  surface: RuntimeSurface,
  app: DouyinAppContext,
  hits: HitBox[],
  y0: number
): number {
  const { state } = app;
  const X = 10;
  const CW = surface.width - 20;
  let y = y0;

  // Quick PVE & Daily Activity Bar
  const pveShortcuts: Array<{ id: 'tower' | 'boss' | 'exam' | 'daily'; label: string; var: 'gold' | 'red' | 'green' | 'ghost' }> = [
    { id: 'tower', label: '无尽爬塔', var: 'gold' },
    { id: 'boss', label: '世界Boss', var: 'red' },
    { id: 'exam', label: '忍者考试', var: 'green' },
    { id: 'daily', label: '日常/秘店', var: 'ghost' },
  ];
  const pw = (CW - 12) / 4;
  pveShortcuts.forEach((sc, idx) => {
    drawButton(ctx, hits, {
      id: `camp_pve_${sc.id}`,
      x: X + idx * (pw + 4),
      y,
      w: pw,
      h: 28,
      label: sc.label,
      variant: sc.var,
      fontSize: 10,
      onTap: () => app.navigate('pve', { pveSubTab: sc.id }),
    });
  });
  y += 36;

  // Chapter switcher row (6 chapters)
  const cw = (CW - 20) / 6;
  CHAPTERS.forEach((ch, idx) => {
    drawButton(ctx, hits, {
      id: `chap_${ch.id}`,
      x: X + idx * (cw + 4),
      y,
      w: cw,
      h: 28,
      label: `第${ch.id}章`,
      variant: app.campaignChapter === ch.id ? 'gold' : 'ghost',
      fontSize: 10.5,
      onTap: () => {
        app.setCampaignChapter(ch.id);
        app.setScrollY(0);
      },
    });
  });
  y += 36;

  const chapter = CHAPTERS.find((c) => c.id === app.campaignChapter) ?? CHAPTERS[0];
  const chStars = chapter.stages.reduce((acc, s) => acc + (state.stageStars[s.id] ?? 0), 0);
  fillRoundRect(ctx, X, y, CW, 48, 10, '#24182e', '#f59e0b', 1.2);
  ctx.font = `900 13.5px ${FONT_FAMILY}`;
  ctx.fillStyle = '#fef3c7';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(`第${chapter.id}章 · ${chapter.name}`, X + 10, y + 17);
  ctx.font = `700 10.5px ${FONT_FAMILY}`;
  ctx.fillStyle = '#fbbf24';
  ctx.fillText(`章节星数：${chStars} / ${chapter.stages.length * 3} ★`, X + 10, y + 35);
  y += 56;

  const allStages = CHAPTERS.flatMap((c) => c.stages);
  chapter.stages.forEach((stage, idx) => {
    const sy = y + idx * 66;
    const stars = state.stageStars[stage.id] ?? 0;
    const globalIdx = allStages.findIndex((s) => s.id === stage.id);
    const unlocked =
      (stage.chapterId === 1 && stage.index === 1) ||
      globalIdx <= 0 ||
      (state.stageStars[allStages[globalIdx - 1].id] ?? 0) > 0;

    fillRoundRect(ctx, X, sy, CW, 58, 10, '#1d162c', stage.isBoss ? '#ef4444' : 'rgba(255,255,255,0.1)', 1);
    ctx.font = `800 12.5px ${FONT_FAMILY}`;
    ctx.fillStyle = unlocked ? '#fef3c7' : '#64748b';
    ctx.textAlign = 'left';
    ctx.fillText(`${stage.isBoss ? '[BOSS] ' : ''}${stage.name}`, X + 10, sy + 18);
    ctx.font = `600 10.5px ${FONT_FAMILY}`;
    ctx.fillStyle = '#94a3b8';
    ctx.fillText(
      `体力-${stage.staminaCost} · 推荐战力 ${stage.recommendedPower.toLocaleString()} · ${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}`,
      X + 10,
      sy + 39
    );

    drawButton(ctx, hits, {
      id: `stage_go_${stage.id}`,
      x: X + CW - 68,
      y: sy + 14,
      w: 58,
      h: 30,
      label: stars === 3 ? '扫荡' : '挑战',
      variant: stars === 3 ? 'gold' : 'red',
      disabled: !unlocked,
      onTap: () => {
        if (state.stamina < stage.staminaCost) {
          app.showToast(`体力不足（需 ${stage.staminaCost}）`);
          return;
        }
        const pTeam = buildPlayerCombatants(app.state);
        if (pTeam.length === 0) {
          app.showToast('请先上阵忍者！');
          return;
        }
        const eTeam = buildEnemyCombatants(stage.enemySquad);
        const result = simulateBattle(pTeam, eTeam, Math.random, { playerPet: getActiveBattlePet(app.state) });
        const loot: string[] = [`银币 +${stage.rewards.silver}`, `经验 +${stage.rewards.playerExp}`];
        app.setState((prev) => {
          let next: GameState = {
            ...prev,
            stamina: prev.stamina - stage.staminaCost,
            silver: prev.silver + stage.rewards.silver,
            pills: prev.pills + stage.rewards.pills,
            reincarnationDan: prev.reincarnationDan + (stage.rewards.reincarnationDan ?? 0),
          };
          if (result.victory) {
            next = {
              ...next,
              stageStars: {
                ...next.stageStars,
                [stage.id]: Math.max(prev.stageStars[stage.id] ?? 0, result.stars),
              },
            };
            next = grantPlayerExp(next, stage.rewards.playerExp);
          }
          return next;
        });
        if (stars === 3) {
          app.showToast(`扫荡完成！银币+${stage.rewards.silver}、兵粮丸+${stage.rewards.pills}`);
        } else {
          app.startBattle(stage.name, result, loot);
        }
      },
    });
  });

  return y + chapter.stages.length * 66;
}

/* ==================== 4. Treasure & Arena Screen ("切磋") ==================== */

function renderTreasureContent(
  ctx: CanvasRenderingContext2D,
  surface: RuntimeSurface,
  app: DouyinAppContext,
  hits: HitBox[],
  y0: number
): number {
  const { state } = app;
  const X = 10;
  const CW = surface.width - 20;
  let y = y0;

  const hw = (CW - 8) / 2;
  drawButton(ctx, hits, {
    id: 'tr_tab_snatch',
    x: X,
    y,
    w: hw,
    h: 32,
    label: '夺宝抢碎片',
    variant: app.treasureSubTab === 'snatch' ? 'gold' : 'ghost',
    onTap: () => {
      app.setTreasureSubTab('snatch');
      app.setScrollY(0);
    },
  });
  drawButton(ctx, hits, {
    id: 'tr_tab_arena',
    x: X + hw + 8,
    y,
    w: hw,
    h: 32,
    label: '忍界竞技场',
    variant: app.treasureSubTab === 'arena' ? 'gold' : 'ghost',
    onTap: () => {
      app.setTreasureSubTab('arena');
      app.setScrollY(0);
    },
  });
  y += 42;

  if (app.treasureSubTab === 'snatch') {
    TREASURES.forEach((tr, i) => {
      const ty = y + i * 74;
      const counts = state.treasureFragments[tr.id] ?? [0, 0, 0, 0];
      const lvl = state.synthesizedTreasures[tr.id] ?? 0;
      const canSynth = counts.every((c) => c >= 1);

      fillRoundRect(ctx, X, ty, CW, 66, 10, '#1d162c', tr.color, 1.2);
      ctx.font = `800 13px ${FONT_FAMILY}`;
      ctx.fillStyle = '#fef3c7';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${tr.name} Lv.${lvl}`, X + 10, ty + 18);
      ctx.font = `600 10.5px ${FONT_FAMILY}`;
      ctx.fillStyle = '#cbd5e1';
      ctx.fillText(`${tr.bonusLabel} · 印记 [${counts.join('/')}]`, X + 10, ty + 38);

      if (canSynth) {
        drawButton(ctx, hits, {
          id: `tr_synth_${tr.id}`,
          x: X + CW - 78,
          y: ty + 18,
          w: 68,
          h: 30,
          label: '合成秘宝',
          variant: 'gold',
          onTap: () => {
            const res = synthesizeTreasure(app.state, tr.id);
            if (res.error) app.showToast(res.error);
            else {
              app.setState(res.nextState);
              app.showToast(`合成成功！【${tr.name}】升至 ${lvl + 1} 级`);
            }
          },
        });
      } else {
        const missingIdx = Math.max(0, counts.findIndex((c) => c === 0));
        drawButton(ctx, hits, {
          id: `tr_snatch_${tr.id}`,
          x: X + CW - 78,
          y: ty + 18,
          w: 68,
          h: 30,
          label: '抢夺碎片',
          variant: 'red',
          onTap: () => {
            app.setSnatchPicker({
              treasureId: tr.id,
              fragIdx: missingIdx,
              targets: generateSnatchTargets(app.state, tr.id),
            });
          },
        });
      }
    });
    return y + TREASURES.length * 74;
  }

  // Arena Ladder
  fillRoundRect(ctx, X, y, CW, 50, 10, '#24182e', '#f59e0b', 1.2);
  ctx.font = `800 13px ${FONT_FAMILY}`;
  ctx.fillStyle = '#fbbf24';
  ctx.textAlign = 'left';
  ctx.fillText(`当前天梯排名：第 ${state.arenaRank} 名（最高 ${state.bestArenaRank} 名）`, X + 10, y + 18);
  ctx.font = `600 10.5px ${FONT_FAMILY}`;
  ctx.fillStyle = '#cbd5e1';
  ctx.fillText(`全阵战力：${computeTeamCombatPower(state).toLocaleString()} · 每次切磋消耗 2 精力`, X + 10, y + 36);
  y += 58;

  ARENA_LADDER_PRESETS.slice(0, 6).forEach((opp, i) => {
    const oy = y + i * 60;
    fillRoundRect(ctx, X, oy, CW, 52, 10, '#1d162c', 'rgba(255,255,255,0.1)', 1);
    ctx.font = `800 12.5px ${FONT_FAMILY}`;
    ctx.fillStyle = '#fef3c7';
    ctx.textAlign = 'left';
    ctx.fillText(`#${opp.rank} ${opp.name} (Lv.${opp.level})`, X + 10, oy + 18);
    ctx.font = `600 10.5px ${FONT_FAMILY}`;
    ctx.fillStyle = '#94a3b8';
    ctx.fillText(`战力 ${opp.power.toLocaleString()}`, X + 10, oy + 36);
    drawButton(ctx, hits, {
      id: `arena_fight_${opp.id}`,
      x: X + CW - 68,
      y: oy + 11,
      w: 58,
      h: 30,
      label: '切磋',
      variant: 'red',
      onTap: () => {
        if (app.state.energy < 2) {
          app.showToast('精力不足（需 2 点）');
          return;
        }
        const battle = simulateBattle(buildPlayerCombatants(app.state), buildEnemyCombatants(opp.squad), Math.random, {
          playerPet: getActiveBattlePet(app.state),
        });
        app.setState((prev) => ({
          ...prev,
          energy: prev.energy - 2,
          silver: prev.silver + (battle.victory ? 900 : 300),
          arenaRank: battle.victory ? Math.min(prev.arenaRank, opp.rank) : prev.arenaRank,
          bestArenaRank: battle.victory ? Math.min(prev.bestArenaRank, opp.rank) : prev.bestArenaRank,
        }));
        app.startBattle(`切磋 · ${opp.name}`, battle, [battle.victory ? '银币 +900 · 排名上升!' : '银币 +300']);
      },
    });
  });

  return y + 6 * 60;
}

function renderSnatchModal(
  ctx: CanvasRenderingContext2D,
  surface: RuntimeSurface,
  app: DouyinAppContext,
  hits: HitBox[]
) {
  const picker = app.snatchPicker;
  if (!picker) return;
  const box = drawModalFrame(ctx, surface, hits, '选择抢夺对手（需 2 点精力）', () => app.setSnatchPicker(null), 0.56);

  picker.targets.slice(0, 4).forEach((t, i) => {
    const ry = box.contentY + i * 56;
    fillRoundRect(ctx, box.contentX, ry, box.contentW, 48, 9, '#241a35', 'rgba(255,255,255,0.1)', 1);
    ctx.font = `800 12px ${FONT_FAMILY}`;
    ctx.fillStyle = '#fef3c7';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${t.name} (战力 ${t.power.toLocaleString()})`, box.contentX + 10, ry + 17);
    ctx.font = `600 10.5px ${FONT_FAMILY}`;
    ctx.fillStyle = '#fbbf24';
    ctx.fillText(`掉率：${t.dropTier} (${Math.round(t.dropChance * 100)}%)`, box.contentX + 10, ry + 35);

    drawButton(ctx, hits, {
      id: `snatch_t_${i}`,
      x: box.contentX + box.contentW - 68,
      y: ry + 9,
      w: 58,
      h: 30,
      label: '抢夺',
      variant: 'red',
      onTap: () => {
        const res = resolveTreasureSnatch(app.state, picker.treasureId, picker.fragIdx, t);
        if (res.error) {
          app.showToast(res.error);
          return;
        }
        app.setState(grantPlayerExp(res.nextState, res.battle.victory ? 45 : 15));
        app.setSnatchPicker(null);
        app.startBattle(`夺宝 · ${t.name}`, res.battle, [
          res.fragmentWon ? '成功抢到秘宝碎片！' : '未掉落碎片，可继续抢夺',
        ]);
      },
    });
  });
}

/* ==================== 5. National War Screen ("国战") ==================== */

function renderWarContent(
  ctx: CanvasRenderingContext2D,
  surface: RuntimeSurface,
  app: DouyinAppContext,
  hits: HitBox[],
  y0: number
): number {
  const { state } = app;
  const X = 10;
  const CW = surface.width - 20;
  let y = y0;

  if (!state.village) {
    fillRoundRect(ctx, X, y, CW, 56, 10, '#24182e', '#f59e0b', 1.2);
    ctx.font = `900 14px ${FONT_FAMILY}`;
    ctx.fillStyle = '#fef3c7';
    ctx.textAlign = 'center';
    ctx.fillText('五大忍村 · 阵营宣誓', X + CW / 2, y + 20);
    ctx.font = `600 11px ${FONT_FAMILY}`;
    ctx.fillStyle = '#cbd5e1';
    ctx.fillText('加入忍村后，首页中央大圆盘将刻上对应忍村徽记！', X + CW / 2, y + 40);
    y += 64;

    (Object.keys(WAR_VILLAGES) as VillageId[]).forEach((vid, i) => {
      const v = WAR_VILLAGES[vid];
      const vy = y + i * 64;
      fillRoundRect(ctx, X, vy, CW, 56, 10, '#1d162c', v.color, 1.4);
      drawOutlineText(ctx, v.kanji, X + 24, vy + 28, { size: 22, color: v.color });
      ctx.font = `800 13px ${FONT_FAMILY}`;
      ctx.fillStyle = '#fef3c7';
      ctx.textAlign = 'left';
      ctx.fillText(`${v.name}（${v.shortName}）`, X + 48, vy + 18);
      ctx.font = `600 10.5px ${FONT_FAMILY}`;
      ctx.fillStyle = '#cbd5e1';
      ctx.fillText(v.perkLabel, X + 48, vy + 38);
      drawButton(ctx, hits, {
        id: `join_v_${vid}`,
        x: X + CW - 78,
        y: vy + 13,
        w: 68,
        h: 30,
        label: '加入本村',
        variant: 'gold',
        onTap: () => {
          app.setState((prev) => ({ ...prev, village: vid }));
          app.showToast(`已宣誓加入【${v.name}】！`);
        },
      });
    });
    return y + 5 * 64;
  }

  const village = WAR_VILLAGES[state.village];
  const rank = getCurrentWarRank(state.merit);
  const salaryClaimed = state.lastSalaryDay === getTodayKey();

  // Quick Phase 3 Shortcuts: Treasury / Border War / Switch Country
  const warShortcuts: Array<{ id: 'treasury' | 'border'; label: string; var: 'gold' | 'red' | 'ghost' }> = [
    { id: 'treasury', label: '国库夺宝 / 转国', var: 'gold' },
    { id: 'border', label: '边境攻防战', var: 'red' },
  ];
  const wsw = (CW - 8) / 2;
  warShortcuts.forEach((ws, idx) => {
    drawButton(ctx, hits, {
      id: `war_soc_${ws.id}`,
      x: X + idx * (wsw + 8),
      y,
      w: wsw,
      h: 28,
      label: ws.label,
      variant: ws.var,
      fontSize: 10.5,
      onTap: () => app.navigate('social', { socialSubTab: ws.id }),
    });
  });
  y += 36;

  fillRoundRect(ctx, X, y, CW, 68, 12, '#24182e', village.color, 1.4);
  ctx.font = `900 14px ${FONT_FAMILY}`;
  ctx.fillStyle = '#fef3c7';
  ctx.textAlign = 'left';
  ctx.fillText(`${village.name} · ${rank.title}`, X + 12, y + 20);
  ctx.font = `600 11px ${FONT_FAMILY}`;
  ctx.fillStyle = '#fbbf24';
  ctx.fillText(`总功勋 ${state.merit} · 可兑换功勋 ${state.spendableMerit}`, X + 12, y + 44);
  drawButton(ctx, hits, {
    id: 'war_salary',
    x: X + CW - 86,
    y: y + 19,
    w: 76,
    h: 30,
    label: salaryClaimed ? '已领俸禄' : '领每日俸禄',
    variant: salaryClaimed ? 'ghost' : 'gold',
    fontSize: 10.5,
    onTap: () => {
      const res = claimDailyWarSalary(app.state);
      if (res.error) app.showToast(res.error);
      else {
        app.setState(res.nextState);
        app.showToast('俸禄领取成功！');
      }
    },
  });
  y += 78;

  state.cities.slice(0, 6).forEach((city, i) => {
    const cy = y + i * 58;
    const owner = WAR_VILLAGES[city.owner];
    const isOurs = city.owner === state.village;
    fillRoundRect(ctx, X, cy, CW, 50, 10, '#1d162c', owner.color, 1);
    ctx.font = `800 12.5px ${FONT_FAMILY}`;
    ctx.fillStyle = '#fef3c7';
    ctx.textAlign = 'left';
    ctx.fillText(`${city.name} (${owner.name})`, X + 10, cy + 17);
    ctx.font = `600 10.5px ${FONT_FAMILY}`;
    ctx.fillStyle = '#94a3b8';
    ctx.fillText(`城防 ${city.hp}/${city.maxHp} · 功勋倍率 ×${city.meritMultiplier}`, X + 10, cy + 35);
    drawButton(ctx, hits, {
      id: `war_atk_${city.id}`,
      x: X + CW - 66,
      y: cy + 10,
      w: 56,
      h: 30,
      label: isOurs ? '协防' : '攻城',
      variant: isOurs ? 'ghost' : 'red',
      onTap: () => {
        const res = executeNationalWarBattle(app.state, city.id, isOurs ? 'defend' : 'attack');
        if (res.error) {
          app.showToast(res.error);
          return;
        }
        app.setState(res.nextState);
        if (res.battle) {
          app.startBattle(`国战 · ${city.name}`, res.battle, [`获得功勋 +${res.meritGained}`]);
        }
      },
    });
  });

  y += 6 * 58 + 8;
  // Merit exchange quick card
  const shopItem = MERIT_SHOP_ITEMS[0];
  fillRoundRect(ctx, X, y, CW, 50, 10, '#1d162c', '#fbbf24', 1);
  ctx.font = `800 12px ${FONT_FAMILY}`;
  ctx.fillStyle = '#fef3c7';
  ctx.textAlign = 'left';
  ctx.fillText(`军需兑换：${shopItem.name}`, X + 10, y + 17);
  ctx.font = `600 10.5px ${FONT_FAMILY}`;
  ctx.fillStyle = '#94a3b8';
  ctx.fillText(`消耗 ${shopItem.cost} 功勋（当前 ${state.spendableMerit}）`, X + 10, y + 35);
  drawButton(ctx, hits, {
    id: 'war_merit_ex',
    x: X + CW - 68,
    y: y + 10,
    w: 58,
    h: 30,
    label: '兑换',
    variant: 'gold',
    onTap: () => {
      const res = purchaseMeritItem(app.state, shopItem.id);
      if (res.error) app.showToast(res.error);
      else {
        app.setState(res.nextState);
        app.showToast(`兑换成功！【${res.rewardNote}】`);
      }
    },
  });

  // Reference WAR_RANKS so no unused warning
  void WAR_RANKS;

  return y + 58;
}

/* ==================== 6. Shop & Gacha Screen ("商城") ==================== */

function renderShopContent(
  ctx: CanvasRenderingContext2D,
  surface: RuntimeSurface,
  app: DouyinAppContext,
  hits: HitBox[],
  y0: number
): number {
  const { state } = app;
  const X = 10;
  const CW = surface.width - 20;
  let y = y0;

  const hw = (CW - 8) / 2;
  drawButton(ctx, hits, {
    id: 'shop_tab_gacha',
    x: X,
    y,
    w: hw,
    h: 32,
    label: '忍者招募馆',
    variant: app.shopSubTab === 'gacha' ? 'gold' : 'ghost',
    onTap: () => {
      app.setShopSubTab('gacha');
      app.setScrollY(0);
    },
  });
  drawButton(ctx, hits, {
    id: 'shop_tab_items',
    x: X + hw + 8,
    y,
    w: hw,
    h: 32,
    label: '珍宝道具铺',
    variant: app.shopSubTab === 'items' ? 'gold' : 'ghost',
    onTap: () => {
      app.setShopSubTab('items');
      app.setScrollY(0);
    },
  });
  y += 42;

  if (app.shopSubTab === 'gacha') {
    fillRoundRect(ctx, X, y, CW, 48, 10, '#1d162c', 'rgba(245,158,11,0.4)', 1);
    ctx.font = `800 12px ${FONT_FAMILY}`;
    ctx.fillStyle = '#fbbf24';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(`万里保底：${state.gachaPity} / 50 · 招募令 ${state.recruitTokens} 枚`, X + 10, y + 24);
    drawButton(ctx, hits, {
      id: 'shop_ad_token',
      x: X + CW - 86,
      y: y + 9,
      w: 76,
      h: 30,
      label: '领招募令',
      variant: 'red',
      fontSize: 11,
      onTap: () => {
        showRewardedAd('免费万里招募令', '万里招募令 ×1 + 元宝 ×100', () => {
          app.setState((prev) => ({
            ...prev,
            recruitTokens: prev.recruitTokens + 1,
            yuanbao: prev.yuanbao + 100,
          }));
          app.showToast('已发放万里招募令 ×1 与 元宝 ×100！');
        });
      },
    });
    y += 56;

    (['ten_thousand', 'hundred', 'genin'] as BannerId[]).forEach((bId, i) => {
      const b = BANNERS[bId];
      const by = y + i * 96;
      const unit = b.currency === 'silver' ? '银币' : '元宝';
      fillRoundRect(
        ctx,
        X,
        by,
        CW,
        88,
        12,
        bId === 'ten_thousand' ? '#2c1b2e' : '#1d162c',
        bId === 'ten_thousand' ? '#f59e0b' : 'rgba(255,255,255,0.14)',
        1.3
      );
      ctx.font = `900 14px ${FONT_FAMILY}`;
      ctx.fillStyle = '#fef3c7';
      ctx.textAlign = 'left';
      ctx.fillText(b.name, X + 12, by + 20);
      ctx.font = `600 10.5px ${FONT_FAMILY}`;
      ctx.fillStyle = '#cbd5e1';
      ctx.fillText(fitText(ctx, b.subtitle, CW - 24, ctx.font), X + 12, by + 39);

      const bw = (CW - 32) / 2;
      drawButton(ctx, hits, {
        id: `pull_1_${bId}`,
        x: X + 10,
        y: by + 51,
        w: bw,
        h: 28,
        label: `单抽 (${b.singleCost}${unit})`,
        variant: 'ghost',
        fontSize: 10.5,
        onTap: () => {
          const res = performGacha(app.state, bId, 1, bId === 'ten_thousand' && app.state.recruitTokens > 0);
          if (res.error) app.showToast(res.error);
          else {
            app.setState(res.nextState);
            app.setGachaResults(res.records);
          }
        },
      });
      drawButton(ctx, hits, {
        id: `pull_10_${bId}`,
        x: X + 22 + bw,
        y: by + 51,
        w: bw,
        h: 28,
        label: `十连招募 (${b.tenCost}${unit})`,
        variant: 'gold',
        fontSize: 10.5,
        onTap: () => {
          const res = performGacha(app.state, bId, 10, false);
          if (res.error) app.showToast(res.error);
          else {
            app.setState(res.nextState);
            app.setGachaResults(res.records);
          }
        },
      });
    });
    return y + 3 * 96;
  }

  // Items Shop
  const goods = [
    { name: '兵粮丸 ×20', cost: 160, apply: (p: GameState) => ({ ...p, pills: p.pills + 20 }) },
    { name: '转生丹 ×5', cost: 280, apply: (p: GameState) => ({ ...p, reincarnationDan: p.reincarnationDan + 5 }) },
    { name: '拉面体力 ×60', cost: 80, apply: (p: GameState) => ({ ...p, stamina: p.stamina + 60 }) },
    { name: '查克拉精力 ×15', cost: 80, apply: (p: GameState) => ({ ...p, energy: p.energy + 15 }) },
    { name: '免战牌 ×2', cost: 120, apply: (p: GameState) => ({ ...p, peaceShieldCount: p.peaceShieldCount + 2 }) },
  ];
  goods.forEach((g, i) => {
    const gy = y + i * 56;
    fillRoundRect(ctx, X, gy, CW, 48, 10, '#1d162c', 'rgba(255,255,255,0.1)', 1);
    ctx.font = `800 12.5px ${FONT_FAMILY}`;
    ctx.fillStyle = '#fef3c7';
    ctx.textAlign = 'left';
    ctx.fillText(g.name, X + 10, gy + 24);
    drawButton(ctx, hits, {
      id: `buy_${i}`,
      x: X + CW - 92,
      y: gy + 9,
      w: 82,
      h: 30,
      label: `${g.cost} 元宝`,
      variant: 'gold',
      onTap: () => {
        if (app.state.yuanbao < g.cost) {
          app.showToast('元宝不足！');
          return;
        }
        app.setState((prev) => g.apply({ ...prev, yuanbao: prev.yuanbao - g.cost }));
        app.showToast(`购买成功：【${g.name}】`);
      },
    });
  });

  return y + goods.length * 56;
}

function renderGachaResultModal(
  ctx: CanvasRenderingContext2D,
  surface: RuntimeSurface,
  app: DouyinAppContext,
  hits: HitBox[]
) {
  const recs = app.gachaResults;
  if (!recs) return;
  const box = drawModalFrame(ctx, surface, hits, `招募结果（共 ${recs.length} 名）`, () => app.setGachaResults(null), 0.72);
  const cols = recs.length === 1 ? 1 : 2;
  const bw = cols === 1 ? box.contentW : (box.contentW - 8) / 2;
  recs.forEach((rec, i) => {
    const tpl = NINJA_MAP[rec.templateId];
    if (!tpl) return;
    const r = Math.floor(i / cols);
    const c = i % cols;
    const rx = box.contentX + c * (bw + 8);
    const ry = box.contentY + r * 54;
    if (ry + 48 > box.contentY + box.contentH) return;
    fillRoundRect(
      ctx,
      rx,
      ry,
      bw,
      48,
      8,
      '#241a35',
      rec.rarity === 5 ? '#f59e0b' : rec.rarity === 4 ? '#a855f7' : '#38bdf8',
      1.2
    );
    drawNinjaCard(ctx, surface, tpl, { x: rx + 5, y: ry + 4, w: 32, h: 40, showStar: false });
    ctx.font = `800 11px ${FONT_FAMILY}`;
    ctx.fillStyle = '#fef3c7';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(fitText(ctx, tpl.name.split('·')[0], bw - 48, ctx.font), rx + 42, ry + 16);
    ctx.font = `600 10px ${FONT_FAMILY}`;
    ctx.fillStyle = rec.isDuplicate ? '#4ade80' : '#fbbf24';
    ctx.fillText(rec.isDuplicate ? `碎片+${rec.fragmentsGained}` : `${'★'.repeat(rec.rarity)} 新忍者`, rx + 42, ry + 34);
  });
}

/* ==================== 7. Live Canvas Battle Player ==================== */

export function renderBattleOverlay(
  ctx: CanvasRenderingContext2D,
  surface: RuntimeSurface,
  app: DouyinAppContext,
  hits: HitBox[],
  now: number
) {
  const battle = app.activeBattle;
  if (!battle) return;

  // Advance playback
  const interval = battle.speed === 2 ? 220 : 420;
  if (!battle.finished && now - battle.lastTick >= interval) {
    battle.lastTick = now;
    if (battle.eventIdx + 1 < battle.result.events.length) {
      battle.eventIdx += 1;
    } else {
      battle.finished = true;
    }
  }

  const ev = battle.result.events[Math.min(battle.eventIdx, battle.result.events.length - 1)];
  const pTeam = battle.result.playerInitialTeam;
  const eTeam = battle.result.enemyInitialTeam;
  const pCard = pTeam[ev?.playerActiveIdx ?? 0] ?? pTeam[0];
  const eCard = eTeam[ev?.enemyActiveIdx ?? 0] ?? eTeam[0];

  const W = surface.width;
  const H = surface.height;
  ctx.fillStyle = 'rgba(5, 4, 10, 0.88)';
  ctx.fillRect(0, 0, W, H);
  addHitBox(hits, 'battle_bg_swallow', 0, 0, W, H, () => {});

  const mw = W - 20;
  const mh = 430;
  const mx = 10;
  const my = Math.round((H - mh) / 2);
  fillRoundRect(ctx, mx, my, mw, mh, 14, '#181124', '#f59e0b', 1.8);

  // Arena backdrop
  const arenaImg = surface.loadImage('assets/bg/battle_arena.jpg');
  if (arenaImg) {
    ctx.save();
    ctx.globalAlpha = 0.35;
    ctx.drawImage(arenaImg, mx + 8, my + 40, mw - 16, 210);
    ctx.restore();
  }

  ctx.font = `900 14px ${FONT_FAMILY}`;
  ctx.fillStyle = '#fef3c7';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(battle.title, mx + 12, my + 22);

  drawButton(ctx, hits, {
    id: 'battle_speed',
    x: mx + mw - 116,
    y: my + 9,
    w: 48,
    h: 24,
    label: `${battle.speed}x`,
    variant: 'ghost',
    onTap: () => {
      battle.speed = battle.speed === 1 ? 2 : 1;
    },
  });
  drawButton(ctx, hits, {
    id: 'battle_skip',
    x: mx + mw - 62,
    y: my + 9,
    w: 50,
    h: 24,
    label: '跳过',
    variant: 'gold',
    onTap: () => {
      battle.eventIdx = Math.max(0, battle.result.events.length - 1);
      battle.finished = true;
    },
  });

  // Combatants
  const pTpl = pCard ? NINJA_MAP[pCard.templateId] : NINJAS[0];
  const eTpl = eCard ? NINJA_MAP[eCard.templateId] : NINJAS[1];
  const lunge = ev?.type === 'clash' || ev?.type === 'damage' ? (ev.side === 'player' ? 14 : -14) : 0;

  // Player (Left)
  drawNinjaCard(ctx, surface, pTpl, {
    x: mx + 26 + (lunge > 0 ? lunge : 0),
    y: my + 66,
    w: 96,
    h: 128,
    level: pCard?.level,
    reincarnation: pCard?.reincarnation,
    showName: true,
  });
  // Enemy (Right)
  drawNinjaCard(ctx, surface, eTpl, {
    x: mx + mw - 122 + (lunge < 0 ? lunge : 0),
    y: my + 66,
    w: 96,
    h: 128,
    level: eCard?.level,
    reincarnation: eCard?.reincarnation,
    showName: true,
  });

  drawOutlineText(ctx, 'VS', mx + mw / 2, my + 130, { size: 22, color: '#fbbf24' });

  // HP bars
  const pPct = Math.max(0, Math.min(1, (ev?.playerHp ?? 1) / Math.max(1, ev?.playerMaxHp ?? 1)));
  const ePct = Math.max(0, Math.min(1, (ev?.enemyHp ?? 1) / Math.max(1, ev?.enemyMaxHp ?? 1)));
  fillRoundRect(ctx, mx + 26, my + 202, 96, 12, 5, '#271a1a', '#4ade80', 1);
  fillRoundRect(ctx, mx + 27, my + 203, 94 * pPct, 10, 4, '#22c55e');
  fillRoundRect(ctx, mx + mw - 122, my + 202, 96, 12, 5, '#271a1a', '#f87171', 1);
  fillRoundRect(ctx, mx + mw - 121, my + 203, 94 * ePct, 10, 4, '#ef4444');

  // Jutsu cut-in or battle message log
  fillRoundRect(ctx, mx + 12, my + 228, mw - 24, 68, 10, 'rgba(0,0,0,0.45)', '#f59e0b', 1);
  if (ev?.skillName) {
    drawOutlineText(ctx, `奥义发动！【${ev.skillName}】`, mx + mw / 2, my + 248, {
      size: 13.5,
      color: '#fde047',
    });
  }
  ctx.font = `700 11.5px ${FONT_FAMILY}`;
  ctx.fillStyle = '#f8fafc';
  ctx.textAlign = 'center';
  ctx.fillText(fitText(ctx, ev?.message ?? '战斗准备中…', mw - 40, ctx.font), mx + mw / 2, my + 274);

  if (battle.finished) {
    fillRoundRect(
      ctx,
      mx + 12,
      my + 306,
      mw - 24,
      70,
      10,
      battle.result.victory ? 'rgba(16,185,129,0.22)' : 'rgba(220,38,38,0.22)',
      battle.result.victory ? '#4ade80' : '#f87171',
      1.3
    );
    drawOutlineText(
      ctx,
      battle.result.victory ? `战斗胜利！${'★'.repeat(battle.result.stars)}` : '惜败撤退，强化阵容后再战！',
      mx + mw / 2,
      my + 328,
      { size: 15, color: battle.result.victory ? '#4ade80' : '#fca5a5' }
    );
    ctx.font = `700 11px ${FONT_FAMILY}`;
    ctx.fillStyle = '#fef3c7';
    ctx.fillText(battle.loot.join(' · '), mx + mw / 2, my + 354);

    drawButton(ctx, hits, {
      id: 'battle_done',
      x: mx + mw / 2 - 70,
      y: my + 386,
      w: 140,
      h: 34,
      label: '确认战果',
      variant: 'gold',
      onTap: () => app.setActiveBattle(null),
    });
  }
}
