
import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { ExchangeReport } from '../types';

interface MapViewProps {
  reports: ExchangeReport[];
  onSelect: (report: ExchangeReport) => void;
  onSelectRegion?: (region: string) => void;
}

const REGION_COORDS: Record<string, [number, number]> = {
  'Europe': [50, 10],
  'Asia': [35, 105],
  'North America': [45, -100],
  'South America': [-15, -60],
  'Africa': [0, 20],
  'Oceania': [-25, 135]
};

const MapView: React.FC<MapViewProps> = ({ reports, onSelect, onSelectRegion }) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersRef = useRef<{ [key: string]: L.Marker }>({});
  const regionLabelsRef = useRef<{ [key: string]: L.Marker }>({});
  const [zoomLevel, setZoomLevel] = useState(3);
  const [visibleReports, setVisibleReports] = useState<ExchangeReport[]>(reports);
  const [mapReady, setMapReady] = useState(false);

  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    mapRef.current = L.map(mapContainerRef.current, {
      center: [20, 0],
      zoom: 3,
      minZoom: 2,
      maxBounds: [[-85, -180], [85, 180]],
      worldCopyJump: true,
      zoomControl: false,
    });

    L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
      attribution: '&copy; CARTO',
      subdomains: 'abcd',
      maxZoom: 20
    }).addTo(mapRef.current);

    L.control.zoom({ position: 'bottomright' }).addTo(mapRef.current);

    const updateViewInfo = () => {
      if (!mapRef.current) return;
      const bounds = mapRef.current.getBounds();
      const visible = reports.filter(r => bounds.contains(L.latLng(r.coordinates[0], r.coordinates[1])));
      setVisibleReports(visible);
      setZoomLevel(mapRef.current.getZoom());
    };

    mapRef.current.on('moveend', updateViewInfo);
    mapRef.current.on('zoomend', updateViewInfo);
    setMapReady(true);
    updateViewInfo();

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, [reports]);

  useEffect(() => {
    if (!mapRef.current || !mapReady) return;

    Object.values(markersRef.current).forEach((m: any) => (m as L.Marker).remove());
    Object.values(regionLabelsRef.current).forEach((m: any) => (m as L.Marker).remove());
    markersRef.current = {};
    regionLabelsRef.current = {};

    const currentZoom = mapRef.current.getZoom();

    // 1. 洲別群組
    const regions = Array.from(new Set(reports.map(r => r.region))) as string[];
    regions.forEach(region => {
      const coords = REGION_COORDS[region];
      if (!coords) return;

      const regionReports = reports.filter(r => r.region === region);
      const regionIcon = L.divIcon({
        className: 'region-label-icon',
        html: `
          <button class="px-6 py-2.5 bg-slate-900 text-white rounded-full shadow-2xl border border-white/20 hover:bg-sky-500 transition-all transform hover:scale-110 flex items-center space-x-3 group min-w-[140px] justify-center">
             <span class="text-[11px] font-black uppercase tracking-widest">${region}</span>
             <span class="bg-white/20 text-white text-[9px] px-2 py-0.5 rounded-full font-bold">${regionReports.length}</span>
          </button>
        `,
        iconSize: [140, 40],
        iconAnchor: [70, 20]
      });

      const regionMarker = L.marker(coords, { icon: regionIcon });
      
      regionMarker.on('click', () => {
        if (onSelectRegion) onSelectRegion(region);
        mapRef.current?.flyTo(coords, 5);
      });

      if (currentZoom < 4) {
        regionMarker.addTo(mapRef.current!);
      }
      regionLabelsRef.current[region] = regionMarker;
    });

    // 2. 個別學校
    const customIcon = (name: string) => L.divIcon({
      className: 'custom-div-icon',
      html: `
        <div class="relative group">
          <div class="flex items-center justify-center w-10 h-10 rounded-2xl bg-white shadow-xl border-2 border-slate-900 transition-all duration-300 transform group-hover:scale-110">
            <i class="fas fa-university text-slate-900 text-xs"></i>
          </div>
        </div>
      `,
      iconSize: [40, 40],
      iconAnchor: [20, 20],
    });

    const uniqueSchools = Array.from(new Set(reports.map(r => r.universityName))) as string[];
    uniqueSchools.forEach(name => {
      const schoolReports = reports.filter(r => r.universityName === name);
      const rep = schoolReports[0];
      
      const popupContent = `
        <div class="p-5 w-72 bg-white text-slate-900 rounded-[28px] shadow-2xl border border-slate-100 animate-in zoom-in duration-300">
          <div class="flex items-center space-x-2 mb-2">
             <span class="bg-slate-900 text-white text-[9px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full">${rep.country}</span>
          </div>
          <h3 class="font-black text-base mb-3 leading-tight">${name}</h3>
          <div class="p-4 bg-slate-50 rounded-2xl border border-slate-100 mb-4">
            <p class="text-[10px] text-slate-400 font-black mb-1.5 uppercase tracking-widest text-center">特色摘要</p>
            <p class="text-[11px] font-medium leading-relaxed text-slate-600 italic line-clamp-3">
              "${rep.schoolOverallSummary || rep.summary}"
            </p>
          </div>
          <button class="w-full py-3 bg-slate-900 hover:bg-slate-800 text-white text-[10px] font-black rounded-xl transition uppercase tracking-widest shadow-lg" onclick="window.dispatchEvent(new CustomEvent('selectSchool', {detail: '${name}'}))">
            查看 ${schoolReports.length} 篇心得
          </button>
        </div>
      `;

      const marker = L.marker(rep.coordinates, { icon: customIcon(name) });
      marker.bindPopup(popupContent, {
        className: 'custom-popup',
        closeButton: false,
        offset: [0, -10]
      });

      if (currentZoom >= 4) {
        marker.addTo(mapRef.current!);
      }
      markersRef.current[name] = marker;
    });

  }, [reports, mapReady, zoomLevel]);

  useEffect(() => {
    const handler = (e: Event) => {
      const customEvent = e as CustomEvent;
      const schoolName = customEvent.detail;
      const report = reports.find(r => r.universityName === schoolName);
      if (report) onSelect(report);
    };
    window.addEventListener('selectSchool', handler);
    return () => window.removeEventListener('selectSchool', handler);
  }, [reports, onSelect]);

  return (
    <div className="flex h-full w-full bg-white rounded-3xl md:rounded-[40px] shadow-2xl overflow-hidden border border-slate-200">
      <div className="flex-1 relative">
        <div ref={mapContainerRef} className="w-full h-full z-0" />
        
        <div className="absolute top-4 left-4 md:top-8 md:left-8 z-10 space-y-4 max-w-[calc(100%-2rem)]">
          <div className="bg-white/95 backdrop-blur-xl shadow-2xl rounded-2xl md:rounded-[32px] p-4 md:p-8 border border-slate-100 animate-in slide-in-from-left duration-700 hidden sm:block">
            <div className="flex items-center space-x-3 mb-3">
               <div className="w-3 h-3 bg-sky-500 rounded-full animate-pulse"></div>
               <h3 className="font-black text-slate-900 tracking-tight text-lg md:text-xl uppercase">Global Discovery</h3>
            </div>
            <p className="text-[10px] font-black text-slate-400 mb-6 uppercase tracking-widest">區域範圍內有 {visibleReports.length} 個標記點</p>
            <div className="space-y-2 p-3 bg-slate-50 rounded-2xl">
               <p className="text-[11px] font-bold text-slate-600 leading-relaxed">
                 <i className="fas fa-search-location mr-2 text-sky-500"></i>
                 縮小地圖可查看「洲別概覽」<br/>
                 放大地圖可查看「個別學校」
               </p>
            </div>
          </div>
          
          <button 
            onClick={() => mapRef.current?.flyTo([20, 0], 2)}
            className="bg-white hover:bg-slate-50 text-slate-900 px-6 md:px-8 py-3 md:py-4 rounded-xl md:rounded-[20px] shadow-2xl border border-slate-200 text-[10px] font-black uppercase tracking-widest flex items-center transition transform active:scale-95"
          >
            <i className="fas fa-globe mr-3 text-sky-500"></i>
            返回全球視圖
          </button>
        </div>
      </div>
      <style>{`
        .custom-div-icon { background: none !important; border: none !important; }
        .region-label-icon { background: none !important; border: none !important; }
        .leaflet-container { background-color: #f8fafc !important; }
        .custom-popup .leaflet-popup-content-wrapper { 
          background: transparent; 
          box-shadow: none; 
          padding: 0;
        }
        .custom-popup .leaflet-popup-tip { background: white; }
      `}</style>
    </div>
  );
};

export default MapView;
