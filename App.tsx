import React, { useState, useEffect, useMemo } from 'react';
import { Header } from './components/Header';
import { NewsCard } from './components/NewsCard';
import { DetailModal } from './components/DetailModal';
import { fetchMarketAnalysis } from './services/geminiService';
import { AnalysisResult, AnalysisEvent, LoadingState } from './types';
import { Search, AlertCircle, ExternalLink, LineChart, ArrowUpDown, Filter } from 'lucide-react';

// Define keyframes in a simple style tag for the fade-in effect
const Styles = () => (
  <style>{`
    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(10px); }
      to { opacity: 1; transform: translateY(0); }
    }
    .custom-scrollbar::-webkit-scrollbar {
      width: 6px;
    }
    .custom-scrollbar::-webkit-scrollbar-track {
      background: #1e293b;
    }
    .custom-scrollbar::-webkit-scrollbar-thumb {
      background: #475569;
      border-radius: 3px;
    }
    /* Custom Date Input Styles for better dark mode support */
    input[type="date"]::-webkit-calendar-picker-indicator {
      filter: invert(1);
      opacity: 0.6;
      cursor: pointer;
    }
    input[type="date"]::-webkit-calendar-picker-indicator:hover {
      opacity: 1;
    }
  `}</style>
);

const App: React.FC = () => {
  const [data, setData] = useState<AnalysisResult | null>(null);
  const [status, setStatus] = useState<LoadingState>('idle');
  const [error, setError] = useState<string | null>(null);
  const [selectedEvent, setSelectedEvent] = useState<AnalysisEvent | null>(null);
  
  // State for Sorting and Filtering
  const [sortOrder, setSortOrder] = useState<'desc' | 'asc'>('desc');
  const [selectedDate, setSelectedDate] = useState<string>('');
  
  const [filterCategory, setFilterCategory] = useState<string>('All');
  const [filterMarket, setFilterMarket] = useState<string>('All');
  const [filterSentiment, setFilterSentiment] = useState<string>('All');

  const handleFetch = async () => {
    setStatus('loading');
    setError(null);
    try {
      const result = await fetchMarketAnalysis(selectedDate);
      setData(result);
      setStatus('success');
    } catch (err) {
      console.error(err);
      setError('无法获取市场数据，请稍后重试。可能是 API Key 配额不足或网络问题。');
      setStatus('error');
    }
  };

  // Initial fetch
  useEffect(() => {
    handleFetch();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Filtering and Sorting Logic
  const processedEvents = useMemo(() => {
    if (!data?.events) return [];

    let events = [...data.events];

    // 1. Filter by Category
    if (filterCategory !== 'All') {
      events = events.filter(event => event.category === filterCategory);
    }

    // 2. Filter by Impact (Sentiment + Market)
    if (filterSentiment !== 'All') {
      events = events.filter(event => {
        if (filterMarket === 'All') {
          // If market is All, check if ANY market matches the sentiment
          return (
            event.impact.us.sentiment === filterSentiment ||
            event.impact.japan.sentiment === filterSentiment ||
            event.impact.china.sentiment === filterSentiment
          );
        } else {
          // Check specific market
          const marketKey = filterMarket as keyof typeof event.impact;
          return event.impact[marketKey].sentiment === filterSentiment;
        }
      });
    }

    // 3. Sort
    return events.sort((a, b) => {
      const timeA = new Date(a.time).getTime();
      const timeB = new Date(b.time).getTime();
      const valA = isNaN(timeA) ? 0 : timeA;
      const valB = isNaN(timeB) ? 0 : timeB;
      
      return sortOrder === 'desc' ? valB - valA : valA - valB;
    });
  }, [data, sortOrder, filterCategory, filterMarket, filterSentiment]);

  const toggleSort = () => {
    setSortOrder(prev => prev === 'desc' ? 'asc' : 'desc');
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-200 pb-20 font-sans">
      <Styles />
      <Header 
        onRefresh={handleFetch} 
        isRefreshing={status === 'loading'} 
        lastUpdated={data?.timestamp || null}
        selectedDate={selectedDate}
        onDateChange={setSelectedDate}
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Empty/Idle State */}
        {status === 'idle' && !data && (
          <div className="text-center py-20">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-slate-800 mb-4 animate-pulse">
              <Search className="w-8 h-8 text-slate-500" />
            </div>
            <h2 className="text-xl font-medium text-slate-300">准备就绪</h2>
            <p className="text-slate-500 mt-2">正在连接全球数据源...</p>
          </div>
        )}

        {/* Loading State Skeleton */}
        {status === 'loading' && (
          <div className="space-y-6 animate-pulse">
             <div className="h-32 bg-slate-800/50 rounded-xl w-full border border-slate-700/30"></div>
             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
               {[1, 2, 3, 4, 5, 6].map((i) => (
                 <div key={i} className="h-64 bg-slate-800/50 rounded-xl border border-slate-700/30"></div>
               ))}
             </div>
          </div>
        )}

        {/* Error State */}
        {status === 'error' && (
          <div className="rounded-xl bg-rose-900/10 border border-rose-800/50 p-8 text-center my-8">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-rose-900/30 mb-4">
              <AlertCircle className="w-6 h-6 text-rose-400" />
            </div>
            <h3 className="text-lg font-medium text-rose-300">数据获取失败</h3>
            <p className="text-rose-400/80 mt-2 max-w-md mx-auto">{error}</p>
            <button 
              onClick={handleFetch}
              className="mt-6 px-6 py-2 bg-rose-600 hover:bg-rose-500 text-white rounded-lg text-sm font-medium transition-colors shadow-lg shadow-rose-900/20"
            >
              重试
            </button>
          </div>
        )}

        {/* Success State - Dashboard */}
        {status === 'success' && data && (
          <div className="space-y-8">
            
            {/* Dashboard Stats / Summary */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="md:col-span-1 bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700 p-6 rounded-xl shadow-lg flex flex-col justify-center">
                 <div className="flex items-center space-x-3 mb-2">
                    <div className="p-2 bg-blue-500/10 rounded-lg">
                      <LineChart className="w-5 h-5 text-blue-400" />
                    </div>
                    <span className="text-slate-400 text-sm font-medium">监控事件</span>
                 </div>
                 <p className="text-3xl font-bold text-white">{data.events.length}</p>
                 <p className="text-xs text-emerald-400 mt-1 flex items-center">
                   <span className="w-2 h-2 rounded-full bg-emerald-500 mr-1.5 animate-pulse"></span>
                   {selectedDate ? `分析日期: ${selectedDate}` : '实时监控中'}
                 </p>
              </div>
              
              <div className="md:col-span-3 bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700 p-6 rounded-xl shadow-lg">
                <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">AI 首席分析师简报</h3>
                <p className="text-slate-300 text-sm leading-relaxed">
                  我们已从{selectedDate ? `${selectedDate} 的` : '实时'}全球资讯网络中筛选出 {data.events.length} 个对市场有重大影响的事件。
                  目前的分析重点在于 <span className="text-blue-400 font-medium">中国市场的二次传导效应</span>。
                  请点击下方卡片查看针对 <span className="text-emerald-400">A股、期货及大宗商品</span> 的详细研判。
                </p>
              </div>
            </div>

            {/* Filters & Sorting Control Bar */}
            <div className="bg-slate-800/30 border border-slate-700/50 p-4 rounded-xl flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              
              {/* Left: Title & Badge */}
              <div className="flex items-center space-x-2">
                <h2 className="text-lg font-bold text-white">
                  {(selectedDate) ? '情报归档' : '最新情报'}
                </h2>
                <span className="px-2 py-0.5 rounded-full bg-blue-900/30 text-blue-300 text-[10px] border border-blue-800 uppercase tracking-wide">
                  {processedEvents.length} Items
                </span>
              </div>

              {/* Center: Filters */}
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center space-x-2 text-sm text-slate-400">
                  <Filter className="w-4 h-4" />
                  <span className="hidden sm:inline">筛选:</span>
                </div>

                {/* Category Filter */}
                <select 
                  value={filterCategory}
                  onChange={(e) => setFilterCategory(e.target.value)}
                  className="bg-slate-800 text-slate-200 text-xs border border-slate-600 rounded-lg px-3 py-2 outline-none focus:border-blue-500 cursor-pointer hover:bg-slate-700 transition-colors"
                >
                  <option value="All">所有类别</option>
                  <option value="Finance">金融</option>
                  <option value="Politics">政治</option>
                  <option value="Military">军事</option>
                  <option value="Other">其他</option>
                </select>

                {/* Market Filter */}
                <select 
                  value={filterMarket}
                  onChange={(e) => setFilterMarket(e.target.value)}
                  className="bg-slate-800 text-slate-200 text-xs border border-slate-600 rounded-lg px-3 py-2 outline-none focus:border-blue-500 cursor-pointer hover:bg-slate-700 transition-colors"
                >
                  <option value="All">所有市场</option>
                  <option value="us">美国市场</option>
                  <option value="japan">日本市场</option>
                  <option value="china">中国市场</option>
                </select>

                {/* Sentiment Filter */}
                <select 
                  value={filterSentiment}
                  onChange={(e) => setFilterSentiment(e.target.value)}
                  className="bg-slate-800 text-slate-200 text-xs border border-slate-600 rounded-lg px-3 py-2 outline-none focus:border-blue-500 cursor-pointer hover:bg-slate-700 transition-colors"
                >
                  <option value="All">所有影响</option>
                  <option value="positive">利好 (Positive)</option>
                  <option value="negative">利空 (Negative)</option>
                  <option value="neutral">中性 (Neutral)</option>
                </select>
              </div>

              {/* Right: Sort */}
              <button 
                onClick={toggleSort}
                className="flex items-center justify-center space-x-1 text-xs text-slate-400 hover:text-white transition-colors bg-slate-800 border border-slate-700 px-4 py-2 rounded-lg w-full lg:w-auto"
              >
                <ArrowUpDown className="w-3 h-3" />
                <span>{sortOrder === 'desc' ? '最新优先' : '最早优先'}</span>
              </button>
            </div>
              
            {/* Events Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {processedEvents.length > 0 ? (
                processedEvents.map((event, index) => (
                  <NewsCard 
                    key={event.id} 
                    event={event} 
                    delay={index * 100} 
                    onClick={setSelectedEvent}
                  />
                ))
              ) : (
                <div className="col-span-full text-center py-16 bg-slate-800/30 rounded-xl border border-slate-700 border-dashed">
                  <Filter className="w-8 h-8 text-slate-600 mx-auto mb-2" />
                  <p className="text-slate-500">没有符合筛选条件的事件。</p>
                  <button 
                    onClick={() => {
                      setFilterCategory('All');
                      setFilterMarket('All');
                      setFilterSentiment('All');
                    }}
                    className="text-blue-400 text-sm mt-2 hover:underline"
                  >
                    清除筛选
                  </button>
                </div>
              )}
            </div>

            {/* Global Sources */}
            {data.groundingChunks.length > 0 && (
              <div className="mt-16 pt-8 border-t border-slate-800/50">
                <h3 className="text-xs font-semibold text-slate-500 uppercase mb-4 flex items-center">
                  <Search className="w-3 h-3 mr-2" />
                  数据来源追踪 (Google Grounding)
                </h3>
                <div className="flex flex-wrap gap-2">
                  {data.groundingChunks.map((chunk, idx) => (
                     chunk.web?.uri ? (
                      <a 
                        key={idx}
                        href={chunk.web.uri}
                        target="_blank"
                        rel="noreferrer"
                        className="group inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-full bg-slate-800/50 hover:bg-slate-800 border border-slate-700/50 hover:border-blue-700/50 text-xs text-slate-400 hover:text-blue-400 transition-all"
                      >
                        <span className="max-w-[180px] truncate">{chunk.web.title || "Web Source"}</span>
                        <ExternalLink className="w-3 h-3 opacity-50 group-hover:opacity-100" />
                      </a>
                     ) : null
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Detail Modal */}
      {selectedEvent && (
        <DetailModal 
          event={selectedEvent} 
          onClose={() => setSelectedEvent(null)} 
          sources={data?.groundingChunks || []}
        />
      )}
    </div>
  );
};

export default App;