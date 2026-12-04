import React from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { GameState } from '../data/types';
import { playerExpToNext } from '../engine/store';
import { ClassicCoinIcon, ClassicIngotIcon, HornIcon } from './ClassicHomeIcons';

interface TopBarProps {
  state: GameState;
  onToggleMute: () => void;
  onOpenFeed?: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({ state, onToggleMute, onOpenFeed }) => {
  const nextExp = Math.max(1, playerExpToNext(state.playerLevel));
  const expPct = Math.min(100, Math.round((state.playerExp / nextExp) * 100));
  const vipLevel = Math.min(18, Math.max(1, Math.floor(state.totalPulls / 5) + 1));
  const staminaPct = Math.min(100, Math.round((state.stamina / Math.max(1, state.maxStamina)) * 100));
  const energyPct = Math.min(100, Math.round((state.energy / Math.max(1, state.maxEnergy)) * 100));

  return (
    <header
      style={{
        display: 'flex',
        flexDirection: 'column',
        zIndex: 25,
        flexShrink: 0,
        boxShadow: '0 3px 10px rgba(0, 0, 0, 0.5)',
      }}
    >
      {/* Row 1: Dark Wood Announcement Strip */}
      <div
        style={{
          height: 22,
          background: 'linear-gradient(180deg, #52341d 0%, #2a180b 100%)',
          borderBottom: '1px solid #d4a656',
          padding: '0 6px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 6,
        }}
      >
        <button
          onClick={onOpenFeed}
          style={{
            flex: 1,
            minWidth: 0,
            background: 'transparent',
            border: 'none',
            padding: 0,
            display: 'flex',
            alignItems: 'center',
            gap: 5,
            cursor: onOpenFeed ? 'pointer' : 'default',
            textAlign: 'left',
          }}
        >
          <HornIcon size={16} />
          <span
            style={{
              fontSize: 10.5,
              fontWeight: 700,
              color: '#fef3c7',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              textShadow: '0 1px 2px #000',
            }}
          >
            {state.warFeed[0]?.text ?? '欢迎来到忍界大人，五大忍村激战正酣！'}
          </span>
        </button>

        <button
          onClick={onToggleMute}
          aria-label="切换音效"
          style={{
            background: 'rgba(0,0,0,0.35)',
            border: '1px solid rgba(212, 166, 86, 0.5)',
            borderRadius: 4,
            width: 20,
            height: 17,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: state.muted ? '#94a3b8' : '#fde047',
            cursor: 'pointer',
            flexShrink: 0,
            padding: 0,
          }}
        >
          {state.muted ? <VolumeX size={11} /> : <Volume2 size={11} />}
        </button>
      </div>

      {/* Row 2: Antique Parchment Status Bar */}
      <div
        style={{
          background: 'linear-gradient(180deg, #eedcb8 0%, #dfc08c 55%, #cca467 100%)',
          borderBottom: '2px solid #432610',
          padding: '4px 5px 5px',
          display: 'flex',
          alignItems: 'center',
          gap: 4,
        }}
      >
        {/* Left: Rank Chevron + Level Crest */}
        <div
          style={{
            position: 'relative',
            display: 'flex',
            alignItems: 'center',
            gap: 2,
            flexShrink: 0,
          }}
        >
          {/* Red-gold rank chevron tag */}
          <div
            style={{
              width: 15,
              height: 24,
              background: 'linear-gradient(180deg, #dc2626 0%, #7f1d1d 100%)',
              border: '1.5px solid #fbbf24',
              borderRadius: 3,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 2px 4px rgba(0,0,0,0.45)',
            }}
          >
            <span style={{ color: '#fef08a', fontSize: 9, fontWeight: 900, lineHeight: 1 }}>▲</span>
          </div>

          {/* Circular Jade/Gold Level Medallion with Red Ribbon Base */}
          <div style={{ position: 'relative', width: 34, height: 36, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div
              style={{
                position: 'absolute',
                bottom: 0,
                left: 1,
                right: 1,
                height: 11,
                background: 'linear-gradient(180deg, #7f1d1d, #450a0a)',
                borderRadius: 4,
                border: '1px solid #d97706',
              }}
            />
            <div
              style={{
                position: 'relative',
                width: 30,
                height: 30,
                borderRadius: '50%',
                background: 'radial-gradient(circle at 35% 30%, #78350f, #3b1c0a)',
                border: '2px solid #eab308',
                boxShadow: 'inset 0 1px 3px rgba(255,255,255,0.28), 0 2px 4px rgba(0,0,0,0.55)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <span className="outline-white" style={{ fontSize: 11.5, fontWeight: 900, fontVariantNumeric: 'tabular-nums' }}>
                {state.playerLevel}
              </span>
            </div>
          </div>
        </div>

        {/* Center-Left: Player Name + VIP + EXP Bar */}
        <div style={{ flex: 1.35, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 3 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 3, minWidth: 0 }}>
            <div
              style={{
                flex: 1,
                minWidth: 0,
                background: 'linear-gradient(180deg, #52331b, #361e0e)',
                border: '1px solid #a17945',
                borderRadius: 5,
                padding: '1px 5px',
                fontSize: 10.5,
                fontWeight: 800,
                color: '#fffbeb',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
                boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.55)',
              }}
            >
              {state.playerName}
            </div>
            <div
              style={{
                background: 'linear-gradient(180deg, #f97316 0%, #b91c1c 100%)',
                border: '1px solid #fef08a',
                borderRadius: 4,
                padding: '1px 4px',
                fontSize: 9.5,
                fontWeight: 900,
                color: '#fef08a',
                fontStyle: 'italic',
                textShadow: '0 1px 1px #000',
                flexShrink: 0,
                lineHeight: 1.15,
              }}
            >
              VIP{vipLevel}
            </div>
          </div>

          {/* Cyan-Blue EXP Bar */}
          <div
            style={{
              position: 'relative',
              height: 14,
              background: '#2a180d',
              border: '1px solid #6b4220',
              borderRadius: 7,
              overflow: 'hidden',
              boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.75)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <div
              style={{
                position: 'absolute',
                left: 0,
                top: 0,
                bottom: 0,
                width: `${Math.max(8, expPct)}%`,
                background: 'linear-gradient(180deg, #7dd3fc 0%, #0ea5e9 55%, #0369a1 100%)',
                transition: 'width 0.3s ease',
              }}
            />
            <span
              className="outline-white"
              style={{ position: 'relative', zIndex: 1, fontSize: 9.5, fontWeight: 900, fontVariantNumeric: 'tabular-nums' }}
            >
              {state.playerExp}/{nextExp}
            </span>
          </div>
        </div>

        {/* Center-Right: Stamina (体) & Energy (斗) */}
        <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 3 }}>
          {/* 体 Bar */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <div style={kanjiBadgeStyle}>体</div>
            <div style={resourceBarTrackStyle}>
              <div
                style={{
                  position: 'absolute',
                  left: 0,
                  top: 0,
                  bottom: 0,
                  width: `${staminaPct}%`,
                  background: 'linear-gradient(180deg, #f87171 0%, #dc2626 60%, #991b1b 100%)',
                }}
              />
              <span
                className="outline-white"
                style={{ position: 'relative', zIndex: 1, fontSize: 9.5, fontWeight: 900, fontVariantNumeric: 'tabular-nums' }}
              >
                {state.stamina}/{state.maxStamina}
              </span>
            </div>
          </div>

          {/* 斗 Bar */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <div style={kanjiBadgeStyle}>斗</div>
            <div style={resourceBarTrackStyle}>
              <div
                style={{
                  position: 'absolute',
                  left: 0,
                  top: 0,
                  bottom: 0,
                  width: `${energyPct}%`,
                  background: 'linear-gradient(90deg, #dc2626 0%, #ea580c 60%, #16a34a 100%)',
                }}
              />
              <span
                className="outline-white"
                style={{ position: 'relative', zIndex: 1, fontSize: 9.5, fontWeight: 900, fontVariantNumeric: 'tabular-nums' }}
              >
                {state.energy}/{state.maxEnergy}
              </span>
            </div>
          </div>
        </div>

        {/* Far Right: Yuanbao & Silver Currency Pills */}
        <div style={{ width: 74, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 3 }}>
          <div style={currencyPillStyle}>
            <ClassicIngotIcon size={15} />
            <span
              className="outline-white"
              style={{
                fontSize: 10,
                fontWeight: 900,
                fontVariantNumeric: 'tabular-nums',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {state.yuanbao >= 1000000 ? formatCompact(state.yuanbao) : state.yuanbao.toLocaleString()}
            </span>
          </div>
          <div style={currencyPillStyle}>
            <ClassicCoinIcon size={15} />
            <span
              className="outline-white"
              style={{
                fontSize: 10,
                fontWeight: 900,
                fontVariantNumeric: 'tabular-nums',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {formatCompact(state.silver)}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
};

const kanjiBadgeStyle: React.CSSProperties = {
  width: 15,
  height: 15,
  borderRadius: 3,
  background: 'linear-gradient(180deg, #fde047, #b45309)',
  border: '1px solid #451a03',
  color: '#3b0707',
  fontSize: 9.5,
  fontWeight: 900,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  flexShrink: 0,
  boxShadow: '0 1px 2px rgba(0,0,0,0.45)',
};

const resourceBarTrackStyle: React.CSSProperties = {
  position: 'relative',
  flex: 1,
  minWidth: 0,
  height: 14,
  background: '#2a180d',
  border: '1px solid #6b4220',
  borderRadius: 4,
  overflow: 'hidden',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.75)',
};

const currencyPillStyle: React.CSSProperties = {
  height: 16,
  background: 'linear-gradient(180deg, #4b2d17, #2b180a)',
  border: '1px solid #966c33',
  borderRadius: 8,
  padding: '0 5px 0 2px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 2,
  boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.65)',
};

export function formatCompact(n: number): string {
  if (n >= 100000) return `${(n / 10000).toFixed(1)}万`;
  return n.toLocaleString();
}
