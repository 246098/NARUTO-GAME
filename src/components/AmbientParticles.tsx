import React from 'react';

const PETALS = [
  { left: '8%', delay: '0s', dur: '9s', size: 8, kind: 'sakura' },
  { left: '22%', delay: '2.2s', dur: '11s', size: 6, kind: 'ember' },
  { left: '38%', delay: '1.1s', dur: '10s', size: 9, kind: 'sakura' },
  { left: '54%', delay: '4.5s', dur: '8.5s', size: 5, kind: 'ember' },
  { left: '68%', delay: '0.6s', dur: '12s', size: 8, kind: 'sakura' },
  { left: '82%', delay: '3.2s', dur: '9.5s', size: 6, kind: 'ember' },
  { left: '92%', delay: '5.1s', dur: '11s', size: 7, kind: 'sakura' },
];

export const AmbientParticles: React.FC = () => {
  return (
    <div
      aria-hidden
      style={{
        position: 'absolute',
        inset: 0,
        overflow: 'hidden',
        pointerEvents: 'none',
        zIndex: 5,
      }}
    >
      {PETALS.map((p, idx) => (
        <span
          key={idx}
          className="ambient-petal"
          style={{
            left: p.left,
            width: p.size,
            height: p.kind === 'sakura' ? p.size * 1.35 : p.size,
            animationDelay: p.delay,
            animationDuration: p.dur,
            background:
              p.kind === 'sakura'
                ? 'radial-gradient(circle at 35% 35%, #fbcfe8, #f472b6)'
                : 'radial-gradient(circle at 50% 50%, #fef08a, #f59e0b)',
            borderRadius: p.kind === 'sakura' ? '60% 40% 60% 40%' : '50%',
            opacity: p.kind === 'sakura' ? 0.35 : 0.45,
          }}
        />
      ))}
    </div>
  );
};
