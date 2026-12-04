import React from 'react';

interface IconProps {
  size?: number;
}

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
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
    <ellipse cx="24" cy="40" rx="19" ry="5" fill="#14532d" stroke="#052e16" strokeWidth="1.5" />
    <circle cx="11" cy="31" r="6" fill="#22c55e" stroke="#052e16" strokeWidth="1.6" />
    <circle cx="37" cy="31" r="6" fill="#16a34a" stroke="#052e16" strokeWidth="1.6" />
    <rect x="14" y="25" width="20" height="14" rx="2" fill="#fef3c7" stroke="#451a03" strokeWidth="1.8" />
    <rect x="21" y="30" width="6" height="9" fill="#92400e" stroke="#451a03" strokeWidth="1.2" />
    <path d="M8 26L24 11L40 26H8Z" fill="#f59e0b" stroke="#451a03" strokeWidth="2" strokeLinejoin="round" />
    <path d="M13 24L24 13.5L35 24" stroke="#fef08a" strokeWidth="1.8" strokeLinecap="round" />
    <rect x="22" y="7" width="4" height="5" rx="1" fill="#fde047" stroke="#451a03" strokeWidth="1.2" />
  </svg>
);

export const DockTeamIcon: React.FC<IconProps> = ({ size = 34 }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
    <path
      d="M8 21C10 15 17 12 25 12C33 12 39 16 40 22L38 28C32 30 16 30 10 27L8 21Z"
      fill="#dc2626"
      stroke="#3b0712"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <path d="M36 24L45 31L40 34L33 27" fill="#b91c1c" stroke="#3b0712" strokeWidth="1.8" strokeLinejoin="round" />
    <path d="M34 27L41 37L36 39L30 29" fill="#991b1b" stroke="#3b0712" strokeWidth="1.8" strokeLinejoin="round" />
    <rect x="12" y="15" width="22" height="11" rx="2.5" fill="url(#plateMetal)" stroke="#1e293b" strokeWidth="1.8" />
    <circle cx="15" cy="18" r="1.1" fill="#334155" />
    <circle cx="15" cy="23" r="1.1" fill="#334155" />
    <circle cx="31" cy="18" r="1.1" fill="#334155" />
    <circle cx="31" cy="23" r="1.1" fill="#334155" />
    <path
      d="M23 17.5C24.8 17.5 26 18.8 26 20.5C26 22.2 24.5 23.5 22.8 23.5C21.3 23.5 20.2 22.4 20.2 21C20.2 19.9 21.1 19 22.2 19C23.1 19 23.7 19.6 23.7 20.4"
      stroke="#1e293b"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
    <defs>
      <linearGradient id="plateMetal" x1="12" y1="15" x2="34" y2="26">
        <stop offset="0%" stopColor="#f8fafc" />
        <stop offset="50%" stopColor="#cbd5e1" />
        <stop offset="100%" stopColor="#64748b" />
      </linearGradient>
    </defs>
  </svg>
);

export const DockBagIcon: React.FC<IconProps> = ({ size = 34 }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
    <rect x="11" y="9" width="26" height="8" rx="4" fill="#94a3b8" stroke="#1e293b" strokeWidth="1.8" />
    <rect x="15" y="9" width="3" height="8" fill="#475569" />
    <rect x="30" y="9" width="3" height="8" fill="#475569" />
    <path
      d="M11 16H37L39 38C39 40.5 36.5 42 33 42H15C11.5 42 9 40.5 9 38L11 16Z"
      fill="url(#bagOrange)"
      stroke="#451a03"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <path d="M11 18C15 26 33 26 37 18" fill="#f59e0b" stroke="#451a03" strokeWidth="1.6" />
    <circle cx="24" cy="24" r="6.5" fill="#fef08a" stroke="#78350f" strokeWidth="1.4" />
    <text x="24" y="27.5" textAnchor="middle" fill="#991b1b" fontSize="9.5" fontWeight="900">忍</text>
    <rect x="16" y="31" width="16" height="7" rx="2" fill="#d97706" stroke="#451a03" strokeWidth="1.4" />
    <defs>
      <linearGradient id="bagOrange" x1="24" y1="16" x2="24" y2="42">
        <stop offset="0%" stopColor="#fbbf24" />
        <stop offset="100%" stopColor="#ea580c" />
      </linearGradient>
    </defs>
  </svg>
);

export const DockCampaignIcon: React.FC<IconProps> = ({ size = 34 }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
    <path
      d="M7 26L21 15L38 22L24 37L7 26Z"
      fill="#fef3c7"
      stroke="#451a03"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <path d="M13 26C17 23 21 28 27 23" stroke="#b45309" strokeWidth="1.8" strokeDasharray="3 2" strokeLinecap="round" />
    <circle cx="27" cy="22" r="2.2" fill="#dc2626" />
    <path d="M35 19L41 25L27 39L21 33Z" fill="#d97706" stroke="#451a03" strokeWidth="1.6" strokeLinejoin="round" />
    {/* Kunai sticking out */}
    <path d="M27 8L31 19L25 21L27 8Z" fill="#e2e8f0" stroke="#1e293b" strokeWidth="1.6" strokeLinejoin="round" />
    <line x1="28" y1="20" x2="29" y2="25" stroke="#475569" strokeWidth="2.4" />
  </svg>
);

