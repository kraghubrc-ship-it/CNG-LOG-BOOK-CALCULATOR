import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';

interface SavingsPercentageGaugeProps {
  percentage: number;
}

export const SavingsPercentageGauge: React.FC<SavingsPercentageGaugeProps> = ({ percentage }) => {
  const isPositive = percentage >= 0;
  // Clamp value between 0 and 100 for the visual chart
  const chartValue = Math.min(Math.max(percentage, 0), 100);
  
  const data = [
    { name: 'Saved', value: chartValue },
    { name: 'Remaining', value: 100 - chartValue },
  ];
  
  const COLORS = [isPositive ? '#22c55e' : '#ef4444', '#f1f5f9'];

  return (
    <div className="h-full w-full relative">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="75%"
            startAngle={180}
            endAngle={0}
            innerRadius="65%"
            outerRadius="95%"
            paddingAngle={0}
            dataKey="value"
            stroke="none"
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index]} />
            ))}
          </Pie>
        </PieChart>
      </ResponsiveContainer>
      <div className="absolute inset-0 flex flex-col items-center justify-end pb-2">
        <span className={`text-2xl font-heading font-extrabold ${isPositive ? 'text-primary-600' : 'text-red-500'} leading-none`}>
          {percentage.toFixed(0)}%
        </span>
        <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mt-1">
          {isPositive ? 'Saved' : 'Loss'}
        </span>
      </div>
    </div>
  );
};