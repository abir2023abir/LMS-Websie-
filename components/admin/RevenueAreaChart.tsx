'use client';

import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';
import { taka } from '@/lib/utils';

interface ChartDataItem {
  month: string;
  revenue: number;
  sales: number;
  signups: number;
}

interface RevenueAreaChartProps {
  data?: ChartDataItem[];
}

function CustomTooltip({ active, payload, label }: { active?: boolean; payload?: any[]; label?: string }) {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="bg-[#111827] border border-amber-500/30 rounded-2xl p-4 shadow-2xl text-white text-xs space-y-2 min-w-[150px]">
      <div className="font-bold text-[#FACC15] mb-1">{label} Overview</div>
      {payload.map((item: any) => (
        <div key={item.dataKey} className="flex items-center justify-between gap-4">
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full inline-block" style={{ background: item.color }} />
            <span className="text-slate-300 font-medium">{item.name}</span>
          </span>
          <span className="font-bold text-white">
            {item.dataKey === 'revenue' ? taka(item.value || 0) : item.value}
          </span>
        </div>
      ))}
    </div>
  );
}

export default function RevenueAreaChart({ data }: RevenueAreaChartProps) {
  const chartData = data || [];

  return (
    <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-6 space-y-4">
      <div className="flex flex-col justify-between gap-3 xl:flex-row xl:items-center">
        <div>
          <h3 className="font-display font-bold text-base text-slate-800">
            Real-Time Revenue & Enrollment Analytics
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Live totals from course enrollments, learner signups, and confirmed payments
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-semibold xl:shrink-0">
          <span className="flex items-center gap-1.5 text-purple-600">
            <span className="w-3 h-1 rounded-full bg-purple-500 inline-block" /> Paid course revenue (৳)
          </span>
          <span className="flex items-center gap-1.5 text-amber-600">
            <span className="w-3 h-1 rounded-full bg-amber-400 inline-block" /> Paid enrollments
          </span>
          <span className="flex items-center gap-1.5 text-emerald-600">
            <span className="w-3 h-1 rounded-full bg-emerald-400 inline-block" /> Learner signups
          </span>
        </div>
      </div>

      {chartData.length ? <ResponsiveContainer width="100%" height={290}>
        <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
          <defs>
            <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#7c3aed" stopOpacity={0.25} />
              <stop offset="95%" stopColor="#7c3aed" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#FACC15" stopOpacity={0.35} />
              <stop offset="95%" stopColor="#FACC15" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="colorSignups" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#10b981" stopOpacity={0.25} />
              <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
          <XAxis
            dataKey="month"
            tick={{ fontSize: 11, fill: '#94a3b8' }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
          <Tooltip content={<CustomTooltip />} />
          <Area
            type="monotone"
            dataKey="revenue"
            name="Paid course revenue (৳)"
            stroke="#7c3aed"
            strokeWidth={2.5}
            fill="url(#colorRevenue)"
            dot={{ r: 4, fill: '#7c3aed', strokeWidth: 2, stroke: '#fff' }}
            activeDot={{ r: 6 }}
          />
          <Area
            type="monotone"
            dataKey="sales"
            name="Paid enrollments"
            stroke="#FACC15"
            strokeWidth={2.5}
            fill="url(#colorSales)"
            dot={{ r: 4, fill: '#FACC15', strokeWidth: 2, stroke: '#fff' }}
            activeDot={{ r: 6 }}
          />
          <Area
            type="monotone"
            dataKey="signups"
            name="Learner signups"
            stroke="#10b981"
            strokeWidth={2.5}
            fill="url(#colorSignups)"
            dot={{ r: 4, fill: '#10b981', strokeWidth: 2, stroke: '#fff' }}
            activeDot={{ r: 6 }}
          />
        </AreaChart>
      </ResponsiveContainer> : <div className="flex h-[290px] items-center justify-center rounded-2xl bg-slate-50 text-sm text-slate-500">No enrollment or payment analytics yet.</div>}
    </div>
  );
}
