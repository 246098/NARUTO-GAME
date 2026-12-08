import React, { useState } from 'react';
import {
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
      d="M2.5 9.5C3.5 6.5 8 5.5 14 5.5C20 5.5 24.5 6.5 25.5 9.5L22.2 18.2C20.2 20.4 17 21 14 21C11 21 7.8 20.4 5.8 18.2L2.5 9.5Z"
      fill="url(#ingotGrad)"
      stroke="#451a03"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
    <ellipse cx="14" cy="9.2" rx="6.8" ry="3.7" fill="#fef08a" stroke="#92400e" strokeWidth="1.2" />
    <path d="M6.8 11.4C10 14 18 14 21.2 11.4" stroke="#fef9c3" strokeWidth="1.3" strokeLinecap="round" />
    <defs>
      <linearGradient id="ingotGrad" x1="14" y1="5.5" x2="14" y2="21" gradientUnits="userSpaceOnUse">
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

export const ClassicSwordStatIcon: React.FC<IconProps> = ({ size = 17 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={{ flexShrink: 0 }}>
    <path
      d="M19.5 2.5L21.5 4.5L10.5 16.5L7.5 13.5L19.5 2.5Z"
      fill="url(#swordBlade)"
      stroke="#1e1b4b"
      strokeWidth="1.4"
      strokeLinejoin="round"
    />
    <path d="M5.5 12L12 18.5" stroke="#c084fc" strokeWidth="2.6" strokeLinecap="round" />
    <path d="M7.5 16.5L3.8 20.2" stroke="#9333ea" strokeWidth="2.8" strokeLinecap="round" />
    <circle cx="4" cy="20" r="1.4" fill="#fde047" />
    <defs>
      <linearGradient id="swordBlade" x1="8" y1="16" x2="21" y2="3" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#e2e8f0" />
        <stop offset="100%" stopColor="#f8fafc" />
      </linearGradient>
    </defs>
  </svg>
);

export const ClassicShieldStatIcon: React.FC<IconProps> = ({ size = 17 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={{ flexShrink: 0 }}>
    <circle cx="12" cy="12" r="9.5" fill="#5c3118" stroke="#c08457" strokeWidth="1.7" />
    <circle cx="12" cy="12" r="6.4" fill="#8b4d27" stroke="#fbbf24" strokeWidth="1.2" />
    <circle cx="12" cy="12" r="2.8" fill="#fde68a" stroke="#451a03" strokeWidth="1" />
    <circle cx="12" cy="4.2" r="1" fill="#fef08a" />
    <circle cx="12" cy="19.8" r="1" fill="#fef08a" />
    <circle cx="4.2" cy="12" r="1" fill="#fef08a" />
    <circle cx="19.8" cy="12" r="1" fill="#fef08a" />
  </svg>
);

export const ClassicMedalStatIcon: React.FC<IconProps> = ({ size = 17 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={{ flexShrink: 0 }}>
    <path d="M12 12L17.5 20.5H12.5L10 15" fill="#dc2626" stroke="#450a0a" strokeWidth="1.2" />
    <circle cx="10.5" cy="10" r="7" fill="#ec4899" stroke="#fbbf24" strokeWidth="1.8" />
    <circle cx="10.5" cy="10" r="4.2" fill="#f59e0b" stroke="#fef08a" strokeWidth="1" />
    <circle cx="10.5" cy="10" r="1.7" fill="#fffbeb" />
  </svg>
);

/* ==================== BottomNav 6 Illustrated Dock Icons ==================== */

export const DockHomeIcon: React.FC<IconProps> = ({ size = 54 }) => (
  <TexturedAssetImg
    src={DOCK_ICON_ASSETS.home}
    width={size}
    height={size}
    dropShadow="0 2px 3px rgba(0,0,0,0.45)"
    fallback={
      <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
        <ellipse cx="24" cy="40" rx="19" ry="5" fill="#14532d" stroke="#052e16" strokeWidth="1.5" />
        <rect x="14" y="25" width="20" height="14" rx="2" fill="#fef3c7" stroke="#451a03" strokeWidth="1.8" />
        <path d="M8 26L24 11L40 26H8Z" fill="#f59e0b" stroke="#451a03" strokeWidth="2" strokeLinejoin="round" />
      </svg>
    }
  />
);

export const DockTeamIcon: React.FC<IconProps> = ({ size = 54 }) => (
  <TexturedAssetImg
    src={DOCK_ICON_ASSETS.lineup}
    width={size}
    height={size}
    dropShadow="0 2px 3px rgba(0,0,0,0.45)"
    fallback={
      <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
        <rect x="8" y="14" width="32" height="14" rx="4" fill="#dc2626" stroke="#3b0712" strokeWidth="2" />
        <rect x="13" y="16" width="22" height="10" rx="2" fill="#cbd5e1" stroke="#1e293b" strokeWidth="1.6" />
      </svg>
    }
  />
);

export const DockBagIcon: React.FC<IconProps> = ({ size = 54 }) => (
  <TexturedAssetImg
    src={DOCK_ICON_ASSETS.bag}
    width={size}
    height={size}
    dropShadow="0 2px 3px rgba(0,0,0,0.45)"
    fallback={
      <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
        <rect x="11" y="9" width="26" height="8" rx="4" fill="#94a3b8" stroke="#1e293b" strokeWidth="1.8" />
        <path d="M11 16H37L39 38C39 40.5 36.5 42 33 42H15C11.5 42 9 40.5 9 38L11 16Z" fill="#f59e0b" stroke="#451a03" strokeWidth="2" />
      </svg>
    }
  />
);

export const DockCampaignIcon: React.FC<IconProps> = ({ size = 54 }) => (
  <TexturedAssetImg
    src={DOCK_ICON_ASSETS.campaign}
    width={size}
    height={size}
    dropShadow="0 2px 3px rgba(0,0,0,0.45)"
    fallback={
      <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
        <path d="M7 26L21 15L38 22L24 37L7 26Z" fill="#fef3c7" stroke="#451a03" strokeWidth="2" />
      </svg>
    }
  />
);

export const DockDuelIcon: React.FC<IconProps> = ({ size = 54 }) => (
  <TexturedAssetImg
    src={DOCK_ICON_ASSETS.treasure}
    width={size}
    height={size}
    dropShadow="0 2px 3px rgba(0,0,0,0.45)"
    fallback={
      <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
        <path d="M20 7L24 19L36 23L24 27L20 39L16 27L4 23L16 19L20 7Z" fill="#cbd5e1" stroke="#0f172a" strokeWidth="1.8" />
      </svg>
    }
  />
);

export const DockShopIcon: React.FC<IconProps> = ({ size = 54 }) => (
  <TexturedAssetImg
    src={DOCK_ICON_ASSETS.shop}
    width={size}
    height={size}
    dropShadow="0 2px 3px rgba(0,0,0,0.45)"
    fallback={
      <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
        <ellipse cx="24" cy="25" rx="15" ry="12.5" fill="#f59e0b" stroke="#451a03" strokeWidth="2" />
      </svg>
    }
  />
);

/* ==================== Central Village Mansion ("宅") & Edge Architecture ==================== */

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
      {stationId === 'mansion' ? (
        /* Classic cream-white & gold diamond-scroll gable plaque with bold black "宅" */
        <div
          style={{
            position: 'absolute',
            left: '48%',
            top: '42%',
            transform: 'translate(-50%, -50%)',
            pointerEvents: 'none',
          }}
        >
          <svg width={Math.round(width * 0.28)} height={Math.round(width * 0.24)} viewBox="0 0 54 44" fill="none">
            <path
              d="M27 3L50 17L42 40H12L4 17L27 3Z"
              fill="#fffdf5"
              stroke="#3b1d07"
              strokeWidth="2.6"
              strokeLinejoin="round"
            />
            <path
              d="M27 7L45 18L39 36H15L9 18L27 7Z"
              fill="#ffffff"
              stroke="#60a5fa"
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
            <text
              x="27"
              y="28.5"
              textAnchor="middle"
              fill="#111827"
              fontSize="22"
              fontWeight="900"
              style={{ fontFamily: '"PingFang SC", "Microsoft YaHei", serif' }}
            >
              宅
            </text>
          </svg>
        </div>
      ) : (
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
      )}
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

/* Left-edge cropped ancient monument + brazier flame matching reference */
export const HomeLeftEdgeMonument: React.FC = () => (
  <svg width="96" height="124" viewBox="0 0 96 124" fill="none" style={{ display: 'block', pointerEvents: 'none' }}>
    <defs>
      <linearGradient id="leftStoneMain" x1="0" y1="12" x2="58" y2="118" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#a7b192" />
        <stop offset="55%" stopColor="#7c8767" />
        <stop offset="100%" stopColor="#4c553e" />
      </linearGradient>
      <linearGradient id="leftStoneRing" x1="-6" y1="30" x2="36" y2="82" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#eef2df" />
        <stop offset="55%" stopColor="#c7cfb5" />
        <stop offset="100%" stopColor="#848f70" />
      </linearGradient>
      <linearGradient id="leftBrazierFlame" x1="66" y1="53" x2="66" y2="79" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#fef08a" />
        <stop offset="52%" stopColor="#f97316" />
        <stop offset="100%" stopColor="#dc2626" />
      </linearGradient>
    </defs>
    {/* Stone arch & monument slab */}
    <path d="M0 10L44 22L60 58V118H0V10Z" fill="url(#leftStoneMain)" stroke="#23281b" strokeWidth="2.2" />
    <path d="M0 24L33 34L45 64V118H0V24Z" fill="#9da788" fillOpacity="0.6" stroke="#37402a" strokeWidth="1.4" />
    {/* Circular stone emblem */}
    <circle cx="14" cy="57" r="27" fill="url(#leftStoneRing)" stroke="#323926" strokeWidth="2.4" />
    <circle cx="14" cy="57" r="19" fill="#8f9a7d" stroke="#454e36" strokeWidth="1.6" />
    <text x="12" y="63" textAnchor="middle" fill="#262c1c" fontSize="19" fontWeight="900">
      行
    </text>
    {/* Stone plinth & flame brazier */}
    <path d="M40 86H74L84 119H30L40 86Z" fill="#636b52" stroke="#22271b" strokeWidth="1.8" />
    <path d="M45 86H70L75 94H42L45 86Z" fill="#8f987b" />
    <path d="M48 76H76L72 90H52L48 76Z" fill="#7c4a26" stroke="#2d1708" strokeWidth="1.6" />
    <path
      d="M66 53C73 60 77 67 74 76C70 80 60 80 58 74C56 67 62 63 60 56C63 59 65 57 66 53Z"
      fill="url(#leftBrazierFlame)"
      stroke="#9a3412"
      strokeWidth="1.2"
    />
  </svg>
);

/* Right-edge cropped martial arena pavilion with striped flags, "跨" tag & "武" medallion */
export const HomeRightEdgeArena: React.FC = () => (
  <svg width="108" height="130" viewBox="0 0 108 130" fill="none" style={{ display: 'block', pointerEvents: 'none' }}>
    <defs>
      <linearGradient id="arenaRedWall" x1="16" y1="45" x2="104" y2="120" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#dc2626" />
        <stop offset="60%" stopColor="#991b1b" />
        <stop offset="100%" stopColor="#5f0f0f" />
      </linearGradient>
      <linearGradient id="arenaGoldTrim" x1="4" y1="32" x2="104" y2="64" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#fef08a" />
        <stop offset="55%" stopColor="#f59e0b" />
        <stop offset="100%" stopColor="#b45309" />
      </linearGradient>
    </defs>
    {/* Diagonal striped dojo banners */}
    <path d="M24 10L44 16L40 48L20 40L24 10Z" fill="#f8fafc" stroke="#1e293b" strokeWidth="1.6" />
    <path d="M23 20L42 26L41 34L22 28Z" fill="#b91c1c" />
    <path d="M54 4L74 10L70 44L50 36L54 4Z" fill="#e0f2fe" stroke="#1e293b" strokeWidth="1.6" />
    <path d="M53 16L72 22L71 30L52 24Z" fill="#1d4ed8" />
    {/* Pavilion roof & crimson wall */}
    <path d="M12 56L56 34L108 42V120H18L12 56Z" fill="url(#arenaRedWall)" stroke="#450a0a" strokeWidth="2.2" />
    <path d="M6 58L56 30L108 38L108 52L56 44L10 66L6 58Z" fill="url(#arenaGoldTrim)" stroke="#5c2806" strokeWidth="1.8" />
    {/* White "跨" seal tag */}
    <circle cx="34" cy="84" r="14.5" fill="#fffbeb" stroke="#451a03" strokeWidth="2" />
    <circle cx="34" cy="84" r="11.5" fill="#fef3c7" stroke="#b45309" strokeWidth="0.9" />
    <text x="34" y="89.5" textAnchor="middle" fill="#29160a" fontSize="14.5" fontWeight="900">
      跨
    </text>
    {/* Large red-rimmed golden "武" medallion */}
    <circle cx="86" cy="76" r="24.5" fill="url(#arenaGoldTrim)" stroke="#7f1d1d" strokeWidth="3.8" />
    <circle cx="86" cy="76" r="18.5" fill="#fef08a" stroke="#b45309" strokeWidth="1.3" />
    <text x="86" y="84.5" textAnchor="middle" fill="#1f1203" fontSize="22" fontWeight="900">
      武
    </text>
    {/* Torch on left plinth */}
    <rect x="14" y="89" width="5" height="22" fill="#78350f" stroke="#291204" strokeWidth="1.2" />
    <path d="M16.5 74C20 78 22 83 19.5 87C17.5 89 14.5 89 13.5 86C12.5 82 15 78 16.5 74Z" fill="#f97316" stroke="#9a3412" strokeWidth="1" />
  </svg>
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
      <ellipse cx="190" cy="36" rx="148" ry="21" stroke="#fef08a" strokeOpacity="0.45" strokeWidth="2.4" strokeDasharray="10 6" />
      <ellipse cx="190" cy="36" rx="140" ry="18" stroke="#b45309" strokeOpacity="0.65" strokeWidth="1.4" />
      {nodes.map((n) => (
        <g key={n.base} opacity={0.4 + Math.max(0, n.depth + 0.5) * 0.45}>
          <circle cx={n.x} cy={n.y} r={n.depth > 0.5 ? 5.5 : 4} fill="#fbbf24" stroke="#451a03" strokeWidth="1.5" />
          <circle cx={n.x} cy={n.y} r="1.8" fill="#fffbeb" />
        </g>
      ))}
    </svg>
  );
};

/* ==================== Plaza Portal Icons ==================== */

export const PortalTreasureIcon: React.FC<IconProps> = ({ size = 62 }) => (
  <TexturedAssetImg
    src={PORTAL_ASSETS.treasure}
    alt="夺宝"
    width={size}
    height={size}
    dropShadow="0 4px 7px rgba(0,0,0,0.65)"
    fallback={
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
        <circle cx="21" cy="41" r="12.5" fill="#cbd5e1" stroke="#1e293b" strokeWidth="2" />
        <circle cx="42" cy="39" r="12.5" fill="#cbd5e1" stroke="#1e293b" strokeWidth="2" />
      </svg>
    }
  />
);

export const PortalOrgIcon: React.FC<IconProps> = ({ size = 84 }) => (
  <TexturedAssetImg
    src={PORTAL_ASSETS.org}
    alt="组织"
    width={size}
    height={Math.round(size * 0.88)}
    dropShadow="0 6px 10px rgba(0,0,0,0.68)"
    fallback={
      <svg width={size} height={size * 0.85} viewBox="0 0 76 64" fill="none">
        <ellipse cx="38" cy="49" rx="25" ry="7" fill="#d97706" stroke="#451a03" strokeWidth="1.8" />
        <rect x="14" y="18" width="48" height="24" rx="12" fill="#dc2626" stroke="#fff" strokeWidth="2" />
      </svg>
    }
  />
);

export const PortalWarIcon: React.FC<IconProps> = ({ size = 62 }) => (
  <TexturedAssetImg
    src={PORTAL_ASSETS.war}
    alt="国战"
    width={size}
    height={size}
    dropShadow="0 4px 7px rgba(0,0,0,0.65)"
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
    dropShadow="0 4px 7px rgba(0,0,0,0.65)"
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
    dropShadow="0 4px 7px rgba(0,0,0,0.65)"
    fallback={
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
        <path d="M15 24L27 29L32 19L37 29L49 24L42 38H22L15 24Z" fill="#fbbf24" stroke="#451a03" strokeWidth="1.8" />
      </svg>
    }
  />
);

const VILLAGE_SEAL_PALETTE: Record<string, { top: string; mid: string; bot: string; stroke: string; glow: string }> = {
  火: { top: '#fef08a', mid: '#fb923c', bot: '#ea580c', stroke: '#3b0703', glow: 'rgba(239, 68, 68, 0.55)' },
  风: { top: '#ecfccb', mid: '#4ade80', bot: '#15803d', stroke: '#052e16', glow: 'rgba(74, 222, 128, 0.5)' },
  雷: { top: '#fef9c3', mid: '#facc15', bot: '#ca8a04', stroke: '#422006', glow: 'rgba(250, 204, 21, 0.55)' },
  水: { top: '#e0f2fe', mid: '#38bdf8', bot: '#0284c7', stroke: '#082f49', glow: 'rgba(56, 189, 248, 0.55)' },
  土: { top: '#fef3c7', mid: '#f59e0b', bot: '#92400e', stroke: '#451a03', glow: 'rgba(245, 158, 11, 0.5)' },
};

/* Classic center plaza emblem: crimson-outlined Konoha/flame leaf swirl silhouette + huge bold golden-orange kanji */
export const PlazaVillageSealSvg: React.FC<{ kanji?: string; color?: string; size?: number }> = ({
  kanji = '火',
  color,
  size = 94,
}) => {
  const pal = VILLAGE_SEAL_PALETTE[kanji] ?? {
    top: '#fef08a',
    mid: color ?? '#fb923c',
    bot: '#ea580c',
    stroke: '#3b0703',
    glow: 'rgba(239, 68, 68, 0.55)',
  };
  const gradId = `sealText_${kanji}`;
  const w = Math.round(size * 1.18);
  const h = Math.round(size * 0.88);

  return (
    <div style={{ position: 'relative', width: w, height: h, pointerEvents: 'none' }}>
      <svg
        width={w}
        height={h}
        viewBox="0 0 118 88"
        fill="none"
        style={{ display: 'block', filter: `drop-shadow(0 0 8px ${pal.glow})` }}
      >
        <defs>
          <linearGradient id={gradId} x1="59" y1="16" x2="59" y2="70" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={pal.top} />
            <stop offset="45%" stopColor={pal.mid} />
            <stop offset="100%" stopColor={pal.bot} />
          </linearGradient>
        </defs>
        {/* Konoha leaf swirl silhouette embedded on dark stone plaza */}
        <path
          d="M14 58L28 46C28 28 44 16 64 18C84 20 96 34 94 50C92 64 78 72 60 72C42 72 30 62 32 48C34 36 46 30 58 32C68 34 74 42 70 50C67 56 58 58 53 54"
          stroke="#ef4444"
          strokeOpacity="0.82"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="rgba(185, 28, 28, 0.14)"
        />
        <path
          d="M92 28L104 22L97 34"
          stroke="#ef4444"
          strokeOpacity="0.85"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Thick dark outline behind kanji */}
        <text
          x="59"
          y="63"
          textAnchor="middle"
          fill={pal.stroke}
          fontSize="50"
          fontWeight="900"
          stroke={pal.stroke}
          strokeWidth="7"
          strokeLinejoin="round"
          paintOrder="stroke"
          style={{ fontFamily: '"PingFang SC", "Microsoft YaHei", serif' }}
        >
          {kanji}
        </text>
        {/* Gradient fill */}
        <text
          x="59"
          y="63"
          textAnchor="middle"
          fill={`url(#${gradId})`}
          fontSize="50"
          fontWeight="900"
          stroke="#fffbeb"
          strokeOpacity="0.45"
          strokeWidth="0.9"
          style={{ fontFamily: '"PingFang SC", "Microsoft YaHei", serif' }}
        >
          {kanji}
        </text>
      </svg>
    </div>
  );
};

export const PlazaFireSealSvg: React.FC<IconProps> = ({ size = 94 }) => (
  <PlazaVillageSealSvg kanji="火" size={size} />
);

/* ==================== Floating Sky Activity Icons ==================== */

export const FloatRankIcon: React.FC<IconProps> = ({ size = 46 }) => (
  <div style={{ position: 'relative', width: size, height: size, pointerEvents: 'none' }}>
    <TexturedAssetImg
      src={FLOAT_ICON_ASSETS.rank}
      width={size}
      height={size}
      dropShadow="0 2px 5px rgba(0,0,0,0.55)"
      fallback={
        <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
          <path d="M12 10L34 14L28 40L8 34L12 10Z" fill="#0284c7" stroke="#0f172a" strokeWidth="2" />
        </svg>
      }
    />
    <span
      style={{
        position: 'absolute',
        left: '48%',
        top: '56%',
        transform: 'translate(-50%, -50%) rotate(10deg)',
        fontSize: Math.round(size * 0.36),
        fontWeight: 900,
        color: '#1e3a8a',
        textShadow: '0 1px 0 rgba(255,255,255,0.9)',
        lineHeight: 1,
      }}
    >
      榜
    </span>
  </div>
);

export const FloatChestIcon: React.FC<IconProps> = ({ size = 44 }) => (
  <TexturedAssetImg
    src={FLOAT_ICON_ASSETS.chest}
    width={size}
    height={size}
    dropShadow="0 2px 5px rgba(0,0,0,0.55)"
    fallback={
      <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
        <rect x="3" y="3" width="42" height="42" rx="9" fill="#581c87" stroke="#fbbf24" strokeWidth="2.4" />
      </svg>
    }
  />
);

export const FloatSuperNinjaIcon: React.FC<IconProps> = ({ size = 44 }) => (
  <div
    style={{
      position: 'relative',
      width: size,
      height: size,
      borderRadius: 9,
      background: 'radial-gradient(circle at 38% 32%, #4c1d95 0%, #1e1035 70%, #0d0718 100%)',
      border: '2px solid #facc15',
      boxShadow: 'inset 0 1px 4px rgba(255,255,255,0.28), 0 3px 6px rgba(0,0,0,0.6)',
      overflow: 'hidden',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      pointerEvents: 'none',
    }}
  >
    {/* Subtle fiery accent behind calligraphy */}
    <div
      style={{
        position: 'absolute',
        inset: 0,
        background: 'radial-gradient(circle at 75% 78%, rgba(249,115,22,0.5) 0%, transparent 55%)',
      }}
    />
    <span
      className="outline-gold"
      style={{
        position: 'relative',
        zIndex: 1,
        fontSize: Math.round(size * 0.42),
        fontWeight: 900,
        lineHeight: 0.92,
        letterSpacing: -1,
      }}
    >
      超
    </span>
    <span
      className="outline-gold"
      style={{
        position: 'relative',
        zIndex: 1,
        fontSize: Math.round(size * 0.42),
        fontWeight: 900,
        lineHeight: 0.92,
        letterSpacing: -1,
      }}
    >
      忍
    </span>
    <span
      style={{
        position: 'absolute',
        right: 2,
        bottom: 1,
        fontSize: 9,
        lineHeight: 1,
      }}
    >
      🔥
    </span>
  </div>
);

export const FloatWheelIcon: React.FC<IconProps> = ({ size = 44 }) => (
  <TexturedAssetImg
    src={FLOAT_ICON_ASSETS.wheel}
    width={size}
    height={size}
    dropShadow="0 2px 5px rgba(0,0,0,0.55)"
    fallback={
      <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
        <rect x="3" y="3" width="42" height="42" rx="9" fill="#0c4a6e" stroke="#fbbf24" strokeWidth="2.4" />
      </svg>
    }
  />
);

export const FloatExpIcon: React.FC<IconProps> = ({ size = 44 }) => (
  <div
    style={{
      position: 'relative',
      width: size,
      height: size,
      borderRadius: 9,
      background: 'radial-gradient(circle at 50% 40%, #a21caf 0%, #581c87 65%, #3b0764 100%)',
      border: '2px solid #facc15',
      boxShadow: 'inset 0 1px 4px rgba(255,255,255,0.38), 0 3px 6px rgba(0,0,0,0.55)',
      overflow: 'hidden',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      pointerEvents: 'none',
    }}
  >
    <div style={{ marginTop: 3, marginLeft: 2 }}>
      <TexturedAssetImg
        src={FLOAT_ICON_ASSETS.exp}
        width={size - 8}
        height={size - 8}
        dropShadow="0 1px 2px rgba(0,0,0,0.5)"
        fallback={
          <svg width={size - 8} height={size - 8} viewBox="0 0 44 44" fill="none">
            <path d="M25 6L38 17H31V33H19V17H12L25 6Z" fill="#22c55e" stroke="#052e16" strokeWidth="2" />
          </svg>
        }
      />
    </div>
    <span
      className="outline-white"
      style={{
        position: 'absolute',
        left: 3,
        top: 2,
        fontSize: 9.5,
        fontWeight: 900,
        lineHeight: 1,
        letterSpacing: -0.3,
      }}
    >
      EXP
    </span>
  </div>
);

export const FloatDailyIcon: React.FC<IconProps> = ({ size = 42 }) => (
  <TexturedAssetImg
    src={FLOAT_ICON_ASSETS.daily}
    width={size}
    height={size}
    dropShadow="0 2px 5px rgba(0,0,0,0.55)"
    fallback={
      <svg width={size} height={size} viewBox="0 0 44 44" fill="none">
        <path d="M7 18L22 10L37 18V33H7V18Z" fill="#b45309" stroke="#270e04" strokeWidth="1.8" />
      </svg>
    }
  />
);

export const FloatTradeIcon: React.FC<IconProps> = ({ size = 44 }) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: 9,
      background: 'linear-gradient(180deg, #731619 0%, #440b0d 100%)',
      border: '1.5px solid #e6c496',
      boxShadow: 'inset 0 1px 2px rgba(255,255,255,0.22), 0 2px 5px rgba(0,0,0,0.58)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '4px 2px 2px',
      pointerEvents: 'none',
    }}
  >
    <svg width={Math.round(size * 0.56)} height={Math.round(size * 0.44)} viewBox="0 0 28 22" fill="none">
      <path d="M14 2V19M8 19H20M5 6H23" stroke="#fffbeb" strokeWidth="2" strokeLinecap="round" />
      <path d="M5 6L2.5 12H7.5L5 6ZM23 6L20.5 12H25.5L23 6Z" stroke="#fffbeb" strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
    <span className="outline-white" style={{ fontSize: 10.5, fontWeight: 900, lineHeight: 1 }}>
      交易
    </span>
  </div>
);

