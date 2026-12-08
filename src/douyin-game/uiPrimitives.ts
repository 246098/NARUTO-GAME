import { DOCK_BG_ASSETS, DOCK_ICON_ASSETS } from '../data/homeAssets';
import { WAR_VILLAGES } from '../data/nationalWar';
import { Element, GameState, NinjaTemplate } from '../data/types';
import { playerExpToNext } from '../engine/store';
import { RuntimeSurface } from './platformAdapter';

export type DouyinTab = 'home' | 'lineup' | 'bag' | 'campaign' | 'treasure' | 'war' | 'shop' | 'cultivate' | 'pve' | 'social' | 'events';

export interface HitBox {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  onTap: () => void;
}

export const FONT_FAMILY = '"PingFang SC", "Microsoft YaHei", sans-serif';

export const ELEMENT_META: Record<Element, { label: string; color: string; bg: string }> = {
  fire: { label: '火', color: '#fb923c', bg: '#dc2626' },
  wind: { label: '风', color: '#4ade80', bg: '#059669' },
  lightning: { label: '雷', color: '#facc15', bg: '#ca8a04' },
  earth: { label: '土', color: '#f59e0b', bg: '#92400e' },
  water: { label: '水', color: '#38bdf8', bg: '#0284c7' },
};

export function addHitBox(
  hits: HitBox[],
  id: string,
  x: number,
  y: number,
  w: number,
  h: number,
  onTap: () => void
) {
  hits.push({ id, x, y, w, h, onTap });
}

export function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

export function fillRoundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  fill: string | CanvasGradient,
  stroke?: string,
  lineWidth = 1.2
) {
  roundRectPath(ctx, x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }
}

export function drawOutlineText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  opts: {
    size?: number;
    color?: string;
    strokeColor?: string;
    lineWidth?: number;
    align?: CanvasTextAlign;
    baseline?: CanvasTextBaseline;
    bold?: boolean;
  } = {}
) {
  const {
    size = 12,
    color = '#ffffff',
    strokeColor = '#1b0f06',
    lineWidth = 2.6,
    align = 'center',
    baseline = 'middle',
    bold = true,
  } = opts;
  ctx.save();
  ctx.font = `${bold ? '900' : '700'} ${size}px ${FONT_FAMILY}`;
  ctx.textAlign = align;
  ctx.textBaseline = baseline;
  ctx.lineJoin = 'round';
  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = lineWidth;
  ctx.strokeText(text, x, y);
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
  ctx.restore();
}

export function fitText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  font: string
): string {
  ctx.save();
  ctx.font = font;
  if (ctx.measureText(text).width <= maxWidth) {
    ctx.restore();
    return text;
  }
  let res = text;
  while (res.length > 1 && ctx.measureText(res + '…').width > maxWidth) {
    res = res.slice(0, -1);
  }
  ctx.restore();
  return res + '…';
}

export function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: any,
  x: number,
  y: number,
  w: number,
  h: number,
  faceCrop = false
) {
  const iw = img.width || img.naturalWidth || w;
  const ih = img.height || img.naturalHeight || h;
  if (!iw || !ih) return;
  const scale = Math.max(w / iw, h / ih);
  const sw = w / scale;
  const sh = h / scale;
  const sx = (iw - sw) / 2;
  const sy = faceCrop ? Math.max(0, (ih - sh) * 0.16) : (ih - sh) / 2;
  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
}

export function drawRedDot(ctx: CanvasRenderingContext2D, x: number, y: number) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, 4.5, 0, Math.PI * 2);
  ctx.fillStyle = '#ef4444';
  ctx.fill();
  ctx.lineWidth = 1.2;
  ctx.strokeStyle = '#ffffff';
  ctx.stroke();
  ctx.restore();
}

export function formatCompact(n: number): string {
  if (n >= 100000) return `${(n / 10000).toFixed(1)}万`;
  return n.toLocaleString();
}

export function drawButton(
  ctx: CanvasRenderingContext2D,
  hits: HitBox[],
  opts: {
    id: string;
    x: number;
    y: number;
    w: number;
    h: number;
    label: string;
    variant?: 'gold' | 'red' | 'ghost' | 'green';
    fontSize?: number;
    disabled?: boolean;
    badge?: boolean;
    onTap: () => void;
  }
) {
  const {
    id,
    x,
    y,
    w,
    h,
    label,
    variant = 'ghost',
    fontSize = 11.5,
    disabled = false,
    badge = false,
    onTap,
  } = opts;

  ctx.save();
  if (disabled) ctx.globalAlpha = 0.48;

  const grad = ctx.createLinearGradient(x, y, x, y + h);
  let stroke = 'rgba(255,255,255,0.22)';
  let textColor = '#f8fafc';

  if (variant === 'gold') {
    grad.addColorStop(0, '#fcd34d');
    grad.addColorStop(1, '#d97706');
    stroke = '#fef08a';
    textColor = '#1f1203';
  } else if (variant === 'red') {
    grad.addColorStop(0, '#ef4444');
    grad.addColorStop(1, '#b91c1c');
    stroke = '#fde68a';
    textColor = '#ffffff';
  } else if (variant === 'green') {
    grad.addColorStop(0, '#10b981');
    grad.addColorStop(1, '#047857');
    stroke = '#a7f3d0';
    textColor = '#ffffff';
  } else {
    grad.addColorStop(0, 'rgba(255,255,255,0.14)');
    grad.addColorStop(1, 'rgba(255,255,255,0.05)');
  }

  fillRoundRect(ctx, x, y, w, h, 8, grad, stroke, 1.2);

  ctx.font = `800 ${fontSize}px ${FONT_FAMILY}`;
  ctx.fillStyle = textColor;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(fitText(ctx, label, w - 8, ctx.font), x + w / 2, y + h / 2 + 0.5);

  if (badge) {
    drawRedDot(ctx, x + w - 4, y + 4);
  }
  ctx.restore();

  if (!disabled) {
    addHitBox(hits, id, x, y, w, h, onTap);
  }
}

