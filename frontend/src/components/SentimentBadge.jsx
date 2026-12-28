export const SENTIMENT_STYLES = {
  Positive: {
    badge: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
    dot: 'bg-emerald-400',
    hex: '#10b981',
  },
  Neutral: {
    badge: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    dot: 'bg-amber-400',
    hex: '#f59e0b',
  },
  Negative: {
    badge: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
    dot: 'bg-rose-400',
    hex: '#ef4444',
  },
};

export function getSentimentColor(sentiment) {
  return SENTIMENT_STYLES[sentiment]?.hex || '#6366f1';
}

export default function SentimentBadge({ sentiment }) {
  const style = SENTIMENT_STYLES[sentiment] || {
    badge: 'bg-slate-500/15 text-slate-300 border-slate-500/30',
    dot: 'bg-slate-400',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border ${style.badge}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${style.dot}`} />
      {sentiment || 'Unknown'}
    </span>
  );
}
