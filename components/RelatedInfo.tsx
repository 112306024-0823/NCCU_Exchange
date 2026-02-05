
import React, { useState, useEffect } from 'react';
import { ExchangeReport } from '../types';
import { getRelatedInfo } from '../services/gemini';

interface RelatedInfoProps {
  bookmarks: ExchangeReport[];
}

const RelatedInfo: React.FC<RelatedInfoProps> = ({ bookmarks }) => {
  const [data, setData] = useState<{ text: string, urls: string[] }>({ text: '', urls: [] });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchInfo = async () => {
      if (bookmarks.length === 0) return;
      setLoading(true);
      const res = await getRelatedInfo(bookmarks);
      setData(res);
      setLoading(false);
    };
    fetchInfo();
  }, [bookmarks]);

  if (bookmarks.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-gray-400 py-20">
        <div className="bg-white p-12 rounded-3xl shadow-sm border border-gray-100 flex flex-col items-center max-w-md text-center">
            <i className="fas fa-sparkles text-5xl mb-6 text-indigo-200"></i>
            <h3 className="text-xl font-bold text-gray-700 mb-2">需要一些建議嗎？</h3>
            <p className="text-sm">先收藏幾個感興趣的學校心得，AI 就會根據您的偏好搜尋最即時的相關資訊（如簽證新制、獎學金趨勢等）。</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto py-8 px-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-1">為您彙整的相關資訊</h2>
          <p className="text-sm text-gray-500">根據您的收藏清單：{bookmarks.map(b => b.universityName).join(', ')}</p>
        </div>
        {loading && <i className="fas fa-circle-notch fa-spin text-indigo-500 text-xl"></i>}
      </div>

      {loading ? (
        <div className="space-y-4">
          <div className="h-8 bg-gray-200 rounded-lg animate-pulse w-1/3"></div>
          <div className="h-4 bg-gray-100 rounded animate-pulse w-full"></div>
          <div className="h-4 bg-gray-100 rounded animate-pulse w-full"></div>
          <div className="h-4 bg-gray-100 rounded animate-pulse w-3/4"></div>
          <div className="h-32 bg-gray-50 rounded-xl animate-pulse w-full mt-8"></div>
        </div>
      ) : (
        <div className="bg-white rounded-3xl shadow-xl border border-gray-100 p-8">
          <div className="prose prose-indigo max-w-none text-gray-700">
             {/* Using dangerouslySetInnerHTML because we receive markdown from Gemini */}
             <div dangerouslySetInnerHTML={{ __html: data.text.replace(/\n/g, '<br/>') }} />
          </div>

          {/* List Search Results as required by guidelines when using grounding tools */}
          {data.urls.length > 0 && (
            <div className="mt-8 pt-6 border-t border-gray-100">
              <h4 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-3">參考來源</h4>
              <ul className="space-y-2">
                {data.urls.map((url, i) => (
                  <li key={i} className="text-xs">
                    <a href={url} target="_blank" rel="noopener noreferrer" className="text-indigo-600 hover:underline break-all flex items-center">
                      <i className="fas fa-external-link-alt mr-2 opacity-50"></i>
                      {url}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
          
          <div className="mt-12 p-6 bg-indigo-50 rounded-2xl border border-indigo-100 flex items-center space-x-4">
            <div className="bg-indigo-600 text-white w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0">
               <i className="fas fa-search-plus"></i>
            </div>
            <div>
               <h4 className="font-bold text-indigo-900">Google 搜尋驗證</h4>
               <p className="text-sm text-indigo-700 opacity-80">以上資訊已透過 Google 搜尋進行即時驗證，確保資料時效性。</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RelatedInfo;
