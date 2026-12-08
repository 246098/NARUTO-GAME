import React from 'react';
import { DOCK_BG_ASSETS } from '../data/homeAssets';
import {
  DockBagIcon,
  DockCampaignIcon,
  DockDuelIcon,
  DockHomeIcon,
  DockShopIcon,
  DockTeamIcon,
} from './ClassicHomeIcons';

export type NavTab = 'home' | 'lineup' | 'bag' | 'campaign' | 'treasure' | 'war' | 'shop';

interface BottomNavProps {
  active: NavTab;
  onChange: (tab: NavTab) => void;
  badges?: Partial<Record<NavTab, boolean>>;
}

const ITEMS: Array<{ id: NavTab; label: string; icon: React.ComponentType<{ size?: number }> }> = [
  { id: 'home', label: '首页', icon: DockHomeIcon },
  { id: 'lineup', label: '队伍', icon: DockTeamIcon },
  { id: 'bag', label: '背包', icon: DockBagIcon },
  { id: 'campaign', label: '历练', icon: DockCampaignIcon },
  { id: 'treasure', label: '切磋', icon: DockDuelIcon },
  { id: 'shop', label: '商城', icon: DockShopIcon },
];

export const BottomNav: React.FC<BottomNavProps> = ({ active, onChange, badges }) => {
  return (
    <nav
      className="classic-dock-bg"
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(6, 1fr)',
        alignItems: 'center',
        height: 70,
        padding: '0 4px',
        gap: 2,
        backgroundImage: `url(${DOCK_BG_ASSETS.bar})`,
        backgroundSize: '100% 100%',
        backgroundRepeat: 'no-repeat',
        zIndex: 25,
        flexShrink: 0,
      }}
    >
      {ITEMS.map((item) => {
        const Icon = item.icon;
        const isActive = active === item.id;
        return (
          <button
            key={item.id}
            onClick={() => onChange(item.id)}
            className={`home-pressable ${isActive ? 'dock-active-slot' : ''}`}
            style={{
              position: 'relative',
              height: '100%',
              background: 'transparent',
              border: 'none',
              padding: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
            }}
          >
            {isActive && (
              <img
                src={DOCK_BG_ASSETS.activeSlot}
                alt=""
                draggable={false}
                style={{
                  position: 'absolute',
                  top: '50%',
                  left: '50%',
                  width: 60,
                  height: 60,
                  transform: 'translate(-50%, -50%)',
                  objectFit: 'contain',
                  pointerEvents: 'none',
                  userSelect: 'none',
                  zIndex: 0,
                }}
              />
            )}
            <div
              style={{
                position: 'relative',
                zIndex: 1,
                marginTop: -6,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                pointerEvents: 'none',
              }}
            >
              <Icon size={54} />
            </div>
            <span
              className="dock-label-gold"
              style={{
                position: 'absolute',
                bottom: 3,
                left: 0,
                right: 0,
                textAlign: 'center',
                zIndex: 2,
                fontSize: 13.5,
                fontWeight: 900,
                lineHeight: 1.05,
                pointerEvents: 'none',
              }}
            >
              {item.label}
            </span>
            {badges?.[item.id] && (
              <span
                style={{
                  position: 'absolute',
                  top: 5,
                  right: 5,
                  width: 14,
                  height: 14,
                  borderRadius: '50%',
                  background: 'radial-gradient(circle at 32% 30%, #ff8a8a 0%, #ef4444 48%, #b91c1c 100%)',
                  border: '1.5px solid #ffffff',
                  boxShadow: '0 1px 4px rgba(0,0,0,0.8)',
                  zIndex: 3,
                  pointerEvents: 'none',
                }}
              />
            )}
          </button>
        );
      })}
    </nav>
  );
};
