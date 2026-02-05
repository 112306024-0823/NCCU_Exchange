
import React, { useState, useMemo } from 'react';
import { ExchangeReport, FilterState } from './types';
import { MOCK_REPORTS, TAGS } from './constants';
import Sidebar from './components/Sidebar';
import ReportList from './components/ReportList';
import ComparisonView from './components/ComparisonView';
import ReportModal from './components/ReportModal';
import MapView from './components/MapView';
import RelatedInfo from './components/RelatedInfo';

const App: React.FC = () => {
  const [reports] = useState<ExchangeReport[]>(MOCK_REPORTS);
  const [bookmarks, setBookmarks] = useState<ExchangeReport[]>([]);
  const [selectedSchoolName, setSelectedSchoolName] = useState<string | null>(null);
  const [isComparing, setIsComparing] = useState(false);
  const [activeTab, setActiveTab] = useState<'browse' | 'map' | 'related'>('browse');
  const [showMobileSidebar, setShowMobileSidebar] = useState(false);

  const [filters, setFilters] = useState<FilterState>({
    searchQuery: '',
    regions: [],
    countries: [],
    schoolName: '',
    academicYear: '',
    semester: '',
    tags: [],
    minCost: 20000,
    maxCost: 200000,
  });

  const filteredReports = useMemo(() => {
    return reports.filter(report => {
      const matchesSearch = report.universityName.toLowerCase().includes(filters.searchQuery.toLowerCase());
      const matchesRegions = filters.regions.length === 0 || filters.regions.includes(report.region);
      const matchesCountries = filters.countries.length === 0 || filters.countries.includes(report.country);
      const matchesSchool = !filters.schoolName || report.universityName === filters.schoolName;
      const matchesYear = !filters.academicYear || report.academicYear === filters.academicYear;
      const matchesSemester = !filters.semester || report.semester === filters.semester;
      const matchesTags = filters.tags.length === 0 || filters.tags.every(tag => report.tags.includes(tag));
      const matchesCost = report.cost >= filters.minCost && report.cost <= filters.maxCost;
      
      return matchesSearch && matchesRegions && matchesCountries && matchesSchool && matchesYear && matchesSemester && matchesTags && matchesCost;
    });
  }, [reports, filters]);

  const schoolGroups = useMemo(() => {
    const groups: Record<string, ExchangeReport[]> = {};
    filteredReports.forEach(r => {
      if (!groups[r.universityName]) groups[r.universityName] = [];
      groups[r.universityName].push(r);
    });
    return groups;
  }, [filteredReports]);

  const toggleBookmark = (report: ExchangeReport) => {
    setBookmarks(prev => 
      prev.find(b => b.id === report.id) 
        ? prev.filter(b => b.id !== report.id) 
        : [...prev, report]
    );
  };

  const handleSelectSchool = (schoolName: string) => {
    setSelectedSchoolName(schoolName);
  };

  const handleSelectRegionFromMap = (region: string) => {
    setFilters(prev => ({
      ...prev,
      regions: [region],
      countries: [],
      schoolName: ''
    }));
    setActiveTab('browse'); 
  };

  const selectedSchoolReports = selectedSchoolName ? reports.filter(r => r.universityName === selectedSchoolName) : [];

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-slate-50 font-sans">
      <header className="bg-slate-900 text-white px-4 md:px-8 py-4 shadow-xl flex flex-col md:flex-row justify-between items-center z-30 space-y-4 md:space-y-0">
        <div className="flex items-center space-x-3 w-full md:w-auto">
          <div className="bg-white text-slate-900 w-10 h-10 rounded-xl flex items-center justify-center shadow-lg flex-shrink-0">
            <i className="fas fa-university text-xl"></i>
          </div>
          <div>
            <h1 className="text-xl font-black tracking-tighter">ExchangeX</h1>
            <p className="text-[10px] text-slate-400 font-bold tracking-widest uppercase">NCCU Global Portal</p>
          </div>
          <button 
            className="md:hidden ml-auto text-xl"
            onClick={() => setShowMobileSidebar(!showMobileSidebar)}
          >
            <i className={`fas ${showMobileSidebar ? 'fa-times' : 'fa-filter'}`}></i>
          </button>
        </div>
        
        <nav className="flex bg-slate-800 p-1 rounded-xl w-full md:w-auto overflow-x-auto">
          {(['browse', 'map', 'related'] as const).map(tab => (
            <button 
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 md:flex-none px-4 md:px-6 py-2 rounded-lg text-xs font-black transition-all uppercase tracking-widest whitespace-nowrap ${activeTab === tab ? 'bg-white text-slate-900 shadow-md' : 'text-slate-400 hover:text-white'}`}
            >
              {tab === 'browse' ? '心得瀏覽' : tab === 'map' ? '地圖探索' : '智慧推薦'}
            </button>
          ))}
        </nav>
        
        <button 
          onClick={() => setIsComparing(true)}
          className="w-full md:w-auto flex items-center justify-center space-x-2 bg-sky-500 text-white px-5 py-2.5 rounded-xl font-black shadow-lg hover:bg-sky-400 transition"
        >
          <i className="fas fa-layer-group"></i>
          <span className="text-xs uppercase">比較清單 ({bookmarks.length})</span>
        </button>
      </header>

      <div className="flex flex-1 overflow-hidden relative">
        <div className={`
          fixed md:relative z-20 h-full w-80 transition-transform duration-300 transform
          ${showMobileSidebar ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
          bg-white shadow-2xl md:shadow-none
        `}>
          {(activeTab === 'browse' || activeTab === 'map') && (
            <Sidebar 
              filters={filters} 
              setFilters={setFilters} 
              reports={reports}
              tags={TAGS} 
            />
          )}
        </div>

        {showMobileSidebar && (
          <div 
            className="fixed inset-0 bg-black/50 z-10 md:hidden" 
            onClick={() => setShowMobileSidebar(false)}
          />
        )}

        <main className="flex-1 overflow-y-auto p-4 md:p-8 bg-[#fdfdfd] relative">
          {activeTab === 'browse' && (
            <ReportList 
              schoolGroups={schoolGroups} 
              onSelectSchool={handleSelectSchool} 
              onBookmark={toggleBookmark}
              bookmarks={bookmarks}
            />
          )}
          {activeTab === 'map' && (
            <MapView 
              reports={filteredReports} 
              onSelect={(report) => handleSelectSchool(report.universityName)}
              onSelectRegion={handleSelectRegionFromMap}
            />
          )}
          {activeTab === 'related' && (
            <RelatedInfo bookmarks={bookmarks} />
          )}
        </main>
      </div>

      {isComparing && (
        <ComparisonView 
          bookmarks={bookmarks} 
          onClose={() => setIsComparing(false)}
          onRemove={toggleBookmark}
        />
      )}

      {selectedSchoolName && (
        <ReportModal 
          schoolName={selectedSchoolName}
          reports={selectedSchoolReports} 
          onClose={() => setSelectedSchoolName(null)}
          onBookmark={toggleBookmark}
          bookmarks={bookmarks}
        />
      )}
    </div>
  );
};

export default App;
