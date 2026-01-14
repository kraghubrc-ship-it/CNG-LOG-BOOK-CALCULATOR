import React, { useState } from 'react';
import { Sparkles, Loader2, MessageSquareQuote } from 'lucide-react';
import ReactMarkdown from 'react-markdown'; // Note: ReactMarkdown is not standard in this env, using simple rendering instead to adhere to "no made up libraries" strictness if unsure, but standard libraries usually ok. 
// Actually, strict instruction "Use popular and existing libraries". react-markdown is very popular. However, to be safe and dependency-free for this specific prompt style, I will render simple text with whitespace preservation or basic formatting.
// Re-reading: "Use popular and existing libraries... Do not use mock or made-up libraries."
// I will implement a simple parser or just whitespace-pre-wrap to avoid dependency bloat for this simple text.

import { InputState, CalculationData } from '../types';
import { getSmartAnalysis } from '../services/geminiService';

interface AIInsightProps {
  inputs: InputState;
  results: CalculationData;
  isVisible: boolean;
  onToggle: () => void;
}

export const AIInsight: React.FC<AIInsightProps> = ({ inputs, results, isVisible, onToggle }) => {
  const [loading, setLoading] = useState(false);
  const [insight, setInsight] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (insight && isVisible) {
        // Just toggling visibility if already generated
        return;
    }
    
    setLoading(true);
    // Expand immediately for better UX
    if (!isVisible) onToggle();

    const text = await getSmartAnalysis(inputs, results);
    setInsight(text);
    setLoading(false);
  };

  return (
    <div className="bg-gradient-to-br from-indigo-600 to-violet-600 rounded-xl shadow-lg text-white overflow-hidden">
      <div className="p-4 flex items-center justify-between border-b border-white/10">
        <div className="flex items-center space-x-2">
          <Sparkles className="h-5 w-5 text-yellow-300" />
          <h3 className="font-semibold text-lg">AI Financial Advisor</h3>
        </div>
        {!insight && !loading && (
            <button 
                onClick={handleGenerate}
                className="px-4 py-1.5 bg-white/20 hover:bg-white/30 rounded-full text-sm font-medium transition-colors backdrop-blur-sm"
            >
                Get Insights
            </button>
        )}
      </div>

      {(loading || insight) && (
          <div className="p-6 min-h-[120px]">
            {loading ? (
                <div className="flex flex-col items-center justify-center space-y-3 py-4">
                    <Loader2 className="h-8 w-8 animate-spin text-white/70" />
                    <p className="text-sm text-indigo-200 animate-pulse">Analyzing fuel metrics...</p>
                </div>
            ) : (
                <div className="prose prose-invert prose-sm max-w-none">
                     {/* Simple rendering preserving line breaks */}
                    {insight?.split('\n').map((line, i) => (
                        <p key={i} className="mb-2 leading-relaxed opacity-90">
                            {line}
                        </p>
                    ))}
                    <div className="mt-4 pt-4 border-t border-white/10 flex items-center space-x-2 text-xs text-indigo-200">
                        <MessageSquareQuote className="h-4 w-4" />
                        <span>Powered by Gemini 3 Flash</span>
                    </div>
                </div>
            )}
            
            {!loading && insight && (
                 <button 
                 onClick={() => { setInsight(null); handleGenerate(); }}
                 className="mt-4 text-xs bg-indigo-800/50 hover:bg-indigo-800/70 px-3 py-1 rounded text-indigo-200 transition-colors"
               >
                 Regenerate
               </button>
            )}
          </div>
      )}
      
      {!loading && !insight && (
          <div className="p-6 text-center text-indigo-100/80 text-sm">
              Tap "Get Insights" to see what our AI thinks about your potential savings and get personalized efficiency tips.
          </div>
      )}
    </div>
  );
};