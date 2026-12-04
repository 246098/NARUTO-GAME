import { NINJAS, NINJA_MAP } from '../../data/ninjas';
import { WAR_VILLAGES } from '../../data/nationalWar';
import { NinjaInstance } from '../../data/types';
import { getTodayKey } from '../../engine/nationalWar';
import { synthesizeNinjaFromFragments } from '../../engine/progression';
import { computeNinjaStats, computeTeamCombatPower, getCurrentWarRank } from '../../engine/stats';
import { showRewardedAd } from '../../platform/douyin';
import { RuntimeSurface } from '../platformAdapter';
import { DouyinAppContext } from '../types';
import {
  DOCK_H,
  FONT_FAMILY,
  HitBox,
  addHitBox,
  drawButton,
  drawDojoVector,
  drawMansionVector,
  drawModalFrame,
  drawNinjaCard,
  drawOutlineText,
  drawRedDot,
  drawRelicAltarVector,
  drawSteleVector,
  drawVillageSealVector,
  fillRoundRect,
  fitText,
} from '../uiPrimitives';

const RING_STATIONS: Array<{ id: 'mansion' | 'stele' | 'relic' | 'dojo'; baseAngle: number }> = [
  { id: 'mansion', baseAngle: 0 },
  { id: 'stele', baseAngle: 90 },
  { id: 'relic', baseAngle: 180 },
  { id: 'dojo', baseAngle: 270 },
];

const SUB_STRIP_ITEMS: Array<{ key: string; label: string; color: string }> = [
  { key: 'ninshu', label: '忍书', color: '#a855f7' },
  { key: 'intel', label: '情报', color: '#f59e0b' },
  { key: 'evolve', label: '进化', color: '#10b981' },
  { key: 'dunjia', label: '遁甲', color: '#38bdf8' },
  { key: 'soul', label: '炼魂', color: '#ef4444' },
  { key: 'temper', label: '淬炼', color: '#d97706' },
  { key: 'train', label: '培养', color: '#fb923c' },
  { key: 'reincarnate', label: '转生', color: '#818cf8' },
];

