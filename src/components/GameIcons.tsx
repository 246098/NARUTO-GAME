import React from 'react';
import { EquipSlot, VillageId } from '../data/types';

interface IconProps {
  size?: number;
}

export const RamenStaminaIcon: React.FC<IconProps> = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <path d="M3 12C3 17 7 20 12 20C17 20 21 17 21 12H3Z" fill="#ef4444" stroke="#fde68a" strokeWidth="1.5" />
    <ellipse cx="12" cy="12" rx="9" ry="2.6" fill="#fef3c7" stroke="#f59e0b" strokeWidth="1.2" />
    <path d="M8 9C8 7 10 6.5 9.5 4.5M12 9C12 7 14 6.5 13.5 4.5M16 9C16 7 18 6.5 17.5 4.5" stroke="#fb923c" strokeWidth="1.5" strokeLinecap="round" />
    <circle cx="9" cy="12" r="1.4" fill="#f472b6" />
  </svg>
);

export const ChakraEnergyIcon: React.FC<IconProps> = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <defs>
      <radialGradient id="ck_orb" cx="40%" cy="35%" r="60%">
        <stop offset="0%" stopColor="#e0f2fe" />
        <stop offset="50%" stopColor="#38bdf8" />
        <stop offset="100%" stopColor="#1d4ed8" />
      </radialGradient>
    </defs>
    <circle cx="12" cy="12" r="9" fill="url(#ck_orb)" stroke="#bae6fd" strokeWidth="1.4" />
    <path d="M13 5L8.5 13H12L11 19L15.5 11H12L13 5Z" fill="#fef08a" />
  </svg>
);

export const SilverCoinIcon: React.FC<IconProps> = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <circle cx="12" cy="12" r="9.5" fill="#fbbf24" stroke="#fef08a" strokeWidth="1.4" />
    <circle cx="12" cy="12" r="7" fill="#d97706" />
    <rect x="9.5" y="9.5" width="5" height="5" rx="0.8" fill="#451a03" stroke="#fde68a" strokeWidth="1" />
  </svg>
);

export const GoldIngotIcon: React.FC<IconProps> = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <path d="M4 13L7 7H17L20 13L17 18H7L4 13Z" fill="#f43f5e" stroke="#fecdd3" strokeWidth="1.4" />
    <path d="M7 7L12 13L17 7M4 13H20M12 13V18" stroke="#ffe4e6" strokeWidth="1.1" />
  </svg>
);

export const PillIcon: React.FC<IconProps> = ({ size = 24 }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
    <circle cx="16" cy="16" r="13" fill="rgba(16,185,129,0.16)" stroke="#34d399" strokeWidth="1.5" />
    <ellipse cx="16" cy="16" rx="8.5" ry="6.5" fill="#10b981" stroke="#a7f3d0" strokeWidth="1.4" />
    <path d="M11 14C13 12 19 12 21 14" stroke="#ecfdf5" strokeWidth="1.6" strokeLinecap="round" />
    <circle cx="13" cy="18" r="1.4" fill="#065f46" />
    <circle cx="18" cy="17.5" r="1.2" fill="#065f46" />
  </svg>
);

export const DanIcon: React.FC<IconProps> = ({ size = 24 }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
    <defs>
      <radialGradient id="dan_g" cx="38%" cy="35%" r="60%">
        <stop offset="0%" stopColor="#fef08a" />
        <stop offset="55%" stopColor="#f97316" />
        <stop offset="100%" stopColor="#b91c1c" />
      </radialGradient>
    </defs>
    <circle cx="16" cy="16" r="13" fill="rgba(249,115,22,0.18)" stroke="#fb923c" strokeWidth="1.5" />
    <circle cx="16" cy="16" r="8.2" fill="url(#dan_g)" stroke="#fde68a" strokeWidth="1.5" />
    <path d="M12 12C14 10.5 18 10.5 20 13" stroke="#fff7ed" strokeWidth="1.6" strokeLinecap="round" />
    <path d="M16 4V7M16 25V28M4 16H7M25 16H28" stroke="#fbbf24" strokeWidth="1.4" strokeLinecap="round" />
  </svg>
);