export const DockDuelIcon: React.FC<IconProps> = ({ size = 34 }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
    {/* Kunai */}
    <path d="M36 9L25 26L21 22L36 9Z" fill="#cbd5e1" stroke="#1e293b" strokeWidth="1.8" strokeLinejoin="round" />
    <line x1="22" y1="25" x2="15" y2="33" stroke="#334155" strokeWidth="3" strokeLinecap="round" />
    <circle cx="13" cy="35" r="3" fill="none" stroke="#1e293b" strokeWidth="2" />
    {/* 4-point Shuriken */}
    <path
      d="M20 7L24 19L36 23L24 27L20 39L16 27L4 23L16 19L20 7Z"
      fill="url(#shurikenMetal)"
      stroke="#0f172a"
      strokeWidth="1.8"
      strokeLinejoin="round"
    />
    <circle cx="20" cy="23" r="3.5" fill="#1e293b" stroke="#f8fafc" strokeWidth="1.2" />
    <defs>
      <linearGradient id="shurikenMetal" x1="4" y1="7" x2="36" y2="39">
        <stop offset="0%" stopColor="#f8fafc" />
        <stop offset="55%" stopColor="#94a3b8" />
        <stop offset="100%" stopColor="#475569" />
      </linearGradient>
    </defs>
  </svg>
);

export const DockShopIcon: React.FC<IconProps> = ({ size = 34 }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
    {/* Ears */}
    <path d="M12 16L10 8L19 13" fill="#fbbf24" stroke="#451a03" strokeWidth="1.8" strokeLinejoin="round" />
    <path d="M36 16L38 8L29 13" fill="#fbbf24" stroke="#451a03" strokeWidth="1.8" strokeLinejoin="round" />
    {/* Coin slot */}
    <rect x="20" y="9" width="8" height="2.6" rx="1.2" fill="#78350f" />
    {/* Legs */}
    <rect x="13" y="34" width="6" height="7" rx="2" fill="#d97706" stroke="#451a03" strokeWidth="1.6" />
    <rect x="29" y="34" width="6" height="7" rx="2" fill="#d97706" stroke="#451a03" strokeWidth="1.6" />
    {/* Body */}
    <ellipse cx="24" cy="25" rx="15" ry="12.5" fill="url(#pigGold)" stroke="#451a03" strokeWidth="2" />
    {/* Pearl collar */}
    <path d="M12 29C17 34 31 34 36 29" stroke="#fef08a" strokeWidth="2.4" strokeDasharray="1 4" strokeLinecap="round" />
    {/* Eyes & Snout */}
    <circle cx="17.5" cy="21.5" r="1.8" fill="#1e293b" />
    <circle cx="30.5" cy="21.5" r="1.8" fill="#1e293b" />
    <ellipse cx="24" cy="25.5" rx="5.5" ry="4" fill="#fde047" stroke="#78350f" strokeWidth="1.4" />
    <circle cx="22" cy="25.5" r="1" fill="#78350f" />
    <circle cx="26" cy="25.5" r="1" fill="#78350f" />
    <defs>
      <radialGradient id="pigGold" cx="38%" cy="32%" r="68%">
        <stop offset="0%" stopColor="#fef08a" />
        <stop offset="60%" stopColor="#f59e0b" />
        <stop offset="100%" stopColor="#b45309" />
      </radialGradient>
    </defs>
  </svg>
);

/* ==================== Central Village Mansion ("宅") ==================== */

