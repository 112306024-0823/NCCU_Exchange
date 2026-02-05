
import React from 'react';
import { ExchangeReport } from '../types';

interface ReportListProps {
  schoolGroups: Record<string, ExchangeReport[]>;
  onSelectSchool: (schoolName: string) => void;
  onBookmark: (report: ExchangeReport) => void;
  bookmarks: ExchangeReport[];
}

const ReportList: React.FC<ReportListProps> = ({ schoolGroups, onSelectSchool, onBookmark, bookmarks }) => {
  const schoolNames = Object.keys(schoolGroups);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
      {schoolNames.map(name => {
        const reports = schoolGroups[name];
        const representative = reports[0];
        const isBookmarkedAny = reports.some(r => bookmarks.some(b => b.id === r.id));

        return (
          <div 
            key={name} 
            className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden hover:shadow-2xl hover:border-slate-200 transition-all duration-500 group flex flex-col transform hover:-translate-y-2"
          >
            <div className="p-6 flex-1 cursor-pointer" onClick={() => onSelectSchool(name)}>
              <div className="flex justify-between items-start mb-4">
                <span className="bg-slate-900 text-white text-[9px] font-black uppercase tracking-widest px-3 py-1.5 rounded-full shadow-sm">
                  {representative.country}
                </span>
                <div className="flex items-center space-x-1 bg-slate-100 px-2 py-1 rounded-lg">
                  <i className="fas fa-file-alt text-[10px] text-slate-400"></i>
                  <span className="text-slate-600 text-[10px] font-bold">{reports.length} 篇心得</span>
                </div>
              </div>
              <h3 className="text-lg font-black text-slate-900 group-hover:text-sky-600 transition mb-2 leading-tight min-h-[3rem]">
                {name}
              </h3>
              
              <div className="flex flex-wrap gap-1.5 mb-6">
                {representative.tags.slice(0, 2).map(tag => (
                  <span key={tag} className="text-[9px] font-bold bg-slate-50 text-slate-500 px-2.5 py-1 rounded-lg border border-slate-100 uppercase tracking-wider">
                    {tag}
                  </span>
                ))}
              </div>

              <div className="relative p-4 bg-slate-50 rounded-2xl border border-slate-100">
                <i className="fas fa-quote-left absolute -top-2 -left-1 text-slate-200 text-xl"></i>
                <p className="text-xs text-slate-500 line-clamp-2 italic font-medium">
                  {representative.schoolOverallSummary || representative.summary}
                </p>
              </div>
            </div>
            
            <div className="px-6 py-4 bg-white border-t border-slate-50 flex justify-between items-center">
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">預估預算</span>
                <span className="text-sm font-black text-slate-900">NT$ {representative.cost.toLocaleString()} / 月</span>
              </div>
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectSchool(name); // 開啟詳情讓使用者挑選要收藏哪一篇
                }}
                className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                  isBookmarkedAny 
                    ? 'bg-sky-500 text-white shadow-lg' 
                    : 'bg-slate-100 text-slate-400 hover:bg-slate-900 hover:text-white border border-transparent'
                }`}
              >
                <i className="fas fa-search-plus text-xs"></i>
              </button>
            </div>
          </div>
        );
      })}
      {schoolNames.length === 0 && (
        <div className="col-span-full flex flex-col items-center justify-center py-32 text-slate-300">
          <div className="bg-white w-24 h-24 rounded-full flex items-center justify-center mb-6 shadow-sm border border-slate-100">
            <i className="fas fa-search text-3xl opacity-20"></i>
          </div>
          <p className="text-lg font-black uppercase tracking-widest">無符合條件的學校</p>
          <p className="text-sm mt-2 font-medium">請試著調整左側的篩選條件</p>
        </div>
      )}
    </div>
  );
};

export default ReportList;
