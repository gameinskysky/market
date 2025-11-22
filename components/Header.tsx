import React from 'react';
import { Globe2, RefreshCcw, Calendar, X } from 'lucide-react';

interface HeaderProps {
  onRefresh: () => void;
  isRefreshing: boolean;
  lastUpdated: Date | null;
  selectedDate: string;
  onDateChange: (date: string) => void;
}

export const Header: React.FC<HeaderProps> = ({ 
  onRefresh, 
  isRefreshing, 
  lastUpdated, 
  selectedDate, 
  onDateChange 
}) => {
  return (
    <header className="sticky top-0 z-50 bg-slate-900/95 backdrop-blur-sm border-b border-slate-800 shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-blue-600 rounded-xl shadow-blue-500/20 shadow-lg">
            <Globe2 className="w-6 h-6 text-white" />
          </div>
          <div className="hidden sm:block">
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-teal-400">
              全球市场哨兵
            </h1>
            <p className="text-xs text-slate-400">Global Market Sentinel • AI Analysis</p>
          </div>
        </div>
        
        <div className="flex items-center space-x-2 sm:space-x-4">
           {lastUpdated && (
            <span className="hidden lg:inline-block text-xs text-slate-500">
              上次更新: {lastUpdated.toLocaleTimeString()}
            </span>
          )}

          {/* Date Picker */}
          <div className="relative flex items-center bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 focus-within:border-blue-500 transition-colors">
            <Calendar className="w-4 h-4 text-slate-400 mr-2" />
            <input 
              type="date" 
              value={selectedDate}
              onChange={(e) => onDateChange(e.target.value)}
              className="bg-transparent text-sm text-white outline-none border-none placeholder-slate-500 w-[110px] sm:w-auto"
            />
            {selectedDate && (
              <button 
                onClick={() => onDateChange('')}
                className="ml-2 p-0.5 rounded-full hover:bg-slate-700 text-slate-500 hover:text-white"
                title="Reset to Latest"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>

          <button
            onClick={onRefresh}
            disabled={isRefreshing}
            className={`
              flex items-center space-x-2 px-4 py-2 rounded-lg font-medium text-sm transition-all
              ${isRefreshing 
                ? 'bg-slate-800 text-slate-500 cursor-not-allowed' 
                : 'bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-900/20 hover:shadow-blue-500/30 active:scale-95'}
            `}
          >
            <RefreshCcw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">{isRefreshing ? '分析中...' : selectedDate ? '按日期分析' : '刷新最新'}</span>
            <span className="sm:hidden">{isRefreshing ? '...' : '刷新'}</span>
          </button>
        </div>
      </div>
    </header>
  );
};
