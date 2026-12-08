import React, { useState } from 'react';
import {
  BUILDING_ASSETS,
  DOCK_ICON_ASSETS,
  FLOAT_ICON_ASSETS,
  PORTAL_ASSETS,
  STATION_META,
  SUB_STRIP_ASSETS,
  VILLAGE_SEAL_ASSETS,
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

/* Left-edge cropped ancient monument matching original APK stele sprite */
export const HomeLeftEdgeMonument: React.FC = () => (
  <TexturedAssetImg
    src={BUILDING_ASSETS.stele}
    alt="忍界碑"
    width={108}
    height={112}
    dropShadow="0 4px 8px rgba(0,0,0,0.55)"
    fallback={
      <svg width="96" height="124" viewBox="0 0 96 124" fill="none" style={{ display: 'block', pointerEvents: 'none' }}>
        <path d="M0 10L44 22L60 58V118H0V10Z" fill="#7c8767" stroke="#23281b" strokeWidth="2.2" />
        <circle cx="14" cy="57" r="27" fill="#c7cfb5" stroke="#323926" strokeWidth="2.4" />
        <text x="12" y="63" textAnchor="middle" fill="#262c1c" fontSize="19" fontWeight="900">界</text>
      </svg>
    }
  />
);

/* Right-edge cropped martial arena pavilion matching original APK dojo sprite */
export const HomeRightEdgeArena: React.FC = () => (
  <TexturedAssetImg
    src={BUILDING_ASSETS.dojo}
    alt="跨服演武馆"
    width={118}
    height={106}
    dropShadow="0 4px 8px rgba(0,0,0,0.55)"
    fallback={
      <svg width="108" height="130" viewBox="0 0 108 130" fill="none" style={{ display: 'block', pointerEvents: 'none' }}>
        <path d="M12 56L56 34L108 42V120H18L12 56Z" fill="#991b1b" stroke="#450a0a" strokeWidth="2.2" />
        <circle cx="86" cy="76" r="24.5" fill="#fbbf24" stroke="#7f1d1d" strokeWidth="3.8" />
        <text x="86" y="84.5" textAnchor="middle" fill="#1f1203" fontSize="22" fontWeight="900">武</text>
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
  const sealSrc = VILLAGE_SEAL_ASSETS[kanji] ?? BUILDING_ASSETS.villageSealBase;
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
    <TexturedAssetImg
      src={sealSrc}
      alt={kanji}
      width={size}
      height={size}
      dropShadow={`0 0 10px ${pal.glow}`}
      fallback={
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
            <text
              x="59"
              y="63"
              textAnchor="middle"
              fill={`url(#${gradId})`}
              fontSize="50"
              fontWeight="900"
              style={{ fontFamily: '"PingFang SC", "Microsoft YaHei", serif' }}
            >
              {kanji}
            </text>
          </svg>
        </div>
      }
    />
  );
};

export const PlazaFireSealSvg: React.FC<IconProps> = ({ size = 94 }) => (
  <PlazaVillageSealSvg kanji="火" size={size} />
);

/* ==================== Floating Sky Activity Icons ==================== */

export const FloatRankIcon: React.FC<IconProps> = ({ size = 46 }) => (
  <TexturedAssetImg
    src={FLOAT_ICON_ASSETS.rank}
    alt="排行榜"
    width={size}
    height={size}
    dropShadow="0 2px 5px rgba(0,0,0,0.55)"
    fallback={
      <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
        <path d="M12 10L34 14L28 40L8 34L12 10Z" fill="#0284c7" stroke="#0f172a" strokeWidth="2" />
      </svg>
    }
  />
);

export const FloatChestIcon: React.FC<IconProps> = ({ size = 44 }) => (
  <TexturedAssetImg
    src={FLOAT_ICON_ASSETS.chest}
    alt="宝箱"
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
  <TexturedAssetImg
    src={FLOAT_ICON_ASSETS.superNinja}
    alt="超忍"
    width={size}
    height={size}
    dropShadow="0 2px 5px rgba(0,0,0,0.55)"
    fallback={
      <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
        <rect x="3" y="3" width="42" height="42" rx="9" fill="#2e1065" stroke="#facc15" strokeWidth="2.4" />
      </svg>
    }
  />
);

export const FloatWheelIcon: React.FC<IconProps> = ({ size = 44 }) => (
  <TexturedAssetImg
    src={FLOAT_ICON_ASSETS.wheel}
    alt="转盘"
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
  <TexturedAssetImg
    src={FLOAT_ICON_ASSETS.exp}
    alt="EXP"
    width={size}
    height={size}
    dropShadow="0 2px 5px rgba(0,0,0,0.55)"
    fallback={
      <svg width={size} height={size} viewBox="0 0 44 44" fill="none">
        <path d="M25 6L38 17H31V33H19V17H12L25 6Z" fill="#22c55e" stroke="#052e16" strokeWidth="2" />
      </svg>
    }
  />
);

export const FloatDailyIcon: React.FC<IconProps> = ({ size = 42 }) => (
  <TexturedAssetImg
    src={FLOAT_ICON_ASSETS.daily}
    alt="每日奖励"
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
  <TexturedAssetImg
    src={FLOAT_ICON_ASSETS.trade}
    alt="交易"
    width={size}
    height={size}
    dropShadow="0 2px 5px rgba(0,0,0,0.55)"
    fallback={
      <svg width={size} height={size} viewBox="0 0 44 44" fill="none">
        <rect x="3" y="3" width="38" height="38" rx="9" fill="#731619" stroke="#e6c496" strokeWidth="1.8" />
      </svg>
    }
  />
);

export const FloatInheritIcon: React.FC<IconProps> = ({ size = 44 }) => (
  <TexturedAssetImg
    src={FLOAT_ICON_ASSETS.inherit}
    alt="继承"
    width={size}
    height={size}
    dropShadow="0 2px 5px rgba(0,0,0,0.55)"
    fallback={
      <svg width={size} height={size} viewBox="0 0 44 44" fill="none">
        <rect x="3" y="3" width="38" height="38" rx="9" fill="#731619" stroke="#e6c496" strokeWidth="1.8" />
      </svg>
    }
  />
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
