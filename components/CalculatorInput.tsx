import React from 'react';

interface CalculatorInputProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
}

export const CalculatorInput: React.FC<CalculatorInputProps> = ({ label, value, onChange, min = 0 }) => {
  return (
    <div className="flex flex-col space-y-1.5 group">
      <label className="text-xs font-bold text-gray-500 uppercase tracking-wider group-hover:text-primary-600 transition-colors">{label}</label>
      <input
        type="number"
        value={value}
        onChange={(e) => onChange(Math.max(min, parseFloat(e.target.value) || 0))}
        className="w-full bg-white/50 backdrop-blur-sm border border-gray-200 text-gray-900 text-lg font-heading font-semibold rounded-xl focus:ring-2 focus:ring-primary-400 focus:border-primary-400 block px-4 py-3 outline-none transition-all shadow-sm hover:bg-white/80"
        placeholder="0"
      />
    </div>
  );
};