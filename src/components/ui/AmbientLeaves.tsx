import type { CSSProperties } from 'react';

const LEAF_CONFIG = [
  { size: 24, left: '8%', top: '14%', duration: '42s', delay: '0s', color: 'accent', opacity: '0.08', sway: '12px', rotate: '6deg' },
  { size: 34, left: '84%', top: '6%', duration: '52s', delay: '4s', color: 'accent-soft', opacity: '0.13', sway: '18px', rotate: '-9deg' },
  { size: 48, left: '42%', top: '62%', duration: '56s', delay: '9s', color: 'accent', opacity: '0.07', sway: '22px', rotate: '11deg' },
  { size: 30, left: '12%', top: '72%', duration: '46s', delay: '14s', color: 'accent-soft', opacity: '0.11', sway: '14px', rotate: '-5deg' },
  { size: 56, left: '72%', top: '38%', duration: '60s', delay: '19s', color: 'accent', opacity: '0.06', sway: '20px', rotate: '13deg' },
  { size: 28, left: '92%', top: '82%', duration: '38s', delay: '2s', color: 'accent-soft', opacity: '0.14', sway: '10px', rotate: '-7deg' },
  { size: 40, left: '22%', top: '28%', duration: '50s', delay: '11s', color: 'accent', opacity: '0.09', sway: '16px', rotate: '8deg' },
];

const leafStyle = (config: typeof LEAF_CONFIG[number]): CSSProperties => ({
  position: 'absolute',
  left: config.left,
  top: config.top,
  width: config.size,
  height: config.size,
  animation: `drift ${config.duration} ${config.delay} linear infinite`,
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
