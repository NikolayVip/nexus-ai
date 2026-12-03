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

// Передний план: крупные размытые листья по краям экрана
const FOREGROUND_LEAVES: LeafConfig[] = [
  { size: 120, left: '2%', top: '78%', duration: '42s', delay: '0s', color: '#1E3B2F', opacity: '0.32', blur: '8px', rotate: '8deg' },
  { size: 100, left: '92%', top: '88%', duration: '52s', delay: '6s', color: '#7A9B6D', opacity: '0.28', blur: '6px', rotate: '-10deg' },
  { size: 140, left: '4%', top: '62%', duration: '48s', delay: '12s', color: '#1E3B2F', opacity: '0.25', blur: '7px', rotate: '6deg' },
  { size: 110, left: '86%', top: '45%', duration: '46s', delay: '18s', color: '#7A9B6D', opacity: '0.30', blur: '7px', rotate: '-6deg' },
  { size: 130, left: '6%', top: '12%', duration: '50s', delay: '24s', color: '#1E3B2F', opacity: '0.26', blur: '8px', rotate: '10deg' },
];

// Средний план: чёткие листья, равномерно по ширине, центр с меньшей плотностью
const MIDGROUND_LEAVES: LeafConfig[] = [
  { size: 56, left: '8%', top: '18%', duration: '40s', delay: '2s', color: '#7A9B6D', opacity: '0.60', rotate: '-4deg' },
  { size: 48, left: '92%', top: '28%', duration: '46s', delay: '8s', color: '#1E3B2F', opacity: '0.55', rotate: '4deg' },
  { size: 40, left: '6%', top: '55%', duration: '44s', delay: '14s', color: '#7A9B6D', opacity: '0.50', rotate: '-3deg' },
  { size: 64, left: '90%', top: '52%', duration: '50s', delay: '18s', color: '#1E3B2F', opacity: '0.65', rotate: '5deg' },
  { size: 44, left: '10%', top: '82%', duration: '42s', delay: '22s', color: '#7A9B6D', opacity: '0.48', rotate: '-2deg' },
  { size: 52, left: '45%', top: '8%', duration: '48s', delay: '10s', color: '#7A9B6D', opacity: '0.40', rotate: '-3deg', blur: '2px' },
  { size: 48, left: '55%', top: '88%', duration: '44s', delay: '16s', color: '#1E3B2F', opacity: '0.42', rotate: '3deg', blur: '2px' },
];

const LEAF_PATH = 'M50 2 C70 22 88 48 50 96 C12 48 30 22 50 2';
const VEIN_PATH = 'M50 2 Q60 40 50 96';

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
            <defs>
              <linearGradient id={`leafGradFg${i}`} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor={config.color === '#1E3B2F' ? '#7A9B6D' : '#1E3B2F'} stopOpacity="1" />
                <stop offset="100%" stopColor={config.color} stopOpacity="1" />
              </linearGradient>
            </defs>
            <path
              d={LEAF_PATH}
              fill={`url(#leafGradFg${i})`}
            />
            <path
              d={VEIN_PATH}
              stroke="rgba(0,0,0,0.12)"
              strokeWidth="1.5"
              fill="none"
            />
          </svg>
        </div>
      ))}
      {MIDGROUND_LEAVES.map((config, i) => (
        <div key={`mg-${i}`} className="ambient-leaf ambient-leaf-mg" style={leafStyle(config)}>
          <svg viewBox="0 0 100 100" width={config.size} height={config.size} style={{ display: 'block', width: '100%', height: '100%' }}>
            <defs>
              <linearGradient id={`leafGradMg${i}`} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor={config.color === '#1E3B2F' ? '#7A9B6D' : '#1E3B2F'} stopOpacity="1" />
                <stop offset="100%" stopColor={config.color} stopOpacity="1" />
              </linearGradient>
            </defs>
            <path
              d={LEAF_PATH}
              fill={`url(#leafGradMg${i})`}
            />
            <path
              d={VEIN_PATH}
              stroke="rgba(0,0,0,0.14)"
              strokeWidth="1.5"
              fill="none"
            />
          </svg>
        </div>
      ))}
    </div>
  );
}