export const HomeMansionSvg: React.FC<{ width?: number }> = ({ width = 166 }) => (
  <svg width={width} height={width * 0.88} viewBox="0 0 200 176" fill="none">
    <defs>
      <radialGradient id="chakraGlow" cx="50%" cy="48%" r="50%">
        <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.95" />
        <stop offset="55%" stopColor="#0284c7" stopOpacity="0.7" />
        <stop offset="100%" stopColor="#0369a1" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="flameBlue" x1="100" y1="6" x2="100" y2="75" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#7dd3fc" />
        <stop offset="55%" stopColor="#0ea5e9" />
        <stop offset="100%" stopColor="#1d4ed8" />
      </linearGradient>
      <linearGradient id="mansionRoof" x1="100" y1="64" x2="100" y2="120" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#fef08a" />
        <stop offset="50%" stopColor="#84cc16" />
        <stop offset="100%" stopColor="#15803d" />
      </linearGradient>
    </defs>

    {/* Ground shadow */}
    <ellipse cx="100" cy="156" rx="80" ry="14" fill="rgba(20,10,5,0.45)" />

    {/* Animated Blue Chakra Flame Aura behind roof */}
    <g className="chakra-flame-anim" style={{ transformOrigin: '100px 68px' }}>
      <circle cx="96" cy="48" r="44" fill="url(#chakraGlow)" />
      <path
        d="M52 68C48 45 64 26 84 25C92 10 112 6 122 18C136 16 148 30 144 48C149 58 144 68 132 72H62C56 72 52 70 52 68Z"
        fill="url(#flameBlue)"
        stroke="#bae6fd"
        strokeWidth="1.6"
      />
      <path
        d="M68 66C66 49 78 36 92 38C98 26 112 24 118 34C128 36 132 50 124 66H68Z"
        fill="#bae6fd"
        fillOpacity="0.45"
      />
    </g>

    {/* Cherry Blossoms left & right */}
    <g>
      <circle cx="30" cy="128" r="14" fill="#f472b6" stroke="#831843" strokeWidth="1.5" />
      <circle cx="42" cy="120" r="11" fill="#fbcfe8" stroke="#9d174d" strokeWidth="1.3" />
      <circle cx="22" cy="138" r="10" fill="#ec4899" stroke="#831843" strokeWidth="1.4" />
      <circle cx="170" cy="128" r="14" fill="#f472b6" stroke="#831843" strokeWidth="1.5" />
      <circle cx="158" cy="120" r="11" fill="#fbcfe8" stroke="#9d174d" strokeWidth="1.3" />
      <circle cx="178" cy="138" r="10" fill="#ec4899" stroke="#831843" strokeWidth="1.4" />
    </g>

    {/* Mansion Base Terrace & Pillars */}
    <polygon points="34,148 166,148 176,158 24,158" fill="#7c2d12" stroke="#270e04" strokeWidth="1.8" />
    <rect x="46" y="114" width="108" height="34" fill="#fef3c7" stroke="#451a03" strokeWidth="1.8" />
    <rect x="44" y="114" width="12" height="34" fill="#dc2626" stroke="#450a0a" strokeWidth="1.4" />
    <rect x="144" y="114" width="12" height="34" fill="#dc2626" stroke="#450a0a" strokeWidth="1.4" />

    {/* Center Crimson Gate */}
    <path d="M84 148V122C84 117 116 117 116 122V148H84Z" fill="#7f1d1d" stroke="#fbbf24" strokeWidth="1.6" />
    <rect x="91" y="123" width="18" height="7" rx="1.5" fill="#d97706" stroke="#451a03" strokeWidth="1" />
    <line x1="100" y1="130" x2="100" y2="148" stroke="#450a0a" strokeWidth="1.5" />

    {/* Ornate Curved Main Roof */}
    <path
      d="M22 114C34 102 48 86 64 78H136C152 86 166 102 178 114C160 119 132 121 100 121C68 121 40 119 22 114Z"
      fill="url(#mansionRoof)"
      stroke="#1e293b"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    {/* Crimson corner roof flares */}
    <path d="M22 114C34 105 46 94 56 84L65 89C56 101 44 110 34 117Z" fill="#dc2626" stroke="#450a0a" strokeWidth="1.4" />
    <path d="M178 114C166 105 154 94 144 84L135 89C144 101 156 110 166 117Z" fill="#dc2626" stroke="#450a0a" strokeWidth="1.4" />

    {/* Upper Spire */}
    <path d="M58 80L100 54L142 80H58Z" fill="#ea580c" stroke="#451a03" strokeWidth="1.8" strokeLinejoin="round" />
    <path d="M72 78L100 60L128 78" fill="#fbbf24" stroke="#78350f" strokeWidth="1.4" />
    <circle cx="100" cy="50" r="5" fill="#fde047" stroke="#451a03" strokeWidth="1.5" />

    {/* Prominent "宅" Plaque */}
    <path
      d="M78 72L100 62L122 72L120 100L100 107L80 100Z"
      fill="#fffbeb"
      stroke="#b45309"
      strokeWidth="2.5"
      strokeLinejoin="round"
    />
    <path
      d="M82 75L100 66.5L118 75L116 97.5L100 103L84 97.5Z"
      fill="#fef3c7"
      stroke="#f59e0b"
      strokeWidth="1.2"
    />
    <text
      x="100"
      y="94"
      textAnchor="middle"
      fill="#14532d"
      fontSize="24"
      fontWeight="900"
      stroke="#ffffff"
      strokeWidth="0.6"
    >
      宅
    </text>
  </svg>
);

export const HomeBoundarySteleSvg: React.FC<{ width?: number }> = ({ width = 132 }) => (
  <svg width={width} height={width * 0.88} viewBox="0 0 200 176" fill="none">
    <defs>
      <radialGradient id="steleAura" cx="50%" cy="46%" r="50%">
        <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.88" />
        <stop offset="55%" stopColor="#f59e0b" stopOpacity="0.35" />
        <stop offset="100%" stopColor="#b45309" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="steleStone" x1="100" y1="22" x2="100" y2="148" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#e7d3b1" />
        <stop offset="55%" stopColor="#b8986c" />
        <stop offset="100%" stopColor="#7c5d3c" />
      </linearGradient>
    </defs>

    {/* Ground shadow */}
    <ellipse cx="100" cy="156" rx="74" ry="13" fill="rgba(20,10,5,0.45)" />

    {/* Golden Chakra Aura behind stele */}
    <g className="chakra-flame-anim" style={{ transformOrigin: '100px 66px' }}>
      <circle cx="100" cy="64" r="46" fill="url(#steleAura)" />
    </g>

    {/* Stepped Stone Terrace */}
    <polygon points="44,148 156,148 168,159 32,159" fill="#57534e" stroke="#1c1917" strokeWidth="2" />
    <polygon points="56,138 144,138 152,148 48,148" fill="#78716c" stroke="#1c1917" strokeWidth="1.8" />

    {/* Carved Sandstone Boundary Stele */}
    <path
      d="M70 138L74 36C75 24 88 18 100 18C112 18 125 24 126 36L130 138H70Z"
      fill="url(#steleStone)"
      stroke="#291a0d"
      strokeWidth="2.4"
      strokeLinejoin="round"
    />
    {/* Inner Carved Bevel */}
    <path
      d="M78 134L81 42C82 32 91 27 100 27C109 27 118 32 119 42L122 134"
      fill="none"
      stroke="#fef3c7"
      strokeOpacity="0.45"
      strokeWidth="1.5"
    />
    {/* Subtle Crack & Rune Lines */}
    <path d="M84 114L93 120L89 127" stroke="#451a03" strokeOpacity="0.45" strokeWidth="1.4" strokeLinecap="round" />
    <path d="M116 108L108 116" stroke="#451a03" strokeOpacity="0.45" strokeWidth="1.4" strokeLinecap="round" />

    {/* Red Shimenawa Rope & White Paper Shide */}
    <path
      d="M68 50C84 56 116 56 132 50"
      stroke="#dc2626"
      strokeWidth="6.5"
      strokeLinecap="round"
    />
    <path
      d="M68 50C84 56 116 56 132 50"
      stroke="#fca5a5"
      strokeWidth="1.6"
      strokeDasharray="6 6"
      strokeLinecap="round"
    />
    <polygon points="82,53 76,65 82,68 77,78 86,69 83,63 87,54" fill="#fffbeb" stroke="#451a03" strokeWidth="1.3" />
    <polygon points="118,53 124,65 118,68 123,78 114,69 117,63 113,54" fill="#fffbeb" stroke="#451a03" strokeWidth="1.3" />

    {/* Sakura Blossoms at Base */}
    <g>
      <circle cx="46" cy="140" r="10" fill="#f472b6" stroke="#831843" strokeWidth="1.4" />
      <circle cx="57" cy="134" r="8" fill="#fbcfe8" stroke="#9d174d" strokeWidth="1.2" />
      <circle cx="154" cy="140" r="10" fill="#f472b6" stroke="#831843" strokeWidth="1.4" />
      <circle cx="143" cy="134" r="8" fill="#fbcfe8" stroke="#9d174d" strokeWidth="1.2" />
    </g>

    {/* Gold-Framed "界碑" Plaque */}
    <rect
      x="79"
      y="62"
      width="42"
      height="54"
      rx="6"
      fill="#fffbeb"
      stroke="#b45309"
      strokeWidth="2.4"
    />
    <rect
      x="82.5"
      y="65.5"
      width="35"
      height="47"
      rx="4"
      fill="#fef3c7"
      stroke="#f59e0b"
      strokeWidth="1.1"
    />
    <text
      x="100"
      y="86"
      textAnchor="middle"
      fill="#92400e"
      fontSize="19"
      fontWeight="900"
      stroke="#ffffff"
      strokeWidth="0.6"
    >
      界
    </text>
    <text
      x="100"
      y="106"
      textAnchor="middle"
      fill="#b45309"
      fontSize="19"
      fontWeight="900"
      stroke="#ffffff"
      strokeWidth="0.6"
    >
      碑
    </text>
  </svg>
);

