
import React, { useState } from 'react';
import { ExchangeReport, AIAnalysis } from '../types';
import { summarizeReports } from '../services/gemini';

interface ComparisonViewProps {
  bookmarks: ExchangeReport[];
  onClose: () => void;
  onRemove: (report: ExchangeReport) => void;
}

const ComparisonView: React.FC<ComparisonViewProps> = ({ bookmarks, onClose, onRemove }) => {
  const [analysis, setAnalysis] = useState<AIAnalysis | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSummarize = async () => {
    if (bookmarks.length < 2) return;
    setLoading(true);
    const result = await summarizeReports(bookmarks);
    setAnalysis(result);
    setLoading(false);
  };

  return (
    <div className="fixed inset-0 z-[100] flex flex-col bg-slate-50 animate-in slide-in-from-bottom duration-500">
      <header className="px-8 py-6 border-b border-slate-200 flex justify-between items-center bg-white shadow-sm">
        <div className="flex items-center space-x-6">
          <button onClick={onClose} className="w-12 h-12 bg-slate-100 hover:bg-slate-900 hover:text-white rounded-2xl transition-all flex items-center justify-center group">
            <i className="fas fa-arrow-left text-slate-600 group-hover:text-white"></i>
          </button>
          <div>
            <h2 className="text-2xl font-black text-slate-900 tracking-tight">心得比對與收藏箱</h2>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">目前有 {bookmarks.length} 篇待比對</p>
          </div>
        </div>
        <button 
          disabled={bookmarks.length < 2 || loading}
          onClick={handleSummarize}
          className="flex items-center space-x-3 bg-slate-900 text-white px-8 py-4 rounded-2xl font-black shadow-2xl hover:bg-slate-800 transition transform hover:scale-105 active:scale-95 disabled:opacity-30 disabled:hover:scale-100"
        >
          {loading ? <i className="fas fa-circle-notch fa-spin"></i> : <i className="fas fa-magic text-sky-400"></i>}
          <span className="text-xs uppercase tracking-widest">AI 智慧多重彙整分析</span>
        </button>
      </header>

      <div className="flex-1 overflow-x-auto flex flex-col p-8">
        {bookmarks.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-slate-300">
            <div className="bg-white w-32 h-32 rounded-full flex items-center justify-center mb-8 shadow-sm border border-slate-100">
              <i className="fas fa-layer-group text-4xl opacity-10"></i>
            </div>
            <p className="text-xl font-black uppercase tracking-widest">收藏箱還是空的</p>
            <p className="text-sm mt-2 font-medium">在各校的心得中點選書籤，即可加入比對</p>
          </div>
        ) : (
          <div className="flex flex-col min-w-full space-y-12">
            <div className="flex space-x-6 overflow-x-auto pb-12">
              {bookmarks.map(report => (
                <div key={report.id} className="min-w-[340px] max-w-[340px] bg-white rounded-[32px] border border-slate-100 shadow-xl relative p-8 group transition-all hover:border-slate-900">
                  <button 
                    onClick={() => onRemove(report)}
                    className="absolute -top-3 -right-3 w-10 h-10 bg-white shadow-lg rounded-full text-slate-300 hover:text-red-500 transition-all border border-slate-100 flex items-center justify-center"
                  >
                    <i className="fas fa-times-circle text-lg"></i>
                  </button>
                  <div className="flex items-center space-x-2 mb-4">
                    <span className="text-[9px] font-black text-white bg-slate-900 uppercase tracking-widest px-3 py-1 rounded-full">{report.country}</span>
                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{report.academicYear} {report.semester}</span>
                  </div>
                  <h3 className="font-black text-xl text-slate-900 mb-6 leading-tight">{report.universityName}</h3>
                  <div className="space-y-6 text-sm">
                    <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">預估月預算</span>
                        <span className="text-lg font-black text-slate-900">${report.cost}</span>
                    </div>
                    <div>
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">主修與重點</span>
                        <p className="text-xs font-bold text-slate-700 leading-relaxed">{report.major} - {report.summary}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {analysis && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 pb-24 animate-in slide-in-from-bottom-8 duration-700">
                <div className="lg:col-span-2 space-y-12">
                  <section>
                    <div className="flex items-center space-x-3 mb-8">
                      <div className="w-10 h-10 bg-slate-900 rounded-xl flex items-center justify-center shadow-lg">
                        <i className="fas fa-columns text-white text-sm"></i>
                      </div>
                      <h3 className="text-lg font-black text-slate-900 uppercase tracking-tighter">AI 重點維度對照</h3>
                    </div>
                    <div className="bg-white border-2 border-slate-100 rounded-[32px] overflow-hidden shadow-2xl">
                      <table className="w-full text-left">
                        <thead className="bg-slate-50 border-b border-slate-100">
                          <tr>
                            <th className="p-6 font-black text-[10px] text-slate-400 uppercase tracking-widest w-1/4">比較面向</th>
                            <th className="p-6 font-black text-[10px] text-slate-400 uppercase tracking-widest">AI 深度洞察報告</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {analysis.comparisonTable.map((item, idx) => (
                            <tr key={idx} className="hover:bg-slate-50/50 transition-colors">
                              <td className="p-6 text-xs font-black text-slate-900 bg-slate-50/30">{item.category}</td>
                              <td className="p-6 text-sm text-slate-600 font-medium leading-relaxed">{item.analysis}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </section>
                </div>

                <div className="space-y-8">
                  <section className="bg-slate-900 text-white rounded-[40px] p-10 shadow-2xl relative overflow-hidden">
                    <div className="absolute -top-10 -right-10 w-40 h-40 bg-sky-500/10 rounded-full blur-3xl"></div>
                    <h3 className="text-lg font-black mb-8 flex items-center tracking-tight">
                      <i className="fas fa-brain mr-3 text-sky-400"></i> AI 決策建議
                    </h3>
                    <p className="text-sm font-medium leading-loose opacity-80">{analysis.recommendation}</p>
                    
                    <div className="mt-12 space-y-8">
                      <div>
                        <h4 className="text-[10px] font-black uppercase tracking-widest text-sky-400 mb-4 flex items-center">
                          <i className="fas fa-plus-circle mr-2"></i> 優勢總結
                        </h4>
                        <ul className="space-y-3">
                          {analysis.pros.map((p, i) => (
                            <li key={i} className="flex items-start space-x-3 text-xs font-bold opacity-70">
                              <i className="fas fa-check text-sky-400 mt-1"></i>
                              <span>{p}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <h4 className="text-[10px] font-black uppercase tracking-widest text-amber-400 mb-4 flex items-center">
                          <i className="fas fa-exclamation-circle mr-2"></i> 潛在挑戰
                        </h4>
                        <ul className="space-y-3">
                          {analysis.cons.map((c, i) => (
                            <li key={i} className="flex items-start space-x-3 text-xs font-bold opacity-70">
                              <i className="fas fa-info text-amber-400 mt-1"></i>
                              <span>{c}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </section>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ComparisonView;
