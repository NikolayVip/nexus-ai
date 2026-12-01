import { useId } from 'react';

export default function Logo() {
  const gradId = useId();
  return (
    <div className="logo">
      <svg className="logo-mark" width="34" height="34" viewBox="0 0 34 34" aria-hidden="true">
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#7c8cff" />
            <stop offset="1" stopColor="#b07cff" />
          </linearGradient>
        </defs>
        <rect width="34" height="34" rx="10" fill={`url(#${gradId})`} />
        <g stroke="#fff" strokeWidth="1.6" strokeLinecap="round" opacity="0.9">
          <line x1="10" y1="22" x2="17" y2="11" />
          <line x1="17" y1="11" x2="24" y2="22" />
          <line x1="10" y1="22" x2="24" y2="22" />
        </g>
        <g fill="#fff">
          <circle cx="10" cy="22" r="2.4" />
          <circle cx="17" cy="11" r="2.4" />
          <circle cx="24" cy="22" r="2.4" />
        </g>
      </svg>
      <span className="logo-text">
        NEXUS<span className="logo-ai"> AI</span>
      </span>
    </div>
  );
}
