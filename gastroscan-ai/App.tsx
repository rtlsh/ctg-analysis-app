import React, { useState } from 'react';
import { SelectionPanel } from './components/SelectionPanel';
import { ResultsDisplay } from './components/ResultsDisplay';
import { LesionLocation, CancerStage, AnalysisState } from './types';
import { analyzeScanPosition } from './services/geminiService';
import { ShieldCheck } from 'lucide-react';

const App: React.FC = () => {
  const [location, setLocation] = useState<LesionLocation>(LesionLocation.UPPER);
  const [stage, setStage] = useState<CancerStage>(CancerStage.EARLY);
  const [analysis, setAnalysis] = useState<AnalysisState>({
    loading: false,
    result: null,
    error: null,
  });

  const handleAnalyze = async () => {
    setAnalysis({ loading: true, result: null, error: null });
    try {
      const result = await analyzeScanPosition(location, stage);
      setAnalysis({ loading: false, result, error: null });
    } catch (err: any) {
      setAnalysis({ 
        loading: false, 
        result: null, 
        error: err.message || "An unexpected error occurred." 
      });
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-teal-600 p-1.5 rounded-lg">
              <ShieldCheck className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900 leading-none">GastroScan AI</h1>
              <p className="text-xs text-slate-500">CTG Protocol Optimization</p>
            </div>
          </div>
          <div className="text-right hidden sm:block">
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Based on Study</p>
            <p className="text-xs text-slate-400">Positioning During CT Gastrography...</p>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {analysis.error && (
          <div className="mb-6 bg-red-50 border-l-4 border-red-500 p-4 rounded-r-lg flex items-start">
             <div className="flex-1">
                <p className="text-sm text-red-700 font-medium">Error</p>
                <p className="text-sm text-red-600">{analysis.error}</p>
             </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Column: Inputs */}
          <div className="lg:col-span-5 xl:col-span-4">
            <SelectionPanel 
              location={location}
              stage={stage}
              onLocationChange={setLocation}
              onStageChange={setStage}
              disabled={analysis.loading}
            />
            
            <div className="mt-6 bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Clinical Note</h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                Optimal distension is critical for conspicuity of early gastric cancers (EGC). 
                Air and fluid redistribute based on gravity; therefore, the lesion location dictates whether supine, prone, or lateral decubitus positions are superior.
              </p>
            </div>
          </div>

          {/* Right Column: Output */}
          <div className="lg:col-span-7 xl:col-span-8">
            <ResultsDisplay 
              result={analysis.result} 
              loading={analysis.loading}
              onAnalyze={handleAnalyze}
              canAnalyze={!analysis.loading}
              location={location}
              stage={stage}
            />
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 py-8 mt-12">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-sm">
            &copy; {new Date().getFullYear()} GastroScan AI. 
            This tool is for educational and supportive purposes only. 
            Always verify with clinical protocols.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default App;