import React from 'react';
import { GeneratedDataset } from '../types';

interface TrainingPanelProps {
  dataset: GeneratedDataset | null;
  isGenerating: boolean;
}

export const TrainingPanel: React.FC<TrainingPanelProps> = ({ dataset, isGenerating }) => {
  if (!dataset && !isGenerating) return null;

  return (
    <div className="bg-card border border-slate-700 rounded-xl p-6 mb-8 relative overflow-hidden">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-white flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></span>
          Simulated Training Data
        </h3>
        {dataset && (
          <span className="text-xs font-mono px-2 py-1 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
            {dataset.style}
          </span>
        )}
      </div>

      {isGenerating ? (
        <div className="space-y-3 animate-pulse">
          <div className="h-4 bg-slate-700 rounded w-3/4"></div>
          <div className="h-4 bg-slate-700 rounded w-1/2"></div>
          <div className="h-20 bg-slate-700 rounded w-full mt-4"></div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="p-3 bg-slate-800/50 rounded-lg border border-slate-700">
            <p className="text-sm text-slate-400 mb-2 font-mono uppercase text-xs tracking-wider">Analysis</p>
            <p className="text-slate-200 text-sm italic">{dataset?.description}</p>
          </div>

          <div className="space-y-2">
             <p className="text-sm text-slate-400 font-mono uppercase text-xs tracking-wider">Ingested Samples</p>
            {dataset?.samples.map((sample) => (
              <div key={sample.id} className="bg-slate-900/50 p-3 rounded border-l-2 border-indigo-500 font-mono text-sm text-indigo-100">
                "{sample.text}"
              </div>
            ))}
          </div>
          
          <div className="absolute top-0 right-0 p-4 opacity-10 pointer-events-none">
            <svg width="100" height="100" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z"/>
            </svg>
          </div>
        </div>
      )}
    </div>
  );
};