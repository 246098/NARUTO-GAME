import {
  BUILDING_ASSETS,
  FLOAT_ICON_ASSETS,
  PORTAL_ASSETS,
  SCENE_ASSETS,
  SUB_STRIP_ASSETS,
  SUB_STRIP_BG_ASSET,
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
  drawMansionVector,
  drawModalFrame,
  drawNinjaCard,
  drawOutlineText,
  drawRedDot,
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

  // 1. Unified Parchment Combat Stat Ribbon (24px, 3 dark recessed pills)
  const ribY = topY;
  const ribGrad = ctx.createLinearGradient(0, ribY, 0, ribY + 24);
  ribGrad.addColorStop(0, '#cda97b');
  ribGrad.addColorStop(1, '#be9667');
  ctx.fillStyle = ribGrad;
  ctx.fillRect(0, ribY, W, 24);
  ctx.fillStyle = '#2b3f16';
  ctx.fillRect(0, ribY + 22, W, 2);

  const atkRange = `${Math.round(teamAtk * 0.96).toLocaleString()}-${Math.round(teamAtk * 1.04).toLocaleString()}`;
  const defRange = `${Math.round(teamDef * 0.96).toLocaleString()}-${Math.round(teamDef * 1.04).toLocaleString()}`;
  const pwrText = teamPower.toLocaleString();
  const pills = [
    { x: 8, w: 126, text: atkRange, iconColor: '#c084fc', iconGlyph: '⚔' },
    { x: 140, w: 126, text: defRange, iconColor: '#c08457', iconGlyph: '🛡' },
    { x: 272, w: W - 280, text: pwrText, iconColor: '#ec4899', iconGlyph: '★' },
  ];
  pills.forEach((p) => {
    fillRoundRect(ctx, p.x + 8, ribY + 3, p.w - 8, 16, 8, '#3d2210', '#8f6739', 1);
    ctx.fillStyle = p.iconColor;
    ctx.beginPath();
    ctx.arc(p.x + 8, ribY + 11, 7.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    drawOutlineText(ctx, p.text, p.x + 19, ribY + 11.5, { size: 10, align: 'left' });
  });

  // 2. Horizontal 5-Slot Ninja Lineup Bamboo Scroll (84px)
  const scrollYPos = ribY + 24;
  const scrollH = 84;
  const greenBar = ctx.createLinearGradient(0, scrollYPos, 0, scrollYPos + scrollH);
  greenBar.addColorStop(0, '#324a18');
  greenBar.addColorStop(1, '#1c2c0c');
  ctx.fillStyle = greenBar;
  ctx.fillRect(0, scrollYPos, W, scrollH);
  ctx.fillStyle = '#1e160c';
  ctx.fillRect(0, scrollYPos + scrollH - 2, W, 2);

  // Left & Right glossy emerald bamboo rollers
  [0, W - 15].forEach((rx) => {
    const rGrad = ctx.createLinearGradient(rx, scrollYPos, rx + 15, scrollYPos);
    rGrad.addColorStop(0, '#163b0b');
    rGrad.addColorStop(0.55, '#84e148');
    rGrad.addColorStop(1, '#1f5c10');
    ctx.fillStyle = rGrad;
    ctx.fillRect(rx, scrollYPos, 15, scrollH - 2);
    fillRoundRect(ctx, rx - 1, scrollYPos, 17, 10, 3, '#b8b85a', '#181a08', 1.2);
    fillRoundRect(ctx, rx - 1, scrollYPos + scrollH - 12, 17, 10, 3, '#b8b85a', '#181a08', 1.2);
  });

  // Cream parchment inset
  const insetGrad = ctx.createLinearGradient(0, scrollYPos + 2, 0, scrollYPos + scrollH - 4);
  insetGrad.addColorStop(0, '#f8edd5');
  insetGrad.addColorStop(1, '#e7d1a3');
  ctx.fillStyle = insetGrad;
  ctx.fillRect(15, scrollYPos + 2, W - 30, scrollH - 6);

  // Chevrons
  drawOutlineText(ctx, '‹', 21, scrollYPos + scrollH / 2 - 1, {
    size: 22,
    color: '#dc2626',
    strokeColor: '#fffbeb',
  });
  addHitBox(hits, 'scroll_prev', 15, scrollYPos + 2, 16, scrollH - 6, () => {
    app.setHomeScrollOffset(0);
  });

  drawOutlineText(ctx, '›', W - 21, scrollYPos + scrollH / 2 - 1, {
    size: 22,
    color: '#dc2626',
    strokeColor: '#fffbeb',
  });
  addHitBox(hits, 'scroll_next', W - 31, scrollYPos + 2, 16, scrollH - 6, () => {
    app.setHomeScrollOffset(1);
  });

  // 5 ninja slots
  const cardGap = 4;
  const cardAreaX = 29;
  const cardAreaW = W - 58;
  const cardW = (cardAreaW - cardGap * 4) / 5;
  const cardH = 73;
  const cardY = scrollYPos + 5;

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
        faceCrop: true,
      });
    } else {
      fillRoundRect(ctx, cx, cardY, cardW, cardH, 4, '#c7a46a', '#785027', 1.4);
      drawOutlineText(ctx, '+', cx + cardW / 2, cardY + 29, { size: 16 });
      ctx.font = `800 9.5px ${FONT_FAMILY}`;
      ctx.fillStyle = '#451a03';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('上阵', cx + cardW / 2, cardY + 50);
    }

    addHitBox(hits, `home_slot_${realIdx}`, cx, cardY, cardW, cardH, () => {
      app.navigate('lineup', { lineupSlot: realIdx });
    });
  }

  // 3. Full-Bleed Classic Village Stage (1:1 Static Scenic Composition)
  const stageY = scrollYPos + scrollH;
  const stageH = H - DOCK_H - stageY;
  const stageBot = stageY + stageH;

  ctx.save();
  ctx.beginPath();
  ctx.rect(0, stageY, W, stageH);
  ctx.clip();

  const skyGrad = ctx.createLinearGradient(0, stageY, 0, stageBot);
  skyGrad.addColorStop(0, '#0091eb');
  skyGrad.addColorStop(0.36, '#24aeff');
  skyGrad.addColorStop(0.58, '#82d7ff');
  skyGrad.addColorStop(0.66, '#4c3b2e');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, stageY, W, stageH);

  // Layer 0: Panoramic Sky Backdrop
  const skyImg = surface.loadImage(SCENE_ASSETS.sky);
  if (skyImg) {
    ctx.save();
    ctx.globalAlpha = 0.72;
    const sw = W * 1.15;
    const sh = stageH * 0.58;
    ctx.drawImage(skyImg, (W - sw) / 2, stageY, sw, sh);
    ctx.restore();
  }

  // Layer 1: Hokage Rock Monument Cliff Centered in Sky Gap
  const mtImg = surface.loadImage(SCENE_ASSETS.farMountains);
  if (mtImg) {
    ctx.save();
    ctx.globalAlpha = 0.92;
    const mw = W * 1.22;
    const mh = mw * ((mtImg.height || 360) / (mtImg.width || 768));
    ctx.drawImage(mtImg, (W - mw) / 2, stageBot - stageH * 0.34 - mh, mw, mh);
    ctx.restore();
  }

  // Layer 2: Midground Village Rooftops & Sakura Framing
  const mvImg = surface.loadImage(SCENE_ASSETS.midVillage);
  if (mvImg) {
    const vw = W * 1.2;
    const vh = vw * ((mvImg.height || 380) / (mvImg.width || 768));
    ctx.drawImage(mvImg, (W - vw) / 2, stageBot - stageH * 0.3 - vh, vw, vh);
  }

  // Layer 3: Semicircular Dark-Stone Arena Plaza with Pale Sandstone Outer Curb
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(W / 2, stageBot - 16, W * 0.64, stageH * 0.41, 0, Math.PI, Math.PI * 2);
  ctx.lineTo(W, stageBot);
  ctx.lineTo(0, stageBot);
  ctx.closePath();
  const plazaGrad = ctx.createRadialGradient(W / 2, stageBot - 55, 16, W / 2, stageBot - 55, W * 0.62);
  plazaGrad.addColorStop(0, '#6d5b4d');
  plazaGrad.addColorStop(0.5, '#4a3d33');
  plazaGrad.addColorStop(1, '#261e19');
  ctx.fillStyle = plazaGrad;
  ctx.fill();
  ctx.lineWidth = 4.5;
  ctx.strokeStyle = '#d5c7ab';
  ctx.stroke();

  // Concentric stone rings & crimson magic circle
  ctx.strokeStyle = 'rgba(154, 137, 118, 0.45)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(W / 2, stageBot - 56, W * 0.49, stageH * 0.29, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(W / 2, stageBot - 56, W * 0.31, stageH * 0.18, 0, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(239, 68, 68, 0.62)';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.ellipse(W / 2, stageBot - 68, 86, 46, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Left & Right Edge Cropped Monuments
  fillRoundRect(ctx, -10, stageBot - stageH * 0.42, 54, 88, 12, '#8b9676', '#262c1c', 2);
  drawOutlineText(ctx, '行', 15, stageBot - stageH * 0.34, { size: 15, color: '#2e3522', strokeColor: '#d9dec8' });
  addHitBox(hits, 'edge_stele', 0, stageBot - stageH * 0.42, 48, 88, () =>
    app.navigate('social', { socialSubTab: 'border' })
  );

  fillRoundRect(ctx, W - 56, stageBot - stageH * 0.41, 68, 82, 8, '#b91c1c', '#fde047', 2);
  fillRoundRect(ctx, W - 50, stageBot - stageH * 0.35, 22, 22, 11, '#fffbeb', '#451a03', 1.5);
  ctx.font = `900 12px ${FONT_FAMILY}`;
  ctx.fillStyle = '#29160a';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('跨', W - 39, stageBot - stageH * 0.35 + 11.5);
  fillRoundRect(ctx, W - 34, stageBot - stageH * 0.38, 36, 36, 18, '#fbbf24', '#991b1b', 2.5);
  ctx.font = `900 17px ${FONT_FAMILY}`;
  ctx.fillStyle = '#1f1203';
  ctx.fillText('武', W - 16, stageBot - stageH * 0.38 + 18.5);
  addHitBox(hits, 'edge_arena', W - 56, stageBot - stageH * 0.41, 56, 82, () =>
    app.navigate('social', { socialSubTab: 'cross' })
  );

  // Center Background Mansion ("宅")
  const mansionW = 148;
  const mansionH = mansionW * 0.96;
  const mansionX = W / 2 - mansionW / 2;
  const mansionBot = stageBot - stageH * 0.32;
  const mansionY = mansionBot - mansionH;
  const mansionImg = surface.loadImage(BUILDING_ASSETS.mansion);
  if (mansionImg) {
    ctx.drawImage(mansionImg, mansionX, mansionY, mansionW, mansionH);
    fillRoundRect(ctx, W / 2 - 15, mansionY + mansionH * 0.35, 30, 22, 5, '#ffffff', '#3b1d07', 2);
    ctx.font = `900 16px ${FONT_FAMILY}`;
    ctx.fillStyle = '#111827';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('宅', W / 2, mansionY + mansionH * 0.35 + 11.5);
  } else {
    drawMansionVector(ctx, W / 2, mansionBot, 1, now);
  }
  addHitBox(hits, 'center_mansion', mansionX + 18, mansionY + 12, mansionW - 36, mansionH - 20, () =>
    app.setHomeModal('mansion')
  );

  // Foreground 5 Plaza Portals + Center "火" Crest
  const drawPortalNode = (
    id: string,
    asset: string,
    label: string,
    cx: number,
    cy: number,
    size: number,
    isOrg: boolean,
    onTap: () => void
  ) => {
    const pressed = app.pressedHitId === id;
    const img = surface.loadImage(asset);
    ctx.save();
    ctx.translate(cx, cy);
    if (pressed) ctx.scale(0.91, 0.91);
    if (img) {
      ctx.drawImage(img, -size / 2, -size / 2, size, isOrg ? size * 0.88 : size);
    } else {
      fillRoundRect(ctx, -size / 2, -size / 2, size, size, size / 2, '#991b1b', '#fbbf24', 1.6);
    }
    drawOutlineText(ctx, label, 0, size * 0.34, {
      size: isOrg ? 18 : 15,
      color: isOrg ? '#ffae38' : '#fde047',
      strokeColor: '#2b0c04',
      lineWidth: 3.4,
    });
    ctx.restore();
    addHitBox(hits, id, cx - size / 2, cy - size / 2, size, size + 8, onTap);
  };

  drawPortalNode(
    'portal_treasure',
    PORTAL_ASSETS.treasure,
    '夺宝',
    W * 0.275,
    stageBot - stageH * 0.275,
    56,
    false,
    () => app.navigate('treasure', { treasureSubTab: 'snatch' })
  );
  drawPortalNode(
    'portal_org',
    PORTAL_ASSETS.org,
    '组织',
    W * 0.5,
    stageBot - stageH * 0.295,
    78,
    true,
    () => app.navigate('social', { socialSubTab: 'org' })
  );
  drawPortalNode(
    'portal_war',
    PORTAL_ASSETS.war,
    '国战',
    W * 0.725,
    stageBot - stageH * 0.275,
    56,
    false,
    () => app.navigate('war')
  );
  drawPortalNode(
    'portal_stage',
    PORTAL_ASSETS.stage,
    '闯关',
    W * 0.15,
    stageBot - stageH * 0.165,
    50,
    false,
    () => app.navigate('campaign')
  );
  drawPortalNode(
    'portal_arena',
    PORTAL_ASSETS.arena,
    '竞技',
    W * 0.85,
    stageBot - stageH * 0.165,
    50,
    false,
    () => app.navigate('treasure', { treasureSubTab: 'arena' })
  );

  // Center Village Seal ("火")
  const sealCy = stageBot - stageH * 0.145;
  const sealPressed = app.pressedHitId === 'plaza_village_seal';
  const kanji = village?.kanji ?? '火';
  ctx.save();
  ctx.translate(W / 2, sealCy);
  if (sealPressed) ctx.scale(0.91, 0.91);
  ctx.strokeStyle = 'rgba(239, 68, 68, 0.82)';
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.arc(0, 2, 26, 0.3, Math.PI * 1.85);
  ctx.stroke();
  drawOutlineText(ctx, kanji, 0, 2, {
    size: 44,
    color: '#fb923c',
    strokeColor: '#3b0703',
    lineWidth: 5.5,
  });
  ctx.restore();
  addHitBox(hits, 'plaza_village_seal', W / 2 - 44, sealCy - 32, 88, 64, () => app.navigate('war'));

  // Top Floating Sky Icons
  drawSkyIconBox(ctx, surface, hits, app.pressedHitId, {
    id: 'sky_rank',
    x: 6,
    y: stageY + 4,
    w: 42,
    h: 42,
    bg: '#0284c7',
    glyph: '榜',
    asset: FLOAT_ICON_ASSETS.rank,
    overlayText: '榜',
    onTap: () => app.navigate('events', { eventsSubTab: 'ranks' }),
  });

  // Top-right 5 icons: EXP, 每日奖励, 交易(tile), 继承(tile), 活动
  const rightTopIcons = [
    {
      id: 'sky_exp',
      label: '',
      bg: '#7e22ce',
      glyph: 'EXP',
      asset: FLOAT_ICON_ASSETS.exp,
      overlayText: 'EXP',
      badge: false,
      tileLabel: undefined as string | undefined,
      onTap: () => app.navigate('pve', { pveSubTab: 'tower' }),
    },
    {
      id: 'sky_daily',
      label: checkedInToday ? '已领奖' : '每日奖励',
      bg: '#b45309',
      glyph: '奖',
      asset: FLOAT_ICON_ASSETS.daily,
      badge: !checkedInToday,
      tileLabel: undefined as string | undefined,
      onTap: () => app.navigate('events', { eventsSubTab: 'welfare' }),
    },
    {
      id: 'sky_trade',
      label: '',
      bg: '#641215',
      glyph: '⚖',
      asset: '',
      badge: false,
      tileLabel: '交易',
      onTap: () => app.navigate('pve', { pveSubTab: 'secret' }),
    },
    {
      id: 'sky_inherit',
      label: '',
      bg: '#641215',
      glyph: '↻',
      asset: '',
      badge: false,
      tileLabel: '继承',
      onTap: () => app.navigate('cultivate', { cultivateSubTab: 'inherit' }),
    },
    {
      id: 'sky_activity',
      label: '活动',
      bg: '#d97706',
      glyph: '礼',
      asset: FLOAT_ICON_ASSETS.event,
      badge: true,
      tileLabel: undefined as string | undefined,
      onTap: () => app.navigate('events', { eventsSubTab: 'monthCard' }),
    },
  ];
  rightTopIcons.forEach((ic, idx) => {
    const ix = W - 216 + idx * 42;
    if (ic.tileLabel) {
      fillRoundRect(ctx, ix, stageY + 4, 38, 38, 8, '#641215', '#e6c496', 1.4);
      drawOutlineText(ctx, ic.glyph, ix + 19, stageY + 17, { size: 15, color: '#fffbeb' });
      drawOutlineText(ctx, ic.tileLabel, ix + 19, stageY + 34, { size: 9.5, color: '#ffffff' });
      addHitBox(hits, ic.id, ix, stageY + 4, 38, 38, ic.onTap);
    } else {
      drawSkyIconBox(ctx, surface, hits, app.pressedHitId, {
        id: ic.id,
        x: ix,
        y: stageY + 4,
        w: 38,
        h: 38,
        bg: ic.bg,
        glyph: ic.glyph,
        asset: ic.asset,
        overlayText: ic.overlayText,
        label: ic.label,
        badge: ic.badge,
        onTap: ic.onTap,
      });
    }
  });

  // Left Edge Vertical Column
  const leftCol = [
    { id: 'left_chest', bg: '#581c87', glyph: '宝', asset: FLOAT_ICON_ASSETS.chest, badge: true, onTap: () => app.navigate('events', { eventsSubTab: 'limited' }) },
    { id: 'left_super', bg: '#2e1065', glyph: '超忍', asset: '', badge: true, onTap: () => app.navigate('pve', { pveSubTab: 'super' }) },
    { id: 'left_wheel', bg: '#0c4a6e', glyph: '转盘', asset: FLOAT_ICON_ASSETS.wheel, badge: true, onTap: () => app.navigate('events', { eventsSubTab: 'games' }) },
  ];
  leftCol.forEach((ic, idx) => {
    const iy = stageY + 56 + idx * 48;
    if (ic.id === 'left_super') {
      fillRoundRect(ctx, 6, iy, 40, 40, 8, '#2e1065', '#facc15', 1.8);
      drawOutlineText(ctx, '超', 26, iy + 13, { size: 15, color: '#fde047' });
      drawOutlineText(ctx, '忍', 26, iy + 29, { size: 15, color: '#fde047' });
      drawRedDot(ctx, 43, iy + 3);
      addHitBox(hits, ic.id, 6, iy, 40, 40, ic.onTap);
    } else {
      drawSkyIconBox(ctx, surface, hits, app.pressedHitId, {
        id: ic.id,
        x: 6,
        y: iy,
        w: 40,
        h: 40,
        bg: ic.bg,
        glyph: ic.glyph,
        asset: ic.asset,
        badge: ic.badge,
        onTap: ic.onTap,
      });
    }
  });

  // Right Edge Vertical Column
  drawSkyIconBox(ctx, surface, hits, app.pressedHitId, {
    id: 'right_7day',
    x: W - 46,
    y: stageY + 54,
    w: 40,
    h: 40,
    bg: '#4338ca',
    glyph: '七日',
    asset: FLOAT_ICON_ASSETS.sevenDay,
    label: '七日目标',
    onTap: () => app.navigate('events', { eventsSubTab: 'welfare' }),
  });

  // Claim captain card with inner bottom "领取" banner
  const capUid = state.lineup.find(Boolean);
  const capNinja = capUid ? ninjaByUid[capUid] : state.ninjas[0];
  const capTpl = capNinja ? NINJA_MAP[capNinja.templateId] : NINJAS[0];
  drawNinjaCard(ctx, surface, capTpl, {
    x: W - 48,
    y: stageY + 108,
    w: 42,
    h: 44,
    showStar: false,
    faceCrop: true,
  });
  fillRoundRect(ctx, W - 47, stageY + 138, 40, 13, 3, '#b91c1c', '#fbbf24', 1);
  drawOutlineText(ctx, '领取', W - 27, stageY + 144.5, { size: 9.5, color: '#fde047' });
  if (readyFragCount > 0) drawRedDot(ctx, W - 8, stageY + 109);
  addHitBox(hits, 'right_claim', W - 50, stageY + 106, 46, 48, () => app.navigate('bag'));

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

  // 4. Horizontal 8-Icon Sub-Feature Strip (50px)
  const stripH = 50;
  const stripY = stageBot - stripH;
  const stripBgImg = surface.loadImage(SUB_STRIP_BG_ASSET);
  if (stripBgImg) {
    ctx.drawImage(stripBgImg, 0, stripY, W, stripH);
  } else {
    const sGrad = ctx.createLinearGradient(0, stripY, 0, stageBot);
    sGrad.addColorStop(0, 'rgba(36, 20, 10, 0.88)');
    sGrad.addColorStop(1, 'rgba(16, 8, 4, 0.94)');
    ctx.fillStyle = sGrad;
    ctx.fillRect(0, stripY, W, stripH);
    ctx.fillStyle = 'rgba(192, 147, 73, 0.6)';
    ctx.fillRect(0, stripY, W, 1.5);
  }

  drawOutlineText(ctx, '‹', 6, stripY + 25, { size: 13, color: '#fde047' });
  drawOutlineText(ctx, '›', W - 6, stripY + 25, { size: 13, color: '#fde047' });

  const subItemW = (W - 22) / 8;
  SUB_STRIP_ITEMS.forEach((item, idx) => {
    const ix = 11 + idx * subItemW + subItemW / 2;
    const hitId = `sub_${item.key}`;
    const pressed = app.pressedHitId === hitId;
    const subImg = surface.loadImage(SUB_STRIP_ASSETS[item.key]);
    ctx.save();
    ctx.translate(ix, stripY + 21);
    if (pressed) ctx.scale(0.9, 0.9);
    if (subImg) {
      ctx.drawImage(subImg, -20, -20, 40, 40);
    } else {
      fillRoundRect(ctx, -12, -12, 24, 24, 6, item.color, '#fef08a', 1);
      drawOutlineText(ctx, item.label[0], 0, 0.5, { size: 11 });
    }
    ctx.restore();
    drawOutlineText(ctx, item.label, ix, stripY + 41, {
      size: 11.5,
      color: '#ffffff',
      strokeColor: '#120703',
      lineWidth: 3.0,
    });
    addHitBox(hits, hitId, 11 + idx * subItemW, stripY, subItemW, stripH, () => {
      if (item.key === 'ninshu') app.navigate('cultivate', { cultivateSubTab: 'gates' });
      else if (item.key === 'intel') app.setHomeModal('feed');
      else if (item.key === 'evolve') app.navigate('cultivate', { cultivateSubTab: 'breakthrough' });
      else if (item.key === 'dunjia') app.navigate('cultivate', { cultivateSubTab: 'gates' });
      else if (item.key === 'soul') app.navigate('cultivate', { cultivateSubTab: 'inherit' });
      else if (item.key === 'temper') app.navigate('cultivate', { cultivateSubTab: 'forge' });
      else if (item.key === 'train') app.navigate('cultivate', { cultivateSubTab: 'pet' });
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
  const img = opts.asset ? surface.loadImage(opts.asset) : null;

  ctx.save();
  ctx.translate(cx, cy);
  if (pressed) ctx.scale(0.91, 0.91);
  if (opts.id === 'sky_exp') {
    fillRoundRect(ctx, -opts.w / 2, -opts.h / 2, opts.w, opts.h, 8, '#6b21a8', '#facc15', 1.8);
  }
  if (img) {
    const drawS = opts.id === 'sky_exp' ? opts.w - 8 : opts.w;
    ctx.drawImage(img, -drawS / 2, -drawS / 2, drawS, drawS);
    if (opts.overlayText) {
      if (opts.overlayText === '榜') {
        drawOutlineText(ctx, '榜', 0, 2, { size: 14, color: '#1e3a8a', strokeColor: '#ffffff', lineWidth: 2 });
      } else if (opts.overlayText === 'EXP') {
        drawOutlineText(ctx, 'EXP', -6, -11, { size: 9, color: '#ffffff' });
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
    drawOutlineText(ctx, opts.label, cx, opts.y + opts.h - 2, {
      size: 10,
      color: opts.id === 'right_7day' ? '#ffffff' : '#ffbe3b',
    });
  }
  if (opts.badge) {
    drawRedDot(ctx, opts.x + opts.w - 3, opts.y + 3);
  }
  addHitBox(hits, opts.id, opts.x - 2, opts.y - 2, opts.w + 4, opts.h + (opts.label ? 8 : 4), opts.onTap);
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
    breakthroughStones: prev.breakthroughStones + 25,
    potentialPills: prev.potentialPills + 20,
    gateScrolls: prev.gateScrolls + 20,
    petFood: prev.petFood + 40,
    petAdvanceStones: prev.petAdvanceStones + 10,
    equipRefineStones: prev.equipRefineStones + 20,
    jutsuScrolls: prev.jutsuScrolls + 15,
    ninjaSouls: prev.ninjaSouls + 250,
    godCardEssence: prev.godCardEssence + 10,
  }));
  app.showToast('已领取【极速体验包】！包含大量十连、转生与深度养成资源');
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
    const box = drawModalFrame(ctx, surface, hits, '忍宅总览 · 统帅府', close, 0.66);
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
    drawButton(ctx, hits, {
      id: 'mansion_cultivate',
      x: box.contentX,
      y: box.contentY + 178,
      w: halfW,
      h: 34,
      label: '深度养成',
      variant: 'green',
      onTap: () => {
        close();
        app.navigate('cultivate', { cultivateSubTab: 'pet' });
      },
    });
    drawButton(ctx, hits, {
      id: 'mansion_inherit_dlg',
      x: box.contentX + halfW + 8,
      y: box.contentY + 178,
      w: halfW,
      h: 34,
      label: '体验包 / 存档',
      variant: 'ghost',
      onTap: () => {
        app.setHomeModal('inherit');
      },
    });
    drawButton(ctx, hits, {
      id: 'mansion_pve_daily',
      x: box.contentX,
      y: box.contentY + 218,
      w: halfW,
      h: 34,
      label: '试炼日常 (拉面/塔)',
      variant: 'gold',
      fontSize: 10.5,
      onTap: () => {
        close();
        app.navigate('pve', { pveSubTab: 'daily' });
      },
    });
    drawButton(ctx, hits, {
      id: 'mansion_codex_btn',
      x: box.contentX + halfW + 8,
      y: box.contentY + 218,
      w: halfW,
      h: 34,
      label: '忍者图鉴',
      variant: 'ghost',
      onTap: () => {
        app.setHomeModal('codex');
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
