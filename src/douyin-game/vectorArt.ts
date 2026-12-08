import { EIGHT_GATES, EQUIP_GRADES, MARK_MAP } from '../data/cultivation';
import { MONOPOLY_TILES, ROULETTE_SECTORS } from '../data/events';
import { EquipSlot, PetVectorKey } from '../data/types';

const FONT_FAMILY = '"PingFang SC", "Microsoft YaHei", sans-serif';

/**
 * 绘制纯 Canvas 2D 矢量通灵兽形象
 */
export function drawPetVector(
  ctx: CanvasRenderingContext2D,
  vectorKey: PetVectorKey,
  cx: number,
  cy: number,
  size: number,
  accentColor: string,
  now = 0
) {
  const r = size * 0.44;
  const bob = now > 0 ? Math.sin(now * 0.004) * (size * 0.025) : 0;

  ctx.save();
  ctx.translate(cx, cy + bob);

  // Outer aura ring
  const aura = ctx.createRadialGradient(0, 0, r * 0.2, 0, 0, r * 1.18);
  aura.addColorStop(0, `${accentColor}44`);
  aura.addColorStop(0.75, `${accentColor}1a`);
  aura.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(0, 0, r * 1.18, 0, Math.PI * 2);
  ctx.fill();

  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  if (vectorKey === 'toad_king') {
    // 炎蛤大仙：皇冠巨蟾 + 炎纹烟斗
    ctx.fillStyle = '#c2410c';
    ctx.strokeStyle = '#1c0a00';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, r * 0.16, r * 0.85, r * 0.62, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Belly cream patch
    ctx.fillStyle = '#fef3c7';
    ctx.beginPath();
    ctx.ellipse(0, r * 0.34, r * 0.54, r * 0.34, 0, 0, Math.PI * 2);
    ctx.fill();

    // Eyes
    [-r * 0.38, r * 0.38].forEach((ex) => {
      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.arc(ex, -r * 0.34, r * 0.24, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(ex, -r * 0.34, r * 0.14, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#111827';
      ctx.fillRect(ex - r * 0.09, -r * 0.37, r * 0.18, r * 0.06);
    });

    // Gold crown
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.moveTo(-r * 0.26, -r * 0.48);
    ctx.lineTo(-r * 0.18, -r * 0.82);
    ctx.lineTo(0, -r * 0.64);
    ctx.lineTo(r * 0.18, -r * 0.82);
    ctx.lineTo(r * 0.26, -r * 0.48);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (vectorKey === 'thunder_hound') {
    // 雷牙忍犬：电纹狼首 + 护额
    ctx.fillStyle = '#334155';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2;

    // Ears
    [-1, 1].forEach((dir) => {
      ctx.beginPath();
      ctx.moveTo(dir * r * 0.25, -r * 0.32);
      ctx.lineTo(dir * r * 0.65, -r * 0.88);
      ctx.lineTo(dir * r * 0.72, -r * 0.15);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    });

    // Head
    ctx.fillStyle = '#64748b';
    ctx.beginPath();
    ctx.moveTo(0, r * 0.72);
    ctx.lineTo(-r * 0.72, -r * 0.08);
    ctx.lineTo(-r * 0.42, -r * 0.58);
    ctx.lineTo(r * 0.42, -r * 0.58);
    ctx.lineTo(r * 0.72, -r * 0.08);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Lightning crest
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.moveTo(r * 0.06, -r * 0.45);
    ctx.lineTo(-r * 0.14, -r * 0.08);
    ctx.lineTo(r * 0.02, -r * 0.08);
    ctx.lineTo(-r * 0.08, r * 0.22);
    ctx.lineTo(r * 0.18, -r * 0.16);
    ctx.lineTo(0, -r * 0.16);
    ctx.closePath();
    ctx.fill();

    // Eyes
    ctx.fillStyle = '#fde047';
    [-r * 0.28, r * 0.28].forEach((ex) => {
      ctx.beginPath();
      ctx.ellipse(ex, -r * 0.05, r * 0.11, r * 0.07, ex < 0 ? 0.3 : -0.3, 0, Math.PI * 2);
      ctx.fill();
    });
  } else if (vectorKey === 'jade_slug') {
    // 碧玉灵蛞：碧白螺旋仙蛞
    ctx.fillStyle = '#ecfeff';
    ctx.strokeStyle = '#0e7490';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-r * 0.75, r * 0.56);
    ctx.quadraticCurveTo(-r * 0.55, -r * 0.65, 0, -r * 0.56);
    ctx.quadraticCurveTo(r * 0.58, -r * 0.45, r * 0.78, r * 0.46);
    ctx.quadraticCurveTo(0, r * 0.78, -r * 0.75, r * 0.56);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Jade stripes
    ctx.strokeStyle = '#06b6d4';
    ctx.lineWidth = r * 0.14;
    ctx.beginPath();
    ctx.arc(0, r * 0.05, r * 0.36, Math.PI * 0.85, Math.PI * 2.15);
    ctx.stroke();

    // Antennae
    ctx.strokeStyle = '#0e7490';
    ctx.lineWidth = 2.2;
    [-r * 0.22, r * 0.22].forEach((ax) => {
      ctx.beginPath();
      ctx.moveTo(ax * 0.6, -r * 0.48);
      ctx.lineTo(ax * 1.4, -r * 0.85);
      ctx.stroke();
      ctx.fillStyle = '#22d3ee';
      ctx.beginPath();
      ctx.arc(ax * 1.4, -r * 0.85, r * 0.1, 0, Math.PI * 2);
      ctx.fill();
    });
  } else if (vectorKey === 'gale_hawk') {
    // 疾风苍鹰：展翼风羽
    ctx.fillStyle = '#059669';
    ctx.strokeStyle = '#022c22';
    ctx.lineWidth = 1.8;

    // Wings
    [-1, 1].forEach((dir) => {
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(dir * r * 0.96, -r * 0.52);
      ctx.lineTo(dir * r * 0.78, r * 0.12);
      ctx.lineTo(dir * r * 0.45, r * 0.32);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    });

    // Body + golden beak
    ctx.fillStyle = '#34d399';
    ctx.beginPath();
    ctx.ellipse(0, r * 0.05, r * 0.32, r * 0.58, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.75);
    ctx.lineTo(-r * 0.14, -r * 0.42);
    ctx.lineTo(r * 0.14, -r * 0.42);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (vectorKey === 'iron_ape') {
    // 金刚猿魔：黄金战冠 + 如意长棒
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = r * 0.16;
    ctx.beginPath();
    ctx.moveTo(-r * 0.82, r * 0.52);
    ctx.lineTo(r * 0.82, -r * 0.52);
    ctx.stroke();

    ctx.fillStyle = '#78350f';
    ctx.strokeStyle = '#1c0a00';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.56, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Face
    ctx.fillStyle = '#fde68a';
    ctx.beginPath();
    ctx.ellipse(0, r * 0.08, r * 0.38, r * 0.32, 0, 0, Math.PI * 2);
    ctx.fill();

    // Golden headband
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = r * 0.12;
    ctx.beginPath();
    ctx.arc(0, -r * 0.16, r * 0.44, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();

    // Fierce eyes
    ctx.fillStyle = '#ef4444';
    [-r * 0.18, r * 0.18].forEach((ex) => {
      ctx.beginPath();
      ctx.arc(ex, -r * 0.02, r * 0.08, 0, Math.PI * 2);
      ctx.fill();
    });
  } else {
    // nine_spirit 焚天妖狐：九尾环绕炎狐
    for (let i = -3; i <= 3; i++) {
      const ang = -Math.PI / 2 + i * 0.36;
      ctx.fillStyle = i % 2 === 0 ? '#ef4444' : '#f97316';
      ctx.strokeStyle = '#450a0a';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(0, r * 0.25);
      ctx.quadraticCurveTo(
        Math.cos(ang - 0.2) * r * 0.85,
        Math.sin(ang - 0.2) * r * 0.85,
        Math.cos(ang) * r * 0.96,
        Math.sin(ang) * r * 0.96
      );
      ctx.quadraticCurveTo(
        Math.cos(ang + 0.2) * r * 0.75,
        Math.sin(ang + 0.2) * r * 0.75,
        0,
        r * 0.25
      );
      ctx.fill();
      ctx.stroke();
    }
    // Fox head
    ctx.fillStyle = '#fb923c';
    ctx.strokeStyle = '#450a0a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, r * 0.62);
    ctx.lineTo(-r * 0.56, -r * 0.05);
    ctx.lineTo(-r * 0.42, -r * 0.62);
    ctx.lineTo(-r * 0.14, -r * 0.32);
    ctx.lineTo(r * 0.14, -r * 0.32);
    ctx.lineTo(r * 0.42, -r * 0.62);
    ctx.lineTo(r * 0.56, -r * 0.05);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#fef08a';
    [-r * 0.22, r * 0.22].forEach((ex) => {
      ctx.beginPath();
      ctx.arc(ex, r * 0.06, r * 0.08, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  ctx.restore();
}

/**
 * 绘制八门遁甲环形矢量阵图
 */
export function drawEightGatesDiagram(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  unlockedCount: number,
  now = 0
) {
  ctx.save();
  ctx.translate(cx, cy);

  // Outer orbit rings
  ctx.strokeStyle = 'rgba(251, 191, 36, 0.24)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(56, 189, 248, 0.25)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.62, 0, Math.PI * 2);
  ctx.stroke();

  // Connecting web between unlocked gates
  const pts = EIGHT_GATES.map((g, idx) => {
    const ang = -Math.PI / 2 + (idx * Math.PI * 2) / EIGHT_GATES.length;
    return {
      x: Math.cos(ang) * radius,
      y: Math.sin(ang) * radius,
      gate: g,
      unlocked: idx < unlockedCount,
      isNext: idx === unlockedCount,
    };
  });

  if (unlockedCount > 0) {
    ctx.strokeStyle = unlockedCount >= 8 ? '#f43f5e' : '#38bdf8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    pts.forEach((p, i) => {
      if (!p.unlocked) return;
      if (i === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    });
    if (unlockedCount === 8) ctx.closePath();
    ctx.stroke();
  }

  // Center core silhouette
  const coreCol = unlockedCount >= 8 ? '#f43f5e' : unlockedCount >= 5 ? '#f59e0b' : '#38bdf8';
  const coreGrad = ctx.createRadialGradient(0, 0, 2, 0, 0, radius * 0.42);
  coreGrad.addColorStop(0, `${coreCol}cc`);
  coreGrad.addColorStop(1, 'rgba(15, 23, 42, 0.2)');
  ctx.fillStyle = coreGrad;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.42, 0, Math.PI * 2);
  ctx.fill();

  ctx.font = `900 13px ${FONT_FAMILY}`;
  ctx.fillStyle = '#fef3c7';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`${unlockedCount}/8 门`, 0, 0);

  // Individual gate nodes
  const pulse = 1 + Math.sin(now * 0.006) * 0.14;
  pts.forEach((p) => {
    const nr = p.isNext ? 15 * pulse : 13;
    ctx.beginPath();
    ctx.arc(p.x, p.y, nr, 0, Math.PI * 2);
    ctx.fillStyle = p.unlocked
      ? p.gate.index >= 7
        ? '#be123c'
        : '#0284c7'
      : p.isNext
        ? '#92400e'
        : '#1e293b';
    ctx.fill();
    ctx.lineWidth = p.isNext ? 2 : 1.3;
    ctx.strokeStyle = p.unlocked ? '#7dd3fc' : p.isNext ? '#fbbf24' : 'rgba(255,255,255,0.22)';
    ctx.stroke();

    ctx.font = `800 9.5px ${FONT_FAMILY}`;
    ctx.fillStyle = p.unlocked || p.isNext ? '#ffffff' : '#94a3b8';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(p.gate.name[0], p.x, p.y + 0.5);
  });

  ctx.restore();
}

const TIER_COLORS = ['#94a3b8', '#4ade80', '#38bdf8', '#c084fc', '#fbbf24'];

/**
 * 绘制印记矢量徽章
 */
export function drawMarkVector(
  ctx: CanvasRenderingContext2D,
  templateId: string,
  tier: number,
  cx: number,
  cy: number,
  size: number
) {
  const tpl = MARK_MAP[templateId];
  const color = tpl?.color ?? '#fbbf24';
  const tierCol = TIER_COLORS[Math.max(0, Math.min(TIER_COLORS.length - 1, tier - 1))];
  const r = size * 0.44;

  ctx.save();
  ctx.translate(cx, cy);

  // Hexagon seal frame
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 3;
    const px = Math.cos(a) * r;
    const py = Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = '#140e24';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = tierCol;
  ctx.stroke();

  // Inner symbol based on set
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 1.6;

  if (tpl?.setId === 'crimson_war') {
    // 4-point war blade
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.62);
    ctx.lineTo(r * 0.18, -r * 0.18);
    ctx.lineTo(r * 0.62, 0);
    ctx.lineTo(r * 0.18, r * 0.18);
    ctx.lineTo(0, r * 0.62);
    ctx.lineTo(-r * 0.18, r * 0.18);
    ctx.lineTo(-r * 0.62, 0);
    ctx.lineTo(-r * 0.18, -r * 0.18);
    ctx.closePath();
    ctx.fill();
  } else if (tpl?.setId === 'iron_guard') {
    // Shield emblem
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.56);
    ctx.lineTo(r * 0.46, -r * 0.32);
    ctx.lineTo(r * 0.36, r * 0.28);
    ctx.lineTo(0, r * 0.6);
    ctx.lineTo(-r * 0.36, r * 0.28);
    ctx.lineTo(-r * 0.46, -r * 0.32);
    ctx.closePath();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.18, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Sage swirling tomoe
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.44, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 3; i++) {
      const a = (i * Math.PI * 2) / 3 - Math.PI / 2;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * r * 0.25, Math.sin(a) * r * 0.25, r * 0.11, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Tier pips at bottom
  for (let i = 0; i < tier; i++) {
    const px = ((i - (tier - 1) / 2) * r * 0.32);
    ctx.fillStyle = tierCol;
    ctx.beginPath();
    ctx.arc(px, r * 0.84, 2, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}


/**
 * 绘制装备品阶矢量图标
 */
export function drawEquipGradeVector(
  ctx: CanvasRenderingContext2D,
  slot: EquipSlot,
  grade: number,
  cx: number,
  cy: number,
  size: number
) {
  const cfg = EQUIP_GRADES[Math.max(0, Math.min(EQUIP_GRADES.length - 1, grade))];
  const r = size * 0.42;

  ctx.save();
  ctx.translate(cx, cy);

  ctx.fillStyle = '#151026';
  ctx.strokeStyle = cfg.color;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = cfg.color;
  ctx.fillStyle = cfg.color;
  ctx.lineWidth = 1.6;
  if (slot === 'weapon') {
    // Kunai silhouette
    ctx.beginPath();
    ctx.moveTo(r * 0.45, -r * 0.45);
    ctx.lineTo(0, r * 0.1);
    ctx.lineTo(-r * 0.1, 0);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-r * 0.34, r * 0.34);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(-r * 0.4, r * 0.4, r * 0.13, 0, Math.PI * 2);
    ctx.stroke();
  } else if (slot === 'armor') {
    // Vest silhouette
    ctx.beginPath();
    ctx.moveTo(-r * 0.42, -r * 0.36);
    ctx.lineTo(r * 0.42, -r * 0.36);
    ctx.lineTo(r * 0.48, r * 0.4);
    ctx.lineTo(-r * 0.48, r * 0.4);
    ctx.closePath();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.36);
    ctx.lineTo(0, r * 0.4);
    ctx.stroke();
  } else if (slot === 'scroll') {
    // Scroll silhouette
    ctx.strokeRect(-r * 0.45, -r * 0.3, r * 0.9, r * 0.6);
    ctx.fillRect(-r * 0.54, -r * 0.36, r * 0.14, r * 0.72);
    ctx.fillRect(r * 0.4, -r * 0.36, r * 0.14, r * 0.72);
  } else {
    // Magatama accessory
    ctx.beginPath();
    ctx.arc(0, -r * 0.08, r * 0.32, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, -r * 0.08, r * 0.11, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}


/**
 * 绘制养成子页签矢量徽标
 */
export function drawCultivationGlyph(
  ctx: CanvasRenderingContext2D,
  key: 'pet' | 'breakthrough' | 'gates' | 'forge' | 'inherit',
  cx: number,
  cy: number,
  size: number,
  color = '#fde047'
) {
  const r = size * 0.4;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 1.5;

  if (key === 'pet') {
    ctx.beginPath();
    ctx.arc(0, r * 0.15, r * 0.42, 0, Math.PI * 2);
    ctx.fill();
    [-r * 0.42, 0, r * 0.42].forEach((px, i) => {
      ctx.beginPath();
      ctx.arc(px, i === 1 ? -r * 0.56 : -r * 0.36, r * 0.17, 0, Math.PI * 2);
      ctx.fill();
    });
  } else if (key === 'breakthrough') {
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.85);
    ctx.lineTo(r * 0.25, -r * 0.25);
    ctx.lineTo(r * 0.85, 0);
    ctx.lineTo(r * 0.25, r * 0.25);
    ctx.lineTo(0, r * 0.85);
    ctx.lineTo(-r * 0.25, r * 0.25);
    ctx.lineTo(-r * 0.85, 0);
    ctx.lineTo(-r * 0.25, -r * 0.25);
    ctx.closePath();
    ctx.fill();
  } else if (key === 'gates') {
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.72, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.28, 0, Math.PI * 2);
    ctx.fill();
  } else if (key === 'forge') {
    ctx.fillRect(-r * 0.65, -r * 0.45, r * 0.9, r * 0.45);
    ctx.fillRect(-r * 0.1, 0, r * 0.24, r * 0.75);
  } else {
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.65, 0.3, Math.PI * 1.65);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(r * 0.5, -r * 0.5);
    ctx.lineTo(r * 0.8, -r * 0.1);
    ctx.lineTo(r * 0.3, -r * 0.1);
    ctx.closePath();
    ctx.fill();
  }

  ctx.restore();
}

/**
 * 绘制无尽试炼和风宝塔矢量图
 */
export function drawTowerVector(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  floor: number
) {
  const h = size * 0.85;
  const w = size * 0.72;
  ctx.save();
  ctx.translate(cx, cy);

  // Moonlight halo
  const halo = ctx.createRadialGradient(0, -h * 0.1, 4, 0, -h * 0.1, w * 0.78);
  halo.addColorStop(0, 'rgba(251, 191, 36, 0.36)');
  halo.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, -h * 0.1, w * 0.78, 0, Math.PI * 2);
  ctx.fill();

  // 4 pagoda tiers
  for (let i = 0; i < 4; i++) {
    const ty = h * 0.34 - i * (h * 0.22);
    const tw = w * (0.88 - i * 0.15);
    ctx.fillStyle = i % 2 === 0 ? '#7c2d12' : '#991b1b';
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 1.4;
    ctx.fillRect(-tw * 0.34, ty - h * 0.14, tw * 0.68, h * 0.15);
    ctx.strokeRect(-tw * 0.34, ty - h * 0.14, tw * 0.68, h * 0.15);

    // Eaves roof
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.moveTo(-tw * 0.54, ty - h * 0.12);
    ctx.quadraticCurveTo(0, ty - h * 0.26, tw * 0.54, ty - h * 0.12);
    ctx.lineTo(tw * 0.38, ty - h * 0.2);
    ctx.lineTo(-tw * 0.38, ty - h * 0.2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Spire
  ctx.strokeStyle = '#fde047';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(0, -h * 0.44);
  ctx.lineTo(0, -h * 0.62);
  ctx.stroke();

  ctx.font = `900 10px ${FONT_FAMILY}`;
  ctx.fillStyle = '#fef08a';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`F${floor}`, 0, h * 0.44);
  ctx.restore();
}

/**
 * 绘制世界 Boss 矢量剪影
 */
export function drawWorldBossVector(
  ctx: CanvasRenderingContext2D,
  bossId: string,
  cx: number,
  cy: number,
  size: number,
  now = 0
) {
  const pulse = now > 0 ? Math.sin(now * 0.005) * 0.04 : 0;
  const r = size * 0.44 * (1 + pulse);

  ctx.save();
  ctx.translate(cx, cy);

  if (bossId === 'boss_nine_tails') {
    drawPetVector(ctx, 'nine_spirit', 0, 0, size, '#ef4444', now);
  } else if (bossId === 'boss_ten_husk') {
    // 魔像十尾巨壳：岩紫魔像头冠 + 九勾玉轮回眼
    const aura = ctx.createRadialGradient(0, 0, r * 0.2, 0, 0, r * 1.2);
    aura.addColorStop(0, 'rgba(168, 85, 247, 0.42)');
    aura.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#4c1d95';
    ctx.strokeStyle = '#e9d5ff';
    ctx.lineWidth = 1.8;
    for (let i = -2; i <= 2; i++) {
      const a = -Math.PI / 2 + i * 0.34;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a - 0.12) * r * 0.95, Math.sin(a - 0.12) * r * 0.95);
      ctx.lineTo(Math.cos(a + 0.12) * r * 0.95, Math.sin(a + 0.12) * r * 0.95);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.fillStyle = '#581c87';
    ctx.beginPath();
    ctx.arc(0, r * 0.08, r * 0.56, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Single giant eye
    ctx.fillStyle = '#f43f5e';
    ctx.beginPath();
    ctx.arc(0, r * 0.04, r * 0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#111827';
    ctx.beginPath();
    ctx.arc(0, r * 0.04, r * 0.08, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // 苍穹雷龙皇：金色龙首 + 双角雷环
    const aura = ctx.createRadialGradient(0, 0, r * 0.2, 0, 0, r * 1.2);
    aura.addColorStop(0, 'rgba(250, 204, 21, 0.38)');
    aura.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ca8a04';
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 2;
    [-1, 1].forEach((dir) => {
      ctx.beginPath();
      ctx.moveTo(dir * r * 0.2, -r * 0.3);
      ctx.lineTo(dir * r * 0.72, -r * 0.92);
      ctx.lineTo(dir * r * 0.45, -r * 0.15);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    });
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.moveTo(0, r * 0.75);
    ctx.lineTo(-r * 0.62, -r * 0.08);
    ctx.lineTo(-r * 0.35, -r * 0.52);
    ctx.lineTo(r * 0.35, -r * 0.52);
    ctx.lineTo(r * 0.62, -r * 0.08);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#facc15';
    [-r * 0.22, r * 0.22].forEach((ex) => {
      ctx.beginPath();
      ctx.arc(ex, -r * 0.04, r * 0.1, 0, Math.PI * 2);
      ctx.fill();
    });
  }
  ctx.restore();
}

/**
 * 绘制一乐拉面矢量碗与热气
 */
export function drawRamenBowlVector(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  now = 0
) {
  const r = size * 0.44;
  ctx.save();
  ctx.translate(cx, cy);

  // Steam wisps
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
  ctx.lineWidth = 1.6;
  for (let i = -1; i <= 1; i++) {
    const phase = now * 0.005 + i;
    const ox = i * r * 0.34;
    ctx.beginPath();
    ctx.moveTo(ox, -r * 0.32);
    ctx.quadraticCurveTo(ox + Math.sin(phase) * 5, -r * 0.58, ox - Math.sin(phase) * 4, -r * 0.85);
    ctx.stroke();
  }

  // Broth & noodles
  ctx.fillStyle = '#f59e0b';
  ctx.beginPath();
  ctx.ellipse(0, -r * 0.04, r * 0.84, r * 0.32, 0, 0, Math.PI * 2);
  ctx.fill();

  // Narutomaki
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(-r * 0.25, -r * 0.06, r * 0.18, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#fb7185';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(-r * 0.25, -r * 0.06, r * 0.09, 0, Math.PI * 1.6);
  ctx.stroke();

  // Bowl body
  ctx.fillStyle = '#dc2626';
  ctx.strokeStyle = '#fef08a';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.84, 0, Math.PI);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Chopsticks
  ctx.strokeStyle = '#fde68a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-r * 0.1, -r * 0.18);
  ctx.lineTo(r * 0.92, -r * 0.48);
  ctx.moveTo(-r * 0.05, -r * 0.1);
  ctx.lineTo(r * 0.96, -r * 0.3);
  ctx.stroke();

  ctx.restore();
}

/**
 * 绘制摇钱树矢量图
 */
export function drawMoneyTreeVector(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  now = 0
) {
  const r = size * 0.44;
  const sway = now > 0 ? Math.sin(now * 0.004) * 0.06 : 0;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(sway);

  // Trunk
  ctx.fillStyle = '#78350f';
  ctx.strokeStyle = '#451a03';
  ctx.lineWidth = 1.6;
  ctx.fillRect(-r * 0.14, 0, r * 0.28, r * 0.78);
  ctx.strokeRect(-r * 0.14, 0, r * 0.28, r * 0.78);

  // Golden crown leaves
  [
    { x: 0, y: -r * 0.34, rad: r * 0.48 },
    { x: -r * 0.38, y: -r * 0.1, rad: r * 0.36 },
    { x: r * 0.38, y: -r * 0.1, rad: r * 0.36 },
  ].forEach((c) => {
    ctx.fillStyle = '#eab308';
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(c.x, c.y, c.rad, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  });

  // Hanging coins
  [
    { x: -r * 0.38, y: r * 0.18 },
    { x: r * 0.38, y: r * 0.18 },
    { x: 0, y: -r * 0.36 },
  ].forEach((cn) => {
    ctx.fillStyle = '#fbbf24';
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(cn.x, cn.y, r * 0.16, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#78350f';
    ctx.fillRect(cn.x - r * 0.04, cn.y - r * 0.04, r * 0.08, r * 0.08);
  });

  ctx.restore();
}

/**
 * 绘制猜拳手势矢量徽章
 */
export function drawMoraHandVector(
  ctx: CanvasRenderingContext2D,
  choice: 'rock' | 'scissors' | 'paper',
  cx: number,
  cy: number,
  size: number
) {
  const r = size * 0.42;
  ctx.save();
  ctx.translate(cx, cy);

  const bg = choice === 'rock' ? '#991b1b' : choice === 'scissors' ? '#1d4ed8' : '#047857';
  ctx.fillStyle = bg;
  ctx.strokeStyle = '#fde047';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#fef3c7';
  ctx.strokeStyle = '#451a03';
  ctx.lineWidth = 1.4;
  if (choice === 'rock') {
    ctx.beginPath();
    ctx.arc(0, r * 0.06, r * 0.42, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (choice === 'scissors') {
    ctx.beginPath();
    ctx.moveTo(-r * 0.25, -r * 0.5);
    ctx.lineTo(0, r * 0.15);
    ctx.lineTo(r * 0.25, -r * 0.5);
    ctx.strokeStyle = '#fef3c7';
    ctx.lineWidth = 3.2;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, r * 0.24, r * 0.26, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillRect(-r * 0.34, -r * 0.42, r * 0.68, r * 0.78);
    ctx.strokeRect(-r * 0.34, -r * 0.42, r * 0.68, r * 0.78);
  }
  ctx.restore();
}

/**
 * 绘制 PVE 子页签小矢量图标
 */
export function drawPveGlyph(
  ctx: CanvasRenderingContext2D,
  key: 'tower' | 'boss' | 'exam' | 'super' | 'daily' | 'secret',
  cx: number,
  cy: number,
  size: number,
  color = '#fde047'
) {
  const r = size * 0.4;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.4;

  if (key === 'tower') {
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.85);
    ctx.lineTo(r * 0.6, r * 0.75);
    ctx.lineTo(-r * 0.6, r * 0.75);
    ctx.closePath();
    ctx.fill();
  } else if (key === 'boss') {
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.68, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-r * 0.35, -r * 0.2);
    ctx.lineTo(r * 0.35, r * 0.2);
    ctx.moveTo(r * 0.35, -r * 0.2);
    ctx.lineTo(-r * 0.35, r * 0.2);
    ctx.stroke();
  } else if (key === 'exam') {
    ctx.strokeRect(-r * 0.55, -r * 0.7, r * 1.1, r * 1.4);
    ctx.beginPath();
    ctx.moveTo(-r * 0.3, -r * 0.2);
    ctx.lineTo(r * 0.3, -r * 0.2);
    ctx.moveTo(-r * 0.3, r * 0.2);
    ctx.lineTo(r * 0.2, r * 0.2);
    ctx.stroke();
  } else if (key === 'super') {
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.85);
    ctx.lineTo(r * 0.26, -r * 0.2);
    ctx.lineTo(r * 0.85, -r * 0.2);
    ctx.lineTo(r * 0.36, r * 0.22);
    ctx.lineTo(r * 0.55, r * 0.82);
    ctx.lineTo(0, r * 0.45);
    ctx.lineTo(-r * 0.55, r * 0.82);
    ctx.lineTo(-r * 0.36, r * 0.22);
    ctx.lineTo(-r * 0.85, -r * 0.2);
    ctx.lineTo(-r * 0.26, -r * 0.2);
    ctx.closePath();
    ctx.fill();
  } else if (key === 'daily') {
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.65, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.75);
    ctx.lineTo(r * 0.7, 0);
    ctx.lineTo(0, r * 0.75);
    ctx.lineTo(-r * 0.7, 0);
    ctx.closePath();
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * 绘制和风组织红云纹章
 */
export function drawOrgEmblemVector(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  level: number
) {
  const r = size * 0.44;
  ctx.save();
  ctx.translate(cx, cy);

  ctx.fillStyle = '#1e1024';
  ctx.strokeStyle = '#ef4444';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Crimson cloud silhouette
  ctx.fillStyle = '#dc2626';
  ctx.strokeStyle = '#fecaca';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(-r * 0.24, r * 0.06, r * 0.28, 0, Math.PI * 2);
  ctx.arc(r * 0.14, -r * 0.08, r * 0.32, 0, Math.PI * 2);
  ctx.arc(r * 0.32, r * 0.14, r * 0.22, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.font = `900 10px ${FONT_FAMILY}`;
  ctx.fillStyle = '#fde047';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`Lv.${level}`, 0, r * 0.62);
  ctx.restore();
}

/**
 * 绘制边境石碑矢量图
 */
export function drawBorderMonumentVector(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  mode: 'peace' | 'provoke' | 'wander',
  now = 0
) {
  const r = size * 0.44;
  const col = mode === 'provoke' ? '#ef4444' : mode === 'wander' ? '#38bdf8' : '#4ade80';
  const pulse = now > 0 ? Math.sin(now * 0.005) * 0.08 : 0;

  ctx.save();
  ctx.translate(cx, cy);

  const aura = ctx.createRadialGradient(0, 0, r * 0.2, 0, 0, r * (1.1 + pulse));
  aura.addColorStop(0, `${col}55`);
  aura.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(0, 0, r * (1.1 + pulse), 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#475569';
  ctx.strokeStyle = col;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-r * 0.38, r * 0.72);
  ctx.lineTo(-r * 0.28, -r * 0.56);
  ctx.lineTo(0, -r * 0.82);
  ctx.lineTo(r * 0.28, -r * 0.56);
  ctx.lineTo(r * 0.38, r * 0.72);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.font = `900 13px ${FONT_FAMILY}`;
  ctx.fillStyle = '#fef3c7';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('界', 0, -r * 0.06);
  ctx.restore();
}

/**
 * 绘制跨服武道黄金奖杯
 */
export function drawCrossTrophyVector(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  now = 0
) {
  const r = size * 0.44;
  const glow = now > 0 ? 0.9 + Math.sin(now * 0.005) * 0.1 : 1;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(glow, glow);

  ctx.fillStyle = '#fbbf24';
  ctx.strokeStyle = '#78350f';
  ctx.lineWidth = 1.6;
  // Cup bowl
  ctx.beginPath();
  ctx.moveTo(-r * 0.55, -r * 0.58);
  ctx.lineTo(r * 0.55, -r * 0.58);
  ctx.quadraticCurveTo(r * 0.45, r * 0.18, 0, r * 0.24);
  ctx.quadraticCurveTo(-r * 0.45, r * 0.18, -r * 0.55, -r * 0.58);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Handles
  ctx.strokeStyle = '#fde047';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(-r * 0.56, -r * 0.28, r * 0.22, Math.PI * 0.5, Math.PI * 1.5);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(r * 0.56, -r * 0.28, r * 0.22, -Math.PI * 0.5, Math.PI * 0.5);
  ctx.stroke();

  // Pedestal
  ctx.fillStyle = '#d97706';
  ctx.fillRect(-r * 0.14, r * 0.24, r * 0.28, r * 0.28);
  ctx.fillRect(-r * 0.4, r * 0.52, r * 0.8, r * 0.18);
  ctx.restore();
}

/**
 * 绘制国库金宝箱矢量图
 */
export function drawTreasuryChestVector(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number
) {
  const r = size * 0.44;
  ctx.save();
  ctx.translate(cx, cy);

  ctx.fillStyle = '#92400e';
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 1.8;
  ctx.fillRect(-r * 0.72, -r * 0.2, r * 1.44, r * 0.82);
  ctx.strokeRect(-r * 0.72, -r * 0.2, r * 1.44, r * 0.82);

  ctx.fillStyle = '#b45309';
  ctx.beginPath();
  ctx.moveTo(-r * 0.76, -r * 0.2);
  ctx.quadraticCurveTo(0, -r * 0.85, r * 0.76, -r * 0.2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Lock clasp
  ctx.fillStyle = '#fde047';
  ctx.fillRect(-r * 0.16, -r * 0.3, r * 0.32, r * 0.34);
  ctx.restore();
}

/**
 * 绘制 Phase 3 大型对抗子页签矢量徽标
 */
export function drawSocialGlyph(
  ctx: CanvasRenderingContext2D,
  key: 'org' | 'orgBattle' | 'border' | 'cross' | 'treasury',
  cx: number,
  cy: number,
  size: number,
  color = '#fde047'
) {
  const r = size * 0.4;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.4;

  if (key === 'org') {
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.7, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.3, 0, Math.PI * 2);
    ctx.fill();
  } else if (key === 'orgBattle') {
    ctx.beginPath();
    ctx.moveTo(-r * 0.65, -r * 0.65);
    ctx.lineTo(r * 0.65, r * 0.65);
    ctx.moveTo(r * 0.65, -r * 0.65);
    ctx.lineTo(-r * 0.65, r * 0.65);
    ctx.stroke();
  } else if (key === 'border') {
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.78);
    ctx.lineTo(r * 0.56, r * 0.68);
    ctx.lineTo(-r * 0.56, r * 0.68);
    ctx.closePath();
    ctx.stroke();
  } else if (key === 'cross') {
    ctx.beginPath();
    ctx.moveTo(-r * 0.55, -r * 0.65);
    ctx.lineTo(r * 0.55, -r * 0.65);
    ctx.lineTo(0, r * 0.25);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(-r * 0.3, r * 0.4, r * 0.6, r * 0.25);
  } else {
    ctx.strokeRect(-r * 0.68, -r * 0.48, r * 1.36, r * 0.96);
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.22, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

/**
 * 绘制三档和风月卡令牌矢量图
 */
export function drawMonthCardVector(
  ctx: CanvasRenderingContext2D,
  tierId: 1 | 2 | 3,
  cx: number,
  cy: number,
  size: number
) {
  const r = size * 0.44;
  const primary = tierId === 3 ? '#f43f5e' : tierId === 2 ? '#fbbf24' : '#cbd5e1';
  const dark = tierId === 3 ? '#4c0519' : tierId === 2 ? '#451a03' : '#1e293b';

  ctx.save();
  ctx.translate(cx, cy);

  ctx.fillStyle = dark;
  ctx.strokeStyle = primary;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -r * 0.85);
  ctx.lineTo(r * 0.68, -r * 0.45);
  ctx.lineTo(r * 0.68, r * 0.45);
  ctx.lineTo(0, r * 0.85);
  ctx.lineTo(-r * 0.68, r * 0.45);
  ctx.lineTo(-r * 0.68, -r * 0.45);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Crescent moon & stars
  ctx.fillStyle = primary;
  ctx.beginPath();
  ctx.arc(0, -r * 0.05, r * 0.36, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = dark;
  ctx.beginPath();
  ctx.arc(r * 0.14, -r * 0.14, r * 0.28, 0, Math.PI * 2);
  ctx.fill();

  ctx.font = `900 10px ${FONT_FAMILY}`;
  ctx.fillStyle = primary;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(tierId === 3 ? '尊' : tierId === 2 ? '金' : '银', 0, r * 0.45);
  ctx.restore();
}

/**
 * 绘制 20 格环形大富翁棋盘
 */
export function drawMonopolyBoardVector(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  currentPos: number
) {
  ctx.save();
  // 20 tiles around perimeter: 6 top (0..5), 4 right (6..9), 6 bottom (10..15), 4 left (16..19)
  const cols = 6;
  const rows = 6;
  const cw = w / cols;
  const ch = h / rows;

  const coords: Array<{ tx: number; ty: number }> = [];
  for (let c = 0; c < 6; c++) coords.push({ tx: x + c * cw, ty: y });
  for (let r = 1; r <= 4; r++) coords.push({ tx: x + 5 * cw, ty: y + r * ch });
  for (let c = 5; c >= 0; c--) coords.push({ tx: x + c * cw, ty: y + 5 * ch });
  for (let r = 4; r >= 1; r--) coords.push({ tx: x, ty: y + r * ch });

  coords.forEach((pt, idx) => {
    const tile = MONOPOLY_TILES[idx];
    const isCur = idx === currentPos;
    ctx.fillStyle = isCur ? '#b45309' : '#171124';
    ctx.strokeStyle = isCur ? '#fde047' : 'rgba(255,255,255,0.16)';
    ctx.lineWidth = isCur ? 2 : 1;
    ctx.fillRect(pt.tx + 1, pt.ty + 1, cw - 2, ch - 2);
    ctx.strokeRect(pt.tx + 1, pt.ty + 1, cw - 2, ch - 2);

    ctx.font = `700 8.5px ${FONT_FAMILY}`;
    ctx.fillStyle = isCur ? '#ffffff' : '#cbd5e1';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(tile.kind.slice(0, 2), pt.tx + cw / 2, pt.ty + ch / 2);

    if (isCur) {
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(pt.tx + cw - 7, pt.ty + 7, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
  });

  ctx.restore();
}

/**
 * 绘制 8 扇区幸运大转盘
 */
export function drawRouletteWheelVector(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  activeIdx: number,
  now = 0
) {
  ctx.save();
  ctx.translate(cx, cy);

  const count = ROULETTE_SECTORS.length;
  const slice = (Math.PI * 2) / count;
  const shimmer = now > 0 ? Math.sin(now * 0.005) * 0.08 : 0;

  ROULETTE_SECTORS.forEach((sec, idx) => {
    const a0 = -Math.PI / 2 + idx * slice;
    const a1 = a0 + slice;
    const isHit = idx === activeIdx;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, radius, a0, a1);
    ctx.closePath();
    ctx.fillStyle = sec.color;
    ctx.globalAlpha = isHit ? 0.96 : 0.72 + shimmer;
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = isHit ? '#fef08a' : '#111827';
    ctx.lineWidth = isHit ? 2.2 : 1.2;
    ctx.stroke();

    const mid = (a0 + a1) / 2;
    ctx.font = `800 8px ${FONT_FAMILY}`;
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(sec.label.slice(0, 4), Math.cos(mid) * radius * 0.64, Math.sin(mid) * radius * 0.64);
  });

  // Center hub
  ctx.fillStyle = '#fef08a';
  ctx.strokeStyle = '#78350f';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.24, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

/**
 * 绘制金箔刮刮乐奖券矢量图
 */
export function drawScratchTicketVector(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  lastWin: number
) {
  ctx.save();
  ctx.fillStyle = '#78350f';
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 1.6;
  ctx.fillRect(x, y, w, h);
  ctx.strokeRect(x, y, w, h);

  ctx.fillStyle = '#fef3c7';
  ctx.fillRect(x + 8, y + 8, w - 16, h - 16);
  ctx.font = `900 13px ${FONT_FAMILY}`;
  ctx.fillStyle = '#b91c1c';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(lastWin > 0 ? `上次刮中：${lastWin} 元宝！` : '刮开金箔 · 最高赢 488 元宝', x + w / 2, y + h / 2);
  ctx.restore();
}

/**
 * 绘制 Phase 4 福利与活动子页签矢量徽标
 */
export function drawEventsGlyph(
  ctx: CanvasRenderingContext2D,
  key: 'monthCard' | 'welfare' | 'ranks' | 'games' | 'limited',
  cx: number,
  cy: number,
  size: number,
  color = '#fde047'
) {
  const r = size * 0.4;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.4;

  if (key === 'monthCard') {
    ctx.strokeRect(-r * 0.72, -r * 0.52, r * 1.44, r * 1.04);
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.28, 0, Math.PI * 2);
    ctx.fill();
  } else if (key === 'welfare') {
    ctx.fillRect(-r * 0.6, -r * 0.2, r * 1.2, r * 0.85);
    ctx.fillRect(-r * 0.7, -r * 0.55, r * 1.4, r * 0.3);
  } else if (key === 'ranks') {
    ctx.fillRect(-r * 0.7, r * 0.05, r * 0.4, r * 0.65);
    ctx.fillRect(-r * 0.2, -r * 0.55, r * 0.4, r * 1.25);
    ctx.fillRect(r * 0.3, -r * 0.2, r * 0.4, r * 0.9);
  } else if (key === 'games') {
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.68, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(-r * 0.22, -r * 0.2, r * 0.13, 0, Math.PI * 2);
    ctx.arc(r * 0.22, r * 0.2, r * 0.13, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.82);
    ctx.lineTo(r * 0.26, -r * 0.22);
    ctx.lineTo(r * 0.82, 0);
    ctx.lineTo(r * 0.26, r * 0.22);
    ctx.lineTo(0, r * 0.82);
    ctx.lineTo(-r * 0.26, r * 0.22);
    ctx.lineTo(-r * 0.82, 0);
    ctx.lineTo(-r * 0.26, -r * 0.22);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

