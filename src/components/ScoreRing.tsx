import React from 'react';

interface ScoreRingProps {
  score: number;
  size?: number;
  strokeWidth?: number;
  healthLabel: string;
}

export const ScoreRing: React.FC<ScoreRingProps> = ({
  score,
  size = 92,
  strokeWidth = 8,
  healthLabel,
}) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, score));
  const offset = circumference - (clamped / 100) * circumference;

  const strokeColor =
    clamped >= 85
      ? '#34D399'
      : clamped >= 70
        ? '#22D3EE'
        : clamped >= 50
          ? '#FBBF24'
          : '#F87171';

  return (
    <div className="relative flex flex-col items-center justify-center shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90 transform">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="transparent"
          stroke="rgba(248, 250, 252, 0.1)"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="transparent"
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{
            transition: 'stroke-dashoffset 0.6s cubic-bezier(0.4, 0, 0.2, 1)',
            filter: `drop-shadow(0 0 6px ${strokeColor}55)`,
          }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="text-2xl font-bold tracking-tight text-[#F8FAFC] leading-none">
          {clamped}
        </span>
        <span className="text-[10px] font-medium text-slate-400 mt-0.5">/ 100</span>
      </div>
      <span
        className="sr-only"
        aria-label={`SEO Diagnostic Score ${clamped} out of 100 (${healthLabel})`}
      />
    </div>
  );
};
