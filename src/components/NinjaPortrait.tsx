import React, { useState } from 'react';
import { Element, NinjaTemplate } from '../data/types';

export const ELEMENT_META: Record<Element, { label: string; color: string; bg: string }> = {
  fire: { label: '火', color: '#fb923c', bg: 'rgba(239, 68, 68, 0.9)' },
  wind: { label: '风', color: '#4ade80', bg: 'rgba(16, 185, 129, 0.9)' },
  lightning: { label: '雷', color: '#facc15', bg: 'rgba(202, 138, 4, 0.9)' },
  earth: { label: '土', color: '#d97706', bg: 'rgba(146, 64, 14, 0.92)' },
  water: { label: '水', color: '#38bdf8', bg: 'rgba(2, 132, 199, 0.9)' },
};

interface NinjaPortraitProps {
  template: NinjaTemplate;
  level?: number;
  reincarnation?: number;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  showName?: boolean;
  selected?: boolean;
  onClick?: () => void;
}

const SIZE_MAP = {
  xs: { w: 48, h: 60 },
  sm: { w: 66, h: 86 },
  md: { w: 92, h: 120 },
  lg: { w: 124, h: 162 },
};

interface CustomCharacterLook {
  hair: string;
  hairStyle: 'spiky' | 'bob' | 'long' | 'ponytail' | 'bald';
  outfit: string;
  accent: string;
  skin: string;
  motif: 'shadow' | 'byakugan' | 'lotus' | 'shark' | 'puppet' | 'bone' | 'sword' | 'earth' | 'fan' | 'scroll' | 'flame';
}

const CUSTOM_LOOKS: Record<string, CustomCharacterLook> = {
  shadow_strategist: {
    hair: '#1e293b',
    hairStyle: 'ponytail',
    outfit: '#15803d',
    accent: '#475569',
    skin: '#f3d5c0',
    motif: 'shadow',
  },
  white_eye_prodigy: {
    hair: '#292524',
    hairStyle: 'long',
    outfit: '#f1f5f9',
    accent: '#a855f7',
    skin: '#fce7dc',
    motif: 'byakugan',
  },
  green_beast: {
    hair: '#0f172a',
    hairStyle: 'bob',
    outfit: '#16a34a',
    accent: '#ef4444',
    skin: '#f3d5c0',
    motif: 'lotus',
  },
  mist_shark: {
    hair: '#1e3a8a',
    hairStyle: 'spiky',
    outfit: '#18181b',
    accent: '#dc2626',
    skin: '#7dd3fc',
    motif: 'shark',
  },
  red_puppet: {
    hair: '#dc2626',
    hairStyle: 'spiky',
    outfit: '#18181b',
    accent: '#f97316',
    skin: '#f5d0c5',
    motif: 'puppet',
  },
  bone_dancer: {
    hair: '#e2e8f0',
    hairStyle: 'long',
    outfit: '#312e81',
    accent: '#a855f7',
    skin: '#f8fafc',
    motif: 'bone',
  },
  mist_demon: {
    hair: '#334155',
    hairStyle: 'spiky',
    outfit: '#1e293b',
    accent: '#38bdf8',
    skin: '#e2c4b0',
    motif: 'sword',
  },
  stone_elder: {
    hair: '#cbd5e1',
    hairStyle: 'bald',
    outfit: '#92400e',
    accent: '#f59e0b',
    skin: '#edd0bd',
    motif: 'earth',
  },
  leaf_flame_genin: {
    hair: '#451a03',
    hairStyle: 'spiky',
    outfit: '#15803d',
    accent: '#f97316',
    skin: '#f3d5c0',
    motif: 'flame',
  },
  sand_wind_fan: {
    hair: '#fde047',
    hairStyle: 'ponytail',
    outfit: '#4c1d95',
    accent: '#eab308',
    skin: '#fce7dc',
    motif: 'fan',
  },
  stone_guardian: {
    hair: '#78350f',
    hairStyle: 'spiky',
    outfit: '#b45309',
    accent: '#facc15',
    skin: '#d6a98a',
    motif: 'earth',
  },
  mist_water_guard: {
    hair: '#0284c7',
    hairStyle: 'bob',
    outfit: '#0f766e',
    accent: '#38bdf8',
    skin: '#f3d5c0',
    motif: 'sword',
  },
  shadow_shuriken: {
    hair: '#451a03',
    hairStyle: 'bob',
    outfit: '#f43f5e',
    accent: '#fbbf24',
    skin: '#fce7dc',
    motif: 'scroll',
  },
  cloud_lightning_scout: {
    hair: '#e2e8f0',
    hairStyle: 'spiky',
    outfit: '#334155',
    accent: '#facc15',
    skin: '#8d5b4c',
    motif: 'sword',
  },
};

