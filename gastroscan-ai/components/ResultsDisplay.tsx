import React from 'react';
import { AnalysisResult, LesionLocation, CancerStage } from '../types';
import { FileText, Info, AlertTriangle, CheckCircle2 } from 'lucide-react';

interface ResultsDisplayProps {
  result: AnalysisResult | null;
  loading: boolean;
  onAnalyze: () => void;
  canAnalyze: boolean;
  location: LesionLocation;
  stage: CancerStage;
}

// Helper to translate enum values to Korean for display
const translateLocation = (loc: LesionLocation) => {
  if (loc.includes('Upper')) return '위 상부 (Cardia/Fundus/Upper Body)';
  if (loc.includes('Middle')) return '위 중부 (Mid Body/Angle)';
  return '위 하부 (Antrum/Pylorus)';
};

export const ResultsDisplay: React.FC<ResultsDisplayProps> = ({
  result,
  loading,
  onAnalyze,
  canAnalyze,
  location,
  stage
}) => {
  
  const hasSecondary = result && result.secondaryPosition && result.secondaryPosition !== '해당 없음' && result.secondaryPosition !== '-';

  return (
    <div className="flex flex-col h-full space-y-6">
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex-grow flex flex-col">
        <div className="border-b border-slate-100 pb-4 mb-6">
          <h2 className="text-xl font-semibold text-slate-800 flex items-center gap-2">
            <FileText className="w-5 h-5 text-indigo-600" />
            분석 결과 (Analysis Results)
          </h2>
        </div>

        {!result && !loading && (
          <div className="flex-grow flex flex-col items-center justify-center text-center p-8 text-slate-400">
            <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-4">
              <Info className="w-8 h-8" />
            </div>
            <p className="max-w-xs text-sm">
              환자 변수를 선택하고 [프로토콜 분석] 버튼을 눌러 최적의 CTG 가이드라인을 확인하세요.
            </p>
          </div>
        )}

        {loading && (
          <div className="flex-grow flex flex-col items-center justify-center p-8">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mb-4"></div>
            <p className="text-slate-600 animate-pulse">임상 데이터 및 논문 기준 매핑 중...</p>
          </div>
        )}

        {result && !loading && (
          <div className="animate-fade-in flex flex-col gap-6">
            
            <div className="overflow-hidden rounded-xl border border-slate-200">
              <table className="min-w-full divide-y divide-slate-200">
                <thead className="bg-slate-50">
                  <tr>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider w-1/3">
                      분석 항목
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">
                      결과 및 상세 내용
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-slate-200">
                  {/* Selected Location */}
                  <tr>
                    <td className="px-6 py-4 text-sm font-medium text-slate-900 bg-slate-50/50">
                      1) 선택된 병변 위치
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-700">
                      {translateLocation(location)}
                    </td>
                  </tr>
                  
                  {/* Optimal (1st) & Secondary (2nd) Position */}
                  <tr className="bg-indigo-50/30">
                    <td className="px-6 py-4 text-sm font-bold text-indigo-900 align-top">
                      2) 1순위 자세
                    </td>
                    <td className="px-6 py-4">
                      <div className="space-y-3">
                        <div>
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800 mb-1">
                            1순위 (최적)
                          </span>
                          <div className="text-lg font-bold text-indigo-700 flex items-center gap-2">
                             {result.optimalPosition}
                             <CheckCircle2 className="w-5 h-5 text-indigo-600" />
                          </div>
                        </div>
                        
                        {/* Only show secondary if it exists and is meaningful */}
                        {hasSecondary && (
                          <div className="pt-2 border-t border-indigo-100">
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-600 mb-1">
                              2순위 (차선)
                            </span>
                            <div className="text-sm font-medium text-slate-700">{result.secondaryPosition}</div>
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>

                  {/* Least Appropriate (3rd) Position & Reason */}
                  <tr className="bg-red-50/30">
                    <td className="px-6 py-4 text-sm font-bold text-red-900 align-top">
                      3) 3순위 자세 판단 근거<br/>(가장 부적절)
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-start gap-2 mb-1">
                        <AlertTriangle className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" />
                        <span className="text-sm font-bold text-red-700">{result.leastAppropriatePosition}</span>
                      </div>
                      <p className="text-sm text-slate-600 leading-relaxed mt-1">
                        <span className="font-semibold text-slate-700">단점:</span> {result.leastAppropriateReasoning}
                      </p>
                    </td>
                  </tr>

                  {/* General Rationale & Mechanism */}
                  <tr>
                    <td className="px-6 py-4 text-sm font-medium text-slate-900 align-top">
                      4) 권장 근거 및 작동 원리
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                      {result.rationale}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Additional Note & Citation */}
            <div className="space-y-2">
              <div className="bg-amber-50 border border-amber-100 rounded-lg p-4 text-sm text-amber-800 flex items-start gap-3">
                <Info className="w-5 h-5 flex-shrink-0 mt-0.5 text-amber-600" />
                <div>
                  <span className="font-semibold block mb-1">참고 (Distension Note):</span>
                  {result.distensionScoreNote}
                </div>
              </div>
              <p className="text-right text-[10px] text-slate-400 font-medium">
                분석 근거 논문: Positioning During CT Gastrography in Patients with Gastric Cancer: the Effect on Gastric Distension and Lesion Conspicuity
              </p>
            </div>

          </div>
        )}
      </div>

      <button
        onClick={onAnalyze}
        disabled={loading || !canAnalyze}
        className={`
          w-full py-4 px-6 rounded-xl font-semibold text-white shadow-lg transition-all transform
          ${loading || !canAnalyze 
            ? 'bg-slate-300 cursor-not-allowed shadow-none' 
            : 'bg-indigo-600 hover:bg-indigo-700 hover:scale-[1.02] hover:shadow-xl'}
        `}
      >
        {loading ? '분석 중...' : '프로토콜 분석 (Analyze Protocol)'}
      </button>
    </div>
  );
};