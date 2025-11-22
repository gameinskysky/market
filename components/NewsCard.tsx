import React from 'react';
import { AnalysisEvent } from '../types';
import { ImpactBadge } from './ImpactBadge';
import { Briefcase, Landmark, Sword, ChevronRight, Clock, Newspaper } from 'lucide-react';

interface NewsCardProps {
  event: AnalysisEvent;
  delay: number;
  onClick: (event: AnalysisEvent) => void;
}

export const NewsCard: React.FC<NewsCardProps> = ({ event, delay, onClick }) => {
  const getCategoryIcon = (cat: string) => {
    switch (cat) {
      case 'Finance': return <Briefcase className="w-4 h-4 text-emerald-400" />;
      case 'Politics': return <Landmark className="w-4 h-4 text-amber-400" />;
      case 'Military': return <Sword className="w-4 h-4 text-rose-400" />;
      default: return <Briefcase className="w-4 h-4 text-blue-400" />;
    }
  };

  const getCategoryStyle = (cat: string) => {
     switch (cat) {
      case 'Finance': return 'bg-emerald-900/30 text-emerald-300 border-emerald-800';
      case 'Politics': return 'bg-amber-900/30 text-amber-300 border-amber-800';
      case 'Military': return 'bg-rose-900/30 text-rose-300 border-rose-800';
      default: return 'bg-blue-900/30 text-blue-300 border-blue-800';
    }
  };

  // Simple time formatting to be robust
  const displayTime = event.time.includes('T') 
    ? new Date(event.time).toLocaleString('zh-CN', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' })
    : event.time;

  return (
    <div 
      className="bg-slate-800/50 border border-slate-700 rounded-xl overflow-hidden hover:border-slate-500 transition-all duration-300 shadow-sm hover:shadow-xl group cursor-pointer flex flex-col h-full"
      style={{ animation: `fadeIn 0.5s ease-out ${delay}ms forwards`, opacity: 0 }}
      onClick={() => onClick(event)}
    >
      <div className="p-5 flex-grow">
        <div className="flex justify-between items-start mb-3">
          <span className={`inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border ${getCategoryStyle(event.category)}`}>
            {getCategoryIcon(event.category)}
            <span>{event.category === 'Finance' ? '金融' : event.category === 'Politics' ? '政治' : event.category === 'Military' ? '军事' : '其他'}</span>
          </span>
          
          {/* Time Display */}
          <span className="inline-flex items-center text-[10px] text-slate-400 font-mono bg-slate-900/50 px-2 py-1 rounded">
            <Clock className="w-3 h-3 mr-1.5 text-slate-500" />
            {displayTime}
          </span>
        </div>

        <h3 className="text-lg font-semibold text-white mb-2 group-hover:text-blue-400 transition-colors leading-snug">
          {event.title}
        </h3>
        
        {/* Source Indicator */}
        <div className="flex items-center space-x-2 mb-3">
           <Newspaper className="w-3 h-3 text-slate-500" />
           <span className="text-xs text-slate-500 font-medium tracking-wide uppercase truncate max-w-[200px]">
             {event.source}
           </span>
        </div>
        
        <p className="text-slate-400 text-sm mb-6 leading-relaxed line-clamp-3">
          {event.summary}
        </p>

        <div className="grid grid-cols-1 gap-2 mb-4">
           <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
             <span>主要市场影响</span>
           </div>
           <div className="flex gap-2">
              <div className={`h-1.5 flex-1 rounded-full ${event.impact.us.sentiment === 'positive' ? 'bg-emerald-500' : event.impact.us.sentiment === 'negative' ? 'bg-rose-500' : 'bg-slate-600'}`} title="US Market"></div>
              <div className={`h-1.5 flex-1 rounded-full ${event.impact.japan.sentiment === 'positive' ? 'bg-emerald-500' : event.impact.japan.sentiment === 'negative' ? 'bg-rose-500' : 'bg-slate-600'}`} title="Japan Market"></div>
              <div className={`h-1.5 flex-1 rounded-full ${event.impact.china.sentiment === 'positive' ? 'bg-emerald-500' : event.impact.china.sentiment === 'negative' ? 'bg-rose-500' : 'bg-slate-600'}`} title="China Market"></div>
           </div>
        </div>
      </div>

      <div className="bg-slate-800/80 px-5 py-3 border-t border-slate-700 group-hover:bg-slate-700/50 transition-colors flex items-center justify-between">
        <span className="text-xs text-slate-400">点击查看深度研报</span>
        <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-blue-400 transform group-hover:translate-x-1 transition-all" />
      </div>
    </div>
  );
};