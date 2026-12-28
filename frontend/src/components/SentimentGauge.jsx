import { getSentimentColor } from './SentimentBadge';

export default function SentimentGauge({ score = 0, sentiment = 'Neutral' }) {
  const clamped = Math.max(0, Math.min(1, Number(score) || 0));
  const percentage = Math.round(clamped * 100);
  const radius = 72;
  const circumference = Math.PI * radius; // semi-circle
  const dashOffset = circumference * (1 - clamped);
  const strokeColor = getSentimentColor(sentiment);

  return (
    <div className="flex flex-col items-center justify-center py-2">
      <div className="relative w-48 h-28 flex items-end justify-center">
        <svg viewBox="0 0 180 100" className="w-full h-full overflow-visible">
          {/* Background arc */}
          <path
            d="M 18 90 A 72 72 0 0 1 162 90"
            fill="none"
            stroke="rgba(255,255,255,0.08)"
            strokeWidth="14"
            strokeLinecap="round"
          />
          {/* Progress arc */}
          <path
            d="M 18 90 A 72 72 0 0 1 162 90"
            fill="none"
            stroke={strokeColor}
            strokeWidth="14"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            style={{ transition: 'stroke-dashoffset 600ms ease, stroke 300ms ease' }}
          />
        </svg>
        <div className="absolute bottom-1 flex flex-col items-center">
          <span className="text-3xl font-bold tabular-nums text-white">
            {clamped.toFixed(2)}
          </span>
          <span className="text-xs text-slate-400">
            {percentage}% confidence
          </span>
        </div>
      </div>
    </div>
  );
}
