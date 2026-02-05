
export interface ExchangeReport {
  id: string;
  universityName: string;
  country: string;
  region: string;
  academicYear: string;
  semester: 'Fall' | 'Spring';
  studentName: string; // 例如 "李o清"
  major: string;
  tags: string[];
  cost: number; // 該學生實際花費 (TWD)
  countryAvgCost: number; // 該國平均月消費 (TWD)
  countrySafetyIndex: number; // 1-100 安全指數
  housing: string; // 簡短住宿類型
  housingDetail: string; // 詳細住宿資訊
  visaProcess: string;
  scholarship: string;
  languageReq: string;
  courses: string[];
  summary: string;
  content: string;
  coordinates: [number, number];
  schoolOverallSummary?: string;
}

export interface FilterState {
  searchQuery: string;
  regions: string[];
  countries: string[];
  schoolName: string;
  academicYear: string; 
  semester: string; 
  tags: string[];
  minCost: number;
  maxCost: number;
}

export interface AIAnalysis {
  pros: string[];
  cons: string[];
  comparisonTable: Array<{ category: string; analysis: string }>;
  recommendation: string;
}
