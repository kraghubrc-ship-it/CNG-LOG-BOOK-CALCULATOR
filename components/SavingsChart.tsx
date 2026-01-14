import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface SavingsChartProps {
  monthlySavings: number;
}

export const SavingsChart: React.FC<SavingsChartProps> = ({ monthlySavings }) => {
  const data = React.useMemo(() => {
    const points = [];
    let cumulative = 0;
    for (let i = 0; i <= 5; i++) { // 5 Years
      const yearLabel = i === 0 ? 'Start' : `Year ${i}`;
      points.push({
        name: yearLabel,
        savings: cumulative,
      });
      cumulative += monthlySavings * 12;
    }
    return points;
  }, [monthlySavings]);

  if (monthlySavings <= 0) {
      return (
          <div className="h-full w-full flex items-center justify-center text-slate-400 text-sm">
              No positive savings to project.
          </div>
      )
  }

  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart
        data={data}
        margin={{
          top: 10,
          right: 30,
          left: 0,
          bottom: 0,
        }}
      >
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
        <XAxis 
            dataKey="name" 
            tick={{fontSize: 12, fill: '#64748b'}} 
            axisLine={false}
            tickLine={false}
        />
        <YAxis 
            tick={{fontSize: 12, fill: '#64748b'}} 
            axisLine={false}
            tickLine={false}
            tickFormatter={(value) => `₹${(value / 1000).toFixed(0)}k`}
        />
        <Tooltip 
            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
            formatter={(value: number) => [`₹${value.toLocaleString()}`, 'Total Savings']}
        />
        <Area type="monotone" dataKey="savings" stroke="#059669" fill="#10b981" fillOpacity={0.2} strokeWidth={2} />
      </AreaChart>
    </ResponsiveContainer>
  );
};