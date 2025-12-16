import React from 'react';
import { LesionLocation, CancerStage } from '../types';
import { LocateFixed, Activity } from 'lucide-react';

interface SelectionPanelProps {
  location: LesionLocation;
  stage: CancerStage;
  onLocationChange: (loc: LesionLocation) => void;
  onStageChange: (stage: CancerStage) => void;
  disabled: boolean;
}

export const SelectionPanel: React.FC<SelectionPanelProps> = ({
  location,
  stage,
  onLocationChange,
  onStageChange,
  disabled
}) => {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
      <div className="p-6 border-b border-slate-100">
        <h2 className="text-xl font-semibold text-slate-800 flex items-center gap-2">
          <Activity className="w-5 h-5 text-teal-600" />
          Patient Parameters
        </h2>
        <p className="text-sm text-slate-500 mt-1">
          Select lesion characteristics to determine optimal CTG protocol.
        </p>
      </div>

      <div className="p-6 space-y-8">
        {/* Location Section */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-3 flex items-center gap-2">
            <LocateFixed className="w-4 h-4" />
            Lesion Location
          </label>
          <div className="grid grid-cols-1 gap-3">
            {Object.values(LesionLocation).map((loc) => (
              <button
                key={loc}
                onClick={() => onLocationChange(loc)}
                disabled={disabled}
                className={`
                  relative flex items-center justify-between p-4 rounded-lg border-2 text-left transition-all
                  ${location === loc 
                    ? 'border-teal-500 bg-teal-50 text-teal-900' 
                    : 'border-slate-200 hover:border-teal-200 text-slate-600 hover:bg-slate-50'}
                  ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
                `}
              >
                <span className="font-medium">{loc}</span>
                {location === loc && (
                  <div className="h-3 w-3 rounded-full bg-teal-500 shadow-sm" />
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Stage Section */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-3 flex items-center gap-2">
            <Activity className="w-4 h-4" />
            Cancer Stage
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {Object.values(CancerStage).map((s) => (
              <button
                key={s}
                onClick={() => onStageChange(s)}
                disabled={disabled}
                className={`
                  p-4 rounded-lg border-2 text-center transition-all font-medium
                  ${stage === s
                    ? 'border-teal-500 bg-teal-50 text-teal-900'
                    : 'border-slate-200 hover:border-teal-200 text-slate-600 hover:bg-slate-50'}
                  ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
                `}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};