const IllustratedFallback: React.FC<{ template: NinjaTemplate; color: string; label: string }> = ({
  template,
  color,
  label,
}) => {
  const look: CustomCharacterLook = CUSTOM_LOOKS[template.id] ?? {
    hair: '#334155',
    hairStyle: 'spiky',
    outfit: '#1e293b',
    accent: color,
    skin: '#f3d5c0',
    motif: 'flame',
  };

  return (
    <svg viewBox="0 0 120 160" style={{ width: '100%', height: '100%', display: 'block' }}>
      <defs>
        <linearGradient id={`bg_${template.id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1b142c" />
          <stop offset="60%" stopColor="#261938" />
          <stop offset="100%" stopColor="#090811" />
        </linearGradient>
        <radialGradient id={`au_${template.id}`} cx="50%" cy="42%" r="52%">
          <stop offset="0%" stopColor={look.accent} stopOpacity="0.58" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="120" height="160" fill={`url(#bg_${template.id})`} />
      <circle cx="60" cy="68" r="56" fill={`url(#au_${template.id})`} />
      {/* Chakra Seal Ring */}
      <circle cx="60" cy="64" r="36" fill="none" stroke={look.accent} strokeOpacity="0.4" strokeWidth="1.4" strokeDasharray="5 3" />

      {/* Motif Weapons/Effects Behind Character */}
      {look.motif === 'fan' && (
        <path d="M12,115 Q20,42 54,48 L48,120 Z" fill="#312e81" stroke="#fde047" strokeWidth="1.6" />
      )}
      {look.motif === 'sword' && (
        <path d="M20,130 L95,22 L103,28 L30,136 Z" fill="#cbd5e1" stroke={look.accent} strokeWidth="1.4" />
      )}
      {look.motif === 'shark' && (
        <path d="M18,136 L86,18 L104,32 L38,140 Z" fill="#1e3a8a" stroke="#7dd3fc" strokeWidth="1.5" />
      )}
      {look.motif === 'scroll' && (
        <g>
          <rect x="78" y="34" width="16" height="72" rx="4" fill="#991b1b" stroke="#fbbf24" strokeWidth="1.4" />
          <circle cx="24" cy="48" r="5" fill="#cbd5e1" />
          <circle cx="22" cy="72" r="4" fill="#cbd5e1" />
        </g>
      )}
      {look.motif === 'shadow' && (
        <path d="M10,150 Q45,105 60,120 Q78,105 110,150 Z" fill="#09090b" opacity="0.7" />
      )}

      {/* Long Hair Back Layer */}
      {look.hairStyle === 'long' && (
        <path d="M36,52 L28,118 L92,118 L84,52 Z" fill={look.hair} />
      )}
      {look.hairStyle === 'ponytail' && (
        <path d="M68,36 Q95,25 90,62 Q82,58 72,54 Z" fill={look.hair} />
      )}

      {/* Torso / Armor */}
      <path d="M18,160 L30,100 L60,90 L90,100 L102,160 Z" fill={look.outfit} stroke={look.accent} strokeWidth="1.6" />
      <path d="M44,96 L60,115 L76,96" fill="none" stroke="#fde68a" strokeOpacity="0.6" strokeWidth="1.6" />
      {look.motif === 'puppet' && (
        <ellipse cx="44" cy="126" rx="8" ry="4.5" fill="#dc2626" />
      )}

      {/* Neck & Head */}
      <rect x="52" y="80" width="16" height="16" rx="5" fill={look.skin} />
      <path d="M40,56 C40,34 80,34 80,56 L78,78 C72,90 48,90 42,78 Z" fill={look.skin} />

      {/* Eyes */}
      {look.motif === 'byakugan' ? (
        <>
          <circle cx="51" cy="64" r="3.8" fill="#f8fafc" stroke="#94a3b8" strokeWidth="1" />
          <circle cx="69" cy="64" r="3.8" fill="#f8fafc" stroke="#94a3b8" strokeWidth="1" />
        </>
      ) : (
        <>
          <ellipse cx="51" cy="64" rx="3.4" ry="2.4" fill="#0f172a" />
          <ellipse cx="69" cy="64" rx="3.4" ry="2.4" fill="#0f172a" />
          <circle cx="51.8" cy="63.3" r="1" fill="#fff" />
          <circle cx="69.8" cy="63.3" r="1" fill="#fff" />
        </>
      )}

      {/* Headband */}
      <rect x="39" y="45" width="42" height="9" rx="2.5" fill="#1e293b" />
      <rect x="48" y="46.5" width="24" height="6" rx="1.5" fill="#cbd5e1" />

      {/* Hair Top */}
      {look.hairStyle === 'spiky' && (
        <path d="M36,48 L30,30 L46,37 L53,18 L63,34 L74,17 L79,36 L91,29 L83,49 L68,42 L52,42 Z" fill={look.hair} />
      )}
      {look.hairStyle === 'bob' && (
        <path d="M35,62 C34,26 86,26 85,62 C78,44 42,44 35,62 Z" fill={look.hair} />
      )}
      {(look.hairStyle === 'long' || look.hairStyle === 'ponytail') && (
        <path d="M37,50 C38,28 82,28 83,50 C70,40 50,40 37,50 Z" fill={look.hair} />
      )}
      {look.hairStyle === 'bald' && (
        <path d="M46,72 Q60,82 74,72" fill="none" stroke="#cbd5e1" strokeWidth="3.5" strokeLinecap="round" />
      )}

      {/* Element Kanji Seal */}
      <circle cx="96" cy="112" r="12" fill="rgba(0,0,0,0.55)" stroke={color} strokeWidth="1.2" />
      <text x="96" y="116" textAnchor="middle" fill={color} fontSize="11" fontWeight="900">
        {label}
      </text>
    </svg>
  );
};

export const NinjaPortrait: React.FC<NinjaPortraitProps> = ({
  template,
  level,
  reincarnation = 0,
  size = 'md',
  showName = false,
  selected = false,
  onClick,
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const dims = SIZE_MAP[size];
  const elem = ELEMENT_META[template.element];
  const rarityClass =
    template.rarity === 5
      ? 'rarity-5-frame'
      : template.rarity === 4
        ? 'rarity-4-frame'
        : 'rarity-3-frame';

  return (
    <div
      onClick={onClick}
      className={`${rarityClass} ${template.rarity === 5 ? 'card-holo' : ''}`}
      style={{
        position: 'relative',
        width: dims.w,
        height: dims.h,
        borderRadius: size === 'xs' ? 8 : 11,
        border: selected ? '2px solid #fef08a' : '2px solid',
        overflow: 'hidden',
        background: '#130e1d',
        cursor: onClick ? 'pointer' : 'default',
        flexShrink: 0,
        boxShadow: selected
          ? '0 0 16px rgba(254, 240, 138, 0.85)'
          : template.rarity === 5
            ? '0 4px 16px rgba(245, 158, 11, 0.35)'
            : undefined,
      }}
    >
      {!imgFailed ? (
        <img
          src={template.portrait}
          alt={template.name}
          onError={() => setImgFailed(true)}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            display: 'block',
          }}
        />
      ) : (
        <IllustratedFallback template={template} color={elem.color} label={elem.label} />
      )}

      {/* Gold Corner Flourishes for 5★ / Reincarnated */}
      {template.rarity >= 4 && size !== 'xs' && (
        <div
          aria-hidden
          style={{
            position: 'absolute',
            inset: 2,
            borderRadius: 8,
            border: `1px solid ${template.rarity === 5 ? 'rgba(254,240,138,0.45)' : 'rgba(192,132,252,0.35)'}`,
            pointerEvents: 'none',
          }}
        />
      )}

      {/* Element Badge */}
      <span
        style={{
          position: 'absolute',
          top: 3,
          left: 3,
          width: size === 'xs' ? 14 : 18,
          height: size === 'xs' ? 14 : 18,
          borderRadius: '50%',
          background: elem.bg,
          color: '#fff',
          fontSize: size === 'xs' ? 9 : 10,
          fontWeight: 900,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          border: '1px solid rgba(255,255,255,0.55)',
          boxShadow: '0 2px 4px rgba(0,0,0,0.5)',
        }}
      >
        {elem.label}
      </span>

      {/* Reincarnation Badge */}
      {reincarnation > 0 && (
        <span
          style={{
            position: 'absolute',
            top: 3,
            right: 3,
            background: 'linear-gradient(135deg, #dc2626, #f59e0b)',
            color: '#fff',
            fontSize: size === 'xs' ? 8 : 10,
            fontWeight: 900,
            padding: '1px 4px',
            borderRadius: 5,
            border: '1px solid rgba(254, 240, 138, 0.85)',
            boxShadow: '0 2px 6px rgba(0,0,0,0.6)',
          }}
        >
          转+{reincarnation}
        </span>
      )}

      {/* Bottom Overlay */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          background: 'linear-gradient(180deg, transparent 0%, rgba(7,5,12,0.94) 60%)',
          padding: size === 'xs' ? '6px 3px 2px' : '11px 4px 3px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 1,
        }}
      >
        {size !== 'xs' && (
          <div style={{ color: '#fbbf24', fontSize: size === 'sm' ? 8 : 10, lineHeight: 1, textShadow: '0 1px 3px #000' }}>
            {'★'.repeat(template.rarity)}
          </div>
        )}
        {showName && (
          <div
            style={{
              fontSize: size === 'sm' ? 9 : 11,
              fontWeight: 800,
              color: '#f8fafc',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              maxWidth: '100%',
            }}
          >
            {template.name.split('·')[0]}
          </div>
        )}
        {typeof level === 'number' && (
          <div style={{ fontSize: size === 'xs' ? 8 : 10, color: '#fde68a', fontWeight: 800 }}>
            Lv.{level}
          </div>
        )}
      </div>
    </div>
  );
};
