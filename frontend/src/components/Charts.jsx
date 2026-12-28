import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';
import { getSentimentColor } from './SentimentBadge';

const FALLBACK_COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#06b6d4', '#a855f7'];

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="bg-slate-950/95 border border-white/10 rounded-xl px-3.5 py-2.5 shadow-xl text-xs">
      {label && <p className="font-semibold text-slate-200 mb-1">{label}</p>}
      {payload.map((entry, idx) => (
        <div key={idx} className="flex items-center gap-2 text-slate-300">
          <span
            className="w-2 h-2 rounded-full"
            style={{ backgroundColor: entry.color || entry.payload?.fill || '#6366f1' }}
          />
          <span>{entry.name}:</span>
          <span className="font-semibold text-white tabular-nums">
            {typeof entry.value === 'number' ? entry.value.toFixed(2).replace(/\.00$/, '') : entry.value}
          </span>
        </div>
      ))}
    </div>
  );
};

export function SentimentPieChart({ data, title }) {
  // Expects data: [{ name: 'Positive', value: 10 }, ...]
  if (!data || data.length === 0) {
    return (
      <div className="h-64 flex items-center justify-center text-sm text-slate-500">
        No chart data available
      </div>
    );
  }

  return (
    <div>
      {title && <h3 className="text-sm font-semibold text-slate-200 mb-3">{title}</h3>}
      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius={52}
              outerRadius={84}
              paddingAngle={3}
              stroke="rgba(8, 11, 20, 0.8)"
              strokeWidth={2}
            >
              {data.map((entry, idx) => (
                <Cell
                  key={entry.name || idx}
                  fill={
                    ['Positive', 'Neutral', 'Negative'].includes(entry.name)
                      ? getSentimentColor(entry.name)
                      : FALLBACK_COLORS[idx % FALLBACK_COLORS.length]
                  }
                />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
            <Legend
              verticalAlign="bottom"
              iconType="circle"
              wrapperStyle={{ fontSize: '12px', color: '#cbd5e1' }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export function AspectBarChart({ data, xKey = 'aspect', yKey = 'score', sentimentKey = 'sentiment', title }) {
  if (!data || data.length === 0) {
    return (
      <div className="h-64 flex items-center justify-center text-sm text-slate-500">
        No chart data available
      </div>
    );
  }

  return (
    <div>
      {title && <h3 className="text-sm font-semibold text-slate-200 mb-3">{title}</h3>}
      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 12, left: -12, bottom: 8 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" vertical={false} />
            <XAxis
              dataKey={xKey}
              tick={{ fill: '#94a3b8', fontSize: 12 }}
              axisLine={{ stroke: 'rgba(255,255,255,0.1)' }}
              tickLine={false}
            />
            <YAxis
              tick={{ fill: '#94a3b8', fontSize: 12 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.04)' }} />
            <Bar dataKey={yKey} name="Score" radius={[6, 6, 0, 0]} maxBarSize={46}>
              {data.map((entry, idx) => (
                <Cell
                  key={idx}
                  fill={
                    sentimentKey && entry[sentimentKey]
                      ? getSentimentColor(entry[sentimentKey])
                      : '#6366f1'
                  }
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