export const PeaceShieldIcon: React.FC<IconProps> = ({ size = 24 }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
    <path d="M16 4L26 8V15C26 21.5 21.5 26.5 16 28.5C10.5 26.5 6 21.5 6 15V8L16 4Z" fill="#0284c7" stroke="#bae6fd" strokeWidth="1.8" />
    <path d="M16 7.5L22.5 10.2V15.2C22.5 19.6 19.5 23 16 24.5C12.5 23 9.5 19.6 9.5 15.2V10.2L16 7.5Z" fill="#0369a1" stroke="#38bdf8" strokeWidth="1" />
    <text x="16" y="19" textAnchor="middle" fill="#fef08a" fontSize="9.5" fontWeight="900">免</text>
  </svg>
);

export const RecruitTokenIcon: React.FC<IconProps> = ({ size = 24 }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
    <rect x="6" y="4" width="20" height="24" rx="4" fill="#991b1b" stroke="#fbbf24" strokeWidth="1.8" />
    <rect x="9" y="7" width="14" height="18" rx="2" fill="#450a0a" stroke="#fde68a" strokeWidth="1" />
    <text x="16" y="19.5" textAnchor="middle" fill="#fef08a" fontSize="11" fontWeight="900">令</text>
  </svg>
);

export const VillageCrestIcon: React.FC<{ village: VillageId | null; size?: number }> = ({
  village,
  size = 32,
}) => {
  const palette: Record<VillageId, { bg: string; border: string; label: string }> = {
    leaf: { bg: '#b91c1c', border: '#fca5a5', label: '叶' },
    sand: { bg: '#ca8a04', border: '#fef08a', label: '砂' },
    cloud: { bg: '#d97706', border: '#fde68a', label: '云' },
    mist: { bg: '#0284c7', border: '#bae6fd', label: '雾' },
    stone: { bg: '#78350f', border: '#fdba74', label: '岩' },
  };
  const meta = village ? palette[village] : { bg: '#7f1d1d', border: '#fbbf24', label: '忍' };
  return (
    <svg width={size} height={size} viewBox="0 0 36 36" fill="none">
      <polygon
        points="18,2 32,9 32,27 18,34 4,27 4,9"
        fill={meta.bg}
        stroke={meta.border}
        strokeWidth="2"
      />
      <polygon
        points="18,5.5 28.5,11 28.5,25 18,30.5 7.5,25 7.5,11"
        fill="none"
        stroke="rgba(255,255,255,0.35)"
        strokeWidth="1"
      />
      <text x="18" y="23" textAnchor="middle" fill="#fff" fontSize="14" fontWeight="900">
        {meta.label}
      </text>
    </svg>
  );
};