export const FloatInheritIcon: React.FC<IconProps> = ({ size = 44 }) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: 9,
      background: 'linear-gradient(180deg, #731619 0%, #440b0d 100%)',
      border: '1.5px solid #e6c496',
      boxShadow: 'inset 0 1px 2px rgba(255,255,255,0.22), 0 2px 5px rgba(0,0,0,0.58)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '4px 2px 2px',
      pointerEvents: 'none',
    }}
  >
    <svg width={Math.round(size * 0.52)} height={Math.round(size * 0.44)} viewBox="0 0 24 22" fill="none">
      <path
        d="M17.5 7.5A6.5 6.5 0 1 0 18.2 13.8"
        stroke="#fffbeb"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path d="M18.5 4.2L19.2 9L14.6 8.3" stroke="#fffbeb" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="12" cy="11.5" r="2.1" fill="#fffbeb" />
    </svg>
    <span className="outline-white" style={{ fontSize: 10.5, fontWeight: 900, lineHeight: 1 }}>
      继承
    </span>
  </div>
);

export const FloatEventIcon: React.FC<IconProps> = ({ size = 44 }) => (
  <TexturedAssetImg
    src={FLOAT_ICON_ASSETS.event}
    width={size}
    height={size}
    dropShadow="0 2px 5px rgba(0,0,0,0.55)"
    fallback={
      <svg width={size} height={size} viewBox="0 0 46 46" fill="none">
        <circle cx="23" cy="23" r="14" fill="#dc2626" stroke="#fbbf24" strokeWidth="2" />
      </svg>
    }
  />
);

