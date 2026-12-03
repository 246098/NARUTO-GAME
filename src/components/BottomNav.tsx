import React from 'react';
import { Home, Users, Swords, Gem, Flag, ShoppingBag } from 'lucide-react';

export type NavTab = 'home' | 'lineup' | 'campaign' | 'treasure' | 'war' | 'shop';

interface BottomNavProps {
  active: NavTab;
  onChange: (tab: NavTab) => void;
  badges?: Partial<Record<NavTab, boolean>>;
}

const ITEMS: Array<{ id: NavTab; label: string; icon: React.ComponentType<{ size?: number }> }> = [
  { id: 'home', label: '首页', icon: Home },
  { id: 'lineup', label: '阵容', icon: Users },
  { id: 'campaign', label: '历练', icon: Swords },
  { id: 'treasure', label: '夺宝', icon: Gem },
  { id: 'war', label: '国战', icon: Flag },
  { id: 'shop', label: '商城', icon: ShoppingBag },
];

export const BottomNav: React.FC<BottomNavProps> = ({ active, onChange, badges }) => {
  return (
    <nav
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(6, 1fr)',
        background: 'linear-gradient(180deg, #21162c 0%, #0e0a16 100%)',
        borderTop: '1.5px solid rgba(245, 158, 11, 0.42)',
        padding: '6px 5px 8px',
        gap: 3,
        zIndex: 20,
        boxShadow: '0 -4px 18px rgba(0,0,0,0.55)',
      }}
    >
      {ITEMS.map((item) => {
        const Icon = item.icon;
        const isActive = active === item.id;
        return (
          <button
            key={item.id}
            onClick={() => onChange(item.id)}
            style={{
              position: 'relative',
              background: isActive
                ? 'linear-gradient(180deg, rgba(220,38,38,0.45), rgba(180,83,9,0.28))'
                : 'transparent',
              border: isActive
                ? '1px solid rgba(254, 240, 138, 0.58)'
                : '1px solid transparent',
              borderRadius: 11,
              padding: '5px 2px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 3,
              color: isActive ? '#fde68a' : '#94a3b8',
              cursor: 'pointer',
              fontSize: 11,
              fontWeight: isActive ? 900 : 600,
              boxShadow: isActive ? '0 0 12px rgba(245, 158, 11, 0.25)' : 'none',
            }}
          >
            <Icon size={17} />
            <span>{item.label}</span>
            {badges?.[item.id] && (
              <span
                style={{
                  position: 'absolute',
                  top: 3,
                  right: 9,
                  width: 7,
                  height: 7,
                  borderRadius: '50%',
                  background: '#ef4444',
                  boxShadow: '0 0 6px #ef4444',
                }}
              />
            )}
          </button>
        );
      })}
    </nav>
  );
};