export const HomeDojoSvg: React.FC<{ width?: number }> = ({ width = 132 }) => (
  <svg width={width} height={width * 0.88} viewBox="0 0 200 176" fill="none">
    <defs>
      <linearGradient id="dojoRoof" x1="100" y1="62" x2="100" y2="116" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#38bdf8" />
        <stop offset="55%" stopColor="#0284c7" />
        <stop offset="100%" stopColor="#1e3a8a" />
      </linearGradient>
    </defs>

    <ellipse cx="100" cy="156" rx="74" ry="13" fill="rgba(20,10,5,0.45)" />

    {/* Crossed Swords Crest Behind Roof */}
    <path d="M58 46L68 38L142 108L132 116L58 46Z" fill="#e2e8f0" stroke="#0f172a" strokeWidth="2" />
    <path d="M142 46L132 38L58 108L68 116L142 46Z" fill="#cbd5e1" stroke="#0f172a" strokeWidth="2" />

    {/* Base & Crimson Pillars */}
    <polygon points="38,148 162,148 172,158 28,158" fill="#57534e" stroke="#1c1917" strokeWidth="1.8" />
    <rect x="48" y="114" width="104" height="34" fill="#fef3c7" stroke="#451a03" strokeWidth="1.8" />
    <rect x="46" y="114" width="12" height="34" fill="#dc2626" stroke="#450a0a" strokeWidth="1.4" />
    <rect x="142" y="114" width="12" height="34" fill="#dc2626" stroke="#450a0a" strokeWidth="1.4" />
    <rect x="82" y="120" width="36" height="28" fill="#7c2d12" stroke="#fbbf24" strokeWidth="1.5" />

    {/* Blue-Gold Curved Dojo Roof */}
    <path
      d="M24 114C38 100 52 84 68 74H132C148 84 162 100 176 114C158 120 130 122 100 122C70 122 42 120 24 114Z"
      fill="url(#dojoRoof)"
      stroke="#0f172a"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <path d="M62 76L100 50L138 76H62Z" fill="#f59e0b" stroke="#451a03" strokeWidth="1.8" strokeLinejoin="round" />

    {/* Plaque "武馆" */}
    <rect x="74" y="70" width="52" height="28" rx="6" fill="#fffbeb" stroke="#b45309" strokeWidth="2.4" />
    <text x="100" y="91" textAnchor="middle" fill="#1e3a8a" fontSize="18" fontWeight="900">
      武馆
    </text>
  </svg>
);