export function renderHomeScreen(
  ctx: CanvasRenderingContext2D,
  surface: RuntimeSurface,
  app: DouyinAppContext,
  hits: HitBox[],
  topY: number,
  now: number
): { stageY: number; stageH: number } {
  const W = surface.width;
  const H = surface.height;
  const { state } = app;
  const today = getTodayKey();
  const checkedInToday = state.lastCheckInDay === today;

  const ninjaByUid: Record<string, NinjaInstance> = {};
  for (const n of state.ninjas) ninjaByUid[n.uid] = n;

  let teamAtk = 0;
  let teamDef = 0;
  for (const uid of state.lineup) {
    if (!uid || !ninjaByUid[uid]) continue;
    const st = computeNinjaStats(ninjaByUid[uid], state);
    teamAtk += st.atk;
    teamDef += st.def;
  }
  const teamPower = computeTeamCombatPower(state);
  const village = state.village ? WAR_VILLAGES[state.village] : null;
  const rank = getCurrentWarRank(state.merit);
  const totalStageStars = Object.values(state.stageStars).reduce((a, b) => a + b, 0);
  const readyFragCount = Object.entries(state.ninjaFragments).filter(([tid, cnt]) => {
    const tpl = NINJA_MAP[tid];
    return Boolean(tpl && cnt >= tpl.fragmentsNeeded);
  }).length;

  // 1. Combat Stat Ribbon (22px)
  const ribY = topY;
  const ribGrad = ctx.createLinearGradient(0, ribY, 0, ribY + 22);
  ribGrad.addColorStop(0, '#52331b');
  ribGrad.addColorStop(1, '#311c0d');
  ctx.fillStyle = ribGrad;
  ctx.fillRect(0, ribY, W, 22);
  ctx.fillStyle = '#966c33';
  ctx.fillRect(0, ribY + 21, W, 1.5);

  const atkRange = `${Math.round(teamAtk * 0.96).toLocaleString()}-${Math.round(teamAtk * 1.04).toLocaleString()}`;
  const defRange = `${Math.round(teamDef * 0.96).toLocaleString()}-${Math.round(teamDef * 1.04).toLocaleString()}`;
  drawOutlineText(ctx, `攻 ${atkRange}`, 66, ribY + 11, { size: 10.5 });
  drawOutlineText(ctx, `防 ${defRange}`, 195, ribY + 11, { size: 10.5 });
  drawOutlineText(ctx, `★ 战力 ${teamPower.toLocaleString()}`, 324, ribY + 11, {
    size: 10.5,
    color: '#fde047',
  });

  // 2. Horizontal 5-Slot Ninja Lineup Scroll (78px)
  const scrollYPos = ribY + 22;
  const scrollH = 78;
  const greenBar = ctx.createLinearGradient(0, scrollYPos, 0, scrollYPos + scrollH);
  greenBar.addColorStop(0, '#4b6e24');
  greenBar.addColorStop(1, '#2b4513');
  ctx.fillStyle = greenBar;
  ctx.fillRect(0, scrollYPos, W, scrollH);
  ctx.fillStyle = '#2b180a';
  ctx.fillRect(0, scrollYPos + scrollH - 2, W, 2);

  // Left & Right bamboo scroll rollers
  [0, W - 13].forEach((rx) => {
    const rGrad = ctx.createLinearGradient(rx, scrollYPos, rx + 13, scrollYPos);
    rGrad.addColorStop(0, '#1b3811');
    rGrad.addColorStop(0.5, '#8bc34a');
    rGrad.addColorStop(1, '#2f5718');
    ctx.fillStyle = rGrad;
    ctx.fillRect(rx, scrollYPos, 13, scrollH - 2);
    fillRoundRect(ctx, rx, scrollYPos, 13, 8, 2, '#d4a64a', '#241305', 1);
    fillRoundRect(ctx, rx, scrollYPos + scrollH - 10, 13, 8, 2, '#d4a64a', '#241305', 1);
  });

  // Cream parchment inset
  const insetGrad = ctx.createLinearGradient(0, scrollYPos + 3, 0, scrollYPos + scrollH - 4);
  insetGrad.addColorStop(0, '#f3e4bf');
  insetGrad.addColorStop(1, '#dfc38d');
  ctx.fillStyle = insetGrad;
  ctx.fillRect(13, scrollYPos + 3, W - 26, scrollH - 7);

  // Chevrons
  drawOutlineText(ctx, '‹', 21, scrollYPos + scrollH / 2 - 1, {
    size: 20,
    color: '#dc2626',
    strokeColor: '#fef08a',
  });
  addHitBox(hits, 'scroll_prev', 13, scrollYPos + 3, 18, scrollH - 7, () => {
    app.setHomeScrollOffset(0);
  });

  drawOutlineText(ctx, '›', W - 21, scrollYPos + scrollH / 2 - 1, {
    size: 20,
    color: '#dc2626',
    strokeColor: '#fef08a',
  });
  addHitBox(hits, 'scroll_next', W - 31, scrollYPos + 3, 18, scrollH - 7, () => {
    app.setHomeScrollOffset(1);
  });

  // 5 ninja slots
  const cardGap = 4;
  const cardAreaX = 31;
  const cardAreaW = W - 62;
  const cardW = (cardAreaW - cardGap * 4) / 5;
  const cardH = 65;
  const cardY = scrollYPos + 6;

  for (let i = 0; i < 5; i++) {
    const realIdx = i + app.homeScrollOffset;
    const cx = cardAreaX + i * (cardW + cardGap);
    const uid = state.lineup[realIdx] ?? null;
    const ninja = uid ? ninjaByUid[uid] : undefined;
    const tpl = ninja ? NINJA_MAP[ninja.templateId] : undefined;

    if (tpl && ninja) {
      drawNinjaCard(ctx, surface, tpl, {
        x: cx,
        y: cardY,
        w: cardW,
        h: cardH,
        level: ninja.level,
        reincarnation: ninja.reincarnation,
        classicBadge: true,
      });
    } else {
      fillRoundRect(ctx, cx, cardY, cardW, cardH, 5, '#c7a46a', '#785027', 1.4);
      drawOutlineText(ctx, '+', cx + cardW / 2, cardY + 26, { size: 16 });
      ctx.font = `800 9.5px ${FONT_FAMILY}`;
      ctx.fillStyle = '#451a03';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('上阵', cx + cardW / 2, cardY + 46);
    }

    addHitBox(hits, `home_slot_${realIdx}`, cx, cardY, cardW, cardH, () => {
      app.navigate('lineup', { lineupSlot: realIdx });
    });
  }

  // 3. Sunny Village Stage (360° Orbital Turntable)
  const stageY = scrollYPos + scrollH;
  const stageH = H - DOCK_H - stageY;
  const stageBot = stageY + stageH;

  ctx.save();
  ctx.beginPath();
  ctx.rect(0, stageY, W, stageH);
  ctx.clip();

  const skyGrad = ctx.createLinearGradient(0, stageY, 0, stageBot);
  skyGrad.addColorStop(0, '#0c9be8');
  skyGrad.addColorStop(0.35, '#34b3f7');
  skyGrad.addColorStop(0.6, '#87d6fb');
  skyGrad.addColorStop(1, '#7d5d3f');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, stageY, W, stageH);

  // Shifted home_village_day.jpg with bottom: -64 and width: 108%
  const bgImg = surface.loadImage('assets/bg/home_village_day.jpg');
  if (bgImg) {
    const iw = bgImg.width || bgImg.naturalWidth || 768;
    const ih = bgImg.height || bgImg.naturalHeight || 1024;
    const drawW = W * 1.08;
    const drawH = (drawW * ih) / iw;
    const drawX = (W - drawW) / 2;
    const drawY = stageBot + 64 - drawH;
    ctx.drawImage(bgImg, drawX, drawY, drawW, drawH);

    // Top sky feather blend
    const fadeGrad = ctx.createLinearGradient(0, stageY, 0, stageY + 58);
    fadeGrad.addColorStop(0, '#0c9be8');
    fadeGrad.addColorStop(1, 'rgba(12, 155, 232, 0)');
    ctx.fillStyle = fadeGrad;
    ctx.fillRect(0, stageY, W, 58);
  } else {
    // Clean fallback vector hills & stone plaza
    ctx.fillStyle = '#c29963';
    ctx.beginPath();
    ctx.ellipse(W / 2, stageBot - 15, 220, 125, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#6b4220';
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  // Top Floating Sky Icons
  // Left: 榜
  drawSkyIconBox(ctx, hits, {
    id: 'sky_rank',
    x: 7,
    y: stageY + 6,
    w: 38,
    h: 38,
    bg: '#0284c7',
    glyph: '榜',
    onTap: () => app.navigate('treasure', { treasureSubTab: 'arena' }),
  });

  // Right-center 5 icons
  const rightTopIcons = [
    { id: 'sky_exp', label: '', bg: '#16a34a', glyph: 'EXP', badge: false, onTap: () => app.navigate('lineup') },
    {
      id: 'sky_daily',
      label: checkedInToday ? '已领奖' : '每日奖励',
      bg: '#b45309',
      glyph: '奖',
      badge: !checkedInToday,
      onTap: () => handleDailyCheckIn(app),
    },
    {
      id: 'sky_trade',
      label: '交易',
      bg: '#7f1d1d',
      glyph: '贸',
      badge: false,
      onTap: () => app.navigate('shop', { shopSubTab: 'items' }),
    },
    {
      id: 'sky_inherit',
      label: '继承',
      bg: '#7f1d1d',
      glyph: '继',
      badge: false,
      onTap: () => app.setHomeModal('inherit'),
    },
    {
      id: 'sky_activity',
      label: '活动',
      bg: '#d97706',
      glyph: '礼',
      badge: true,
      onTap: () => app.setHomeModal('activity'),
    },
  ];
  rightTopIcons.forEach((ic, idx) => {
    const ix = W - 204 + idx * 40;
    drawSkyIconBox(ctx, hits, {
      id: ic.id,
      x: ix,
      y: stageY + 5,
      w: 34,
      h: 34,
      bg: ic.bg,
      glyph: ic.glyph,
      label: ic.label,
      badge: ic.badge,
      onTap: ic.onTap,
    });
  });

  // Left Edge Vertical Column
  const leftCol = [
    { id: 'left_chest', bg: '#581c87', glyph: '宝', badge: true, onTap: () => app.setHomeModal('activity') },
    { id: 'left_super', bg: '#1e1b4b', glyph: '超忍', badge: true, onTap: () => app.setHomeModal('codex') },
    { id: 'left_wheel', bg: '#0c4a6e', glyph: '转盘', badge: true, onTap: () => handleWheelAd(app) },
  ];
  leftCol.forEach((ic, idx) => {
    drawSkyIconBox(ctx, hits, {
      id: ic.id,
      x: 7,
      y: stageY + 54 + idx * 44,
      w: 36,
      h: 36,
      bg: ic.bg,
      glyph: ic.glyph,
      badge: ic.badge,
      onTap: ic.onTap,
    });
  });

  // Right Edge Vertical Column
  drawSkyIconBox(ctx, hits, {
    id: 'right_7day',
    x: W - 44,
    y: stageY + 56,
    w: 36,
    h: 36,
    bg: '#4338ca',
    glyph: '七日',
    label: '七日目标',
    onTap: () => app.setHomeModal('sevenDay'),
  });

  // Claim captain card
  const capUid = state.lineup.find(Boolean);
  const capNinja = capUid ? ninjaByUid[capUid] : state.ninjas[0];
  const capTpl = capNinja ? NINJA_MAP[capNinja.templateId] : NINJAS[0];
  drawNinjaCard(ctx, surface, capTpl, {
    x: W - 46,
    y: stageY + 114,
    w: 40,
    h: 38,
    showStar: false,
  });
  fillRoundRect(ctx, W - 44, stageY + 146, 36, 13, 3, '#b91c1c', '#fbbf24', 1);
  drawOutlineText(ctx, '领取', W - 26, stageY + 152.5, { size: 9.5 });
  if (readyFragCount > 0) drawRedDot(ctx, W - 8, stageY + 115);
  addHitBox(hits, 'right_claim', W - 48, stageY + 112, 44, 50, () => app.navigate('bag'));

  // Orbital Track Ring ("大圆环")
  const trackCy = stageBot - 154;
  ctx.save();
  ctx.strokeStyle = 'rgba(254, 240, 138, 0.45)';
  ctx.lineWidth = 2.2;
  ctx.setLineDash([9, 6]);
  ctx.beginPath();
  ctx.ellipse(W / 2, trackCy, 146, 20, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  RING_STATIONS.forEach((st) => {
    const rad = ((st.baseAngle + app.ringAngle) * Math.PI) / 180;
    const nx = W / 2 + Math.sin(rad) * 142;
    const ny = trackCy + Math.cos(rad) * 19;
    ctx.beginPath();
    ctx.arc(nx, ny, 4.5, 0, Math.PI * 2);
    ctx.fillStyle = '#fbbf24';
    ctx.fill();
    ctx.strokeStyle = '#451a03';
    ctx.lineWidth = 1.3;
    ctx.stroke();
  });
  ctx.restore();

  // Left / Right Nudge Buttons
  fillRoundRect(ctx, 6, stageBot - 166, 22, 28, 11, 'rgba(30,16,8,0.58)', 'rgba(254,240,138,0.5)', 1);
  drawOutlineText(ctx, '‹', 17, stageBot - 152, { size: 17, color: '#fef08a' });
  addHitBox(hits, 'ring_nudge_r', 4, stageBot - 170, 26, 36, () => app.rotateRingStep(90));

  fillRoundRect(ctx, W - 28, stageBot - 166, 22, 28, 11, 'rgba(30,16,8,0.58)', 'rgba(254,240,138,0.5)', 1);
  drawOutlineText(ctx, '›', W - 17, stageBot - 152, { size: 17, color: '#fef08a' });
  addHitBox(hits, 'ring_nudge_l', W - 30, stageBot - 170, 26, 36, () => app.rotateRingStep(-90));

  // Orbiting 4 Ring Buildings sorted back-to-front by depth
  const renderedStations = RING_STATIONS.map((st) => {
    const rad = ((st.baseAngle + app.ringAngle) * Math.PI) / 180;
    const depth = Math.cos(rad);
    const sx = W / 2 + Math.sin(rad) * 136;
    const bottomY = stageBot - (142 - depth * 16);
    const scale = (st.id === 'mansion' ? 1.1 : 1.0) * (0.74 + depth * 0.24);
    const opacity = depth >= -0.25 ? Math.min(1, 0.88 + depth * 0.14) : Math.max(0.14, 0.88 + depth * 0.9);
    return { st, depth, sx, bottomY, scale, opacity };
  }).sort((a, b) => a.depth - b.depth);

  renderedStations.forEach(({ st, depth, sx, bottomY, scale, opacity }) => {
    ctx.save();
    ctx.globalAlpha = opacity;
    if (st.id === 'mansion') drawMansionVector(ctx, sx, bottomY, scale, now);
    else if (st.id === 'stele') drawSteleVector(ctx, sx, bottomY, scale, now);
    else if (st.id === 'relic') drawRelicAltarVector(ctx, sx, bottomY, scale);
    else if (st.id === 'dojo') drawDojoVector(ctx, sx, bottomY, scale);
    ctx.restore();

    if (depth > -0.2) {
      const hitW = 96 * scale;
      const hitH = 92 * scale;
      addHitBox(hits, `ring_${st.id}`, sx - hitW / 2, bottomY - hitH, hitW, hitH, () => {
        if (depth < 0.85) {
          app.rotateStationToFront(st.baseAngle);
          return;
        }
        if (st.id === 'mansion') app.setHomeModal('mansion');
        else if (st.id === 'stele') app.setHomeModal('stele');
        else if (st.id === 'relic') app.navigate('treasure', { treasureSubTab: 'snatch' });
        else if (st.id === 'dojo') app.navigate('treasure', { treasureSubTab: 'arena' });
      });
    }
  });

  // Center Stone Disc Village Seal ("火")
  const sealCy = stageBot - 76;
  drawVillageSealVector(ctx, W / 2, sealCy, village?.kanji ?? '火', village?.color);
  addHitBox(hits, 'plaza_village_seal', W / 2 - 45, sealCy - 30, 90, 60, () => app.navigate('war'));

  // Upper Arc Portals: 夺宝 | 组织 | 国战
  drawPortalBadge(ctx, hits, {
    id: 'portal_snatch',
    cx: 63,
    cy: stageBot - 118,
    label: '夺宝',
    kind: 'snatch',
    onTap: () => app.navigate('treasure', { treasureSubTab: 'snatch' }),
  });
  drawPortalBadge(ctx, hits, {
    id: 'portal_org',
    cx: W / 2,
    cy: stageBot - 134,
    label: '组织',
    kind: 'org',
    onTap: () => app.navigate('war'),
  });
  drawPortalBadge(ctx, hits, {
    id: 'portal_war',
    cx: W - 63,
    cy: stageBot - 118,
    label: '国战',
    kind: 'war',
    onTap: () => app.navigate('war'),
  });

  // Lower Flanking Portals: 闯关 | 竞技
  drawPortalBadge(ctx, hits, {
    id: 'portal_stage',
    cx: 45,
    cy: stageBot - 74,
    label: '闯关',
    kind: 'stage',
    onTap: () => app.navigate('campaign'),
  });
  drawPortalBadge(ctx, hits, {
    id: 'portal_arena',
    cx: W - 45,
    cy: stageBot - 74,
    label: '竞技',
    kind: 'arena',
    onTap: () => app.navigate('treasure', { treasureSubTab: 'arena' }),
  });

  // 4. Horizontal 8-Icon Sub-Feature Strip (44px)
  const stripY = stageBot - 44;
  const sGrad = ctx.createLinearGradient(0, stripY, 0, stageBot);
  sGrad.addColorStop(0, 'rgba(44, 24, 12, 0.9)');
  sGrad.addColorStop(1, 'rgba(20, 10, 5, 0.96)');
  ctx.fillStyle = sGrad;
  ctx.fillRect(0, stripY, W, 44);
  ctx.fillStyle = '#c09349';
  ctx.fillRect(0, stripY, W, 1.5);

  const subItemW = (W - 24) / 8;
  SUB_STRIP_ITEMS.forEach((item, idx) => {
    const ix = 12 + idx * subItemW + subItemW / 2;
    fillRoundRect(ctx, ix - 10, stripY + 5, 20, 20, 6, item.color, '#fef08a', 1);
    drawOutlineText(ctx, item.label[0], ix, stripY + 15.5, { size: 10.5 });
    drawOutlineText(ctx, item.label, ix, stripY + 34, { size: 9.5 });
    addHitBox(hits, `sub_${item.key}`, 12 + idx * subItemW, stripY, subItemW, 44, () => {
      if (item.key === 'ninshu') app.setHomeModal('codex');
      else if (item.key === 'intel') app.setHomeModal('feed');
      else if (item.key === 'soul') app.navigate('bag');
      else app.navigate('lineup');
    });
  });

  ctx.restore();

  // Render active Home Modal on top
  if (app.homeModal) {
    renderHomeModal(ctx, surface, app, hits, {
      teamPower,
      totalStageStars,
      checkedInToday,
      villageName: village ? `${village.name} · ${rank.title}` : '未加入忍村（可前往国战选村）',
    });
  }

  return { stageY, stageH };
}

function drawSkyIconBox(
  ctx: CanvasRenderingContext2D,
  hits: HitBox[],
  opts: {
    id: string;
    x: number;
    y: number;
    w: number;
    h: number;
    bg: string;
    glyph: string;
    label?: string;
    badge?: boolean;
    onTap: () => void;
  }
) {
  fillRoundRect(ctx, opts.x, opts.y, opts.w, opts.h, 8, opts.bg, '#fbbf24', 1.8);
  drawOutlineText(ctx, opts.glyph, opts.x + opts.w / 2, opts.y + opts.h / 2, {
    size: opts.glyph.length >= 3 ? 10 : opts.glyph.length === 2 ? 11.5 : 14,
    color: '#fef08a',
  });
  if (opts.label) {
    drawOutlineText(ctx, opts.label, opts.x + opts.w / 2, opts.y + opts.h + 7, {
      size: 9.5,
      color: '#ffffff',
    });
  }
  if (opts.badge) {
    drawRedDot(ctx, opts.x + opts.w - 3, opts.y + 3);
  }
  addHitBox(hits, opts.id, opts.x - 2, opts.y - 2, opts.w + 4, opts.h + (opts.label ? 14 : 4), opts.onTap);
}

function drawPortalBadge(
  ctx: CanvasRenderingContext2D,
  hits: HitBox[],
  opts: {
    id: string;
    cx: number;
    cy: number;
    label: string;
    kind: 'snatch' | 'org' | 'war' | 'stage' | 'arena';
    onTap: () => void;
  }
) {
  const { cx, cy, label, kind } = opts;
  ctx.save();
  ctx.translate(cx, cy);

  ctx.fillStyle = 'rgba(0,0,0,0.38)';
  ctx.beginPath();
  ctx.ellipse(0, 12, 22, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  if (kind === 'snatch') {
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, -8, 9, Math.PI, 0);
    ctx.stroke();
    ctx.fillStyle = '#cbd5e1';
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(-8, 1, 8, 0, Math.PI * 2);
    ctx.arc(8, 0, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (kind === 'org') {
    ctx.fillStyle = '#d97706';
    ctx.strokeStyle = '#451a03';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(0, 8, 22, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    fillRoundRect(ctx, -20, -13, 40, 20, 10, '#ef4444', '#ffffff', 2.2);
  } else if (kind === 'war') {
    fillRoundRect(ctx, -13, -15, 26, 24, 3, '#dc2626', '#450a0a', 1.6);
    ctx.beginPath();
    ctx.arc(0, -3, 6, 0, Math.PI * 2);
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 1.6;
    ctx.stroke();
  } else if (kind === 'stage') {
    ctx.fillStyle = '#38bdf8';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, -16);
    ctx.lineTo(5, -4);
    ctx.lineTo(17, 0);
    ctx.lineTo(5, 4);
    ctx.lineTo(0, 16);
    ctx.lineTo(-5, 4);
    ctx.lineTo(-17, 0);
    ctx.lineTo(-5, -4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (kind === 'arena') {
    ctx.fillStyle = '#e2e8f0';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-14, -13);
    ctx.lineTo(14, 9);
    ctx.lineTo(10, 12);
    ctx.lineTo(-17, -9);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(14, -13);
    ctx.lineTo(-14, 9);
    ctx.lineTo(-10, 12);
    ctx.lineTo(17, -9);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    fillRoundRect(ctx, -10, -5, 20, 11, 3, '#fbbf24', '#451a03', 1.4);
  }

  ctx.restore();
  drawOutlineText(ctx, label, cx, cy + 16, {
    size: kind === 'org' ? 13.5 : 12.5,
    color: '#fde047',
    strokeColor: '#2c1303',
  });
  addHitBox(hits, opts.id, cx - 26, cy - 20, 52, 46, opts.onTap);
}

function handleDailyCheckIn(app: DouyinAppContext) {
  const today = getTodayKey();
  if (app.state.lastCheckInDay === today) {
    app.showToast('今日已领取每日奖励，明天再来领取忍界补给！');
    return;
  }
  app.setState((prev) => ({
    ...prev,
    lastCheckInDay: today,
    checkInCount: prev.checkInCount + 1,
    yuanbao: prev.yuanbao + 220,
    silver: prev.silver + 5000,
    pills: prev.pills + 6,
    reincarnationDan: prev.reincarnationDan + 2,
  }));
  app.showToast('每日奖励领取成功！元宝+220、银币+5000、兵粮丸+6、转生丹+2');
}

function handleWheelAd(app: DouyinAppContext) {
  showRewardedAd('幸运转盘空投', '元宝 ×180 + 兵粮丸 ×8 + 精力 ×10', () => {
    app.setState((prev) => ({
      ...prev,
      yuanbao: prev.yuanbao + 180,
      pills: prev.pills + 8,
      energy: Math.min(prev.maxEnergy + 15, prev.energy + 10),
    }));
    app.showToast('幸运转盘领奖成功！元宝+180、兵粮丸+8、精力+10');
  });
}

function handleFastPack(app: DouyinAppContext) {
  app.setState((prev) => ({
    ...prev,
    yuanbao: prev.yuanbao + 5000,
    silver: prev.silver + 80000,
    pills: prev.pills + 120,
    reincarnationDan: prev.reincarnationDan + 25,
    stamina: Math.max(prev.stamina, 150),
    energy: Math.max(prev.energy, 40),
    recruitTokens: prev.recruitTokens + 3,
  }));
  app.showToast('已领取【极速体验包】！可直接去十连抽与冲击50级转生');
}

function renderHomeModal(
  ctx: CanvasRenderingContext2D,
  surface: RuntimeSurface,
  app: DouyinAppContext,
  hits: HitBox[],
  meta: {
    teamPower: number;
    totalStageStars: number;
    checkedInToday: boolean;
    villageName: string;
  }
) {
  const { state, homeModal } = app;
  const close = () => app.setHomeModal(null);

  if (homeModal === 'mansion') {
    const box = drawModalFrame(ctx, surface, hits, '忍宅总览 · 统帅府', close, 0.52);
    fillRoundRect(ctx, box.contentX, box.contentY, box.contentW, 56, 10, '#2c1e3d', '#f59e0b', 1.2);
    ctx.font = `700 11.5px ${FONT_FAMILY}`;
    ctx.fillStyle = '#fde68a';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(meta.villageName, box.contentX + 12, box.contentY + 18);
    ctx.font = `900 16px ${FONT_FAMILY}`;
    ctx.fillStyle = '#fbbf24';
    ctx.fillText(`全阵战力：${meta.teamPower.toLocaleString()}`, box.contentX + 12, box.contentY + 40);

    const items = [
      { label: '兵粮丸', val: String(state.pills), col: '#4ade80' },
      { label: '转生丹', val: String(state.reincarnationDan), col: '#fb923c' },
      { label: '免战牌', val: String(state.peaceShieldCount), col: '#38bdf8' },
      { label: '招募令', val: String(state.recruitTokens), col: '#fde047' },
    ];
    const bw = (box.contentW - 18) / 4;
    items.forEach((it, i) => {
      const ix = box.contentX + i * (bw + 6);
      fillRoundRect(ctx, ix, box.contentY + 68, bw, 54, 8, 'rgba(0,0,0,0.4)', 'rgba(255,255,255,0.1)', 1);
      ctx.font = `700 10.5px ${FONT_FAMILY}`;
      ctx.fillStyle = '#94a3b8';
      ctx.textAlign = 'center';
      ctx.fillText(it.label, ix + bw / 2, box.contentY + 86);
      ctx.font = `900 14px ${FONT_FAMILY}`;
      ctx.fillStyle = it.col;
      ctx.fillText(it.val, ix + bw / 2, box.contentY + 106);
    });

    const halfW = (box.contentW - 8) / 2;
    drawButton(ctx, hits, {
      id: 'mansion_lineup',
      x: box.contentX,
      y: box.contentY + 136,
      w: halfW,
      h: 34,
      label: '整备队伍',
      variant: 'red',
      onTap: () => {
        close();
        app.navigate('lineup');
      },
    });
    drawButton(ctx, hits, {
      id: 'mansion_shop',
      x: box.contentX + halfW + 8,
      y: box.contentY + 136,
      w: halfW,
      h: 34,
      label: '招募忍者',
      variant: 'gold',
      onTap: () => {
        close();
        app.navigate('shop', { shopSubTab: 'gacha' });
      },
    });
  } else if (homeModal === 'stele') {
    const box = drawModalFrame(ctx, surface, hits, '忍界碑 · 传说碑铭', close, 0.54);
    fillRoundRect(ctx, box.contentX, box.contentY, box.contentW, 56, 10, '#2c1e3d', '#f59e0b', 1.2);
    ctx.font = `700 11.5px ${FONT_FAMILY}`;
    ctx.fillStyle = '#fde68a';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(`当前称号：${meta.villageName}`, box.contentX + 12, box.contentY + 18);
    ctx.font = `900 16px ${FONT_FAMILY}`;
    ctx.fillStyle = '#fbbf24';
    ctx.fillText(`碑铭战力：${meta.teamPower.toLocaleString()}`, box.contentX + 12, box.contentY + 40);

    const stats = [
      { label: '竞技排名', val: `第 ${state.arenaRank} 名`, col: '#fde047' },
      { label: '历练星数', val: `${meta.totalStageStars} ★`, col: '#4ade80' },
      { label: '图鉴收录', val: `${state.codexUnlocked.length}/${NINJAS.length}`, col: '#38bdf8' },
    ];
    const sw = (box.contentW - 12) / 3;
    stats.forEach((it, i) => {
      const sx = box.contentX + i * (sw + 6);
      fillRoundRect(ctx, sx, box.contentY + 66, sw, 52, 8, 'rgba(0,0,0,0.4)', 'rgba(255,255,255,0.1)', 1);
      ctx.font = `700 10.5px ${FONT_FAMILY}`;
      ctx.fillStyle = '#94a3b8';
      ctx.textAlign = 'center';
      ctx.fillText(it.label, sx + sw / 2, box.contentY + 83);
      ctx.font = `900 13.5px ${FONT_FAMILY}`;
      ctx.fillStyle = it.col;
      ctx.fillText(it.val, sx + sw / 2, box.contentY + 102);
    });

    const halfW = (box.contentW - 8) / 2;
    drawButton(ctx, hits, {
      id: 'stele_arena',
      x: box.contentX,
      y: box.contentY + 132,
      w: halfW,
      h: 34,
      label: '前往竞技排行',
      variant: 'red',
      onTap: () => {
        close();
        app.navigate('treasure', { treasureSubTab: 'arena' });
      },
    });
    drawButton(ctx, hits, {
      id: 'stele_war',
      x: box.contentX + halfW + 8,
      y: box.contentY + 132,
      w: halfW,
      h: 34,
      label: '前往忍村国战',
      variant: 'gold',
      onTap: () => {
        close();
        app.navigate('war');
      },
    });
  } else if (homeModal === 'activity') {
    const box = drawModalFrame(ctx, surface, hits, '忍界福利活动中心', close, 0.58);
    const rows = [
      {
        title: '每日签到补给',
        desc: '元宝+220 · 银币+5000 · 兵粮丸+6 · 转生丹+2',
        btn: meta.checkedInToday ? '已领取' : '领取',
        variant: meta.checkedInToday ? ('ghost' as const) : ('gold' as const),
        onTap: () => handleDailyCheckIn(app),
      },
      {
        title: '幸运转盘空投',
        desc: '元宝+180 · 兵粮丸+8 · 精力+10',
        btn: '抽奖',
        variant: 'red' as const,
        onTap: () => handleWheelAd(app),
      },
      {
        title: '怀旧极速体验包',
        desc: '元宝+5000 · 银币+8万 · 兵粮丸+120 · 转生丹+25',
        btn: '一键领取',
        variant: 'gold' as const,
        onTap: () => handleFastPack(app),
      },
    ];
    rows.forEach((r, i) => {
      const ry = box.contentY + i * 62;
      fillRoundRect(ctx, box.contentX, ry, box.contentW, 54, 10, 'rgba(36,28,52,0.9)', 'rgba(245,158,11,0.35)', 1);
      ctx.font = `800 12.5px ${FONT_FAMILY}`;
      ctx.fillStyle = '#fef3c7';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(r.title, box.contentX + 10, ry + 18);
      ctx.font = `600 10.5px ${FONT_FAMILY}`;
      ctx.fillStyle = '#cbd5e1';
      ctx.fillText(fitText(ctx, r.desc, box.contentW - 95, ctx.font), box.contentX + 10, ry + 38);
      drawButton(ctx, hits, {
        id: `act_${i}`,
        x: box.contentX + box.contentW - 76,
        y: ry + 12,
        w: 66,
        h: 30,
        label: r.btn,
        variant: r.variant,
        onTap: r.onTap,
      });
    });

    // Quick fragment synthesis if ready
    const readyEntry = Object.entries(state.ninjaFragments).find(([tid, cnt]) => {
      const tpl = NINJA_MAP[tid];
      return tpl && cnt >= tpl.fragmentsNeeded;
    });
    if (readyEntry) {
      const [tid, cnt] = readyEntry;
      const tpl = NINJA_MAP[tid];
      const sy = box.contentY + 190;
      fillRoundRect(ctx, box.contentX, sy, box.contentW, 44, 9, 'rgba(16,185,129,0.18)', '#4ade80', 1);
      ctx.font = `800 12px ${FONT_FAMILY}`;
      ctx.fillStyle = '#4ade80';
      ctx.textAlign = 'left';
      ctx.fillText(`可合成：${tpl.name} (${cnt}/${tpl.fragmentsNeeded})`, box.contentX + 10, sy + 22);
      drawButton(ctx, hits, {
        id: 'act_synth',
        x: box.contentX + box.contentW - 72,
        y: sy + 8,
        w: 62,
        h: 28,
        label: '合成',
        variant: 'gold',
        onTap: () => {
          const res = synthesizeNinjaFromFragments(app.state, tid);
          if (res.error) app.showToast(res.error);
          else {
            app.setState(res.nextState);
            app.showToast(`成功合成【${tpl.name}】！`);
          }
        },
      });
    }
  } else if (homeModal === 'codex') {
    const box = drawModalFrame(ctx, surface, hits, `超忍图鉴（${state.codexUnlocked.length}/${NINJAS.length}）`, close, 0.78);
    const cols = 4;
    const gap = 7;
    const cw = (box.contentW - gap * (cols - 1)) / cols;
    const ch = 76;
    const showList = NINJAS.slice(0, 16);
    showList.forEach((tpl, idx) => {
      const r = Math.floor(idx / cols);
      const c = idx % cols;
      const cx = box.contentX + c * (cw + gap);
      const cy = box.contentY + r * (ch + 7);
      if (cy + ch > box.contentY + box.contentH) return;
      const unlocked = state.codexUnlocked.includes(tpl.id);
      ctx.save();
      if (!unlocked) ctx.globalAlpha = 0.42;
      drawNinjaCard(ctx, surface, tpl, {
        x: cx,
        y: cy,
        w: cw,
        h: ch,
        showName: true,
        showStar: false,
      });
      ctx.restore();
    });
  } else if (homeModal === 'feed') {
    const box = drawModalFrame(ctx, surface, hits, '忍界情报 · 战报总览', close, 0.56);
    state.warFeed.slice(0, 4).forEach((entry, i) => {
      const fy = box.contentY + i * 44;
      fillRoundRect(ctx, box.contentX, fy, box.contentW, 38, 8, 'rgba(36,28,52,0.9)', 'rgba(255,255,255,0.1)', 1);
      ctx.font = `700 11px ${FONT_FAMILY}`;
      ctx.fillStyle = '#e2e8f0';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(fitText(ctx, entry.text, box.contentW - 18, ctx.font), box.contentX + 9, fy + 19);
    });
    const halfW = (box.contentW - 8) / 2;
    drawButton(ctx, hits, {
      id: 'feed_war',
      x: box.contentX,
      y: box.contentY + 186,
      w: halfW,
      h: 34,
      label: '前往国战前线',
      variant: 'red',
      onTap: () => {
        close();
        app.navigate('war');
      },
    });
    drawButton(ctx, hits, {
      id: 'feed_snatch',
      x: box.contentX + halfW + 8,
      y: box.contentY + 186,
      w: halfW,
      h: 34,
      label: '前往夺宝护宝',
      variant: 'gold',
      onTap: () => {
        close();
        app.navigate('treasure', { treasureSubTab: 'snatch' });
      },
    });
  } else if (homeModal === 'sevenDay') {
    const box = drawModalFrame(ctx, surface, hits, '七日成长目标', close, 0.48);
    const items = [
      { title: '累计签到天数', sub: `当前已签到 ${state.checkInCount} 天`, btn: '签到', onTap: () => handleDailyCheckIn(app) },
      {
        title: '历练关卡星数',
        sub: `已获得 ${meta.totalStageStars} 颗通关星级`,
        btn: '去闯关',
        onTap: () => {
          close();
          app.navigate('campaign');
        },
      },
      {
        title: '图鉴收录与招募',
        sub: `解锁 ${state.codexUnlocked.length}/${NINJAS.length} · 招募 ${state.totalPulls} 次`,
        btn: '去招募',
        onTap: () => {
          close();
          app.navigate('shop', { shopSubTab: 'gacha' });
        },
      },
    ];
    items.forEach((it, i) => {
      const iy = box.contentY + i * 58;
      fillRoundRect(ctx, box.contentX, iy, box.contentW, 50, 9, 'rgba(36,28,52,0.9)', 'rgba(255,255,255,0.1)', 1);
      ctx.font = `800 12.5px ${FONT_FAMILY}`;
      ctx.fillStyle = '#fef3c7';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(it.title, box.contentX + 10, iy + 17);
      ctx.font = `600 11px ${FONT_FAMILY}`;
      ctx.fillStyle = '#94a3b8';
      ctx.fillText(it.sub, box.contentX + 10, iy + 36);
      drawButton(ctx, hits, {
        id: `seven_${i}`,
        x: box.contentX + box.contentW - 72,
        y: iy + 10,
        w: 62,
        h: 30,
        label: it.btn,
        variant: 'gold',
        onTap: it.onTap,
      });
    });
  } else if (homeModal === 'inherit') {
    const box = drawModalFrame(ctx, surface, hits, '忍术继承 · 存档与试玩通道', close, 0.36);
    fillRoundRect(ctx, box.contentX, box.contentY, box.contentW, 58, 9, 'rgba(36,28,52,0.9)', 'rgba(255,255,255,0.1)', 1);
    ctx.font = `600 11.5px ${FONT_FAMILY}`;
    ctx.fillStyle = '#cbd5e1';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('领取极速体验包可体验十连抽卡与 50 级转生突破。', box.contentX + 10, box.contentY + 29);

    drawButton(ctx, hits, {
      id: 'inh_pack',
      x: box.contentX,
      y: box.contentY + 70,
      w: box.contentW * 0.58,
      h: 36,
      label: '领取极速体验包',
      variant: 'gold',
      onTap: () => handleFastPack(app),
    });
    drawButton(ctx, hits, {
      id: 'inh_reset',
      x: box.contentX + box.contentW * 0.62,
      y: box.contentY + 70,
      w: box.contentW * 0.38,
      h: 36,
      label: '重置存档',
      variant: 'ghost',
      onTap: () => {
        close();
        app.resetSave();
      },
    });
  }
}
