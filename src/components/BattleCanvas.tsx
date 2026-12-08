import React, { useEffect, useRef, useState } from 'react';
import { FastForward, SkipForward, Star } from 'lucide-react';
import { BattleEvent, BattleResult, VfxStyle } from '../data/types';
import { sound } from '../engine/sound';

interface BattleCanvasProps {
  title: string;
  result: BattleResult;
  lootSummary: string[];
  onClose: () => void;
}

interface FloatingPopup {
  id: number;
  x: number;
  y: number;
  text: string;
  color: string;
  scale: number;
  life: number;
  maxLife: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  color: string;
  life: number;
  maxLife: number;
}

const ELEMENT_COLORS: Record<string, string> = {
  fire: '#fb923c',
  wind: '#4ade80',
  lightning: '#facc15',
  earth: '#d97706',
  water: '#38bdf8',
};

export const BattleCanvas: React.FC<BattleCanvasProps> = ({
  title,
  result,
  lootSummary,
  onClose,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [speed, setSpeed] = useState<1 | 2>(1);
  const speedRef = useRef<1 | 2>(1);
  const [finished, setFinished] = useState(false);
  const [logLine, setLogLine] = useState('双方列阵就绪，战斗一触即发！');

  const skipRef = useRef(false);

  useEffect(() => {
    speedRef.current = speed;
  }, [speed]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 390;
    const H = 470;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const bgImg = new Image();
    bgImg.src = './assets/bg/battle_arena.jpg';

    const portraitMap = new Map<string, HTMLImageElement>();
    for (const c of [...result.playerInitialTeam, ...result.enemyInitialTeam]) {
      if (!portraitMap.has(c.portrait)) {
        const img = new Image();
        img.src = c.portrait;
        portraitMap.set(c.portrait, img);
      }
    }

    let eventIdx = 0;
    let stepTimer = 0;
    let tick = 0;
    let shake = 0;
    let playerOffsetY = 0;
    let enemyOffsetY = 0;
    let cutInTimer = 0;
    let cutInActor = '';
    let cutInSkill = '';
    let cutInColor = '#f59e0b';
    let cutInSide: 'player' | 'enemy' = 'player';

    let currentEvent: BattleEvent | null = result.events[0] ?? null;
    const popups: FloatingPopup[] = [];
    const particles: Particle[] = [];
    let popupId = 1;

    const spawnBurst = (x: number, y: number, color: string, vfx?: VfxStyle) => {
      const count = vfx ? 36 : 16;
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
        const spd = (vfx ? 2.8 : 1.8) + Math.random() * 3.8;
        particles.push({
          x,
          y,
          vx: Math.cos(angle) * spd,
          vy: Math.sin(angle) * spd,
          r: (vfx ? 3.8 : 2.6) + Math.random() * 4.2,
          color,
          life: 0,
          maxLife: 26 + Math.random() * 14,
        });
      }
    };

    const handleEventTrigger = (ev: BattleEvent) => {
      currentEvent = ev;
      setLogLine(ev.message);

      if (ev.type === 'jutsu_cutin') {
        sound.playJutsu();
        cutInTimer = 34;
        cutInActor = ev.actorName ?? '';
        cutInSkill = ev.skillName ?? '';
        cutInColor = ev.vfxColor ?? '#f59e0b';
        cutInSide = ev.side === 'enemy' ? 'enemy' : 'player';
        shake = 6;
      } else if (ev.type === 'clash' || ev.type === 'damage') {
        sound.playSlash();
        const isPlayerAtk = ev.side === 'player';
        if (isPlayerAtk) playerOffsetY = -28;
        else enemyOffsetY = 28;
        shake = ev.isCrit || ev.type === 'damage' ? 10 : 4;

        const targetX = W / 2;
        const targetY = isPlayerAtk ? 142 : 326;
        spawnBurst(targetX, targetY, ev.vfxColor ?? (ev.isCrit ? '#facc15' : '#ef4444'), ev.vfx);

        const tag =
          ev.elementCounter === 'advantage'
            ? '克制 '
            : ev.elementCounter === 'disadvantage'
              ? '抵抗 '
              : '';
        popups.push({
          id: popupId++,
          x: targetX + (Math.random() * 32 - 16),
          y: targetY - 12,
          text: `${tag}${ev.isCrit ? '暴击 ' : ''}-${ev.value ?? 0}`,
          color: ev.isCrit ? '#fde047' : '#fb7185',
          scale: ev.isCrit ? 1.28 : 1.0,
          life: 0,
          maxLife: 42,
        });
      } else if (ev.type === 'heal') {
        const healY = ev.side === 'player' ? 326 : 142;
        spawnBurst(W / 2, healY, '#22c55e');
        popups.push({
          id: popupId++,
          x: W / 2,
          y: healY - 18,
          text: `+${ev.value ?? 0}`,
          color: '#4ade80',
          scale: 1.1,
          life: 0,
          maxLife: 40,
        });
      } else if (ev.type === 'buff') {
        const buffY = ev.side === 'player' ? 326 : 142;
        popups.push({
          id: popupId++,
          x: W / 2,
          y: buffY - 20,
          text: `攻+${ev.value ?? 0}%`,
          color: '#fbbf24',
          scale: 1.05,
          life: 0,
          maxLife: 38,
        });
      } else if (ev.type === 'victory') {
        sound.playVictory();
        setFinished(true);
      } else if (ev.type === 'defeat') {
        setFinished(true);
      }
    };

    if (currentEvent) handleEventTrigger(currentEvent);

    let rafId = 0;

    const drawCard = (
      x: number,
      y: number,
      w: number,
      h: number,
      combatant: BattleResult['playerInitialTeam'][number],
      hp: number,
      maxHp: number,
      isEnemy: boolean
    ) => {
      ctx.save();
      const borderColor =
        combatant.rarity === 5 ? '#f59e0b' : combatant.rarity === 4 ? '#a855f7' : '#38bdf8';
      const elemColor = ELEMENT_COLORS[combatant.element] ?? '#f59e0b';

      // Pulsing chakra aura ring behind active fighter
      const pulse = 0.5 + 0.5 * Math.sin(tick * 0.08 + (isEnemy ? 2 : 0));
      ctx.strokeStyle = elemColor;
      ctx.globalAlpha = 0.2 + pulse * 0.25;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(x, y, w * 0.64, h * 0.56, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;

      ctx.shadowColor = isEnemy ? 'rgba(239, 68, 68, 0.55)' : 'rgba(245, 158, 11, 0.55)';
      ctx.shadowBlur = 18;
      ctx.fillStyle = '#191426';
      ctx.beginPath();
      ctx.roundRect(x - w / 2, y - h / 2, w, h, 10);
      ctx.fill();
      ctx.shadowBlur = 0;

      ctx.save();
      ctx.beginPath();
      ctx.roundRect(x - w / 2 + 2, y - h / 2 + 2, w - 4, h - 4, 8);
      ctx.clip();

      const img = portraitMap.get(combatant.portrait);
      if (img && img.complete && img.naturalWidth > 0) {
        ctx.drawImage(img, x - w / 2 + 2, y - h / 2 + 2, w - 4, h - 4);
      } else {
        const g = ctx.createLinearGradient(x, y - h / 2, x, y + h / 2);
        g.addColorStop(0, '#2e1a47');
        g.addColorStop(1, '#0d0b16');
        ctx.fillStyle = g;
        ctx.fillRect(x - w / 2, y - h / 2, w, h);
        ctx.fillStyle = elemColor;
        ctx.font = 'bold 30px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(combatant.name.slice(0, 1), x, y + 8);
      }

      const grad = ctx.createLinearGradient(x, y + h / 2 - 44, x, y + h / 2);
      grad.addColorStop(0, 'rgba(0,0,0,0)');
      grad.addColorStop(1, 'rgba(6,5,12,0.94)');
      ctx.fillStyle = grad;
      ctx.fillRect(x - w / 2, y + h / 2 - 44, w, 44);
      ctx.restore();

      // Ornate double-border frame
      ctx.strokeStyle = borderColor;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.roundRect(x - w / 2, y - h / 2, w, h, 10);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(254, 240, 138, 0.45)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(x - w / 2 + 3, y - h / 2 + 3, w - 6, h - 6, 8);
      ctx.stroke();

      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(combatant.name.split('·')[0], x, y + h / 2 - 18);

      ctx.fillStyle = '#fbbf24';
      ctx.font = 'bold 10px sans-serif';
      const reinTag = combatant.reincarnation > 0 ? ` 转+${combatant.reincarnation}` : '';
      ctx.fillText(`Lv.${combatant.level}${reinTag}`, x, y + h / 2 - 6);

      const barW = w + 18;
      const barH = 8;
      const barX = x - barW / 2;
      const barY = isEnemy ? y - h / 2 - 15 : y + h / 2 + 8;
      const pct = Math.max(0, Math.min(1, hp / Math.max(1, maxHp)));

      ctx.fillStyle = 'rgba(0,0,0,0.8)';
      ctx.beginPath();
      ctx.roundRect(barX, barY, barW, barH, 4);
      ctx.fill();

      ctx.fillStyle = isEnemy ? '#ef4444' : '#22c55e';
      if (pct > 0) {
        ctx.beginPath();
        ctx.roundRect(barX, barY, barW * pct, barH, 4);
        ctx.fill();
      }
      ctx.strokeStyle = 'rgba(255,255,255,0.28)';
      ctx.lineWidth = 1;
      ctx.strokeRect(barX, barY, barW, barH);

      ctx.restore();
    };

    const drawBench = (
      team: BattleResult['playerInitialTeam'],
      activeIdx: number,
      aliveCount: number,
      y: number
    ) => {
      const slotW = 30;
      const gap = 7;
      const totalW = team.length * slotW + (team.length - 1) * gap;
      const startX = (W - totalW) / 2 + slotW / 2;
      team.forEach((c, i) => {
        const cx = startX + i * (slotW + gap);
        const isKo = i < activeIdx || i >= activeIdx + aliveCount;
        ctx.save();
        ctx.fillStyle = i === activeIdx ? '#d97706' : isKo ? '#1f2937' : '#312e4a';
        ctx.strokeStyle = i === activeIdx ? '#fef08a' : 'rgba(255,255,255,0.28)';
        ctx.lineWidth = i === activeIdx ? 2 : 1;
        ctx.beginPath();
        ctx.roundRect(cx - slotW / 2, y - 10, slotW, 20, 5);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = isKo ? '#64748b' : '#ffffff';
        ctx.font = 'bold 10px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(isKo ? '阵亡' : c.name.slice(0, 1), cx, y + 4);
        ctx.restore();
      });
    };

    const frame = () => {
      tick++;
      if (skipRef.current && eventIdx < result.events.length - 1) {
        eventIdx = result.events.length - 1;
        handleEventTrigger(result.events[eventIdx]);
      } else if (eventIdx < result.events.length - 1) {
        stepTimer += speedRef.current;
        const threshold = currentEvent?.type === 'jutsu_cutin' ? 28 : 32;
        if (stepTimer >= threshold) {
          stepTimer = 0;
          eventIdx++;
          handleEventTrigger(result.events[eventIdx]);
        }
      }

      playerOffsetY *= 0.82;
      enemyOffsetY *= 0.82;
      shake *= 0.82;
      if (cutInTimer > 0) cutInTimer--;

      ctx.save();
      if (shake > 0.3) {
        ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
      }

      ctx.fillStyle = '#0b0a12';
      ctx.fillRect(0, 0, W, H);
      if (bgImg.complete && bgImg.naturalWidth > 0) {
        ctx.drawImage(bgImg, 0, 0, W, H);
        ctx.fillStyle = 'rgba(8, 6, 14, 0.44)';
        ctx.fillRect(0, 0, W, H);
      }

      ctx.strokeStyle = 'rgba(245, 158, 11, 0.28)';
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.moveTo(24, H / 2);
      ctx.lineTo(W - 24, H / 2);
      ctx.stroke();
      ctx.setLineDash([]);

      const ev = currentEvent;
      if (ev) {
        const eActive = result.enemyInitialTeam[ev.enemyActiveIdx] ?? result.enemyInitialTeam[0];
        const pActive = result.playerInitialTeam[ev.playerActiveIdx] ?? result.playerInitialTeam[0];

        drawBench(result.enemyInitialTeam, ev.enemyActiveIdx, ev.enemyAlive, 24);
        if (eActive) {
          drawCard(W / 2, 138 + enemyOffsetY, 108, 142, eActive, ev.enemyHp, ev.enemyMaxHp, true);
        }

        if (pActive) {
          drawCard(W / 2, 330 + playerOffsetY, 108, 142, pActive, ev.playerHp, ev.playerMaxHp, false);
        }
        drawBench(result.playerInitialTeam, ev.playerActiveIdx, ev.playerAlive, H - 22);
      }

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.life++;
        const alpha = Math.max(0, 1 - p.life / p.maxLife);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * alpha, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
        if (p.life >= p.maxLife) particles.splice(i, 1);
      }

      if (cutInTimer > 0) {
        const alpha = Math.min(1, cutInTimer / 8);
        ctx.save();
        ctx.globalAlpha = alpha;
        const barY = H / 2 - 36;
        const grad = ctx.createLinearGradient(0, barY, W, barY);
        grad.addColorStop(0, 'rgba(0,0,0,0.94)');
        grad.addColorStop(0.5, cutInColor);
        grad.addColorStop(1, 'rgba(0,0,0,0.94)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, barY, W, 72);

        // Diagonal anime speed lines
        ctx.strokeStyle = 'rgba(255,255,255,0.22)';
        ctx.lineWidth = 2;
        for (let sx = -40; sx < W + 40; sx += 28) {
          ctx.beginPath();
          ctx.moveTo(sx, barY);
          ctx.lineTo(sx - 24, barY + 72);
          ctx.stroke();
        }

        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(0, barY);
        ctx.lineTo(W, barY);
        ctx.moveTo(0, barY + 72);
        ctx.lineTo(W, barY + 72);
        ctx.stroke();

        ctx.fillStyle = '#fff';
        ctx.font = 'bold 12px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(cutInSide === 'player' ? `【我方奥义】${cutInActor}` : `【敌方奥义】${cutInActor}`, W / 2, barY + 24);
        ctx.fillStyle = '#fef08a';
        ctx.font = '900 22px sans-serif';
        ctx.fillText(cutInSkill, W / 2, barY + 54);
        ctx.restore();
      }

      for (let i = popups.length - 1; i >= 0; i--) {
        const pop = popups[i];
        pop.y -= 0.75;
        pop.life++;
        const alpha = Math.max(0, 1 - pop.life / pop.maxLife);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.font = `900 ${Math.round(17 * pop.scale)}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.lineWidth = 3.5;
        ctx.strokeStyle = '#000';
        ctx.strokeText(pop.text, pop.x, pop.y);
        ctx.fillStyle = pop.color;
        ctx.fillText(pop.text, pop.x, pop.y);
        ctx.restore();
        if (pop.life >= pop.maxLife) popups.splice(i, 1);
      }

      ctx.restore();
      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafId);
  }, [result]);

  return (
    <div className="modal-backdrop" style={{ padding: 8 }}>
      <div
        className="modal-sheet"
        style={{
          padding: 10,
          maxHeight: '95%',
          display: 'flex',
          flexDirection: 'column',
          gap: 8,
          position: 'relative',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ fontSize: 13, fontWeight: 900, color: '#fef3c7' }}>{title}</div>
          <div style={{ display: 'flex', gap: 6 }}>
            <button
              className="btn-ghost"
              style={{ padding: '4px 8px', fontSize: 11 }}
              onClick={() => setSpeed((s) => (s === 1 ? 2 : 1))}
            >
              <FastForward size={12} /> {speed}x
            </button>
            {!finished && (
              <button
                className="btn-ghost"
                style={{ padding: '4px 8px', fontSize: 11 }}
                onClick={() => {
                  skipRef.current = true;
                }}
              >
                <SkipForward size={12} /> 跳过
              </button>
            )}
          </div>
        </div>

        <canvas
          ref={canvasRef}
          style={{
            width: '100%',
            height: 'auto',
            aspectRatio: '390 / 470',
            borderRadius: 12,
            border: '1.5px solid rgba(245, 158, 11, 0.45)',
            display: 'block',
          }}
        />

        <div
          style={{
            background: 'rgba(0,0,0,0.52)',
            border: '1px solid rgba(255,255,255,0.1)',
            borderRadius: 8,
            padding: '6px 9px',
            fontSize: 12,
            color: '#e2e8f0',
            minHeight: 34,
            display: 'flex',
            alignItems: 'center',
          }}
        >
          {logLine}
        </div>

        {finished && (
          <div
            className="panel-card-gold"
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 8,
              textAlign: 'center',
            }}
          >
            <div
              style={{
                fontSize: 18,
                fontWeight: 900,
                color: result.victory ? '#fbbf24' : '#f87171',
              }}
            >
              {result.victory ? '凯旋大捷' : '战败撤退'}
            </div>
            {result.victory && (
              <div style={{ display: 'flex', gap: 6 }}>
                {[1, 2, 3].map((s) => (
                  <Star
                    key={s}
                    size={22}
                    fill={s <= result.stars ? '#fbbf24' : 'transparent'}
                    color={s <= result.stars ? '#fbbf24' : '#475569'}
                  />
                ))}
              </div>
            )}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, justifyContent: 'center' }}>
              {lootSummary.map((item, idx) => (
                <span
                  key={idx}
                  style={{
                    fontSize: 11,
                    background: 'rgba(245,158,11,0.18)',
                    border: '1px solid rgba(245,158,11,0.4)',
                    color: '#fde68a',
                    padding: '3px 8px',
                    borderRadius: 99,
                  }}
                >
                  {item}
                </span>
              ))}
            </div>
            <button className="btn-gold" style={{ width: '100%' }} onClick={onClose}>
              确认战果
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
