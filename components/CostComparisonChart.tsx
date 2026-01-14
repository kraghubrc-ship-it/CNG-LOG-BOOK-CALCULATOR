import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

interface CostComparisonChartProps {
  petrolCost: number;
  cngCost: number;
}

export const CostComparisonChart: React.FC<CostComparisonChartProps> = ({ petrolCost, cngCost }) => {
  const data = [
    { name: 'Petrol', cost: petrolCost, color: '#ef4444' }, // Red for expensive
    { name: 'CNG', cost: cngCost, color: '#22c55e' },    // Green for savings
  ];

  return (
    <div className="h-full w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          margin={{ top: 10, right: 10, left: 10, bottom: 0 }}
          barSize={40}
        >
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
          <XAxis 
            dataKey="name" 
            tick={{fill: '#64748b', fontSize: 12, fontWeight: 500}} 
            axisLine={false} 
            tickLine={false} 
          />
          <YAxis hide />
          <Tooltip 
            cursor={{fill: 'transparent'}}
            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
            formatter={(value: number) => [`₹${value.toLocaleString()}`, 'Monthly Cost']}
          />
          <Bar dataKey="cost" radius={[8, 8, 0, 0]}>
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};