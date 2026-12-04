import React, { useState } from 'react';
import {
  BUILDING_ASSETS,
  DOCK_ICON_ASSETS,
  FLOAT_ICON_ASSETS,
  PORTAL_ASSETS,
  STATION_META,
  SUB_STRIP_ASSETS,
} from '../data/homeAssets';

interface IconProps {
  size?: number;
}

const TexturedAssetImg: React.FC<{
  src: string;
  alt?: string;
  width: number;
  height: number;
  dropShadow?: string;
  fallback: React.ReactNode;
}> = ({ src, alt = '', width, height, dropShadow = '0 2px 4px rgba(0,0,0,0.45)', fallback }) => {
  const [failed, setFailed] = useState(false);
  if (failed) return <>{fallback}</>;
  return (
    <img
      src={src}
      alt={alt}
      draggable={false}
      onError={() => setFailed(true)}
      style={{
        width,
        height,
        objectFit: 'contain',
        display: 'block',
        pointerEvents: 'none',
        userSelect: 'none',
        filter: `drop-shadow(${dropShadow})`,
      }}
    />
  );
};

/* ==================== TopBar & Stat Strip Icons ==================== */

export const HornIcon: React.FC<IconProps> = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={{ flexShrink: 0 }}>
    <path
      d="M4 11L15 5V19L4 13V11Z"
      fill="url(#hornGold)"
      stroke="#3b1e08"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
    <ellipse cx="16.5" cy="12" rx="3" ry="6.5" fill="#d97706" stroke="#3b1e08" strokeWidth="1.4" />
    <ellipse cx="16.5" cy="12" rx="1.4" ry="4" fill="#7c2d12" />
    <path d="M6 13.5L7.5 18H10.5L9 14" fill="#b45309" stroke="#3b1e08" strokeWidth="1.3" strokeLinejoin="round" />
    <path d="M20 9C21.2 10.2 21.2 13.8 20 15" stroke="#fef08a" strokeWidth="1.5" strokeLinecap="round" />
    <defs>
      <linearGradient id="hornGold" x1="4" y1="5" x2="15" y2="19">
        <stop offset="0%" stopColor="#fde047" />
        <stop offset="55%" stopColor="#f59e0b" />
        <stop offset="100%" stopColor="#b45309" />
      </linearGradient>
    </defs>
  </svg>
);

export const ClassicIngotIcon: React.FC<IconProps> = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 28 24" fill="none" style={{ flexShrink: 0 }}>
    <path
      d="M3 10C4 7 8 6 14 6C20 6 24 7 25 10L22 18C20 20 17 20.5 14 20.5C11 20.5 8 20 6 18L3 10Z"
      fill="url(#ingotGrad)"
      stroke="#451a03"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
    <ellipse cx="14" cy="9.5" rx="6.5" ry="3.6" fill="#fef08a" stroke="#92400e" strokeWidth="1.2" />
    <path d="M7 11.5C10 14 18 14 21 11.5" stroke="#fef9c3" strokeWidth="1.2" strokeLinecap="round" />
    <defs>
      <linearGradient id="ingotGrad" x1="14" y1="6" x2="14" y2="21" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#fde047" />
        <stop offset="55%" stopColor="#f59e0b" />
        <stop offset="100%" stopColor="#b45309" />
      </linearGradient>
    </defs>
  </svg>
);

export const ClassicCoinIcon: React.FC<IconProps> = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={{ flexShrink: 0 }}>
    <circle cx="12" cy="12" r="9.5" fill="url(#silverRim)" stroke="#27272a" strokeWidth="1.6" />
    <circle cx="12" cy="12" r="6.8" fill="url(#silverInner)" stroke="#71717a" strokeWidth="1" />
    <path
      d="M12 8.2C14 8.2 15.6 9.8 15.6 11.8C15.6 13.8 14 15.3 12 15.3C10.4 15.3 9.2 14.1 9.2 12.6C9.2 11.3 10.2 10.3 11.4 10.3C12.4 10.3 13.1 11 13.1 11.9C13.1 12.6 12.6 13.1 11.9 13.1"
      stroke="#3f3f46"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
    <defs>
      <linearGradient id="silverRim" x1="4" y1="3" x2="20" y2="21">
        <stop offset="0%" stopColor="#f8fafc" />
        <stop offset="50%" stopColor="#cbd5e1" />
        <stop offset="100%" stopColor="#64748b" />
      </linearGradient>
      <radialGradient id="silverInner" cx="40%" cy="35%" r="65%">
        <stop offset="0%" stopColor="#e2e8f0" />
        <stop offset="100%" stopColor="#94a3b8" />
      </radialGradient>
    </defs>
  </svg>
);

