import type { CSSProperties } from 'react';

type LeafConfig = {
  size: number;
  left: string;
  top: string;
  duration: string;
  delay: string;
  color: string;
  opacity: string;
  rotate: string;
  blur?: string;
};

// Передний план: 2–3 крупных размытых листа у краёв сцены
const FOREGROUND_LEAVES: LeafConfig[] = [
  { size: 120, left: '2%', top: '78%', duration: '42s', delay: '0s', color: '#1E3B2F', opacity: '0.32', blur: '8px', rotate: '8deg' },
  { size: 100, left: '92%', top: '88%', duration: '52s', delay: '6s', color: '#7A9B6D', opacity: '0.28', blur: '6px', rotate: '-10deg' },
  { size: 140, left: '4%', top: '62%', duration: '48s', delay: '12s', color: '#1E3B2F', opacity: '0.25', blur: '7px', rotate: '6deg' },
];

// Средний план: 4–5 чётких листа, разные оттенки зелёного из палитры
const MIDGROUND_LEAVES: LeafConfig[] = [
  { size: 56, left: '8%', top: '18%', duration: '40s', delay: '2s', color: '#7A9B6D', opacity: '0.68', rotate: '-4deg' },
  { size: 48, left: '92%', top: '28%', duration: '46s', delay: '8s', color: '#1E3B2F', opacity: '0.62', rotate: '4deg' },
  { size: 40, left: '6%', top: '55%', duration: '44s', delay: '14s', color: '#7A9B6D', opacity: '0.58', rotate: '-3deg' },
  { size: 64, left: '90%', top: '52%', duration: '50s', delay: '18s', color: '#1E3B2F', opacity: '0.72', rotate: '5deg' },
  { size: 44, left: '10%', top: '82%', duration: '42s', delay: '22s', color: '#7A9B6D', opacity: '0.55', rotate: '-2deg' },
];

const leafStyle = (config: LeafConfig): CSSProperties => ({
  position: 'absolute',
  left: config.left,
  top: config.top,
  width: config.size,
  height: config.size,
  animation: `drift ${config.duration} ${config.delay} linear infinite`,
  opacity: config.opacity,
  filter: config.blur ? `blur(${config.blur}) drop-shadow(0 2px 4px rgba(0,0,0,0.08))` : 'drop-shadow(0 1px 2px rgba(0,0,0,0.06))',
});

export default function AmbientLeaves({ className = '' }: { className?: string }) {
  return (
    <div className={`ambient-leaves ${className}`} style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 0, overflow: 'hidden' }}>
      {FOREGROUND_LEAVES.map((config, i) => (
        <div key={`fg-${i}`} className="ambient-leaf ambient-leaf-fg" style={leafStyle(config)}>
          <svg viewBox="0 0 100 100" width={config.size} height={config.size} style={{ display: 'block', width: '100%', height: '100%' }}>
            <path
              d="M50 95 C30 78 18 48 50 5 C82 48 70 78 50 95"
              fill={config.color}
              fillOpacity="1"
            />
            <path
              d="M50 5 Q52 42 50 95"
              stroke="rgba(0,0,0,0.10)"
              strokeWidth="1.5"
              fill="none"
            />
          </svg>
        </div>
      ))}
      {MIDGROUND_LEAVES.map((config, i) => (
        <div key={`mg-${i}`} className="ambient-leaf ambient-leaf-mg" style={leafStyle(config)}>
          <svg viewBox="0 0 100 100" width={config.size} height={config.size} style={{ display: 'block', width: '100%', height: '100%' }}>
            <path
              d="M50 95 C30 78 18 48 50 5 C82 48 70 78 50 95"
              fill={config.color}
              fillOpacity="1"
            />
            <path
              d="M50 5 Q52 42 50 95"
              stroke="rgba(0,0,0,0.12)"
              strokeWidth="1.5"
              fill="none"
            />
          </svg>
        </div>
      ))}
    </div>
  );
}
