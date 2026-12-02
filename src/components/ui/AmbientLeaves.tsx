import type { CSSProperties } from 'react';

const LEAF_CONFIG = [
  { size: 40, left: '3%', top: '10%', duration: '42s', delay: '0s', color: 'accent', opacity: '0.18', sway: '12px', rotate: '6deg' },
  { size: 60, left: '94%', top: '8%', duration: '52s', delay: '4s', color: 'accent', opacity: '0.22', sway: '18px', rotate: '-9deg' },
  { size: 50, left: '8%', top: '70%', duration: '46s', delay: '14s', color: 'accent', opacity: '0.20', sway: '14px', rotate: '-5deg' },
  { size: 80, left: '92%', top: '60%', duration: '56s', delay: '9s', color: 'accent', opacity: '0.30', sway: '22px', rotate: '11deg' },
  { size: 45, left: '4%', top: '40%', duration: '38s', delay: '2s', color: 'accent', opacity: '0.24', sway: '10px', rotate: '-7deg' },
];

const leafStyle = (config: typeof LEAF_CONFIG[number]): CSSProperties => ({
  position: 'absolute',
  left: config.left,
  top: config.top,
  width: config.size,
  height: config.size,
  animation: `drift ${config.duration} ${config.delay} linear infinite`,
  filter: 'drop-shadow(0 2px 4px rgba(0, 0, 0, 0.06))',
});

export default function AmbientLeaves({ className = '' }: { className?: string }) {
  return (
    <div className={`ambient-leaves ${className}`} style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 0, overflow: 'hidden' }}>
      {LEAF_CONFIG.map((config, i) => (
        <div key={i} className="ambient-leaf" style={leafStyle(config)}>
          <svg viewBox="0 0 100 100" width={config.size} height={config.size} style={{ display: 'block' }}>
            <path
              d="M50 90 Q30 60 50 10 Q70 60 50 90"
              fill={`var(--${config.color})`}
              fillOpacity={config.opacity}
            />
          </svg>
        </div>
      ))}
    </div>
  );
}