export function drawNinjaCard(
  ctx: CanvasRenderingContext2D,
  surface: RuntimeSurface,
  tpl: NinjaTemplate,
  opts: {
    x: number;
    y: number;
    w: number;
    h: number;
    level?: number;
    reincarnation?: number;
    showName?: boolean;
    showStar?: boolean;
    selected?: boolean;
    classicBadge?: boolean;
    faceCrop?: boolean;
  }
) {
  const {
    x,
    y,
    w,
    h,
    level,
    reincarnation = 0,
    showName = false,
    showStar = true,
    selected = false,
    classicBadge = false,
    faceCrop = false,
  } = opts;

  const elem = ELEMENT_META[tpl.element];
  const borderCol = selected
    ? '#fef08a'
    : classicBadge
      ? '#59160d'
      : tpl.rarity === 5
        ? '#f59e0b'
        : tpl.rarity === 4
          ? '#a855f7'
          : '#38bdf8';

  ctx.save();
  roundRectPath(ctx, x, y, w, h, classicBadge ? 4 : 6);
  ctx.clip();

  // Dark card backdrop
  const bg = ctx.createLinearGradient(x, y, x, y + h);
  bg.addColorStop(0, '#1e1630');
  bg.addColorStop(1, '#0b0814');
  ctx.fillStyle = bg;
  ctx.fillRect(x, y, w, h);

  const img = surface.loadImage(tpl.portrait);
  if (img) {
    drawCoverImage(ctx, img, x, y, w, h, faceCrop || classicBadge);
  } else {
    // Clean Canvas vector character fallback
    const cx = x + w / 2;
    const cy = y + h * 0.48;
    const rad = ctx.createRadialGradient(cx, cy, 2, cx, cy, w * 0.6);
    rad.addColorStop(0, elem.color + '88');
    rad.addColorStop(1, 'transparent');
    ctx.fillStyle = rad;
    ctx.fillRect(x, y, w, h);

    // Torso
    ctx.fillStyle = tpl.rarity === 5 ? '#991b1b' : tpl.rarity === 4 ? '#312e81' : '#15803d';
    ctx.beginPath();
    ctx.moveTo(x + w * 0.16, y + h);
    ctx.lineTo(x + w * 0.3, y + h * 0.62);
    ctx.lineTo(x + w * 0.7, y + h * 0.62);
    ctx.lineTo(x + w * 0.84, y + h);
    ctx.closePath();
    ctx.fill();

    // Head + headband
    ctx.fillStyle = '#f3d5c0';
    ctx.beginPath();
    ctx.arc(cx, y + h * 0.42, w * 0.21, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#1e293b';
    ctx.fillRect(cx - w * 0.22, y + h * 0.27, w * 0.44, h * 0.08);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(cx - w * 0.12, y + h * 0.285, w * 0.24, h * 0.05);

    // Eyes
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(cx - w * 0.11, y + h * 0.41, 3.5, 2.5);
    ctx.fillRect(cx + w * 0.06, y + h * 0.41, 3.5, 2.5);
  }

  // Element badge (top-left)
  if (!classicBadge || !img) {
    ctx.fillStyle = elem.bg;
    ctx.beginPath();
    ctx.arc(x + 10, y + 10, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.65)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.font = `900 8.5px ${FONT_FAMILY}`;
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(elem.label, x + 10, y + 10.5);
  }

  // Top-right badge
  if (classicBadge) {
    const tag = reincarnation > 0 ? `+${reincarnation}` : `★${tpl.rarity}`;
    drawOutlineText(ctx, tag, x + w - 3, y + 3, {
      size: reincarnation > 0 ? 13 : 10.5,
      color: '#ff9d2e',
      strokeColor: '#2e0703',
      align: 'right',
      baseline: 'top',
    });
  } else if (reincarnation > 0) {
    fillRoundRect(ctx, x + w - 28, y + 3, 25, 13, 3, '#dc2626', '#fef08a', 0.9);
    ctx.font = `900 8.5px ${FONT_FAMILY}`;
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`转+${reincarnation}`, x + w - 15.5, y + 9.5);
  }

  // Bottom bar
  const botGrad = ctx.createLinearGradient(x, y + h - 22, x, y + h);
  botGrad.addColorStop(0, 'transparent');
  botGrad.addColorStop(1, 'rgba(8,5,12,0.9)');
  ctx.fillStyle = botGrad;
  ctx.fillRect(x, y + h - 22, w, 22);

  if (classicBadge && typeof level === 'number') {
    drawOutlineText(ctx, `Lv:${level}`, x + 3, y + h - 2.5, {
      size: 10,
      color: '#fef08a',
      strokeColor: '#1a0b04',
      align: 'left',
      baseline: 'bottom',
    });
  } else {
    let cursorY = y + h - 3;
    if (typeof level === 'number') {
      drawOutlineText(ctx, `Lv.${level}`, x + w / 2, cursorY, {
        size: 9.5,
        color: '#fde68a',
        baseline: 'bottom',
      });
      cursorY -= 11;
    }
    if (showName) {
      drawOutlineText(ctx, tpl.name.split('·')[0], x + w / 2, cursorY, {
        size: 9.5,
        color: '#ffffff',
        baseline: 'bottom',
      });
      cursorY -= 11;
    }
    if (showStar && w >= 55) {
      drawOutlineText(ctx, '★'.repeat(tpl.rarity), x + w / 2, cursorY, {
        size: 8.5,
        color: '#fbbf24',
        baseline: 'bottom',
      });
    }
  }

  ctx.restore();

  // Outer border
  roundRectPath(ctx, x, y, w, h, classicBadge ? 4 : 6);
  ctx.strokeStyle = borderCol;
  ctx.lineWidth = selected ? 2.4 : classicBadge ? 2.2 : 1.8;
  ctx.stroke();
  if (classicBadge) {
    roundRectPath(ctx, x + 1.5, y + 1.5, w - 3, h - 3, 3);
    ctx.strokeStyle = '#e6a844';
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }
}

