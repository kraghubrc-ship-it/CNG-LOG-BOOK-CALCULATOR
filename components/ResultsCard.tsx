import React from 'react';
import { CalculationData } from '../types';
import { ArrowDown, ArrowUp, Wallet, Share2 } from 'lucide-react';

interface ResultsCardProps {
  results: CalculationData;
  onShare?: () => void;
}

export const ResultsCard: React.FC<ResultsCardProps> = ({ results, onShare }) => {
  const isPositive = results.savingsPerKm >= 0;

  const formatCurrency = (val: number) => 
    new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(val);

  return (
    <div className={`glass-card rounded-2xl shadow-glow overflow-hidden transition-all duration-300 ${isPositive ? 'border-primary-200' : 'border-red-200'}`}>
      <div className={`px-6 py-4 border-b flex justify-between items-center ${isPositive ? 'bg-primary-500/10 border-primary-100 text-primary-800' : 'bg-red-500/10 border-red-100 text-red-800'}`}>
        <div className="flex items-center gap-2">
            <Wallet className="w-5 h-5 opacity-70" />
            <h3 className="font-heading font-bold text-lg">Your Savings</h3>
        </div>
        {isPositive ? <ArrowUp className="h-5 w-5" /> : <ArrowDown className="h-5 w-5" />}
      </div>
      
      <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-6 text-center divide-y md:divide-y-0 md:divide-x divide-gray-200/50">
        <div className="pb-4 md:pb-0 md:px-2 flex flex-col items-center">
           <span className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Daily</span>
           <span className={`text-3xl font-heading font-extrabold ${isPositive ? 'text-primary-600' : 'text-red-600'}`}>
             {formatCurrency(results.dailySavings)}
           </span>
        </div>
        <div className="py-4 md:py-0 md:px-2 flex flex-col items-center">
           <span className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Monthly</span>
           <span className={`text-3xl font-heading font-extrabold ${isPositive ? 'text-primary-600' : 'text-red-600'}`}>
             {formatCurrency(results.monthlySavings)}
           </span>
        </div>
        <div className="pt-4 md:pt-0 md:px-2 flex flex-col items-center">
           <span className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Yearly</span>
           <span className={`text-3xl font-heading font-extrabold ${isPositive ? 'text-primary-600' : 'text-red-600'}`}>
             {formatCurrency(results.yearlySavings)}
           </span>
        </div>
      </div>

      <div className="bg-white/40 p-3 text-sm text-center border-t border-white/50 backdrop-blur-md">
        <div className="flex justify-center gap-6 text-gray-600 mb-3">
            <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-gray-400"></span>
                <span className="font-medium">Petrol:</span> 
                <span className="font-bold font-mono">₹{results.petrolCostPerKm.toFixed(2)}/km</span>
            </div>
            <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-primary-500"></span>
                <span className="font-medium text-primary-800">CNG:</span> 
                <span className="font-bold font-mono text-primary-800">₹{results.cngCostPerKm.toFixed(2)}/km</span>
            </div>
        </div>
        
        {onShare && (
            <button 
                onClick={onShare}
                className="w-full flex items-center justify-center gap-2 bg-white/60 hover:bg-white text-primary-700 font-bold py-2 px-4 rounded-lg border border-primary-100 transition-all text-xs uppercase tracking-wide"
            >
                <Share2 className="w-4 h-4" /> Send Inquiry to Dealer
            </button>
        )}
      </div>
    </div>
  );
};