export const HomeRelicAltarSvg: React.FC<{ width?: number }> = ({ width = 132 }) => (
  <svg width={width} height={width * 0.88} viewBox="0 0 200 176" fill="none">
    <defs>
      <radialGradient id="relicOrb" cx="42%" cy="36%" r="60%">
        <stop offset="0%" stopColor="#ecfeff" />
        <stop offset="48%" stopColor="#10b981" />
        <stop offset="100%" stopColor="#065f46" />
      </radialGradient>
    </defs>

    <ellipse cx="100" cy="156" rx="72" ry="13" fill="rgba(20,10,5,0.45)" />
    <polygon points="40,148 160,148 170,158 30,158" fill="#57534e" stroke="#1c1917" strokeWidth="1.8" />
    <rect x="52" y="114" width="96" height="34" fill="#fef3c7" stroke="#451a03" strokeWidth="1.8" />
    <path
      d="M28 114C42 98 58 84 74 76H126C142 84 158 98 172 114C152 120 128 122 100 122C72 122 48 120 28 114Z"
      fill="#7c3aed"
      stroke="#1e1b4b"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <circle cx="100" cy="54" r="18" fill="url(#relicOrb)" stroke="#fef08a" strokeWidth="2.2" />
    <rect x="74" y="74" width="52" height="28" rx="6" fill="#fffbeb" stroke="#b45309" strokeWidth="2.4" />
    <text x="100" y="95" textAnchor="middle" fill="#6d28d9" fontSize="18" fontWeight="900">
      秘宝
    </text>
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
  <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
    <ellipse cx="32" cy="54" rx="22" ry="6" fill="rgba(0,0,0,0.4)" />
    {/* Red cord */}
    <path d="M22 32C24 14 38 10 44 16C48 20 44 27 38 30" stroke="#dc2626" strokeWidth="4.2" strokeLinecap="round" fill="none" />
    <path d="M22 32C24 14 38 10 44 16" stroke="#fca5a5" strokeWidth="1.2" strokeLinecap="round" fill="none" />
    {/* Left Bell */}
    <circle cx="21" cy="41" r="12.5" fill="url(#bellSilver)" stroke="#1e293b" strokeWidth="2" />
    <path d="M10 43H32" stroke="#334155" strokeWidth="2.2" />
    <circle cx="21" cy="46.5" r="2.3" fill="#1e293b" />
    {/* Right Bell */}
    <circle cx="42" cy="39" r="12.5" fill="url(#bellSilver)" stroke="#1e293b" strokeWidth="2" />
    <path d="M31 41H53" stroke="#334155" strokeWidth="2.2" />
    <circle cx="42" cy="44.5" r="2.3" fill="#1e293b" />
    <defs>
      <radialGradient id="bellSilver" cx="35%" cy="30%" r="70%">
        <stop offset="0%" stopColor="#ffffff" />
        <stop offset="55%" stopColor="#cbd5e1" />
        <stop offset="100%" stopColor="#475569" />
      </radialGradient>
    </defs>
  </svg>
);

export const PortalOrgIcon: React.FC<IconProps> = ({ size = 66 }) => (
  <svg width={size} height={size * 0.85} viewBox="0 0 76 64" fill="none">
    <ellipse cx="38" cy="54" rx="28" ry="7" fill="rgba(0,0,0,0.45)" />
    {/* Pedestal ring */}
    <ellipse cx="38" cy="49" rx="25" ry="7" fill="#d97706" stroke="#451a03" strokeWidth="1.8" />
    {/* Akatsuki-style Cloud */}
    <path
      d="M16 42C9 42 5 36 8 30C11 25 18 24 23 27C25 18 34 12 44 14C52 15 58 21 59 28C65 28 70 33 68 39C66 44 60 46 53 45C46 49 34 49 27 45C22 47 18 45 16 42Z"
      fill="url(#cloudRed)"
      stroke="#ffffff"
      strokeWidth="2.8"
      strokeLinejoin="round"
    />
    <path
      d="M16 42C9 42 5 36 8 30C11 25 18 24 23 27C25 18 34 12 44 14C52 15 58 21 59 28C65 28 70 33 68 39C66 44 60 46 53 45C46 49 34 49 27 45C22 47 18 45 16 42Z"
      fill="none"
      stroke="#450a0a"
      strokeWidth="1.2"
    />
    <path d="M28 29C31 23 39 21 44 24" stroke="#fca5a5" strokeWidth="2" strokeLinecap="round" />
    <defs>
      <linearGradient id="cloudRed" x1="38" y1="12" x2="38" y2="48">
        <stop offset="0%" stopColor="#ef4444" />
        <stop offset="100%" stopColor="#991b1b" />
      </linearGradient>
    </defs>
  </svg>
);