export const ClassicSwordStatIcon: React.FC<IconProps> = ({ size = 15 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={{ flexShrink: 0 }}>
    <path d="M19 3L21 5L10 17L7 14L19 3Z" fill="#e2e8f0" stroke="#1e293b" strokeWidth="1.5" strokeLinejoin="round" />
    <path d="M6 12L12 18" stroke="#f59e0b" strokeWidth="2.4" strokeLinecap="round" />
    <path d="M7 17L4 20" stroke="#991b1b" strokeWidth="2.6" strokeLinecap="round" />
  </svg>
);

export const ClassicShieldStatIcon: React.FC<IconProps> = ({ size = 15 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={{ flexShrink: 0 }}>
    <path
      d="M12 3L20 6.5V12C20 17 16.5 20.5 12 22C7.5 20.5 4 17 4 12V6.5L12 3Z"
      fill="#78350f"
      stroke="#fbbf24"
      strokeWidth="1.6"
    />
    <path
      d="M12 6.5L17 8.8V12.5C17 15.8 14.8 18.2 12 19.3C9.2 18.2 7 15.8 7 12.5V8.8L12 6.5Z"
      fill="#b45309"
    />
    <circle cx="12" cy="12.5" r="2.3" fill="#fde68a" />
  </svg>
);

export const ClassicMedalStatIcon: React.FC<IconProps> = ({ size = 15 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={{ flexShrink: 0 }}>
    <path d="M12 12L17 20H12L10 15" fill="#dc2626" stroke="#450a0a" strokeWidth="1.2" />
    <circle cx="10.5" cy="10" r="6.8" fill="#fbbf24" stroke="#451a03" strokeWidth="1.5" />
    <circle cx="10.5" cy="10" r="3.5" fill="#d97706" />
    <circle cx="10.5" cy="10" r="1.5" fill="#fef08a" />
  </svg>
);

/* ==================== BottomNav 6 Illustrated Dock Icons ==================== */

export const DockHomeIcon: React.FC<IconProps> = ({ size = 34 }) => (
  <TexturedAssetImg
    src={DOCK_ICON_ASSETS.home}
    width={size}
    height={size}
    fallback={
      <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
        <ellipse cx="24" cy="40" rx="19" ry="5" fill="#14532d" stroke="#052e16" strokeWidth="1.5" />
        <rect x="14" y="25" width="20" height="14" rx="2" fill="#fef3c7" stroke="#451a03" strokeWidth="1.8" />
        <path d="M8 26L24 11L40 26H8Z" fill="#f59e0b" stroke="#451a03" strokeWidth="2" strokeLinejoin="round" />
      </svg>
    }
  />
);

export const DockTeamIcon: React.FC<IconProps> = ({ size = 34 }) => (
  <TexturedAssetImg
    src={DOCK_ICON_ASSETS.lineup}
    width={size}
    height={size}
    fallback={
      <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
        <rect x="8" y="14" width="32" height="14" rx="4" fill="#dc2626" stroke="#3b0712" strokeWidth="2" />
        <rect x="13" y="16" width="22" height="10" rx="2" fill="#cbd5e1" stroke="#1e293b" strokeWidth="1.6" />
      </svg>
    }
  />
);

export const DockBagIcon: React.FC<IconProps> = ({ size = 34 }) => (
  <TexturedAssetImg
    src={DOCK_ICON_ASSETS.bag}
    width={size}
    height={size}
    fallback={
      <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
        <rect x="11" y="9" width="26" height="8" rx="4" fill="#94a3b8" stroke="#1e293b" strokeWidth="1.8" />
        <path d="M11 16H37L39 38C39 40.5 36.5 42 33 42H15C11.5 42 9 40.5 9 38L11 16Z" fill="#f59e0b" stroke="#451a03" strokeWidth="2" />
      </svg>
    }
  />
);

export const DockCampaignIcon: React.FC<IconProps> = ({ size = 34 }) => (
  <TexturedAssetImg
    src={DOCK_ICON_ASSETS.campaign}
    width={size}
    height={size}
    fallback={
      <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
        <path d="M7 26L21 15L38 22L24 37L7 26Z" fill="#fef3c7" stroke="#451a03" strokeWidth="2" />
      </svg>
    }
  />
);

export const DockDuelIcon: React.FC<IconProps> = ({ size = 34 }) => (
  <TexturedAssetImg
    src={DOCK_ICON_ASSETS.treasure}
    width={size}
    height={size}
    fallback={
      <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
        <path d="M20 7L24 19L36 23L24 27L20 39L16 27L4 23L16 19L20 7Z" fill="#cbd5e1" stroke="#0f172a" strokeWidth="1.8" />
      </svg>
    }
  />
);

export const DockShopIcon: React.FC<IconProps> = ({ size = 34 }) => (
  <TexturedAssetImg
    src={DOCK_ICON_ASSETS.shop}
    width={size}
    height={size}
    fallback={
      <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
        <ellipse cx="24" cy="25" rx="15" ry="12.5" fill="#f59e0b" stroke="#451a03" strokeWidth="2" />
      </svg>
    }
  />
);

/* ==================== Central Village Mansion ("宅") ==================== */

const StationBuildingSprite: React.FC<{
  stationId: 'mansion' | 'stele' | 'relic' | 'dojo';
  width: number;
  fallback: React.ReactNode;
}> = ({ stationId, width, fallback }) => {
  const meta = STATION_META.find((s) => s.id === stationId)!;
  const h = Math.round(width * 0.96);
  const plaqueLabel = meta.shortLabel;
  return (
    <div style={{ position: 'relative', width, height: h, pointerEvents: 'none' }}>
      <TexturedAssetImg
        src={meta.asset}
        alt={meta.title}
        width={width}
        height={h}
        dropShadow="0 6px 10px rgba(0,0,0,0.52)"
        fallback={fallback}
      />
      {/* Crisp carved gold-lacquer plaque overlay */}
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: meta.plaqueTop,
          transform: 'translate(-50%, -50%)',
          padding: plaqueLabel.length === 1 ? '1px 8px' : '1px 6px',
          borderRadius: 5,
          background: 'linear-gradient(180deg, #fffbeb 0%, #fde68a 100%)',
          border: '1.5px solid #b45309',
          boxShadow: '0 2px 5px rgba(0,0,0,0.55), inset 0 1px 0 #ffffff',
          lineHeight: 1.15,
          whiteSpace: 'nowrap',
        }}
      >
        <span
          style={{
            fontSize: Math.max(11, Math.round(width * 0.095)),
            fontWeight: 900,
            color: meta.plaqueTextColor,
            textShadow: '0 1px 0 rgba(255,255,255,0.85)',
          }}
        >
          {plaqueLabel}
        </span>
      </div>
    </div>
  );
};

export const HomeMansionSvg: React.FC<{ width?: number }> = ({ width = 158 }) => (
  <StationBuildingSprite
    stationId="mansion"
    width={width}
    fallback={
      <svg width={width} height={width * 0.88} viewBox="0 0 200 176" fill="none">
        <rect x="46" y="114" width="108" height="34" fill="#fef3c7" stroke="#451a03" strokeWidth="1.8" />
        <path d="M22 114L100 54L178 114H22Z" fill="#15803d" stroke="#1e293b" strokeWidth="2" />
      </svg>
    }
  />
);

export const HomeBoundarySteleSvg: React.FC<{ width?: number }> = ({ width = 138 }) => (
  <StationBuildingSprite
    stationId="stele"
    width={width}
    fallback={
      <svg width={width} height={width * 0.88} viewBox="0 0 200 176" fill="none">
        <path d="M70 138L74 36C75 24 88 18 100 18C112 18 125 24 126 36L130 138H70Z" fill="#b8986c" stroke="#291a0d" strokeWidth="2.4" />
      </svg>
    }
  />
);

export const HomeDojoSvg: React.FC<{ width?: number }> = ({ width = 144 }) => (
  <StationBuildingSprite
    stationId="dojo"
    width={width}
    fallback={
      <svg width={width} height={width * 0.88} viewBox="0 0 200 176" fill="none">
        <rect x="48" y="114" width="104" height="34" fill="#fef3c7" stroke="#451a03" strokeWidth="1.8" />
        <path d="M24 114L100 50L176 114H24Z" fill="#0284c7" stroke="#0f172a" strokeWidth="2" />
      </svg>
    }
  />
);

export const HomeRelicAltarSvg: React.FC<{ width?: number }> = ({ width = 142 }) => (
  <StationBuildingSprite
    stationId="relic"
    width={width}
    fallback={
      <svg width={width} height={width * 0.88} viewBox="0 0 200 176" fill="none">
        <rect x="52" y="114" width="96" height="34" fill="#fef3c7" stroke="#451a03" strokeWidth="1.8" />
        <path d="M28 114L100 60L172 114H28Z" fill="#7c3aed" stroke="#1e1b4b" strokeWidth="2" />
      </svg>
    }
  />
);

export const PlazaRingTrackSvg: React.FC<{ angleDeg: number }> = ({ angleDeg }) => {
  const nodes = [0, 90, 180, 270].map((base) => {
    const rad = ((base + angleDeg) * Math.PI) / 180;
    const x = 190 + Math.sin(rad) * 144;
    const y = 36 + Math.cos(rad) * 20;
    const depth = Math.cos(rad);
    return { base, x, y, depth };
  });

  return (
    <svg
      width="380"
      height="72"
      viewBox="0 0 380 72"
      fill="none"
      style={{ display: 'block', overflow: 'visible', pointerEvents: 'none' }}
    >
      {/* Perspective elliptical turntable track */}
      <ellipse
        cx="190"
        cy="36"
        rx="148"
        ry="21"
        stroke="#fef08a"
        strokeOpacity="0.45"
        strokeWidth="2.4"
        strokeDasharray="10 6"
      />
      <ellipse
        cx="190"
        cy="36"
        rx="140"
        ry="18"
        stroke="#b45309"
        strokeOpacity="0.65"
        strokeWidth="1.4"
      />
      {nodes.map((n) => (
        <g key={n.base} opacity={0.4 + Math.max(0, n.depth + 0.5) * 0.45}>
          <circle
            cx={n.x}
            cy={n.y}
            r={n.depth > 0.5 ? 5.5 : 4}
            fill="#fbbf24"
            stroke="#451a03"
            strokeWidth="1.5"
          />
          <circle cx={n.x} cy={n.y} r="1.8" fill="#fffbeb" />
        </g>
      ))}
    </svg>
  );
};

/* ==================== Plaza Portal Icons ==================== */

export const PortalTreasureIcon: React.FC<IconProps> = ({ size = 56 }) => (
  <TexturedAssetImg
    src={PORTAL_ASSETS.treasure}
    alt="夺宝"
    width={size}
    height={size}
    dropShadow="0 4px 6px rgba(0,0,0,0.55)"
    fallback={
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
        <circle cx="21" cy="41" r="12.5" fill="#cbd5e1" stroke="#1e293b" strokeWidth="2" />
        <circle cx="42" cy="39" r="12.5" fill="#cbd5e1" stroke="#1e293b" strokeWidth="2" />
      </svg>
    }
  />
);

export const PortalOrgIcon: React.FC<IconProps> = ({ size = 66 }) => (
  <TexturedAssetImg
    src={PORTAL_ASSETS.org}
    alt="组织"
    width={size}
    height={Math.round(size * 0.92)}
    dropShadow="0 5px 8px rgba(0,0,0,0.55)"
    fallback={
      <svg width={size} height={size * 0.85} viewBox="0 0 76 64" fill="none">
        <ellipse cx="38" cy="49" rx="25" ry="7" fill="#d97706" stroke="#451a03" strokeWidth="1.8" />
        <rect x="14" y="18" width="48" height="24" rx="12" fill="#dc2626" stroke="#fff" strokeWidth="2" />
      </svg>
    }
  />
);

export const PortalWarIcon: React.FC<IconProps> = ({ size = 56 }) => (
  <TexturedAssetImg
    src={PORTAL_ASSETS.war}
    alt="国战"
    width={size}
    height={size}
    dropShadow="0 4px 6px rgba(0,0,0,0.55)"
    fallback={
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
        <path d="M19 22H45V47L32 42L19 47V22Z" fill="#dc2626" stroke="#450a0a" strokeWidth="1.8" />
      </svg>
    }
  />
);

export const PortalStageIcon: React.FC<IconProps> = ({ size = 56 }) => (
  <TexturedAssetImg
    src={PORTAL_ASSETS.stage}
    alt="闯关"
    width={size}
    height={size}
    dropShadow="0 4px 6px rgba(0,0,0,0.55)"
    fallback={
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
        <path d="M32 8L39 24L56 30L39 36L32 52L25 36L8 30L25 24L32 8Z" fill="#38bdf8" stroke="#0f172a" strokeWidth="2" />
      </svg>
    }
  />
);

export const PortalArenaIcon: React.FC<IconProps> = ({ size = 56 }) => (
  <TexturedAssetImg
    src={PORTAL_ASSETS.arena}
    alt="竞技"
    width={size}
    height={size}
    dropShadow="0 4px 6px rgba(0,0,0,0.55)"
    fallback={
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
        <path d="M15 24L27 29L32 19L37 29L49 24L42 38H22L15 24Z" fill="#fbbf24" stroke="#451a03" strokeWidth="1.8" />
      </svg>
    }
  />
);

const VILLAGE_SEAL_PALETTE: Record<string, { top: string; mid: string; bot: string; stroke: string; glow: string }> = {
  火: { top: '#fef08a', mid: '#f97316', bot: '#dc2626', stroke: '#450a0a', glow: 'rgba(249, 115, 22, 0.55)' },
  风: { top: '#ecfccb', mid: '#4ade80', bot: '#15803d', stroke: '#052e16', glow: 'rgba(74, 222, 128, 0.5)' },
  雷: { top: '#fef9c3', mid: '#facc15', bot: '#ca8a04', stroke: '#422006', glow: 'rgba(250, 204, 21, 0.55)' },
  水: { top: '#e0f2fe', mid: '#38bdf8', bot: '#0284c7', stroke: '#082f49', glow: 'rgba(56, 189, 248, 0.55)' },
  土: { top: '#fef3c7', mid: '#f59e0b', bot: '#92400e', stroke: '#451a03', glow: 'rgba(245, 158, 11, 0.5)' },
};

export const PlazaVillageSealSvg: React.FC<{ kanji?: string; color?: string; size?: number }> = ({
  kanji = '火',
  color,
  size = 96,
}) => {
  const pal = VILLAGE_SEAL_PALETTE[kanji] ?? {
    top: '#fef08a',
    mid: color ?? '#f97316',
    bot: '#dc2626',
    stroke: '#450a0a',
    glow: 'rgba(249, 115, 22, 0.5)',
  };
  const gradId = `sealText_${kanji}`;
  const w = Math.round(size * 1.12);
  const h = Math.round(size * 0.88);

  return (
    <div style={{ position: 'relative', width: w, height: h, pointerEvents: 'none' }}>
      <TexturedAssetImg
        src={BUILDING_ASSETS.villageSealBase}
        alt={kanji}
        width={w}
        height={h}
        dropShadow={`0 0 12px ${pal.glow}`}
        fallback={
          <svg width={w} height={h} viewBox="0 0 112 88" fill="none">
            <ellipse cx="56" cy="46" rx="47" ry="29" fill="rgba(120, 53, 15, 0.25)" stroke={pal.mid} strokeWidth="2.2" />
          </svg>
        }
      />
      <svg
        width={w}
        height={h}
        viewBox="0 0 112 88"
        fill="none"
        style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
      >
        <defs>
          <linearGradient id={gradId} x1="56" y1="18" x2="56" y2="68" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={pal.top} />
            <stop offset="48%" stopColor={pal.mid} />
            <stop offset="100%" stopColor={pal.bot} />
          </linearGradient>
        </defs>
        <text
          x="56"
          y="60"
          textAnchor="middle"
          fill={pal.stroke}
          fontSize="45"
          fontWeight="900"
          stroke={pal.stroke}
          strokeWidth="5.5"
          strokeLinejoin="round"
          paintOrder="stroke"
        >
          {kanji}
        </text>
        <text
          x="56"
          y="60"
          textAnchor="middle"
          fill={`url(#${gradId})`}
          fontSize="45"
          fontWeight="900"
          stroke="#fffbeb"
          strokeOpacity="0.4"
          strokeWidth="0.9"
        >
          {kanji}
        </text>
      </svg>
    </div>
  );
};

export const PlazaFireSealSvg: React.FC<IconProps> = ({ size = 96 }) => (
  <PlazaVillageSealSvg kanji="火" size={size} />
);

/* ==================== Floating Sky Activity Icons ==================== */

export const FloatRankIcon: React.FC<IconProps> = ({ size = 44 }) => (
  <div style={{ position: 'relative', width: size, height: size, pointerEvents: 'none' }}>
    <TexturedAssetImg
      src={FLOAT_ICON_ASSETS.rank}
      width={size}
      height={size}
      fallback={
        <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
          <path d="M12 10L34 14L28 40L8 34L12 10Z" fill="#0284c7" stroke="#0f172a" strokeWidth="2" />
        </svg>
      }
    />
    <span
      style={{
        position: 'absolute',
        left: '50%',
        top: '56%',
        transform: 'translate(-50%, -50%) rotate(8deg)',
        fontSize: Math.round(size * 0.34),
        fontWeight: 900,
        color: '#1e3a8a',
        textShadow: '0 1px 0 rgba(255,255,255,0.85)',
        lineHeight: 1,
      }}
    >
      榜
    </span>
  </div>
);

export const FloatChestIcon: React.FC<IconProps> = ({ size = 42 }) => (
  <TexturedAssetImg
    src={FLOAT_ICON_ASSETS.chest}
    width={size}
    height={size}
    fallback={
      <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
        <rect x="3" y="3" width="42" height="42" rx="9" fill="#581c87" stroke="#fbbf24" strokeWidth="2.4" />
      </svg>
    }
  />
);

export const FloatSuperNinjaIcon: React.FC<IconProps> = ({ size = 42 }) => (
  <div style={{ position: 'relative', width: size, height: size, pointerEvents: 'none' }}>
    <TexturedAssetImg
      src={FLOAT_ICON_ASSETS.superNinja}
      width={size}
      height={size}
      fallback={
        <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
          <rect x="3" y="3" width="42" height="42" rx="9" fill="#1e1b4b" stroke="#fbbf24" strokeWidth="2.4" />
        </svg>
      }
    />
    <span
      className="outline-gold"
      style={{
        position: 'absolute',
        left: '50%',
        bottom: 2,
        transform: 'translateX(-50%)',
        fontSize: 10,
        fontWeight: 900,
        lineHeight: 1,
        whiteSpace: 'nowrap',
      }}
    >
      超忍
    </span>
  </div>
);

export const FloatWheelIcon: React.FC<IconProps> = ({ size = 42 }) => (
  <TexturedAssetImg
    src={FLOAT_ICON_ASSETS.wheel}
    width={size}
    height={size}
    fallback={
      <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
        <rect x="3" y="3" width="42" height="42" rx="9" fill="#0c4a6e" stroke="#fbbf24" strokeWidth="2.4" />
      </svg>
    }
  />
);

export const FloatExpIcon: React.FC<IconProps> = ({ size = 40 }) => (
  <div style={{ position: 'relative', width: size, height: size, pointerEvents: 'none' }}>
    <TexturedAssetImg
      src={FLOAT_ICON_ASSETS.exp}
      width={size}
      height={size}
      fallback={
        <svg width={size} height={size} viewBox="0 0 44 44" fill="none">
          <path d="M25 6L38 17H31V33H19V17H12L25 6Z" fill="#22c55e" stroke="#052e16" strokeWidth="2" />
        </svg>
      }
    />
    <span
      className="outline-gold"
      style={{
        position: 'absolute',
        right: 1,
        top: 2,
        fontSize: 9,
        fontWeight: 900,
        lineHeight: 1,
      }}
    >
      EXP
    </span>
  </div>
);

export const FloatDailyIcon: React.FC<IconProps> = ({ size = 40 }) => (
  <TexturedAssetImg
    src={FLOAT_ICON_ASSETS.daily}
    width={size}
    height={size}
    fallback={
      <svg width={size} height={size} viewBox="0 0 44 44" fill="none">
        <path d="M7 18L22 10L37 18V33H7V18Z" fill="#b45309" stroke="#270e04" strokeWidth="1.8" />
      </svg>
    }
  />
);

export const FloatTradeIcon: React.FC<IconProps> = ({ size = 38 }) => (
  <TexturedAssetImg
    src={FLOAT_ICON_ASSETS.trade}
    width={size}
    height={size}
    fallback={
      <svg width={size} height={size} viewBox="0 0 42 42" fill="none">
        <rect x="3" y="3" width="36" height="36" rx="8" fill="#7f1d1d" stroke="#fca5a5" strokeWidth="2" />
      </svg>
    }
  />
);

export const FloatInheritIcon: React.FC<IconProps> = ({ size = 38 }) => (
  <TexturedAssetImg
    src={FLOAT_ICON_ASSETS.inherit}
    width={size}
    height={size}
    fallback={
      <svg width={size} height={size} viewBox="0 0 42 42" fill="none">
        <rect x="3" y="3" width="36" height="36" rx="8" fill="#7f1d1d" stroke="#fca5a5" strokeWidth="2" />
      </svg>
    }
  />
);

export const FloatEventIcon: React.FC<IconProps> = ({ size = 42 }) => (
  <TexturedAssetImg
    src={FLOAT_ICON_ASSETS.event}
    width={size}
    height={size}
    fallback={
      <svg width={size} height={size} viewBox="0 0 46 46" fill="none">
        <circle cx="23" cy="23" r="14" fill="#dc2626" stroke="#fbbf24" strokeWidth="2" />
      </svg>
    }
  />
);

export const FloatSevenDayIcon: React.FC<IconProps> = ({ size = 40 }) => (
  <TexturedAssetImg
    src={FLOAT_ICON_ASSETS.sevenDay}
    width={size}
    height={size}
    fallback={
      <svg width={size} height={size} viewBox="0 0 44 44" fill="none">
        <circle cx="22" cy="24" r="13" fill="#4338ca" stroke="#1e1b4b" strokeWidth="1.8" />
      </svg>
    }
  />
);

/* ==================== 8-Icon Bottom Strip Mini Art ==================== */

export type SubStripKey = 'ninshu' | 'intel' | 'evolve' | 'dunjia' | 'soul' | 'temper' | 'train' | 'reincarnate';

export const SubStripIcon: React.FC<{ kind: SubStripKey; size?: number }> = ({ kind, size = 26 }) => (
  <TexturedAssetImg
    src={SUB_STRIP_ASSETS[kind]}
    alt={kind}
    width={size}
    height={size}
    dropShadow="0 1px 3px rgba(0,0,0,0.55)"
    fallback={
      <svg width={size} height={size} viewBox="0 0 28 28" fill="none">
        <circle cx="14" cy="14" r="10" fill="#a855f7" stroke="#fef08a" strokeWidth="1.4" />
      </svg>
    }
  />
);
