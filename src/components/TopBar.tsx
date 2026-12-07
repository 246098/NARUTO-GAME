import React from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { GameState } from '../data/types';
import { playerExpToNext } from '../engine/store';
import { ClassicCoinIcon, ClassicIngotIcon, HornIcon } from './ClassicHomeIcons';

interface TopBarProps {
  state: GameState;
  isHome?: boolean;
  onToggleMute: () => void;
  onOpenFeed?: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  state,
  isHome = false,
  onToggleMute,
  onOpenFeed,
}) => {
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
        boxShadow: isHome ? 'none' : '0 3px 10px rgba(0, 0, 0, 0.5)',
      }}
    >
      {/* Row 1: Dark Wood Announcement Strip (Hidden on Home for 1:1 classic layout) */}
      {!isHome && (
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
      )}

      {/* Row 2: Unified Antique Parchment Status Bar */}
      <div
        style={{
          background: isHome
            ? 'linear-gradient(180deg, #e7d1ae 0%, #d5b689 65%, #cda97b 100%)'
            : 'linear-gradient(180deg, #eedcb8 0%, #dfc08c 55%, #cca467 100%)',
          borderBottom: isHome ? 'none' : '2px solid #432610',
          padding: isHome ? '4px 6px 2px' : '4px 5px 5px',
          display: 'flex',
          alignItems: 'center',
          gap: 5,
        }}
      >
        {/* Column 1: Pointed Crimson/Gold Upward Chevron + Ornate Level Medallion */}
        <div
          style={{
            position: 'relative',
            display: 'flex',
            alignItems: 'center',
            flexShrink: 0,
            width: 56,
            height: 40,
          }}
        >
          {/* Pointed crimson/gold upward chevron tag */}
          <svg
            width="20"
            height="30"
            viewBox="0 0 20 30"
            fill="none"
            style={{ position: 'relative', zIndex: 2, marginRight: -7, flexShrink: 0 }}
          >
            <path
              d="M10 1.5L18.5 9V25.5L10 28.5L1.5 25.5V9L10 1.5Z"
              fill="url(#chevRed)"
              stroke="#fbbf24"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <path d="M10 7L14.5 14H11.8V21H8.2V14H5.5L10 7Z" fill="#fef08a" stroke="#450a0a" strokeWidth="0.8" />
            <defs>
              <linearGradient id="chevRed" x1="10" y1="2" x2="10" y2="28" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#dc2626" />
                <stop offset="100%" stopColor="#5b0f0f" />
              </linearGradient>
            </defs>
          </svg>

          {/* Ornate Level Shield/Circle with White Scroll Flourish Base */}
          <div
            style={{
              position: 'relative',
              width: 40,
              height: 38,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {/* White scroll/cloud lower flourish */}
            <svg
              width="42"
              height="16"
              viewBox="0 0 42 16"
              fill="none"
              style={{ position: 'absolute', bottom: -1, left: -1, zIndex: 3, pointerEvents: 'none' }}
            >
              <path
                d="M4 4C8 10 15 13 21 13C27 13 34 10 38 4C37 9 32 15 21 15C10 15 5 9 4 4Z"
                fill="#fffaf0"
                stroke="#3b1e08"
                strokeWidth="1.2"
              />
              <path d="M9 9.5C13 12 29 12 33 9.5" stroke="#d97706" strokeWidth="1.1" strokeLinecap="round" />
            </svg>
            {/* Dark-rimmed ornate circular badge */}
            <div
              style={{
                position: 'relative',
                zIndex: 2,
                width: 34,
                height: 34,
                borderRadius: '50%',
                background: 'radial-gradient(circle at 38% 30%, #6b4324 0%, #3d210f 75%, #221006 100%)',
                border: '2.5px solid #eab308',
                boxShadow:
                  '0 0 0 1px #2e1506, inset 0 1px 3px rgba(255,255,255,0.3), 0 2px 5px rgba(0,0,0,0.55)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <span
                className="outline-white"
                style={{
                  fontSize: 13,
                  fontWeight: 900,
                  fontVariantNumeric: 'tabular-nums',
                  lineHeight: 1,
                }}
              >
                {state.playerLevel}
              </span>
            </div>
          </div>
        </div>

        {/* Column 2: Player Name + VIP + Glossy Cyan EXP Bar */}
        <div style={{ flex: 1.32, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 3 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 2, minWidth: 0 }}>
            <div
              style={{
                flex: 1,
                minWidth: 0,
                background: 'linear-gradient(180deg, #52331c 0%, #361e0e 100%)',
                border: '1px solid #966d3b',
                borderRadius: 4,
                padding: '1px 5px',
                fontSize: 11,
                fontWeight: 800,
                color: '#fffbeb',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
                boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.65)',
                lineHeight: 1.2,
              }}
            >
              {state.playerName}
            </div>
            <div
              style={{
                background: 'linear-gradient(180deg, #fb923c 0%, #dc2626 60%, #991b1b 100%)',
                border: '1px solid #fef08a',
                borderRadius: 4,
                padding: '1px 4px',
                fontSize: 10,
                fontWeight: 900,
                color: '#fef08a',
                fontStyle: 'italic',
                textShadow: '-1px -1px 0 #450a0a, 1px 1px 0 #450a0a',
                flexShrink: 0,
                lineHeight: 1.15,
                boxShadow: '0 1px 3px rgba(0,0,0,0.45)',
              }}
            >
              VIP{vipLevel}
            </div>
          </div>

          {/* Cyan-Blue EXP Bar with crimson/gold rim */}
          <div
            style={{
              position: 'relative',
              height: 15,
              background: '#2a160c',
              border: '1.5px solid #8b3a1d',
              borderRadius: 7,
              overflow: 'hidden',
              boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.8), 0 1px 0 rgba(255,255,255,0.25)',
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
                width: `${Math.max(12, expPct)}%`,
                background: 'linear-gradient(180deg, #93e2ff 0%, #1cb0f6 48%, #0277bd 100%)',
                transition: 'width 0.3s ease',
              }}
            />
            <span
              className="outline-white"
              style={{
                position: 'relative',
                zIndex: 1,
                fontSize: 10,
                fontWeight: 900,
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              {state.playerExp}/{nextExp}
            </span>
          </div>
        </div>

        {/* Column 3: Stamina (体) & Energy (斗) */}
        <div style={{ flex: 1.04, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 3 }}>
          {/* 体 Bar (Bright red fill) */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <div style={kanjiBadgeStyle}>体</div>
            <div style={staminaTrackStyle}>
              <div
                style={{
                  position: 'absolute',
                  left: 0,
                  top: 0,
                  bottom: 0,
                  width: `${staminaPct}%`,
                  background: 'linear-gradient(180deg, #fb7185 0%, #dc2626 55%, #991b1b 100%)',
                }}
              />
              <span
                className="outline-white"
                style={{
                  position: 'relative',
                  zIndex: 1,
                  fontSize: 10,
                  fontWeight: 900,
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                {state.stamina}/{state.maxStamina}
              </span>
            </div>
          </div>

          {/* 斗 Bar (Red fill over dark olive-green track) */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <div style={kanjiBadgeStyle}>斗</div>
            <div style={energyTrackStyle}>
              <div
                style={{
                  position: 'absolute',
                  left: 0,
                  top: 0,
                  bottom: 0,
                  width: `${energyPct}%`,
                  background: 'linear-gradient(180deg, #ef4444 0%, #b91c1c 65%, #7f1d1d 100%)',
                }}
              />
              <span
                className="outline-white"
                style={{
                  position: 'relative',
                  zIndex: 1,
                  fontSize: 10,
                  fontWeight: 900,
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                {state.energy}/{state.maxEnergy}
              </span>
            </div>
          </div>
        </div>

        {/* Column 4: Yuanbao & Silver Currency Pills (icon left, dark recessed pill right) */}
        <div style={{ width: 84, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 3 }}>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <div style={{ position: 'relative', zIndex: 2, marginRight: -6, flexShrink: 0 }}>
              <ClassicIngotIcon size={19} />
            </div>
            <div style={ingotPillStyle}>
              <span
                className="outline-white"
                style={{
                  fontSize: 10.5,
                  fontWeight: 900,
                  fontVariantNumeric: 'tabular-nums',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {state.yuanbao >= 10000000 ? formatCompact(state.yuanbao) : state.yuanbao.toLocaleString()}
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center' }}>
            <div style={{ position: 'relative', zIndex: 2, marginRight: -6, flexShrink: 0 }}>
              <ClassicCoinIcon size={18} />
            </div>
            <div style={coinPillStyle}>
              <span
                className="outline-white"
                style={{
                  fontSize: 10.5,
                  fontWeight: 900,
                  fontVariantNumeric: 'tabular-nums',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {state.silver >= 10000000 ? formatCompact(state.silver) : state.silver.toLocaleString()}
              </span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

const kanjiBadgeStyle: React.CSSProperties = {
  width: 16,
  height: 16,
  borderRadius: 3,
  background: 'linear-gradient(180deg, #8b3b1f 0%, #561f0d 100%)',
  border: '1.3px solid #facc15',
  color: '#fef08a',
  fontSize: 10,
  fontWeight: 900,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  flexShrink: 0,
  textShadow: '0 1px 1px #000',
  boxShadow: '0 1px 2px rgba(0,0,0,0.45)',
};

const staminaTrackStyle: React.CSSProperties = {
  position: 'relative',
  flex: 1,
  minWidth: 0,
  height: 15,
  background: '#2a180d',
  border: '1.2px solid #5c3a1e',
  borderRadius: 4,
  overflow: 'hidden',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.75)',
};

const energyTrackStyle: React.CSSProperties = {
  position: 'relative',
  flex: 1,
  minWidth: 0,
  height: 15,
  background: '#27421d',
  border: '1.2px solid #5c3a1e',
  borderRadius: 4,
  overflow: 'hidden',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.75)',
};

const ingotPillStyle: React.CSSProperties = {
  flex: 1,
  minWidth: 0,
  height: 16,
  background: 'linear-gradient(180deg, #4b311c 0%, #2f1d0f 100%)',
  border: '1px solid #8f6737',
  borderRadius: 5,
  padding: '0 5px 0 8px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'flex-end',
  boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.7)',
};

const coinPillStyle: React.CSSProperties = {
  flex: 1,
  minWidth: 0,
  height: 16,
  background: 'linear-gradient(180deg, #354728 0%, #22301a 100%)',
  border: '1px solid #6b804a',
  borderRadius: 5,
  padding: '0 5px 0 8px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'flex-end',
  boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.7)',
};

export function formatCompact(n: number): string {
  if (n >= 100000) return `${(n / 10000).toFixed(1)}万`;
  return n.toLocaleString();
}
