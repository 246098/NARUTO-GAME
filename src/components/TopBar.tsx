import React from 'react';
import { Volume2, VolumeX, Shield } from 'lucide-react';
import { WAR_VILLAGES } from '../data/nationalWar';
import { GameState } from '../data/types';
import { getCurrentWarRank } from '../engine/stats';
import {
  ChakraEnergyIcon,
  GoldIngotIcon,
  RamenStaminaIcon,
  SilverCoinIcon,
  VillageCrestIcon,
} from './GameIcons';

interface TopBarProps {
  state: GameState;
  onToggleMute: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({ state, onToggleMute }) => {
  const rank = getCurrentWarRank(state.merit);
  const village = state.village ? WAR_VILLAGES[state.village] : null;
  const shieldActive = state.peaceShieldUntil > Date.now();

  return (
    <header
      style={{
        background: 'linear-gradient(180deg, #271833 0%, #161022 100%)',
        borderBottom: '1.5px solid rgba(245, 158, 11, 0.4)',
        padding: '8px 10px 7px',
        display: 'flex',
        flexDirection: 'column',
        gap: 6,
        zIndex: 20,
        boxShadow: '0 4px 16px rgba(0, 0, 0, 0.45)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 7, minWidth: 0 }}>
          <VillageCrestIcon village={state.village} size={32} />
          <div style={{ minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
              <span style={{ fontSize: 13, fontWeight: 900, color: '#fef3c7', textShadow: '0 1px 2px #000' }}>
                {state.playerName}
              </span>
              <span
                style={{
                  fontSize: 10,
                  padding: '1px 6px',
                  borderRadius: 99,
                  background: 'linear-gradient(135deg, rgba(245,158,11,0.35), rgba(217,119,6,0.25))',
                  border: '1px solid rgba(254,240,138,0.45)',
                  color: '#fde68a',
                  fontWeight: 800,
                }}
              >
                Lv.{state.playerLevel}
              </span>
            </div>
            <div style={{ fontSize: 10, color: '#cbd5e1', display: 'flex', alignItems: 'center', gap: 6 }}>
              <span>{village ? `${village.name} · ${rank.title}` : '未入村 · 自由忍者'}</span>
              {shieldActive && (
                <span style={{ color: '#4ade80', display: 'inline-flex', alignItems: 'center', gap: 2, fontWeight: 700 }}>
                  <Shield size={10} /> 免战中
                </span>
              )}
            </div>
          </div>
        </div>

        <button
          onClick={onToggleMute}
          aria-label="切换音效"
          style={{
            background: 'linear-gradient(180deg, rgba(255,255,255,0.1), rgba(255,255,255,0.03))',
            border: '1px solid rgba(245, 158, 11, 0.35)',
            borderRadius: 9,
            width: 32,
            height: 32,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: state.muted ? '#64748b' : '#fbbf24',
            cursor: 'pointer',
          }}
        >
          {state.muted ? <VolumeX size={15} /> : <Volume2 size={15} />}
        </button>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: 5,
          fontSize: 11,
          fontWeight: 800,
        }}
      >
        <div style={pillStyle}>
          <RamenStaminaIcon size={14} />
          <span>{state.stamina}/{state.maxStamina}</span>
        </div>
        <div style={pillStyle}>
          <ChakraEnergyIcon size={14} />
          <span>{state.energy}/{state.maxEnergy}</span>
        </div>
        <div style={pillStyle}>
          <SilverCoinIcon size={14} />
          <span>{formatCompact(state.silver)}</span>
        </div>
        <div style={pillStyle}>
          <GoldIngotIcon size={14} />
          <span>{state.yuanbao}</span>
        </div>
      </div>
    </header>
  );
};

const pillStyle: React.CSSProperties = {
  background: 'linear-gradient(180deg, rgba(10,8,16,0.72), rgba(24,18,34,0.8))',
  border: '1px solid rgba(245, 158, 11, 0.22)',
  borderRadius: 8,
  padding: '3px 5px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 4,
  color: '#fef3c7',
};

export function formatCompact(n: number): string {
  if (n >= 100000) return `${(n / 10000).toFixed(1)}万`;
  return n.toLocaleString();
}