export function drawTopBar(
  ctx: CanvasRenderingContext2D,
  surface: RuntimeSurface,
  state: GameState,
  hits: HitBox[],
  actions: { onToggleMute: () => void; onOpenFeed: () => void; hideAnnouncement?: boolean }
): number {
  const topY = surface.safeTop;
  const W = surface.width;
  const hideAnn = Boolean(actions.hideAnnouncement);

  if (topY > 0) {
    ctx.fillStyle = hideAnn ? '#e7d1ae' : '#2a180b';
    ctx.fillRect(0, 0, W, topY);
  }

  let r2Y = topY;
  if (!hideAnn) {
    // Row 1: Announcement bar (22px)
    const r1Grad = ctx.createLinearGradient(0, topY, 0, topY + 22);
    r1Grad.addColorStop(0, '#52341d');
    r1Grad.addColorStop(1, '#2a180b');
    ctx.fillStyle = r1Grad;
    ctx.fillRect(0, topY, W, 22);
    ctx.fillStyle = '#d4a656';
    ctx.fillRect(0, topY + 21, W, 1);

    // Horn icon
    ctx.save();
    ctx.fillStyle = '#fbbf24';
    ctx.strokeStyle = '#3b1e08';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(7, topY + 10);
    ctx.lineTo(16, topY + 5);
    ctx.lineTo(16, topY + 17);
    ctx.lineTo(7, topY + 12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    const feedText = state.warFeed[0]?.text ?? '欢迎来到忍界大人，五大忍村激战正酣！';
    ctx.save();
    ctx.font = `700 10.5px ${FONT_FAMILY}`;
    ctx.fillStyle = '#fef3c7';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(fitText(ctx, feedText, W - 52, ctx.font), 21, topY + 11);
    ctx.restore();
    addHitBox(hits, 'topbar_feed', 0, topY, W - 28, 22, actions.onOpenFeed);

    // Mute button
    fillRoundRect(ctx, W - 24, topY + 2.5, 19, 17, 4, 'rgba(0,0,0,0.38)', 'rgba(212,166,86,0.5)', 1);
    ctx.font = `800 10px ${FONT_FAMILY}`;
    ctx.fillStyle = state.muted ? '#94a3b8' : '#fde047';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(state.muted ? '静' : '音', W - 14.5, topY + 11);
    addHitBox(hits, 'topbar_mute', W - 28, topY, 28, 22, actions.onToggleMute);
    r2Y = topY + 22;
  }

  // Row 2: Parchment Status Bar (48px on home, 52px on sub-screens)
  const r2H = hideAnn ? 48 : 52;
  const pGrad = ctx.createLinearGradient(0, r2Y, 0, r2Y + r2H);
  pGrad.addColorStop(0, '#e7d1ae');
  pGrad.addColorStop(0.6, '#d5b689');
  pGrad.addColorStop(1, '#cda97b');
  ctx.fillStyle = pGrad;
  ctx.fillRect(0, r2Y, W, r2H);
  if (!hideAnn) {
    ctx.fillStyle = '#432610';
    ctx.fillRect(0, r2Y + r2H - 2, W, 2);
  }

  // Pointed chevron tag
  const chevGrad = ctx.createLinearGradient(0, r2Y + 9, 0, r2Y + 37);
  chevGrad.addColorStop(0, '#dc2626');
  chevGrad.addColorStop(1, '#5b0f0f');
  fillRoundRect(ctx, 5, r2Y + 10, 16, 26, 3, chevGrad, '#fbbf24', 1.3);
  ctx.font = `900 9px ${FONT_FAMILY}`;
  ctx.fillStyle = '#fef08a';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('▲', 13, r2Y + 23);

  // Level medallion + white lower flourish
  fillRoundRect(ctx, 21, r2Y + 32, 34, 9, 4, '#fffaf0', '#3b1e08', 1.1);
  ctx.beginPath();
  ctx.arc(38, r2Y + 22, 16, 0, Math.PI * 2);
  ctx.fillStyle = '#4c2b15';
  ctx.fill();
  ctx.lineWidth = 2.2;
  ctx.strokeStyle = '#eab308';
  ctx.stroke();
  drawOutlineText(ctx, String(state.playerLevel), 38, r2Y + 22.5, { size: 12 });

  // Player Name + VIP + EXP Bar
  const col2X = 59;
  const col2W = 122;
  fillRoundRect(ctx, col2X, r2Y + 6, col2W - 34, 17, 4, '#3e2412', '#966d3b', 1);
  ctx.font = `800 10.5px ${FONT_FAMILY}`;
  ctx.fillStyle = '#fffbeb';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(fitText(ctx, state.playerName, col2W - 42, ctx.font), col2X + 5, r2Y + 14.5);

  const vip = Math.min(18, Math.max(1, Math.floor(state.totalPulls / 5) + 1));
  const vipGrad = ctx.createLinearGradient(0, r2Y + 6, 0, r2Y + 23);
  vipGrad.addColorStop(0, '#fb923c');
  vipGrad.addColorStop(1, '#991b1b');
  fillRoundRect(ctx, col2X + col2W - 31, r2Y + 6, 31, 17, 4, vipGrad, '#fef08a', 1);
  drawOutlineText(ctx, `VIP${vip}`, col2X + col2W - 15.5, r2Y + 14.5, {
    size: 9,
    color: '#fef08a',
  });

  // EXP bar
  const nextExp = Math.max(1, playerExpToNext(state.playerLevel));
  const expPct = Math.min(1, Math.max(0.12, state.playerExp / nextExp));
  fillRoundRect(ctx, col2X, r2Y + 26, col2W, 15, 7, '#2a160c', '#8b3a1d', 1.3);
  ctx.save();
  roundRectPath(ctx, col2X + 1.5, r2Y + 27.5, col2W - 3, 12, 6);
  ctx.clip();
  const expGrad = ctx.createLinearGradient(0, r2Y + 26, 0, r2Y + 41);
  expGrad.addColorStop(0, '#93e2ff');
  expGrad.addColorStop(1, '#0277bd');
  ctx.fillStyle = expGrad;
  ctx.fillRect(col2X + 1.5, r2Y + 27.5, (col2W - 3) * expPct, 12);
  ctx.restore();
  drawOutlineText(ctx, `${state.playerExp}/${nextExp}`, col2X + col2W / 2, r2Y + 33.5, { size: 9.5 });

  // Stamina (体) & Energy (斗)
  const col3X = 185;
  const col3W = 112;
  const drawResBar = (
    y: number,
    kanji: string,
    val: number,
    max: number,
    trackBg: string,
    c1: string,
    c2: string
  ) => {
    fillRoundRect(ctx, col3X, y, 16, 15, 3, '#6d2a13', '#facc15', 1.2);
    ctx.font = `900 9.5px ${FONT_FAMILY}`;
    ctx.fillStyle = '#fef08a';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(kanji, col3X + 8, y + 7.8);

    const bx = col3X + 18;
    const bw = col3W - 18;
    fillRoundRect(ctx, bx, y, bw, 15, 4, trackBg, '#5c3a1e', 1.1);
    const pct = Math.min(1, Math.max(0.05, val / Math.max(1, max)));
    ctx.save();
    roundRectPath(ctx, bx + 1, y + 1, bw - 2, 13, 3);
    ctx.clip();
    const g = ctx.createLinearGradient(bx, y, bx, y + 14);
    g.addColorStop(0, c1);
    g.addColorStop(1, c2);
    ctx.fillStyle = g;
    ctx.fillRect(bx + 1, y + 1, (bw - 2) * pct, 13);
    ctx.restore();
    drawOutlineText(ctx, `${val}/${max}`, bx + bw / 2, y + 7.5, { size: 9.5 });
  };
  drawResBar(r2Y + 6, '体', state.stamina, state.maxStamina, '#2a180d', '#fb7185', '#991b1b');
  drawResBar(r2Y + 26, '斗', state.energy, state.maxEnergy, '#27421d', '#ef4444', '#7f1d1d');

  // Yuanbao & Silver pills
  const col4X = 302;
  const col4W = W - col4X - 6;
  fillRoundRect(ctx, col4X + 7, r2Y + 6, col4W - 7, 16, 5, '#3b2413', '#8f6737', 1);
  ctx.fillStyle = '#fbbf24';
  ctx.beginPath();
  ctx.ellipse(col4X + 8, r2Y + 14, 7, 4.8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#451a03';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  drawOutlineText(
    ctx,
    state.yuanbao >= 10000000 ? formatCompact(state.yuanbao) : state.yuanbao.toLocaleString(),
    col4X + col4W - 4,
    r2Y + 14,
    { size: 10, align: 'right' }
  );

  fillRoundRect(ctx, col4X + 7, r2Y + 26, col4W - 7, 16, 5, '#293b23', '#6b804a', 1);
  ctx.fillStyle = '#cbd5e1';
  ctx.beginPath();
  ctx.arc(col4X + 8, r2Y + 34, 6.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#334155';
  ctx.stroke();
  drawOutlineText(
    ctx,
    state.silver >= 10000000 ? formatCompact(state.silver) : state.silver.toLocaleString(),
    col4X + col4W - 4,
    r2Y + 34,
    { size: 10, align: 'right' }
  );

  return r2Y + r2H;
}

export const DOCK_H = 70;

const DOCK_ITEMS: Array<{ id: DouyinTab; label: string }> = [
  { id: 'home', label: '首页' },
  { id: 'lineup', label: '队伍' },
  { id: 'bag', label: '背包' },
  { id: 'campaign', label: '历练' },
  { id: 'treasure', label: '切磋' },
  { id: 'shop', label: '商城' },
];

export function drawBottomDock(
  ctx: CanvasRenderingContext2D,
  surface: RuntimeSurface,
  active: DouyinTab,
  badges: Partial<Record<DouyinTab, boolean>>,
  hits: HitBox[],
  onSelect: (tab: DouyinTab) => void
) {
  const W = surface.width;
  const y = surface.height - DOCK_H;

  // HD forest-green diamond brocade dock background
  const dockBgImg = surface.loadImage(DOCK_BG_ASSETS.bar);
  if (dockBgImg) {
    ctx.drawImage(dockBgImg, 0, y, W, DOCK_H);
  } else {
    const dockGrad = ctx.createLinearGradient(0, y, 0, surface.height);
    dockGrad.addColorStop(0, '#263b20');
    dockGrad.addColorStop(1, '#142610');
    ctx.fillStyle = dockGrad;
    ctx.fillRect(0, y, W, DOCK_H);
  }

  const activeSlotImg = surface.loadImage(DOCK_BG_ASSETS.activeSlot);
  const cellW = (W - 8) / 6;
  const slotSize = Math.min(cellW - 2, DOCK_H - 8);

  DOCK_ITEMS.forEach((item, idx) => {
    const cx = 4 + idx * cellW + cellW / 2;
    const isActive = active === item.id;

    if (isActive) {
      const sx = cx - slotSize / 2;
      const sy = y + (DOCK_H - slotSize) / 2;
      if (activeSlotImg) {
        ctx.drawImage(activeSlotImg, sx, sy, slotSize, slotSize);
      } else {
        const glow = ctx.createLinearGradient(0, sy, 0, sy + slotSize);
        glow.addColorStop(0, 'rgba(166, 179, 156, 0.90)');
        glow.addColorStop(0.55, 'rgba(155, 169, 145, 0.86)');
        glow.addColorStop(1, 'rgba(74, 96, 62, 0.80)');
        fillRoundRect(ctx, sx, sy, slotSize, slotSize, 8, glow, '#dce5d2', 1.6);
      }
    }

    const dockAsset = DOCK_ICON_ASSETS[item.id as keyof typeof DOCK_ICON_ASSETS];
    const dockImg = dockAsset ? surface.loadImage(dockAsset) : null;
    if (dockImg) {
      const iconW = 58;
      const iconH = 52;
      ctx.drawImage(dockImg, cx - iconW / 2, y + 10, iconW, iconH);
    } else {
      drawDockIcon(ctx, item.id, cx, y + 26);

      // Bold warm-gold label only in vector fallback
      const labelY = y + DOCK_H - 11;
      ctx.save();
      ctx.font = `900 13.5px ${FONT_FAMILY}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = '#1a0c03';
      ctx.lineWidth = 3.4;
      ctx.strokeText(item.label, cx, labelY);
      const labelGrad = ctx.createLinearGradient(0, labelY - 7, 0, labelY + 7);
      labelGrad.addColorStop(0, '#fff59d');
      labelGrad.addColorStop(0.55, '#ffd84d');
      labelGrad.addColorStop(1, '#f59e0b');
      ctx.fillStyle = labelGrad;
      ctx.fillText(item.label, cx, labelY);
      ctx.restore();
    }

    if (badges[item.id]) {
      const bx = cx + 20;
      const by = y + 13;
      const br = 6.5;
      ctx.save();
      const orbGrad = ctx.createRadialGradient(bx - 2, by - 2, 0.8, bx, by, br);
      orbGrad.addColorStop(0, '#ff8a8a');
      orbGrad.addColorStop(0.5, '#ef4444');
      orbGrad.addColorStop(1, '#b91c1c');
      ctx.beginPath();
      ctx.arc(bx, by, br, 0, Math.PI * 2);
      ctx.fillStyle = orbGrad;
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = '#ffffff';
      ctx.stroke();
      ctx.restore();
    }

    addHitBox(hits, `dock_${item.id}`, 4 + idx * cellW, y + 2, cellW, DOCK_H - 4, () =>
      onSelect(item.id)
    );
  });
}

function drawDockIcon(ctx: CanvasRenderingContext2D, id: DouyinTab, cx: number, cy: number) {
  ctx.save();
  ctx.translate(cx, cy);
  if (id === 'home') {
    ctx.fillStyle = '#16a34a';
    ctx.beginPath();
    ctx.arc(-9, 5, 4.5, 0, Math.PI * 2);
    ctx.arc(9, 5, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fef3c7';
    ctx.strokeStyle = '#451a03';
    ctx.lineWidth = 1.4;
    ctx.fillRect(-8, -1, 16, 11);
    ctx.strokeRect(-8, -1, 16, 11);
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.moveTo(-12, 0);
    ctx.lineTo(0, -11);
    ctx.lineTo(12, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (id === 'lineup') {
    ctx.fillStyle = '#dc2626';
    ctx.strokeStyle = '#3b0712';
    ctx.lineWidth = 1.4;
    fillRoundRect(ctx, -13, -6, 26, 13, 4, '#dc2626', '#3b0712', 1.4);
    fillRoundRect(ctx, -9, -4, 18, 9, 2, '#cbd5e1', '#1e293b', 1.2);
    ctx.beginPath();
    ctx.arc(0, 0.5, 2.5, 0, Math.PI * 2);
    ctx.strokeStyle = '#1e293b';
    ctx.stroke();
  } else if (id === 'bag') {
    fillRoundRect(ctx, -9, -11, 18, 6, 3, '#94a3b8', '#1e293b', 1.3);
    fillRoundRect(ctx, -10, -6, 20, 17, 4, '#f59e0b', '#451a03', 1.5);
    ctx.beginPath();
    ctx.arc(0, 1, 5, 0, Math.PI * 2);
    ctx.fillStyle = '#fef08a';
    ctx.fill();
    ctx.font = `900 7px ${FONT_FAMILY}`;
    ctx.fillStyle = '#991b1b';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('忍', 0, 1.5);
  } else if (id === 'campaign') {
    ctx.fillStyle = '#fef3c7';
    ctx.strokeStyle = '#451a03';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-12, 2);
    ctx.lineTo(-2, -7);
    ctx.lineTo(11, -1);
    ctx.lineTo(1, 10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#e2e8f0';
    ctx.beginPath();
    ctx.moveTo(2, -12);
    ctx.lineTo(6, -3);
    ctx.lineTo(0, -1);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (id === 'treasure') {
    ctx.fillStyle = '#cbd5e1';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(0, -12);
    ctx.lineTo(3, -3);
    ctx.lineTo(12, 0);
    ctx.lineTo(3, 3);
    ctx.lineTo(0, 12);
    ctx.lineTo(-3, 3);
    ctx.lineTo(-12, 0);
    ctx.lineTo(-3, -3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, 2.5, 0, Math.PI * 2);
    ctx.fillStyle = '#1e293b';
    ctx.fill();
  } else if (id === 'shop') {
    ctx.fillStyle = '#fbbf24';
    ctx.strokeStyle = '#451a03';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(0, 1, 12, 9.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.ellipse(0, 2.5, 4.5, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.arc(-4.5, -2, 1.3, 0, Math.PI * 2);
    ctx.arc(4.5, -2, 1.3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawModalFrame(
  ctx: CanvasRenderingContext2D,
  surface: RuntimeSurface,
  hits: HitBox[],
  title: string,
  onClose: () => void,
  heightRatio = 0.74
) {
  const W = surface.width;
  const H = surface.height;
  ctx.fillStyle = 'rgba(5, 4, 10, 0.82)';
  ctx.fillRect(0, 0, W, H);
  // Backdrop swallow hit
  addHitBox(hits, 'modal_backdrop', 0, 0, W, H, onClose);

  const mw = W - 26;
  const mh = Math.min(H - 96, Math.round(H * heightRatio));
  const mx = 13;
  const my = Math.round((H - mh) / 2);

  const grad = ctx.createLinearGradient(mx, my, mx, my + mh);
  grad.addColorStop(0, '#251a36');
  grad.addColorStop(1, '#120d1c');
  fillRoundRect(ctx, mx, my, mw, mh, 14, grad, '#f59e0b', 1.6);
  // Swallow clicks inside sheet
  addHitBox(hits, 'modal_sheet_bg', mx, my, mw, mh, () => {});

  ctx.font = `900 14.5px ${FONT_FAMILY}`;
  ctx.fillStyle = '#fef3c7';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, mx + 14, my + 22);

  drawButton(ctx, hits, {
    id: 'modal_close',
    x: mx + mw - 58,
    y: my + 10,
    w: 46,
    h: 24,
    label: '关闭',
    variant: 'ghost',
    fontSize: 11,
    onTap: onClose,
  });

  return {
    mx,
    my,
    mw,
    mh,
    contentX: mx + 12,
    contentY: my + 44,
    contentW: mw - 24,
    contentH: mh - 56,
  };
}

export function drawMansionVector(ctx: CanvasRenderingContext2D, cx: number, bottomY: number, scale: number, now: number) {
  ctx.save();
  ctx.translate(cx, bottomY);
  ctx.scale(scale, scale);

  // Shadow
  ctx.fillStyle = 'rgba(20,10,5,0.42)';
  ctx.beginPath();
  ctx.ellipse(0, -10, 60, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  // Blue Chakra Flame Aura
  const pulse = 1 + Math.sin(now * 0.004) * 0.06;
  ctx.save();
  ctx.scale(1, pulse);
  const aura = ctx.createRadialGradient(0, -96, 4, 0, -96, 38);
  aura.addColorStop(0, '#7dd3fc');
  aura.addColorStop(0.6, '#0ea5e9cc');
  aura.addColorStop(1, 'transparent');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(0, -96, 38, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Sakura trees
  ctx.fillStyle = '#f472b6';
  ctx.strokeStyle = '#831843';
  ctx.lineWidth = 1.4;
  [-48, 48].forEach((sx) => {
    ctx.beginPath();
    ctx.arc(sx, -34, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  });

  // Mansion wall & pillars
  fillRoundRect(ctx, -40, -45, 80, 28, 2, '#fef3c7', '#451a03', 1.6);
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(-42, -45, 9, 28);
  ctx.fillRect(33, -45, 9, 28);
  fillRoundRect(ctx, -12, -39, 24, 22, 2, '#7f1d1d', '#fbbf24', 1.4);

  // Curved green/crimson roof
  const rGrad = ctx.createLinearGradient(0, -76, 0, -42);
  rGrad.addColorStop(0, '#fef08a');
  rGrad.addColorStop(0.5, '#84cc16');
  rGrad.addColorStop(1, '#15803d');
  ctx.fillStyle = rGrad;
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-60, -44);
  ctx.quadraticCurveTo(-36, -65, -24, -74);
  ctx.lineTo(24, -74);
  ctx.quadraticCurveTo(36, -65, 60, -44);
  ctx.quadraticCurveTo(0, -39, -60, -44);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Top orange spire
  ctx.fillStyle = '#ea580c';
  ctx.beginPath();
  ctx.moveTo(-32, -73);
  ctx.lineTo(0, -94);
  ctx.lineTo(32, -73);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Plaque "宅"
  ctx.fillStyle = '#fffbeb';
  ctx.strokeStyle = '#b45309';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-17, -78);
  ctx.lineTo(0, -86);
  ctx.lineTo(17, -78);
  ctx.lineTo(15, -56);
  ctx.lineTo(0, -51);
  ctx.lineTo(-15, -56);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.font = `900 18px ${FONT_FAMILY}`;
  ctx.fillStyle = '#14532d';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('宅', 0, -68);

  ctx.restore();
}

export function drawSteleVector(ctx: CanvasRenderingContext2D, cx: number, bottomY: number, scale: number, now: number) {
  ctx.save();
  ctx.translate(cx, bottomY);
  ctx.scale(scale, scale);

  ctx.fillStyle = 'rgba(20,10,5,0.42)';
  ctx.beginPath();
  ctx.ellipse(0, -10, 52, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  const pulse = 1 + Math.sin(now * 0.0035) * 0.05;
  ctx.save();
  ctx.scale(pulse, pulse);
  const aura = ctx.createRadialGradient(0, -76, 4, 0, -76, 36);
  aura.addColorStop(0, 'rgba(251,191,36,0.85)');
  aura.addColorStop(1, 'transparent');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(0, -76, 36, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Base terrace
  fillRoundRect(ctx, -42, -22, 84, 10, 2, '#57534e', '#1c1917', 1.6);
  fillRoundRect(ctx, -32, -30, 64, 9, 2, '#78716c', '#1c1917', 1.4);

  // Carved stone stele
  const sGrad = ctx.createLinearGradient(0, -106, 0, -30);
  sGrad.addColorStop(0, '#e7d3b1');
  sGrad.addColorStop(0.55, '#b8986c');
  sGrad.addColorStop(1, '#7c5d3c');
  ctx.fillStyle = sGrad;
  ctx.strokeStyle = '#291a0d';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-22, -30);
  ctx.lineTo(-19, -95);
  ctx.quadraticCurveTo(0, -112, 19, -95);
  ctx.lineTo(22, -30);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Red shimenawa rope + white shide
  ctx.strokeStyle = '#dc2626';
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(-23, -86);
  ctx.quadraticCurveTo(0, -80, 23, -86);
  ctx.stroke();

  ctx.fillStyle = '#fffbeb';
  ctx.strokeStyle = '#451a03';
  ctx.lineWidth = 1;
  [-13, 13].forEach((sx) => {
    ctx.fillRect(sx - 2.5, -84, 5, 13);
    ctx.strokeRect(sx - 2.5, -84, 5, 13);
  });

  // Sakura at base
  [-34, 34].forEach((sx) => {
    ctx.fillStyle = '#f472b6';
    ctx.strokeStyle = '#831843';
    ctx.beginPath();
    ctx.arc(sx, -24, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  });

  // Plaque "界碑"
  fillRoundRect(ctx, -15, -76, 30, 40, 4, '#fffbeb', '#b45309', 2);
  ctx.font = `900 14.5px ${FONT_FAMILY}`;
  ctx.fillStyle = '#92400e';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('界', 0, -64);
  ctx.fillText('碑', 0, -47);

  ctx.restore();
}

export function drawDojoVector(ctx: CanvasRenderingContext2D, cx: number, bottomY: number, scale: number) {
  ctx.save();
  ctx.translate(cx, bottomY);
  ctx.scale(scale, scale);

  ctx.fillStyle = 'rgba(20,10,5,0.42)';
  ctx.beginPath();
  ctx.ellipse(0, -10, 52, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  // Crossed swords
  ctx.strokeStyle = '#0f172a';
  ctx.fillStyle = '#e2e8f0';
  ctx.lineWidth = 1.6;
  ctx.save();
  ctx.rotate(-0.65);
  ctx.fillRect(-3, -102, 6, 56);
  ctx.strokeRect(-3, -102, 6, 56);
  ctx.rotate(1.3);
  ctx.fillRect(-3, -102, 6, 56);
  ctx.strokeRect(-3, -102, 6, 56);
  ctx.restore();

  fillRoundRect(ctx, -38, -44, 76, 26, 2, '#fef3c7', '#451a03', 1.6);
  ctx.fillStyle = '#0284c7';
  ctx.strokeStyle = '#0f172a';
  ctx.beginPath();
  ctx.moveTo(-54, -44);
  ctx.lineTo(-22, -74);
  ctx.lineTo(22, -74);
  ctx.lineTo(54, -44);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  fillRoundRect(ctx, -20, -73, 40, 22, 4, '#fffbeb', '#b45309', 1.8);
  ctx.font = `900 13.5px ${FONT_FAMILY}`;
  ctx.fillStyle = '#1e3a8a';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('武馆', 0, -62);

  ctx.restore();
}

export function drawRelicAltarVector(ctx: CanvasRenderingContext2D, cx: number, bottomY: number, scale: number) {
  ctx.save();
  ctx.translate(cx, bottomY);
  ctx.scale(scale, scale);

  ctx.fillStyle = 'rgba(20,10,5,0.42)';
  ctx.beginPath();
  ctx.ellipse(0, -10, 50, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  fillRoundRect(ctx, -36, -44, 72, 26, 2, '#fef3c7', '#451a03', 1.6);
  ctx.fillStyle = '#7c3aed';
  ctx.strokeStyle = '#1e1b4b';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-50, -44);
  ctx.lineTo(-20, -72);
  ctx.lineTo(20, -72);
  ctx.lineTo(50, -44);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, -88, 13, 0, Math.PI * 2);
  ctx.fillStyle = '#10b981';
  ctx.fill();
  ctx.strokeStyle = '#fef08a';
  ctx.stroke();

  fillRoundRect(ctx, -20, -72, 40, 22, 4, '#fffbeb', '#b45309', 1.8);
  ctx.font = `900 13.5px ${FONT_FAMILY}`;
  ctx.fillStyle = '#6d28d9';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('秘宝', 0, -61);

  ctx.restore();
}

export function drawVillageSealVector(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  kanji: string,
  color?: string
) {
  const palMap: Record<string, { top: string; bot: string; stroke: string }> = {
    火: { top: '#fef08a', bot: '#dc2626', stroke: '#450a0a' },
    风: { top: '#ecfccb', bot: '#15803d', stroke: '#052e16' },
    雷: { top: '#fef9c3', bot: '#ca8a04', stroke: '#422006' },
    水: { top: '#e0f2fe', bot: '#0284c7', stroke: '#082f49' },
    土: { top: '#fef3c7', bot: '#92400e', stroke: '#451a03' },
  };
  const pal = palMap[kanji] ?? { top: '#fef08a', bot: color ?? '#dc2626', stroke: '#450a0a' };

  ctx.save();
  ctx.translate(cx, cy);

  const aura = ctx.createRadialGradient(0, 0, 4, 0, 0, 44);
  aura.addColorStop(0, pal.bot + '66');
  aura.addColorStop(1, 'transparent');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.ellipse(0, 0, 44, 28, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = pal.bot;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(0, 0, 38, 23, 0, 0, Math.PI * 2);
  ctx.stroke();

  ctx.save();
  ctx.setLineDash([5, 4]);
  ctx.strokeStyle = pal.top;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.ellipse(0, 0, 31, 18, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  drawOutlineText(ctx, kanji, 0, 1, {
    size: 38,
    color: pal.top,
    strokeColor: pal.stroke,
    lineWidth: 5,
  });

  ctx.restore();
}

export function drawVillageHeaderInfo(state: GameState): string {
  const v = state.village ? WAR_VILLAGES[state.village] : null;
  return v ? `${v.name} · ${v.shortName}` : '未入村 · 自由忍者';
}
