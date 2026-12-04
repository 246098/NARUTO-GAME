import {
  BUILDING_ASSETS,
  FLOAT_ICON_ASSETS,
  SCENE_ASSETS,
  STATION_META,
  SUB_STRIP_ASSETS,
  SubStripAssetKey,
} from '../../data/homeAssets';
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

const SUB_STRIP_ITEMS: Array<{ key: SubStripAssetKey; label: string; color: string }> = [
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

  // 3. Modular Layered Village Stage (360° Orbital Turntable)
  const stageY = scrollYPos + scrollH;
  const stageH = H - DOCK_H - stageY;
  const stageBot = stageY + stageH;
  const ringRad = (app.ringAngle * Math.PI) / 180;
  const parallax = Math.sin(ringRad) * 28 + Math.cos(ringRad) * 14;

  const activeStation = STATION_META.reduce((best, st) => {
    const d = Math.cos(((st.baseAngle + app.ringAngle) * Math.PI) / 180);
    const bestD = Math.cos(((best.baseAngle + app.ringAngle) * Math.PI) / 180);
    return d > bestD ? st : best;
  }, STATION_META[0]);

  ctx.save();
  ctx.beginPath();
  ctx.rect(0, stageY, W, stageH);
  ctx.clip();

  const skyGrad = ctx.createLinearGradient(0, stageY, 0, stageBot);
  skyGrad.addColorStop(0, '#0c9be8');
  skyGrad.addColorStop(0.38, '#34b3f7');
  skyGrad.addColorStop(0.62, '#87d6fb');
  skyGrad.addColorStop(1, '#5b3e24');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, stageY, W, stageH);

  // Layer 0: Panoramic Sky Backdrop
  const skyImg = surface.loadImage(SCENE_ASSETS.sky);
  if (skyImg) {
    const sw = W * 1.36;
    const sh = stageH * 0.76;
    ctx.drawImage(skyImg, (W - sw) / 2 + parallax * 0.42, stageY, sw, sh);
  }

  // Layer 1: Far Carved Cliff Monuments & Pine Ridges
  const mtImg = surface.loadImage(SCENE_ASSETS.farMountains);
  if (mtImg) {
    const mw = W * 1.32;
    const mh = mw * ((mtImg.height || 360) / (mtImg.width || 768));
    ctx.drawImage(mtImg, (W - mw) / 2 + parallax * 0.85, stageBot - 168 - mh, mw, mh);
  }

  // Layer 2: Midground Village Rooftops & Sakura Framing
  const mvImg = surface.loadImage(SCENE_ASSETS.midVillage);
  if (mvImg) {
    const vw = W * 1.38;
    const vh = vw * ((mvImg.height || 380) / (mvImg.width || 768));
    ctx.drawImage(mvImg, (W - vw) / 2 + parallax * 1.35, stageBot - 138 - vh, vw, vh);
  }

  // Atmospheric mood glaze matching active landmark
  const moodMap: Record<string, string> = {
    mansion: 'rgba(56, 189, 248, 0.12)',
    stele: 'rgba(251, 191, 36, 0.16)',
    relic: 'rgba(168, 85, 247, 0.14)',
    dojo: 'rgba(14, 165, 233, 0.14)',
  };
  const moodGrad = ctx.createRadialGradient(W / 2, stageY + stageH * 0.45, 10, W / 2, stageY + stageH * 0.45, 220);
  moodGrad.addColorStop(0, moodMap[activeStation.id] ?? 'rgba(251,191,36,0.12)');
  moodGrad.addColorStop(1, 'transparent');
  ctx.fillStyle = moodGrad;
  ctx.fillRect(0, stageY, W, stageH);

  // Layer 3: Stationary Underside Stone Thickness + Perspective Rotating Stone Disc
  ctx.save();
  ctx.fillStyle = '#3b2412';
  ctx.beginPath();
  ctx.ellipse(W / 2, stageBot - 105, 193, 89, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#241409';
  ctx.lineWidth = 2;
  ctx.stroke();

  const discImg = surface.loadImage(SCENE_ASSETS.plazaDisc);
  if (discImg) {
    ctx.save();
    ctx.translate(W / 2, stageBot - 110);
    ctx.scale(1, 0.46);
    ctx.rotate(ringRad);
    ctx.drawImage(discImg, -192, -192, 384, 384);
    ctx.restore();
  } else {
    ctx.fillStyle = '#c29963';
    ctx.beginPath();
    ctx.ellipse(W / 2, stageBot - 110, 190, 86, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Top Floating Sky Icons
  drawSkyIconBox(ctx, surface, hits, app.pressedHitId, {
    id: 'sky_rank',
    x: 7,
    y: stageY + 6,
    w: 38,
    h: 38,
    bg: '#0284c7',
    glyph: '榜',
    asset: FLOAT_ICON_ASSETS.rank,
    overlayText: '榜',
    onTap: () => app.navigate('treasure', { treasureSubTab: 'arena' }),
  });

  // Right-center 5 icons
  const rightTopIcons = [
    {
      id: 'sky_exp',
      label: '',
      bg: '#16a34a',
      glyph: 'EXP',
      asset: FLOAT_ICON_ASSETS.exp,
      overlayText: 'EXP',
      badge: false,
      onTap: () => app.navigate('lineup'),
    },
    {
      id: 'sky_daily',
      label: checkedInToday ? '已领奖' : '每日奖励',
      bg: '#b45309',
      glyph: '奖',
      asset: FLOAT_ICON_ASSETS.daily,
      badge: !checkedInToday,
      onTap: () => handleDailyCheckIn(app),
    },
    {
      id: 'sky_trade',
      label: '交易',
      bg: '#7f1d1d',
      glyph: '贸',
      asset: FLOAT_ICON_ASSETS.trade,
      badge: false,
      onTap: () => app.navigate('shop', { shopSubTab: 'items' }),
    },
    {
      id: 'sky_inherit',
      label: '继承',
      bg: '#7f1d1d',
      glyph: '继',
      asset: FLOAT_ICON_ASSETS.inherit,
      badge: false,
      onTap: () => app.setHomeModal('inherit'),
    },
    {
      id: 'sky_activity',
      label: '活动',
      bg: '#d97706',
      glyph: '礼',
      asset: FLOAT_ICON_ASSETS.event,
      badge: true,
      onTap: () => app.setHomeModal('activity'),
    },
  ];
  rightTopIcons.forEach((ic, idx) => {
    const ix = W - 204 + idx * 40;
    drawSkyIconBox(ctx, surface, hits, app.pressedHitId, {
      id: ic.id,
      x: ix,
      y: stageY + 5,
      w: 34,
      h: 34,
      bg: ic.bg,
      glyph: ic.glyph,
      asset: ic.asset,
      overlayText: ic.overlayText,
      label: ic.label,
      badge: ic.badge,
      onTap: ic.onTap,
    });
  });

  // Compact 4-Landmark Switcher Bar ("宅 | 界碑 | 秘宝 | 武馆")
  const pillBarW = 166;
  const pillBarH = 22;
  const pillBarX = (W - pillBarW) / 2;
  const pillBarY = stageY + 50;
  fillRoundRect(ctx, pillBarX, pillBarY, pillBarW, pillBarH, 11, 'rgba(30, 16, 8, 0.84)', 'rgba(251, 191, 36, 0.55)', 1);
  const pillW = (pillBarW - 8) / 4;
  STATION_META.forEach((st, idx) => {
    const px = pillBarX + 4 + idx * pillW;
    const isAct = activeStation.id === st.id;
    if (isAct) {
      fillRoundRect(ctx, px + 1, pillBarY + 2.5, pillW - 2, pillBarH - 5, 8, '#f59e0b', '#fffbeb', 1);
    }
    ctx.font = `900 10.5px ${FONT_FAMILY}`;
    ctx.fillStyle = isAct ? '#2c1303' : '#fde68a';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(st.shortLabel, px + pillW / 2, pillBarY + pillBarH / 2 + 0.5);
    addHitBox(hits, `pill_${st.id}`, px, pillBarY - 2, pillW, pillBarH + 4, () => {
      app.rotateStationToFront(st.baseAngle);
    });
  });

  // Left Edge Vertical Column
  const leftCol = [
    { id: 'left_chest', bg: '#581c87', glyph: '宝', asset: FLOAT_ICON_ASSETS.chest, badge: true, onTap: () => app.setHomeModal('activity') },
    { id: 'left_super', bg: '#1e1b4b', glyph: '超忍', asset: FLOAT_ICON_ASSETS.superNinja, overlayText: '超忍', badge: true, onTap: () => app.setHomeModal('codex') },
    { id: 'left_wheel', bg: '#0c4a6e', glyph: '转盘', asset: FLOAT_ICON_ASSETS.wheel, badge: true, onTap: () => handleWheelAd(app) },
  ];
  leftCol.forEach((ic, idx) => {
    drawSkyIconBox(ctx, surface, hits, app.pressedHitId, {
      id: ic.id,
      x: 7,
      y: stageY + 54 + idx * 44,
      w: 36,
      h: 36,
      bg: ic.bg,
      glyph: ic.glyph,
      asset: ic.asset,
      overlayText: ic.overlayText,
      badge: ic.badge,
      onTap: ic.onTap,
    });
  });

  // Right Edge Vertical Column
  drawSkyIconBox(ctx, surface, hits, app.pressedHitId, {
    id: 'right_7day',
    x: W - 44,
    y: stageY + 52,
    w: 36,
    h: 36,
    bg: '#4338ca',
    glyph: '七日',
    asset: FLOAT_ICON_ASSETS.sevenDay,
    label: '七日目标',
    onTap: () => app.setHomeModal('sevenDay'),
  });

  // Claim captain card
  const capUid = state.lineup.find(Boolean);
  const capNinja = capUid ? ninjaByUid[capUid] : state.ninjas[0];
  const capTpl = capNinja ? NINJA_MAP[capNinja.templateId] : NINJAS[0];
  drawNinjaCard(ctx, surface, capTpl, {
    x: W - 46,
    y: stageY + 108,
    w: 40,
    h: 38,
    showStar: false,
  });
  fillRoundRect(ctx, W - 44, stageY + 140, 36, 13, 3, '#b91c1c', '#fbbf24', 1);
  drawOutlineText(ctx, '领取', W - 26, stageY + 146.5, { size: 9.5 });
  if (readyFragCount > 0) drawRedDot(ctx, W - 8, stageY + 109);
  addHitBox(hits, 'right_claim', W - 48, stageY + 106, 44, 50, () => app.navigate('bag'));

  // Left / Right Nudge Buttons (positioned cleanly above flanking buildings)
  fillRoundRect(ctx, 6, stageBot - 214, 22, 28, 11, 'rgba(30,16,8,0.58)', 'rgba(254,240,138,0.5)', 1);
  drawOutlineText(ctx, '‹', 17, stageBot - 200, { size: 17, color: '#fef08a' });
  addHitBox(hits, 'ring_nudge_r', 4, stageBot - 218, 26, 36, () => app.rotateRingStep(90));

  fillRoundRect(ctx, W - 28, stageBot - 214, 22, 28, 11, 'rgba(30,16,8,0.58)', 'rgba(254,240,138,0.5)', 1);
  drawOutlineText(ctx, '›', W - 17, stageBot - 200, { size: 17, color: '#fef08a' });
  addHitBox(hits, 'ring_nudge_l', W - 30, stageBot - 218, 26, 36, () => app.rotateRingStep(-90));

  // Orbiting Ring Stations sorted back-to-front by -depth (Top-Center behind Left/Right flanks)
  const renderedStations = STATION_META.map((st) => {
    const rad = ((st.baseAngle + app.ringAngle) * Math.PI) / 180;
    const depth = Math.cos(rad);
    const sx = W / 2 + Math.sin(rad) * 130;
    const bottomY = stageBot - (74 + depth * 78);
    const scale = depth >= 0 ? 0.82 + depth * 0.2 : Math.max(0.55, 0.82 + depth * 0.4);
    const opacity = depth >= -0.05 ? 1 : Math.max(0, 1 + (depth + 0.05) * 2.4);
    return { st, depth, sx, bottomY, scale, opacity };
  })
    .filter((item) => item.opacity > 0.01)
    .sort((a, b) => b.depth - a.depth);

  renderedStations.forEach(({ st, depth, sx, bottomY, scale, opacity }) => {
    const hitId = `ring_${st.id}`;
    const isPressed = app.pressedHitId === hitId;
    const isFront = depth >= 0.85;
    const drawScale = scale * (isPressed ? 0.91 : 1);

    ctx.save();
    ctx.globalAlpha = opacity;

    if (isFront) {
      const pulse = 1 + Math.sin(now * 0.005) * 0.05;
      const aura = ctx.createRadialGradient(sx, bottomY - 10, 4, sx, bottomY - 10, 72 * pulse);
      aura.addColorStop(0, st.glowColor);
      aura.addColorStop(1, 'transparent');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.ellipse(sx, bottomY - 10, 72 * pulse, 22 * pulse, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    const bImg = surface.loadImage(st.asset);
    if (bImg) {
      const bw = st.width * drawScale;
      const bh = bw * 0.96;
      const bx = sx - bw / 2;
      const by = bottomY - bh;
      ctx.save();
      if (isPressed) {
        ctx.shadowColor = 'rgba(251, 191, 36, 0.95)';
        ctx.shadowBlur = 14;
      } else {
        ctx.shadowColor = 'rgba(0, 0, 0, 0.48)';
        ctx.shadowBlur = 8;
        ctx.shadowOffsetY = 4;
      }
      ctx.drawImage(bImg, bx, by, bw, bh);
      ctx.restore();

      // Crisp carved gold-lacquer plaque overlay ("宅" / "界碑" / "秘宝" / "武馆")
      const pTopPct = parseFloat(st.plaqueTop) / 100;
      const py = by + bh * pTopPct;
      const pw = Math.max(26, (st.shortLabel.length === 1 ? 26 : 36) * drawScale);
      const ph = Math.max(17, 20 * drawScale);
      fillRoundRect(ctx, sx - pw / 2, py - ph / 2, pw, ph, 4, '#fffbeb', '#b45309', 1.5);
      ctx.font = `900 ${Math.max(10, Math.round(13 * drawScale))}px ${FONT_FAMILY}`;
      ctx.fillStyle = st.plaqueTextColor;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(st.shortLabel, sx, py + 0.5);
    } else {
      if (st.id === 'mansion') drawMansionVector(ctx, sx, bottomY, drawScale, now);
      else if (st.id === 'stele') drawSteleVector(ctx, sx, bottomY, drawScale, now);
      else if (st.id === 'relic') drawRelicAltarVector(ctx, sx, bottomY, drawScale);
      else if (st.id === 'dojo') drawDojoVector(ctx, sx, bottomY, drawScale);
    }

    if (isFront) {
      const badgeLabel = `${st.title} · 点击进入`;
      fillRoundRect(ctx, sx - 58, bottomY - 2, 116, 17, 8.5, 'rgba(24, 12, 6, 0.9)', st.accentColor, 1);
      drawOutlineText(ctx, badgeLabel, sx, bottomY + 6.5, { size: 9.5, color: '#fde047' });
    }

    ctx.restore();

    if (depth > -0.15) {
      const hitW = st.width * scale * 0.82;
      const hitH = st.width * scale * 0.85;
      addHitBox(hits, hitId, sx - hitW / 2, bottomY - hitH, hitW, hitH, () => {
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
  const sealCy = stageBot - 92;
  const sealPressed = app.pressedHitId === 'plaza_village_seal';
  const sealBaseImg = surface.loadImage(BUILDING_ASSETS.villageSealBase);
  ctx.save();
  ctx.translate(W / 2, sealCy);
  if (sealPressed) ctx.scale(0.91, 0.91);
  if (sealBaseImg) {
    ctx.drawImage(sealBaseImg, -48, -38, 96, 76);
    const palMap: Record<string, { top: string; stroke: string }> = {
      火: { top: '#fef08a', stroke: '#450a0a' },
      风: { top: '#ecfccb', stroke: '#052e16' },
      雷: { top: '#fef9c3', stroke: '#422006' },
      水: { top: '#e0f2fe', stroke: '#082f49' },
      土: { top: '#fef3c7', stroke: '#451a03' },
    };
    const kanji = village?.kanji ?? '火';
    const pal = palMap[kanji] ?? palMap['火'];
    drawOutlineText(ctx, kanji, 0, 1, {
      size: 38,
      color: pal.top,
      strokeColor: pal.stroke,
      lineWidth: 5,
    });
  } else {
    drawVillageSealVector(ctx, 0, 0, village?.kanji ?? '火', village?.color);
  }
  drawOutlineText(ctx, '忍村 · 国战', 0, 36, { size: 10.5, color: '#fde047' });
  ctx.restore();
  addHitBox(hits, 'plaza_village_seal', W / 2 - 46, sealCy - 34, 92, 76, () => app.navigate('war'));

  // Expanding Golden Tap Ripple Feedback
  if (app.tapEffect) {
    const elapsed = now - app.tapEffect.startTime;
    if (elapsed >= 0 && elapsed <= 420) {
      const p = elapsed / 420;
      const rad = 14 + p * 48;
      ctx.save();
      ctx.globalAlpha = 1 - p;
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(app.tapEffect.x, app.tapEffect.y, rad, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = 'rgba(251, 191, 36, 0.16)';
      ctx.fill();
      ctx.restore();
    }
  }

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
    const hitId = `sub_${item.key}`;
    const pressed = app.pressedHitId === hitId;
    const subImg = surface.loadImage(SUB_STRIP_ASSETS[item.key]);
    ctx.save();
    ctx.translate(ix, stripY + 15);
    if (pressed) ctx.scale(0.9, 0.9);
    if (subImg) {
      ctx.drawImage(subImg, -12, -12, 24, 24);
    } else {
      fillRoundRect(ctx, -10, -10, 20, 20, 6, item.color, '#fef08a', 1);
      drawOutlineText(ctx, item.label[0], 0, 0.5, { size: 10.5 });
    }
    ctx.restore();
    drawOutlineText(ctx, item.label, ix, stripY + 34, { size: 9.5 });
    addHitBox(hits, hitId, 12 + idx * subItemW, stripY, subItemW, 44, () => {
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
  surface: RuntimeSurface,
  hits: HitBox[],
  pressedHitId: string | null,
  opts: {
    id: string;
    x: number;
    y: number;
    w: number;
    h: number;
    bg: string;
    glyph: string;
    asset: string;
    overlayText?: string;
    label?: string;
    badge?: boolean;
    onTap: () => void;
  }
) {
  const pressed = pressedHitId === opts.id;
  const cx = opts.x + opts.w / 2;
  const cy = opts.y + opts.h / 2;
  const img = surface.loadImage(opts.asset);

  ctx.save();
  ctx.translate(cx, cy);
  if (pressed) ctx.scale(0.91, 0.91);
  if (img) {
    ctx.drawImage(img, -opts.w / 2, -opts.h / 2, opts.w, opts.h);
    if (opts.overlayText) {
      if (opts.overlayText === '榜') {
        drawOutlineText(ctx, '榜', 0, 2, { size: 13, color: '#1e3a8a', strokeColor: '#ffffff', lineWidth: 2 });
      } else if (opts.overlayText === 'EXP') {
        drawOutlineText(ctx, 'EXP', 6, -9, { size: 8.5, color: '#fde047' });
      } else {
        drawOutlineText(ctx, opts.overlayText, 0, opts.h / 2 - 5, { size: 9.5, color: '#fde047' });
      }
    }
  } else {
    fillRoundRect(ctx, -opts.w / 2, -opts.h / 2, opts.w, opts.h, 8, opts.bg, '#fbbf24', 1.8);
    drawOutlineText(ctx, opts.glyph, 0, 0, {
      size: opts.glyph.length >= 3 ? 10 : opts.glyph.length === 2 ? 11.5 : 14,
      color: '#fef08a',
    });
  }
  ctx.restore();

  if (opts.label) {
    drawOutlineText(ctx, opts.label, cx, opts.y + opts.h + 7, {
      size: 9.5,
      color: '#ffffff',
    });
  }
  if (opts.badge) {
    drawRedDot(ctx, opts.x + opts.w - 3, opts.y + 3);
  }
  addHitBox(hits, opts.id, opts.x - 2, opts.y - 2, opts.w + 4, opts.h + (opts.label ? 14 : 4), opts.onTap);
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
