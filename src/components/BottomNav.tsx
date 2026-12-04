import React from 'react';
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
        padding: '4px 4px 5px',
        gap: 3,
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
            className="home-pressable"
            style={{
              position: 'relative',
              background: isActive
                ? 'radial-gradient(circle at 50% 42%, rgba(163, 230, 53, 0.32) 0%, rgba(20, 83, 45, 0.72) 72%, rgba(15, 23, 42, 0.85) 100%)'
                : 'transparent',
              border: isActive ? '1.5px solid #d4b872' : '1.5px solid transparent',
              borderRadius: 9,
              padding: '2px 2px 3px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 0,
              cursor: 'pointer',
              boxShadow: isActive
                ? '0 0 10px rgba(250, 204, 21, 0.25), inset 0 1px 0 rgba(254, 240, 138, 0.45)'
                : 'none',
            }}
          >
            <Icon size={34} />
            <span
              className={isActive ? 'outline-gold' : 'outline-white'}
              style={{
                fontSize: 11.5,
                fontWeight: 900,
                lineHeight: 1.05,
                marginTop: -2,
              }}
            >
              {item.label}
            </span>
            {badges?.[item.id] && (
              <span
                style={{
                  position: 'absolute',
                  top: 2,
                  right: 6,
                  width: 9,
                  height: 9,
                  borderRadius: '50%',
                  background: 'radial-gradient(circle at 30% 30%, #fca5a5, #dc2626 70%)',
                  border: '1px solid #fff',
                  boxShadow: '0 1px 4px rgba(0,0,0,0.75)',
                }}
              />
            )}
          </button>
        );
      })}
    </nav>
  );
};
