import React from 'react';
import { X, TrendingUp, TrendingDown, Minus, FileText, Target, Globe, Newspaper, Clock } from 'lucide-react';
import { AnalysisEvent, GroundingChunk } from '../types';
import { ImpactBadge } from './ImpactBadge';

interface DetailModalProps {
  event: AnalysisEvent;
  onClose: () => void;
  sources: GroundingChunk[];
}

export const DetailModal: React.FC<DetailModalProps> = ({ event, onClose, sources }) => {
  const getCategoryColor = (cat: string) => {
    switch (cat) {
      case 'Finance': return 'text-emerald-400 border-emerald-800 bg-emerald-950/30';
      case 'Politics': return 'text-amber-400 border-amber-800 bg-amber-950/30';
      case 'Military': return 'text-rose-400 border-rose-800 bg-rose-950/30';
      default: return 'text-blue-400 border-blue-800 bg-blue-950/30';
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
      <div 
        className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm transition-opacity" 
        onClick={onClose}
      />
      
      <div className="relative w-full max-w-4xl bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl flex flex-col max-h-[90vh] animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-start justify-between p-6 border-b border-slate-800">
          <div>
            <div className="flex items-center space-x-3 mb-3">
              <div className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getCategoryColor(event.category)}`}>
                {event.category === 'Finance' ? '金融' : event.category === 'Politics' ? '政治' : event.category === 'Military' ? '军事' : '其他'}
              </div>
              <span className="inline-flex items-center text-xs text-slate-400">
                 <Clock className="w-3 h-3 mr-1" /> {event.time}
              </span>
              <span className="inline-flex items-center text-xs text-blue-400">
                 <Newspaper className="w-3 h-3 mr-1" /> {event.source}
              </span>
            </div>
            <h2 className="text-2xl font-bold text-white leading-tight">{event.title}</h2>
          </div>
          <button 
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="overflow-y-auto p-6 space-y-8 custom-scrollbar">
          
          {/* Summary Section */}
          <section>
            <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-3 flex items-center">
              <FileText className="w-4 h-4 mr-2" /> 事件摘要
            </h3>
            <p className="text-lg text-slate-300 leading-relaxed">
              {event.summary}
            </p>
          </section>

          {/* Global Impact Grid */}
          <section>
            <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-3 flex items-center">
              <Globe className="w-4 h-4 mr-2" /> 全球市场波及
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <ImpactBadge market="🇺🇸 美国市场" impact={event.impact.us} />
              <ImpactBadge market="🇯🇵 日本市场" impact={event.impact.japan} />
              <ImpactBadge market="🇨🇳 中国市场 (总体)" impact={event.impact.china} />
            </div>
          </section>

          {/* China Deep Dive Section - The "Secondary Page" Value */}
          <section className="bg-gradient-to-br from-slate-800/50 to-slate-900/50 border border-slate-700 rounded-xl p-6">
            <div className="flex items-center space-x-2 mb-6 border-b border-slate-700 pb-4">
              <div className="p-2 bg-red-900/30 rounded-lg">
                <Target className="w-5 h-5 text-red-400" />
              </div>
              <h3 className="text-lg font-bold text-red-100">中国金融市场深度研判</h3>
            </div>

            <div className="space-y-6">
              {/* Specific Assets */}
              <div>
                <h4 className="text-sm font-medium text-red-300/80 uppercase tracking-wide mb-2">
                  关键资产影响 (A股/期货/大宗)
                </h4>
                <div className="bg-slate-900/50 border border-slate-700/50 rounded-lg p-4 text-slate-200 leading-relaxed font-medium">
                  {event.chinaSpecifics}
                </div>
              </div>

              {/* Detailed Logic */}
              <div>
                <h4 className="text-sm font-medium text-red-300/80 uppercase tracking-wide mb-2">
                  深度逻辑推演
                </h4>
                <p className="text-slate-300 leading-7 text-justify">
                  {event.deepDive}
                </p>
              </div>
            </div>
          </section>

           {/* Reference Sources */}
           {sources && sources.length > 0 && (
            <section className="pt-4 border-t border-slate-800">
              <h3 className="text-xs font-semibold text-slate-600 uppercase tracking-wider mb-3">
                相关来源参考
              </h3>
              <ul className="space-y-2">
                {sources.slice(0, 5).map((chunk, idx) => (
                   chunk.web?.uri ? (
                    <li key={idx}>
                      <a 
                        href={chunk.web.uri}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center text-xs text-blue-400 hover:text-blue-300 transition-colors truncate"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-blue-500 mr-2 flex-shrink-0"></span>
                        <span className="truncate">{chunk.web.title || chunk.web.uri}</span>
                      </a>
                    </li>
                   ) : null
                ))}
              </ul>
            </section>
          )}

        </div>
      </div>
    </div>
  );
};