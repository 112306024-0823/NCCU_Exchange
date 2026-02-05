
import React, { useMemo } from 'react';
import { FilterState, ExchangeReport } from '../types';
import { ACADEMIC_YEARS, SEMESTERS } from '../constants';

interface SidebarProps {
  filters: FilterState;
  setFilters: React.Dispatch<React.SetStateAction<FilterState>>;
  reports: ExchangeReport[];
  tags: string[];
}

const Sidebar: React.FC<SidebarProps> = ({ filters, setFilters, reports, tags }) => {
  
  const allRegions = useMemo(() => 
    Array.from(new Set(reports.map(r => r.region))).sort()
  , [reports]);

  const availableCountries = useMemo(() => {
    const filtered = filters.regions.length > 0
      ? reports.filter(r => filters.regions.includes(r.region))
      : reports;
    return Array.from(new Set(filtered.map(r => r.country))).sort();
  }, [reports, filters.regions]);

  const availableSchools = useMemo(() => {
    let filtered = reports;
    if (filters.regions.length > 0) filtered = filtered.filter(r => filters.regions.includes(r.region));
    if (filters.countries.length > 0) filtered = filtered.filter(r => filters.countries.includes(r.country));
    return Array.from(new Set(filtered.map(r => r.universityName))).sort();
  }, [reports, filters.regions, filters.countries]);

  const toggleRegion = (region: string) => {
    setFilters(prev => {
      const isSelected = prev.regions.includes(region);
      const newRegions = isSelected 
        ? prev.regions.filter(r => r !== region)
        : [...prev.regions, region];
      
      const filteredReports = reports.filter(r => newRegions.includes(r.region));
      const validCountries = Array.from(new Set(filteredReports.map(r => r.country)));
      const newCountries = prev.countries.filter(c => validCountries.includes(c));

      return { ...prev, regions: newRegions, countries: newCountries, schoolName: '' };
    });
  };

  const toggleCountry = (country: string) => {
    setFilters(prev => {
      const isSelected = prev.countries.includes(country);
      const newCountries = isSelected 
        ? prev.countries.filter(c => c !== country)
        : [...prev.countries, country];
      return { ...prev, countries: newCountries, schoolName: '' };
    });
  };

  const toggleTag = (tag: string) => {
    const newTags = filters.tags.includes(tag) 
      ? filters.tags.filter(t => t !== tag) 
      : [...filters.tags, tag];
    setFilters(prev => ({ ...prev, tags: newTags }));
  };

  return (
    <aside className="w-full h-full bg-white border-r border-slate-200 p-6 flex flex-col space-y-6 overflow-y-auto shadow-sm custom-scrollbar">
      <div className="space-y-4">
        <label className="text-xs font-black text-slate-400 uppercase tracking-widest">多條件進階篩選</label>
        
        <div className="space-y-2">
          <span className="text-[10px] font-bold text-slate-500 ml-1 uppercase tracking-wider">1. 選擇地區 (可多選)</span>
          <div className="flex flex-wrap gap-2">
            {allRegions.map(region => (
              <button
                key={region}
                onClick={() => toggleRegion(region)}
                className={`px-3 py-1.5 text-[10px] font-black rounded-lg border transition-all ${
                  filters.regions.includes(region)
                    ? 'bg-slate-900 border-slate-900 text-white shadow-md'
                    : 'bg-white border-slate-200 text-slate-500 hover:border-slate-400'
                }`}
              >
                {region}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <span className="text-[10px] font-bold text-slate-500 ml-1 uppercase tracking-wider">2. 選擇國家 (可多選)</span>
          <div className="max-h-40 overflow-y-auto pr-2 space-y-1 custom-scrollbar-thin">
            {availableCountries.map(country => (
              <label key={country} className="flex items-center space-x-2 p-2 hover:bg-slate-50 rounded-lg cursor-pointer transition-colors">
                <input 
                  type="checkbox" 
                  checked={filters.countries.includes(country)}
                  onChange={() => toggleCountry(country)}
                  className="w-4 h-4 rounded border-slate-300 text-slate-900 focus:ring-slate-900"
                />
                <span className="text-xs font-bold text-slate-700">{country}</span>
              </label>
            ))}
            {availableCountries.length === 0 && <p className="text-[10px] text-slate-400 italic p-2">請先選擇地區</p>}
          </div>
        </div>

        <div className="space-y-1 pt-2">
          <span className="text-[10px] font-bold text-slate-500 ml-1 uppercase tracking-wider">3. 快速搜尋學校</span>
          <select 
            className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-slate-900 outline-none text-xs font-bold transition disabled:opacity-50"
            value={filters.schoolName}
            onChange={(e) => setFilters(prev => ({ ...prev, schoolName: e.target.value }))}
          >
            <option value="">全部學校</option>
            {availableSchools.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
      </div>

      <div className="h-px bg-slate-100" />

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-2">
          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">學年度</label>
          <select 
            className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-slate-900 outline-none text-[11px] font-bold"
            value={filters.academicYear}
            onChange={(e) => setFilters(prev => ({ ...prev, academicYear: e.target.value }))}
          >
            <option value="">全部</option>
            {ACADEMIC_YEARS.map(y => <option key={y} value={y}>{y}</option>)}
          </select>
        </div>
        <div className="space-y-2">
          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">學期</label>
          <select 
            className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-slate-900 outline-none text-[11px] font-bold"
            value={filters.semester}
            onChange={(e) => setFilters(prev => ({ ...prev, semester: e.target.value }))}
          >
            <option value="">全部</option>
            {SEMESTERS.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">特色標籤</label>
        <div className="flex flex-wrap gap-1.5">
          {tags.map(tag => (
            <button
              key={tag}
              onClick={() => toggleTag(tag)}
              className={`px-2.5 py-1 text-[9px] font-black rounded-lg border transition ${
                filters.tags.includes(tag) 
                  ? 'bg-slate-900 border-slate-900 text-white shadow-sm' 
                  : 'bg-white border-slate-200 text-slate-400 hover:border-slate-400'
              }`}
            >
              {tag}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">預算 (NT$/月)</label>
        <div className="space-y-4 pt-2">
          <input 
            type="range" 
            min="20000" 
            max="200000" 
            step="5000"
            className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-slate-900"
            value={filters.maxCost}
            onChange={(e) => setFilters(prev => ({ ...prev, maxCost: parseInt(e.target.value) }))}
          />
          <div className="flex justify-between text-[10px] font-bold text-slate-400">
            <span>2萬</span>
            <span className="text-slate-900 text-xs font-black">NT$ {filters.maxCost.toLocaleString()}</span>
            <span>20萬</span>
          </div>
        </div>
      </div>
      
      <button 
        onClick={() => setFilters({searchQuery: '', regions: [], countries: [], schoolName: '', academicYear: '', semester: '', tags: [], minCost: 20000, maxCost: 200000})}
        className="w-full py-3 mt-4 text-[11px] font-black text-slate-900 hover:bg-slate-50 border-2 border-slate-900 rounded-xl transition uppercase tracking-widest"
      >
        重置篩選
      </button>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: #f1f5f9; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; }
        .custom-scrollbar-thin::-webkit-scrollbar { width: 3px; }
        .custom-scrollbar-thin::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 10px; }
      `}</style>
    </aside>
  );
};

export default Sidebar;