export const FloatSevenDayIcon: React.FC<IconProps> = ({ size = 42 }) => (
  <TexturedAssetImg
    src={FLOAT_ICON_ASSETS.sevenDay}
    width={size}
    height={size}
    dropShadow="0 2px 5px rgba(0,0,0,0.55)"
    fallback={
      <svg width={size} height={size} viewBox="0 0 44 44" fill="none">
        <circle cx="22" cy="24" r="13" fill="#4338ca" stroke="#1e1b4b" strokeWidth="1.8" />
      </svg>
    }
  />
);

/* ==================== 8-Icon Bottom Strip Mini Art ==================== */

export type SubStripKey = 'ninshu' | 'intel' | 'evolve' | 'dunjia' | 'soul' | 'temper' | 'train' | 'reincarnate';

export const SubStripIcon: React.FC<{ kind: SubStripKey; size?: number }> = ({ kind, size = 40 }) => (
  <TexturedAssetImg
    src={SUB_STRIP_ASSETS[kind]}
    alt={kind}
    width={size}
    height={size}
    dropShadow="0 2px 3px rgba(0,0,0,0.65)"
    fallback={
      <svg width={size} height={size} viewBox="0 0 28 28" fill="none">
        <circle cx="14" cy="14" r="10" fill="#a855f7" stroke="#fef08a" strokeWidth="1.4" />
      </svg>
    }
  />
);