export const EquipmentIcon: React.FC<{
  templateId?: string;
  slot: EquipSlot;
  rarity?: number;
  size?: number;
}> = ({ templateId, slot, rarity = 3, size = 34 }) => {
  const glow =
    rarity === 5 ? '#f59e0b' : rarity === 4 ? '#a855f7' : '#38bdf8';

  const renderGlyph = () => {
    if (templateId === 'eq_weapon_flying_kunai') {
      return (
        <g stroke="#fde047" strokeWidth="1.4" strokeLinecap="round">
          <path d="M18 5L22 14L18 17L14 14L18 5Z" fill="#facc15" />
          <path d="M14 13L9 16L14 18M22 13L27 16L22 18" fill="#eab308" />
          <line x1="18" y1="17" x2="18" y2="27" stroke="#dc2626" strokeWidth="2.5" />
          <circle cx="18" cy="29" r="2.2" fill="none" stroke="#fde047" />
        </g>
      );
    }
    if (templateId === 'eq_weapon_kusanagi' || templateId === 'eq_weapon_behead') {
      return (
        <g>
          <path d="M9 27L25 7L28 10L12 29L9 27Z" fill="#e2e8f0" stroke="#7c3aed" strokeWidth="1.3" />
          <path d="M17 12L21 15L16 19L22 22" stroke="#38bdf8" strokeWidth="1.4" fill="none" />
          <rect x="7" y="24" width="6" height="3" rx="1" transform="rotate(-45 10 25)" fill="#fbbf24" />
        </g>
      );
    }
    if (templateId === 'eq_weapon_thunder') {
      return (
        <g>
          <path d="M8 23L12 11L23 9L27 19L16 27L8 23Z" fill="#ca8a04" stroke="#fef08a" strokeWidth="1.4" />
          <path d="M13 13L21 7M17 16L27 12M20 21L29 19" stroke="#38bdf8" strokeWidth="1.8" strokeLinecap="round" />
        </g>
      );
    }
    if (slot === 'weapon') {
      return (
        <g>
          <path d="M25 7L14 21L11 18L25 7Z" fill="#cbd5e1" stroke="#f8fafc" strokeWidth="1.2" />
          <line x1="12" y1="19" x2="8" y2="25" stroke="#ef4444" strokeWidth="2.4" />
          <circle cx="7" cy="27" r="2" fill="none" stroke="#94a3b8" strokeWidth="1.4" />
        </g>
      );
    }
    if (slot === 'armor') {
      const bodyColor =
        templateId === 'eq_armor_akatsuki'
          ? '#18181b'
          : templateId === 'eq_armor_sand'
            ? '#b45309'
            : templateId === 'eq_armor_anbu'
              ? '#334155'
              : '#15803d';
      const trim = templateId === 'eq_armor_akatsuki' ? '#ef4444' : '#fbbf24';
      return (
        <g>
          <path
            d="M11 7L15 9H21L25 7L29 13L25 16V28H11V16L7 13L11 7Z"
            fill={bodyColor}
            stroke={trim}
            strokeWidth="1.6"
          />
          {templateId === 'eq_armor_akatsuki' ? (
            <ellipse cx="18" cy="19" rx="4.5" ry="2.5" fill="#dc2626" />
          ) : (
            <path d="M14 13H22M14 18H22M14 23H22" stroke={trim} strokeWidth="1.2" strokeOpacity="0.7" />
          )}
        </g>
      );
    }
    if (slot === 'scroll') {
      const scrollCol =
        templateId === 'eq_scroll_fox'
          ? '#ea580c'
          : templateId === 'eq_scroll_sage'
            ? '#dc2626'
            : '#475569';
      return (
        <g>
          <rect x="8" y="10" width="20" height="16" rx="3" fill="#fef3c7" stroke={scrollCol} strokeWidth="1.6" />
          <rect x="6" y="8" width="4" height="20" rx="2" fill={scrollCol} stroke="#fde68a" strokeWidth="1" />
          <rect x="26" y="8" width="4" height="20" rx="2" fill={scrollCol} stroke="#fde68a" strokeWidth="1" />
          <circle cx="18" cy="18" r="4" fill="none" stroke={scrollCol} strokeWidth="1.4" />
        </g>
      );
    }
    // accessory
    if (templateId === 'eq_acc_emerald') {
      return (
        <g>
          <circle cx="18" cy="19" r="7.5" fill="#10b981" stroke="#a7f3d0" strokeWidth="1.6" />
          <polygon points="18,13 22,19 18,25 14,19" fill="#6ee7b7" />
          <path d="M13 11C15 7 21 7 23 11" stroke="#fbbf24" strokeWidth="1.6" fill="none" />
        </g>
      );
    }
    if (templateId === 'eq_acc_rinne') {
      return (
        <g>
          <circle cx="18" cy="18" r="8" fill="none" stroke="#c084fc" strokeWidth="3.5" />
          <circle cx="18" cy="10" r="3" fill="#dc2626" stroke="#fde68a" strokeWidth="1" />
        </g>
      );
    }
    return (
      <g>
        <rect x="7" y="13" width="22" height="10" rx="3" fill="#1e293b" stroke="#fbbf24" strokeWidth="1.4" />
        <rect x="12" y="14.5" width="12" height="7" rx="1.5" fill="#cbd5e1" />
      </g>
    );
  };

  return (
    <svg width={size} height={size} viewBox="0 0 36 36" fill="none" style={{ flexShrink: 0 }}>
      <rect
        x="1.5"
        y="1.5"
        width="33"
        height="33"
        rx="8"
        fill="rgba(12, 10, 20, 0.85)"
        stroke={glow}
        strokeWidth="1.5"
      />
      <circle cx="18" cy="18" r="12" fill={glow} fillOpacity="0.12" />
      {renderGlyph()}
    </svg>
  );
};

