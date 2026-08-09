import { useState, useMemo } from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { Card } from '../ui/Card';
import { formatEGP } from '../../utils/calculations';

const WEEK_DATA = [
  { label: 'السبت', value: 4200 },
  { label: 'الأحد', value: 6100 },
  { label: 'الإثنين', value: 5300 },
  { label: 'الثلاثاء', value: 8900 },
  { label: 'الأربعاء', value: 7200 },
  { label: 'الخميس', value: 10400 },
  { label: 'الجمعة', value: 3600 },
];

const MONTH_DATA = [
  { label: 'مارس', value: 42000 },
  { label: 'أبريل', value: 38500 },
  { label: 'مايو', value: 51200 },
  { label: 'يونيو', value: 47800 },
  { label: 'يوليو', value: 63400 },
  { label: 'أغسطس', value: 29100 },
];

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-ink-950 text-white text-xs rounded-lg px-3 py-2 shadow-lg">
      <p className="text-ink-300 mb-0.5">{label}</p>
      <p className="tnum font-bold">{formatEGP(payload[0].value)} ج.م</p>
    </div>
  );
}

export default function RevenueChart() {
  const [range, setRange] = useState('week');
  const data = useMemo(() => (range === 'week' ? WEEK_DATA : MONTH_DATA), [range]);

  return (
    <Card className="p-5">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="font-bold text-ink-900">نظرة عامة على الإيرادات</h3>
          <p className="text-xs text-ink-400 mt-0.5">
            {range === 'week' ? 'آخر 7 أيام' : 'آخر 6 أشهر'}
          </p>
        </div>
        <div className="flex items-center gap-1 p-1 bg-ink-100 rounded-lg">
          <button
            onClick={() => setRange('week')}
            className={`px-3 py-1.5 rounded-md text-xs font-bold transition-colors ${
              range === 'week' ? 'bg-white text-brand-700 shadow-sm' : 'text-ink-500'
            }`}
          >
            أسبوعي
          </button>
          <button
            onClick={() => setRange('month')}
            className={`px-3 py-1.5 rounded-md text-xs font-bold transition-colors ${
              range === 'month' ? 'bg-white text-brand-700 shadow-sm' : 'text-ink-500'
            }`}
          >
            شهري
          </button>
        </div>
      </div>

      <div className="h-64 -mr-2">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#4a3fc4" stopOpacity={0.28} />
                <stop offset="100%" stopColor="#4a3fc4" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} stroke="#e2e8f0" strokeDasharray="4 4" />
            <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
            <YAxis
              tick={{ fontSize: 11, fill: '#94a3b8' }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v) => `${v / 1000}k`}
            />
            <Tooltip content={<CustomTooltip />} />
            <Area
              type="monotone"
              dataKey="value"
              stroke="#4a3fc4"
              strokeWidth={2.5}
              fill="url(#revenueFill)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
