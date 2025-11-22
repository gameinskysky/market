import React from 'react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { MarketImpact } from '../types';

interface ImpactBadgeProps {
  market: string;
  impact: MarketImpact;
}

export const ImpactBadge: React.FC<ImpactBadgeProps> = ({ market, impact }) => {
  const getColors = (s: string) => {
    switch (s) {
      case 'positive': return 'bg-emerald-900/50 text-emerald-400 border-emerald-700/50';
      case 'negative': return 'bg-rose-900/50 text-rose-400 border-rose-700/50';
      default: return 'bg-slate-700/50 text-slate-400 border-slate-600/50';
    }
  };

  const getIcon = (s: string) => {
    switch (s) {
      case 'positive': return <TrendingUp className="w-4 h-4 mr-1" />;
      case 'negative': return <TrendingDown className="w-4 h-4 mr-1" />;
      default: return <Minus className="w-4 h-4 mr-1" />;
    }
  };

  return (
    <div className={`flex flex-col p-3 rounded-lg border ${getColors(impact.sentiment)} transition-all duration-300 hover:scale-[1.02]`}>
      <div className="flex items-center justify-between mb-1">
        <span className="text-xs font-bold uppercase tracking-wider opacity-80">{market}</span>
        {getIcon(impact.sentiment)}
      </div>
      <p className="text-xs leading-relaxed opacity-90">
        {impact.reasoning}
      </p>
    </div>
  );
};