export const TreasureIcon: React.FC<{ treasureId: string; color: string; size?: number }> = ({
  treasureId,
  color,
  size = 54,
}) => {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
      <defs>
        <radialGradient id={`tr_bg_${treasureId}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={color} stopOpacity="0.55" />
          <stop offset="100%" stopColor="#0b0914" stopOpacity="0.95" />
        </radialGradient>
      </defs>
      <circle cx="32" cy="32" r="29" fill={`url(#tr_bg_${treasureId})`} stroke={color} strokeWidth="2" />
      <circle cx="32" cy="32" r="23" fill="none" stroke="#fde68a" strokeOpacity="0.45" strokeDasharray="4 3" strokeWidth="1.2" />

      {treasureId === 'tr_nine_tails' && (
        <g>
          <path d="M32 14C39 22 44 28 42 38C40 45 35 49 32 50C29 49 24 45 22 38C20 28 25 22 32 14Z" fill="#f97316" stroke="#fef08a" strokeWidth="1.6" />
          <path d="M32 23C36 28 37 33 35 40C34 43 32 45 32 45C32 45 30 43 29 40C27 33 28 28 32 23Z" fill="#fde047" />
        </g>
      )}
      {treasureId === 'tr_one_tail' && (
        <g>
          <ellipse cx="32" cy="38" rx="11" ry="12" fill="#ca8a04" stroke="#fef08a" strokeWidth="1.6" />
          <ellipse cx="32" cy="21" rx="7" ry="6" fill="#eab308" stroke="#fef08a" strokeWidth="1.5" />
          <rect x="24" y="25" width="16" height="4" rx="2" fill="#dc2626" />
        </g>
      )}
      {treasureId === 'tr_eight_tails' && (
        <g>
          <path d="M18 22C16 34 23 44 32 46C41 44 48 34 46 22C42 29 37 32 32 32C27 32 22 29 18 22Z" fill="#38bdf8" stroke="#e0f2fe" strokeWidth="1.6" />
          <circle cx="32" cy="38" r="5" fill="#fef08a" />
        </g>
      )}
      {treasureId === 'tr_sharingan_seal' && (
        <g>
          <circle cx="32" cy="32" r="14" fill="#dc2626" stroke="#fecaca" strokeWidth="1.6" />
          <circle cx="32" cy="32" r="9" fill="none" stroke="#18181b" strokeWidth="1.4" />
          <circle cx="32" cy="32" r="3.5" fill="#18181b" />
          <circle cx="32" cy="23" r="2.2" fill="#18181b" />
          <circle cx="24" cy="37" r="2.2" fill="#18181b" />
          <circle cx="40" cy="37" r="2.2" fill="#18181b" />
        </g>
      )}
      {treasureId === 'tr_sage_stone' && (
        <g>
          <polygon points="32,14 46,28 32,50 18,28" fill="#10b981" stroke="#a7f3d0" strokeWidth="1.8" />
          <polygon points="32,19 40,28 32,43 24,28" fill="#6ee7b7" fillOpacity="0.6" />
        </g>
      )}
      {treasureId === 'tr_kage_edict' && (
        <g>
          <rect x="20" y="16" width="24" height="32" rx="3" fill="#fef3c7" stroke="#a855f7" strokeWidth="1.8" />
          <rect x="17" y="14" width="30" height="5" rx="2" fill="#7e22ce" />
          <rect x="17" y="45" width="30" height="5" rx="2" fill="#7e22ce" />
          <text x="32" y="36" textAnchor="middle" fill="#dc2626" fontSize="14" fontWeight="900">影</text>
        </g>
      )}
    </svg>
  );
};