export const PortalWarIcon: React.FC<IconProps> = ({ size = 56 }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
    <ellipse cx="32" cy="54" rx="22" ry="6" fill="rgba(0,0,0,0.4)" />
    {/* Wooden Stand */}
    <path d="M16 51L24 22H40L48 51" stroke="#78350f" strokeWidth="3.5" strokeLinecap="round" fill="none" />
    <rect x="13" y="18" width="38" height="6" rx="3" fill="#92400e" stroke="#270e04" strokeWidth="1.6" />
    {/* Crimson War Banner */}
    <path d="M19 22H45V47L32 42L19 47V22Z" fill="#dc2626" stroke="#450a0a" strokeWidth="1.8" strokeLinejoin="round" />
    <circle cx="32" cy="34" r="7.5" fill="none" stroke="#fef08a" strokeWidth="1.8" />
    <path d="M32 30.5C34 30.5 35 32 35 33.5C35 35.5 33 36.8 31 36.5" stroke="#fef08a" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

export const PortalStageIcon: React.FC<IconProps> = ({ size = 56 }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
    <ellipse cx="32" cy="53" rx="20" ry="6" fill="rgba(0,0,0,0.42)" />
    <path
      d="M32 8L39 24L56 30L39 36L32 52L25 36L8 30L25 24L32 8Z"
      fill="url(#crystalBlue)"
      stroke="#0f172a"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <path d="M32 8L35 27L56 30L32 32L32 52L29 32L8 30L29 27L32 8Z" fill="#bae6fd" fillOpacity="0.45" />
    <circle cx="32" cy="30" r="5" fill="#0f172a" stroke="#e0f2fe" strokeWidth="1.5" />
    <defs>
      <linearGradient id="crystalBlue" x1="12" y1="10" x2="52" y2="50">
        <stop offset="0%" stopColor="#e0f2fe" />
        <stop offset="50%" stopColor="#38bdf8" />
        <stop offset="100%" stopColor="#1e3a8a" />
      </linearGradient>
    </defs>
  </svg>
);

export const PortalArenaIcon: React.FC<IconProps> = ({ size = 56 }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
    <ellipse cx="32" cy="53" rx="20" ry="6" fill="rgba(0,0,0,0.42)" />
    {/* Crossed Swords */}
    <path d="M13 15L22 13L46 43L40 47L13 15Z" fill="#cbd5e1" stroke="#0f172a" strokeWidth="1.8" strokeLinejoin="round" />
    <path d="M51 15L42 13L18 43L24 47L51 15Z" fill="#e2e8f0" stroke="#0f172a" strokeWidth="1.8" strokeLinejoin="round" />
    {/* Center Winged Crest */}
    <path d="M15 24L27 29L32 19L37 29L49 24L42 38H22L15 24Z" fill="#fbbf24" stroke="#451a03" strokeWidth="1.8" strokeLinejoin="round" />
    <circle cx="32" cy="32" r="4" fill="#0284c7" stroke="#fef08a" strokeWidth="1.4" />
  </svg>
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
  const auraId = `sealAura_${kanji}`;

  return (
    <svg width={size} height={size * 0.78} viewBox="0 0 112 88" fill="none">
      <defs>
        <radialGradient id={auraId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={pal.mid} stopOpacity="0.45" />
          <stop offset="65%" stopColor={pal.bot} stopOpacity="0.18" />
          <stop offset="100%" stopColor={pal.bot} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={gradId} x1="56" y1="18" x2="56" y2="68" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={pal.top} />
          <stop offset="48%" stopColor={pal.mid} />
          <stop offset="100%" stopColor={pal.bot} />
        </linearGradient>
      </defs>

      {/* Grounded perspective elliptical aura & carved stone seal rings */}
      <ellipse cx="56" cy="46" rx="52" ry="34" fill={`url(#${auraId})`} />
      <ellipse
        cx="56"
        cy="46"
        rx="47"
        ry="29"
        fill="rgba(120, 53, 15, 0.16)"
        stroke={pal.mid}
        strokeOpacity="0.72"
        strokeWidth="2.2"
      />
      <ellipse
        cx="56"
        cy="46"
        rx="39"
        ry="23"
        fill="rgba(45, 20, 8, 0.18)"
        stroke={pal.top}
        strokeOpacity="0.65"
        strokeWidth="1.4"
        strokeDasharray="6 4"
      />

      {/* Subtle 4-direction shinobi swirl accents */}
      <path d="M16 46C18 42 22 42 23 46" stroke={pal.top} strokeOpacity="0.65" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M96 46C94 42 90 42 89 46" stroke={pal.top} strokeOpacity="0.65" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="56" cy="21" r="2.2" fill={pal.top} fillOpacity="0.8" />
      <circle cx="56" cy="71" r="2.2" fill={pal.top} fillOpacity="0.8" />

      {/* Large bold brushstroke kanji */}
      <text
        x="56"
        y="61"
        textAnchor="middle"
        fill={pal.stroke}
        fontSize="46"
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
        y="61"
        textAnchor="middle"
        fill={`url(#${gradId})`}
        fontSize="46"
        fontWeight="900"
        stroke="#fffbeb"
        strokeOpacity="0.35"
        strokeWidth="0.9"
      >
        {kanji}
      </text>
    </svg>
  );
};

export const PlazaFireSealSvg: React.FC<IconProps> = ({ size = 96 }) => (
  <PlazaVillageSealSvg kanji="火" size={size} />
);

/* ==================== Floating Sky Activity Icons ==================== */

export const FloatRankIcon: React.FC<IconProps> = ({ size = 44 }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
    <path d="M12 10L34 14L28 40L8 34L12 10Z" fill="#0284c7" stroke="#0f172a" strokeWidth="2" strokeLinejoin="round" />
    <path d="M15 14L31 17L26 36L11 32L15 14Z" fill="#f8fafc" stroke="#1e3a8a" strokeWidth="1.2" />
    <rect x="8" y="8" width="28" height="6" rx="3" transform="rotate(8 8 8)" fill="#f59e0b" stroke="#451a03" strokeWidth="1.6" />
    <text x="21" y="29" textAnchor="middle" fill="#1e3a8a" fontSize="14" fontWeight="900">榜</text>
  </svg>
);

export const FloatChestIcon: React.FC<IconProps> = ({ size = 42 }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
    <rect x="3" y="3" width="42" height="42" rx="9" fill="#581c87" stroke="#fbbf24" strokeWidth="2.4" />
    <rect x="6" y="6" width="36" height="36" rx="7" fill="url(#chestCardBg)" />
    <path d="M11 22L24 14L37 22V36H11V22Z" fill="#b45309" stroke="#270e04" strokeWidth="1.6" />
    <ellipse cx="24" cy="21" rx="11" ry="4" fill="#fde047" />
    <circle cx="19" cy="20" r="2" fill="#38bdf8" />
    <circle cx="24" cy="19" r="2.2" fill="#ef4444" />
    <circle cx="29" cy="20" r="2" fill="#4ade80" />
    <rect x="11" y="23" width="26" height="4" fill="#f59e0b" stroke="#270e04" strokeWidth="1.2" />
    <rect x="21" y="23" width="6" height="6" rx="1" fill="#fef08a" stroke="#270e04" strokeWidth="1.2" />
    <defs>
      <radialGradient id="chestCardBg" cx="50%" cy="45%" r="55%">
        <stop offset="0%" stopColor="#a855f7" />
        <stop offset="100%" stopColor="#3b0764" />
      </radialGradient>
    </defs>
  </svg>
);

export const FloatSuperNinjaIcon: React.FC<IconProps> = ({ size = 42 }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
    <rect x="3" y="3" width="42" height="42" rx="9" fill="#1e1b4b" stroke="#fbbf24" strokeWidth="2.4" />
    <rect x="6" y="6" width="36" height="36" rx="7" fill="url(#superBg)" />
    <circle cx="24" cy="24" r="14" fill="none" stroke="#f59e0b" strokeOpacity="0.45" strokeDasharray="3 2" strokeWidth="1.4" />
    <text x="24" y="22" textAnchor="middle" fill="#fde047" fontSize="13.5" fontWeight="900" stroke="#451a03" strokeWidth="2" paintOrder="stroke">
      超
    </text>
    <text x="24" y="37" textAnchor="middle" fill="#fb923c" fontSize="13.5" fontWeight="900" stroke="#451a03" strokeWidth="2" paintOrder="stroke">
      忍
    </text>
    <defs>
      <radialGradient id="superBg" cx="50%" cy="40%" r="60%">
        <stop offset="0%" stopColor="#4338ca" />
        <stop offset="100%" stopColor="#0f172a" />
      </radialGradient>
    </defs>
  </svg>
);

export const FloatWheelIcon: React.FC<IconProps> = ({ size = 42 }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
    <rect x="3" y="3" width="42" height="42" rx="9" fill="#0c4a6e" stroke="#fbbf24" strokeWidth="2.4" />
    <circle cx="24" cy="24" r="15" fill="#fef3c7" stroke="#78350f" strokeWidth="2" />
    <path d="M24 24L24 9A15 15 0 0 1 39 24Z" fill="#ef4444" />
    <path d="M24 24L39 24A15 15 0 0 1 24 39Z" fill="#22c55e" />
    <path d="M24 24L24 39A15 15 0 0 1 9 24Z" fill="#38bdf8" />
    <path d="M24 24L9 24A15 15 0 0 1 24 9Z" fill="#f59e0b" />
    <circle cx="24" cy="24" r="4.5" fill="#fde047" stroke="#451a03" strokeWidth="1.5" />
    <polygon points="24,6 27,12 21,12" fill="#dc2626" stroke="#fff" strokeWidth="0.9" />
  </svg>
);

export const FloatExpIcon: React.FC<IconProps> = ({ size = 40 }) => (
  <svg width={size} height={size} viewBox="0 0 44 44" fill="none">
    <path d="M25 6L38 17H31V33H19V17H12L25 6Z" fill="#22c55e" stroke="#052e16" strokeWidth="2" strokeLinejoin="round" />
    <circle cx="15" cy="29" r="9.5" fill="#fef3c7" stroke="#b91c1c" strokeWidth="2" />
    <path d="M15 24V29L18.5 31" stroke="#1e293b" strokeWidth="1.8" strokeLinecap="round" />
    <text x="23" y="13" textAnchor="middle" fill="#fef08a" fontSize="10" fontWeight="900" stroke="#052e16" strokeWidth="2.2" paintOrder="stroke">
      EXP
    </text>
  </svg>
);

export const FloatDailyIcon: React.FC<IconProps> = ({ size = 40 }) => (
  <svg width={size} height={size} viewBox="0 0 44 44" fill="none">
    <path d="M7 18L22 10L37 18V33H7V18Z" fill="#b45309" stroke="#270e04" strokeWidth="1.8" strokeLinejoin="round" />
    <ellipse cx="22" cy="17" rx="11" ry="4" fill="#fde047" />
    <circle cx="17" cy="16" r="2" fill="#38bdf8" />
    <circle cx="22" cy="15" r="2.2" fill="#f43f5e" />
    <circle cx="27" cy="16" r="2" fill="#a855f7" />
    <rect x="7" y="19" width="30" height="4" fill="#f59e0b" stroke="#270e04" strokeWidth="1.3" />
    <rect x="19" y="19" width="6" height="6" rx="1" fill="#fef08a" stroke="#270e04" strokeWidth="1.3" />
  </svg>
);

export const FloatTradeIcon: React.FC<IconProps> = ({ size = 38 }) => (
  <svg width={size} height={size} viewBox="0 0 42 42" fill="none">
    <rect x="3" y="3" width="36" height="36" rx="8" fill="#7f1d1d" stroke="#fca5a5" strokeWidth="2" />
    <path d="M21 10V31M13 31H29M11 16H31" stroke="#fef3c7" strokeWidth="2.2" strokeLinecap="round" />
    <path d="M11 16L8 24H14L11 16Z" fill="none" stroke="#fde047" strokeWidth="1.5" />
    <path d="M31 16L28 24H34L31 16Z" fill="none" stroke="#fde047" strokeWidth="1.5" />
  </svg>
);

export const FloatInheritIcon: React.FC<IconProps> = ({ size = 38 }) => (
  <svg width={size} height={size} viewBox="0 0 42 42" fill="none">
    <rect x="3" y="3" width="36" height="36" rx="8" fill="#7f1d1d" stroke="#fca5a5" strokeWidth="2" />
    <path d="M28 15A9 9 0 1 0 30 24" stroke="#fef3c7" strokeWidth="3" strokeLinecap="round" />
    <polygon points="31,11 31,19 23,17" fill="#fef3c7" />
  </svg>
);

export const FloatEventIcon: React.FC<IconProps> = ({ size = 42 }) => (
  <svg width={size} height={size} viewBox="0 0 46 46" fill="none">
    <circle cx="22" cy="14" r="7" fill="#38bdf8" stroke="#0f172a" strokeWidth="1.6" />
    <path d="M12 20L24 14L36 20L32 36H16L12 20Z" fill="#f59e0b" stroke="#451a03" strokeWidth="1.8" strokeLinejoin="round" />
    <circle cx="17" cy="24" r="4" fill="#ef4444" stroke="#fef08a" strokeWidth="1.2" />
    <circle cx="29" cy="24" r="4" fill="#ef4444" stroke="#fef08a" strokeWidth="1.2" />
    <path d="M19 19H29" stroke="#fef08a" strokeWidth="2.4" strokeLinecap="round" />
  </svg>
);

export const FloatSevenDayIcon: React.FC<IconProps> = ({ size = 40 }) => (
  <svg width={size} height={size} viewBox="0 0 44 44" fill="none">
    <path d="M15 9L22 14L29 9L26 16H18L15 9Z" fill="#7c3aed" stroke="#1e1b4b" strokeWidth="1.6" strokeLinejoin="round" />
    <path
      d="M14 16H30C35 20 36 30 31 36C27 39 17 39 13 36C8 30 9 20 14 16Z"
      fill="url(#pouchBlue)"
      stroke="#1e1b4b"
      strokeWidth="1.8"
    />
    <rect x="14" y="15" width="16" height="3.5" rx="1.5" fill="#f59e0b" stroke="#451a03" strokeWidth="1.1" />
    <circle cx="22" cy="27" r="4" fill="#fbbf24" stroke="#78350f" strokeWidth="1.2" />
    <defs>
      <linearGradient id="pouchBlue" x1="22" y1="16" x2="22" y2="38">
        <stop offset="0%" stopColor="#818cf8" />
        <stop offset="100%" stopColor="#312e81" />
      </linearGradient>
    </defs>
  </svg>
);

/* ==================== 8-Icon Bottom Strip Mini Art ==================== */

export type SubStripKey = 'ninshu' | 'intel' | 'evolve' | 'dunjia' | 'soul' | 'temper' | 'train' | 'reincarnate';

export const SubStripIcon: React.FC<{ kind: SubStripKey; size?: number }> = ({ kind, size = 26 }) => {
  switch (kind) {
    case 'ninshu':
      return (
        <svg width={size} height={size} viewBox="0 0 28 28" fill="none">
          <rect x="6" y="6" width="16" height="17" rx="2.5" fill="#a855f7" stroke="#2e1065" strokeWidth="1.5" />
          <rect x="4" y="5" width="20" height="4" rx="2" fill="#f59e0b" stroke="#451a03" strokeWidth="1.2" />
          <rect x="4" y="20" width="20" height="4" rx="2" fill="#f59e0b" stroke="#451a03" strokeWidth="1.2" />
        </svg>
      );
    case 'intel':
      return (
        <svg width={size} height={size} viewBox="0 0 28 28" fill="none">
          <rect x="4" y="7" width="20" height="14" rx="2" fill="#fef3c7" stroke="#78350f" strokeWidth="1.5" />
          <path d="M4 8L14 16L24 8" stroke="#b45309" strokeWidth="1.5" strokeLinejoin="round" />
          <circle cx="14" cy="15" r="2.2" fill="#dc2626" />
        </svg>
      );
    case 'evolve':
      return (
        <svg width={size} height={size} viewBox="0 0 28 28" fill="none">
          <circle cx="14" cy="14" r="10" fill="#0f766e" stroke="#fef08a" strokeWidth="1.4" />
          <path d="M14 7L17 13L23 14L17 17L14 23L11 17L5 14L11 13Z" fill="#fde047" />
        </svg>
      );
    case 'dunjia':
      return (
        <svg width={size} height={size} viewBox="0 0 28 28" fill="none">
          <circle cx="14" cy="14" r="9.5" fill="#1e293b" stroke="#38bdf8" strokeWidth="1.5" />
          <circle cx="14" cy="14" r="5" fill="#e0f2fe" stroke="#0284c7" strokeWidth="1.2" />
          <path d="M14 4V9M14 19V24M4 14H9M19 14H24" stroke="#38bdf8" strokeWidth="1.5" />
        </svg>
      );
    case 'soul':
      return (
        <svg width={size} height={size} viewBox="0 0 28 28" fill="none">
          <circle cx="14" cy="14" r="9.5" fill="#450a0a" stroke="#f97316" strokeWidth="1.6" />
          <path d="M14 7C17 11 19 14 17 19C15 21 12 21 11 18C9 14 12 10 14 7Z" fill="#fb923c" />
          <circle cx="14" cy="15" r="2.5" fill="#fef08a" />
        </svg>
      );
    case 'temper':
      return (
        <svg width={size} height={size} viewBox="0 0 28 28" fill="none">
          <circle cx="14" cy="14" r="9.5" fill="#7c2d12" stroke="#fbbf24" strokeWidth="1.5" />
          <rect x="10" y="9" width="8" height="10" rx="1.5" fill="#fbbf24" stroke="#451a03" strokeWidth="1.2" />
          <text x="14" y="16.5" textAnchor="middle" fill="#991b1b" fontSize="8" fontWeight="900">刃</text>
        </svg>
      );
    case 'train':
      return (
        <svg width={size} height={size} viewBox="0 0 28 28" fill="none">
          <path d="M14 5L22 14L14 23L6 14L14 5Z" fill="#f97316" stroke="#451a03" strokeWidth="1.5" />
          <circle cx="14" cy="14" r="4" fill="#fef08a" />
        </svg>
      );
    case 'reincarnate':
      return (
        <svg width={size} height={size} viewBox="0 0 28 28" fill="none">
          <circle cx="14" cy="14" r="9.5" fill="#312e81" stroke="#a855f7" strokeWidth="1.6" />
          <path d="M19 10A6 6 0 1 0 20 16" stroke="#fde047" strokeWidth="2.2" strokeLinecap="round" />
          <polygon points="21,8 21,13 16,12" fill="#fde047" />
        </svg>
      );
  }
};
