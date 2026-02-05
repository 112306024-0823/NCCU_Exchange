
import React, { useState } from 'react';
import { ExchangeReport } from '../types';

interface ReportModalProps {
  schoolName: string;
  reports: ExchangeReport[];
  onClose: () => void;
  onBookmark: (report: ExchangeReport) => void;
  bookmarks: ExchangeReport[];
}

const ReportModal: React.FC<ReportModalProps> = ({ schoolName, reports, onClose, onBookmark, bookmarks }) => {
  const [activeReportId, setActiveReportId] = useState<string | null>(null);
  
  const currentReport = reports.find(r => r.id === activeReportId);
  const isBookmarked = currentReport ? bookmarks.some(b => b.id === currentReport.id) : false;

  // 取得該校一些代表性的國家數據 (假設同一校國家相同)
  const rep = reports[0];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-slate-900/70 backdrop-blur-md animate-in fade-in duration-300">
      <div className="bg-white rounded-[40px] shadow-2xl w-full max-w-6xl h-[90vh] overflow-hidden flex flex-col relative border border-white/20">
        <button 
          onClick={onClose}
          className="absolute top-8 right-8 bg-slate-100 hover:bg-slate-200 text-slate-400 hover:text-slate-900 transition w-12 h-12 rounded-full flex items-center justify-center z-50 shadow-sm"
        >
          <i className="fas fa-times text-lg"></i>
        </button>

        <div className="flex h-full">
          {/* 左側：歷年心得選單 */}
          <div className="w-80 border-r border-slate-100 bg-slate-50/50 flex flex-col shrink-0">
            <div className="p-10">
              <button 
                onClick={() => setActiveReportId(null)}
                className="text-2xl font-black text-slate-900 leading-tight mb-2 hover:text-sky-600 transition-colors text-left w-full"
              >
                {schoolName}
              </button>
              <div className="flex items-center space-x-2 mt-2">
                <span className="text-[10px] font-black text-sky-500 uppercase tracking-widest">{rep.region}</span>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">共 {reports.length} 位學長姐分享</span>
              </div>
            </div>
            
            <div className="flex-1 overflow-y-auto px-6 pb-10 space-y-3 custom-scrollbar">
              <div className="px-4 py-2 flex justify-between items-center">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">點選閱讀心得</p>
                {activeReportId && (
                  <button onClick={() => setActiveReportId(null)} className="text-[9px] font-black text-sky-600 hover:underline uppercase">回總覽</button>
                )}
              </div>
              
              {reports.map((r) => (
                <button
                  key={r.id}
                  onClick={() => setActiveReportId(r.id)}
                  className={`w-full text-left p-5 rounded-3xl transition-all border-2 ${
                    activeReportId === r.id 
                      ? 'bg-white shadow-xl border-slate-900 scale-[1.03] z-10' 
                      : 'bg-transparent border-transparent hover:bg-white/60 text-slate-500 hover:border-slate-100'
                  }`}
                >
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-[10px] font-black uppercase tracking-tighter">
                      {r.academicYear} {r.semester}
                    </span>
                    {bookmarks.some(b => b.id === r.id) && (
                      <i className="fas fa-bookmark text-sky-500 text-[10px]"></i>
                    )}
                  </div>
                  <h4 className={`font-black text-xs ${activeReportId === r.id ? 'text-slate-900' : 'text-slate-600'}`}>
                    {r.studentName} 的交換心得
                  </h4>
                  <p className="text-[10px] mt-1 opacity-60 font-bold">{r.major}</p>
                </button>
              ))}
            </div>
          </div>

          {/* 右側：主內容區 */}
          <div className="flex-1 bg-white relative">
            {!activeReportId ? (
              /* 學校與國家數據總覽 */
              <div className="h-full overflow-y-auto p-12 custom-scrollbar animate-in fade-in slide-in-from-right-4 duration-500">
                <div className="mb-12">
                  <h3 className="text-4xl font-black text-slate-900 mb-4 tracking-tight">校園概觀與國家數據</h3>
                  <p className="text-slate-400 font-bold uppercase tracking-widest text-sm">統計來自全體學長姐的經驗數據</p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
                  <div className="lg:col-span-2 space-y-12">
                    <section className="bg-slate-900 text-white rounded-[48px] p-12 relative overflow-hidden group shadow-2xl">
                      <div className="absolute -right-20 -top-20 w-80 h-80 bg-sky-500/20 rounded-full blur-3xl"></div>
                      <div className="flex items-center space-x-3 mb-8 relative z-10">
                        <div className="w-12 h-12 bg-white/10 backdrop-blur-xl rounded-2xl flex items-center justify-center border border-white/20">
                          <i className="fas fa-university text-white text-xl"></i>
                        </div>
                        <h3 className="text-xl font-black tracking-tight">學校統整心得</h3>
                      </div>
                      <p className="text-white/80 leading-loose font-medium relative z-10 text-xl">
                        {rep.schoolOverallSummary || "暫無詳細學校介紹"}
                      </p>
                    </section>

                    <section>
                      <div className="flex items-center space-x-2 mb-8">
                        <div className="w-8 h-1 bg-slate-900 rounded-full"></div>
                        <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest">學長姐精華語錄</h3>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        {reports.map(r => (
                          <div key={r.id} className="p-8 border border-slate-100 rounded-[32px] bg-slate-50/50 hover:shadow-xl hover:bg-white transition-all cursor-pointer group" onClick={() => setActiveReportId(r.id)}>
                            <div className="flex items-center justify-between mb-4">
                              <span className="text-[10px] font-black text-sky-500 uppercase">{r.studentName} · {r.academicYear}</span>
                              <i className="fas fa-arrow-right text-[10px] text-slate-300 group-hover:text-sky-500 transition-colors"></i>
                            </div>
                            <p className="text-sm font-bold text-slate-800 line-clamp-3 leading-relaxed italic">"{r.summary}"</p>
                          </div>
                        ))}
                      </div>
                    </section>
                  </div>

                  <div className="space-y-6">
                    <div className="bg-slate-50 rounded-[40px] p-10 space-y-10 border border-slate-100 sticky top-0">
                      <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400 text-center">國家關鍵指標</h4>
                      <div className="space-y-8">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-3">
                            <div className="w-10 h-10 bg-white rounded-xl shadow-sm flex items-center justify-center text-slate-900 border border-slate-100">
                               <i className="fas fa-shield-alt text-xs"></i>
                            </div>
                            <span className="text-xs font-black text-slate-600 uppercase">安全指數</span>
                          </div>
                          <span className="text-xl font-black text-slate-900">{rep.countrySafetyIndex}/100</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-3">
                            <div className="w-10 h-10 bg-white rounded-xl shadow-sm flex items-center justify-center text-slate-900 border border-slate-100">
                               <i className="fas fa-shopping-cart text-xs"></i>
                            </div>
                            <span className="text-xs font-black text-slate-600 uppercase">平均消費</span>
                          </div>
                          <span className="text-sm font-black text-slate-900">NT$ {rep.countryAvgCost.toLocaleString()}</span>
                        </div>
                        <div className="h-px bg-slate-200"></div>
                        <div className="space-y-2">
                           <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block text-center mb-4">地理與位置</span>
                           <div className="p-6 bg-white rounded-3xl border border-slate-100 shadow-sm text-center">
                              <p className="text-2xl font-black text-slate-900">{rep.country}</p>
                              <p className="text-[10px] text-slate-400 font-bold uppercase mt-1">{rep.region} Region</p>
                           </div>
                        </div>
                        <button 
                            onClick={() => setActiveReportId(reports[0].id)}
                            className="w-full py-5 bg-slate-900 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl transition transform hover:-translate-y-1 active:scale-95"
                        >
                             開始閱讀心得
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              /* 詳細心得評價視窗 */
              <div className="h-full flex flex-col animate-in fade-in slide-in-from-left-4 duration-500">
                <div className="p-12 pb-6 border-b border-slate-100 flex justify-between items-end shrink-0">
                  <div>
                    <div className="flex items-center space-x-4 mb-4">
                      <button 
                        onClick={() => setActiveReportId(null)}
                        className="bg-slate-100 hover:bg-slate-900 hover:text-white text-slate-500 w-10 h-10 rounded-xl flex items-center justify-center transition-all"
                      >
                        <i className="fas fa-chevron-left"></i>
                      </button>
                      <span className="bg-slate-900 text-white text-[10px] font-black uppercase tracking-widest px-4 py-2 rounded-full">
                        {currentReport!.studentName} 的交換視角
                      </span>
                    </div>
                    <h3 className="text-4xl font-black text-slate-900 tracking-tight">{currentReport!.academicYear} {currentReport!.semester} · {currentReport!.major}</h3>
                  </div>
                  <button 
                    onClick={() => onBookmark(currentReport!)}
                    className={`flex items-center space-x-3 px-10 py-4 rounded-2xl font-black transition-all transform hover:scale-105 active:scale-95 ${
                      isBookmarked 
                        ? 'bg-sky-500 text-white shadow-xl shadow-sky-200' 
                        : 'bg-slate-100 text-slate-400 hover:bg-slate-900 hover:text-white'
                    }`}
                  >
                    <i className={`${isBookmarked ? 'fas' : 'far'} fa-bookmark`}></i>
                    <span className="text-xs uppercase tracking-widest">{isBookmarked ? '已收藏' : '收藏此心得'}</span>
                  </button>
                </div>

                <div className="flex-1 overflow-hidden flex">
                  {/* 主要心得文字區 (可滑動) */}
                  <div className="flex-1 overflow-y-auto p-12 custom-scrollbar space-y-12">
                    <section>
                      <div className="flex items-center space-x-2 mb-8">
                        <div className="w-8 h-1 bg-slate-900 rounded-full"></div>
                        <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest">個人分享摘要</h3>
                      </div>
                      <div className="relative p-10 bg-sky-50 rounded-[48px] border border-sky-100">
                        <i className="fas fa-quote-left text-sky-200 text-5xl absolute top-8 left-8 opacity-40"></i>
                        <p className="text-2xl text-sky-900 leading-relaxed font-black italic relative z-10 px-4">
                          "{currentReport!.summary}"
                        </p>
                      </div>
                    </section>

                    <section>
                      <div className="flex items-center space-x-2 mb-8">
                        <div className="w-8 h-1 bg-slate-900 rounded-full"></div>
                        <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest">生活評價與深度分享</h3>
                      </div>
                      <div className="prose prose-slate max-w-none text-slate-600 leading-loose font-medium text-xl">
                        {currentReport!.content.split('\n').map((para, i) => (
                          <p key={i} className="mb-8">{para}</p>
                        ))}
                      </div>
                    </section>

                    <section className="pb-12">
                      <div className="flex items-center space-x-2 mb-8">
                        <div className="w-8 h-1 bg-slate-900 rounded-full"></div>
                        <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest">推薦修讀課程</h3>
                      </div>
                      <div className="flex flex-wrap gap-4">
                        {currentReport!.courses.map(course => (
                          <span key={course} className="bg-white border-2 border-slate-100 px-8 py-5 rounded-3xl text-slate-900 font-black text-sm shadow-sm hover:border-slate-900 transition-all transform hover:-translate-y-1">
                            <i className="fas fa-book-open mr-3 text-slate-300"></i> {course}
                          </span>
                        ))}
                      </div>
                    </section>
                  </div>

                  {/* 右側資訊側欄 (固定或可滑動) */}
                  <div className="w-96 border-l border-slate-100 overflow-y-auto p-12 space-y-10 custom-scrollbar-thin shrink-0">
                    <div className="space-y-10">
                      <div>
                        <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-6">交換核心資訊</h4>
                        <div className="space-y-6">
                           <div className="p-6 bg-slate-900 rounded-3xl text-white shadow-xl">
                              <p className="text-[10px] font-black uppercase text-white/40 mb-2 tracking-widest">實際每月花費</p>
                              <p className="text-2xl font-black">NT$ {currentReport!.cost.toLocaleString()}</p>
                           </div>
                           <div className="p-6 bg-slate-50 rounded-3xl border border-slate-100">
                              <p className="text-[10px] font-black uppercase text-slate-400 mb-2 tracking-widest">住宿類型</p>
                              <p className="text-lg font-black text-slate-900">{currentReport!.housing}</p>
                           </div>
                        </div>
                      </div>

                      <div className="space-y-8 px-2">
                        <div>
                          <h4 className="text-[10px] font-black uppercase tracking-widest mb-3 text-sky-600 flex items-center">
                            <i className="fas fa-home mr-2"></i> 詳細住宿體驗
                          </h4>
                          <p className="text-sm font-bold text-slate-700 leading-relaxed">{currentReport!.housingDetail}</p>
                        </div>
                        <div>
                          <h4 className="text-[10px] font-black uppercase tracking-widest mb-3 text-sky-600 flex items-center">
                            <i className="fas fa-passport mr-2"></i> 簽證流程簡述
                          </h4>
                          <p className="text-sm font-bold text-slate-700 leading-relaxed">{currentReport!.visaProcess}</p>
                        </div>
                        <div>
                          <h4 className="text-[10px] font-black uppercase tracking-widest mb-3 text-sky-600 flex items-center">
                            <i className="fas fa-language mr-2"></i> 語言要求
                          </h4>
                          <p className="text-sm font-bold text-slate-700 leading-relaxed">{currentReport!.languageReq}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 10px; }
        .custom-scrollbar-thin::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar-thin::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; }
      `}</style>
    </div>
  );
};

export default ReportModal;
