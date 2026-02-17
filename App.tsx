import React, { useState, useEffect, useRef } from 'react';
import { DatasetStyle, GeneratedDataset, PredictionResult } from './types';
import { generateSyntheticDataset, predictNextWord } from './services/geminiService';
import { Button } from './components/Button';
import { TrainingPanel } from './components/TrainingPanel';

const App = () => {
  const [selectedStyle, setSelectedStyle] = useState<DatasetStyle>(DatasetStyle.GENERAL);
  
  // Data Generation State
  const [isGeneratingData, setIsGeneratingData] = useState(false);
  const [dataset, setDataset] = useState<GeneratedDataset | null>(null);

  // Prediction State
  const [inputText, setInputText] = useState('');
  const [predictions, setPredictions] = useState<string[]>([]);
  const [latency, setLatency] = useState(0);
  const [isPredicting, setIsPredicting] = useState(false);

  // Ref to handle debouncing
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleGenerateData = async () => {
    setIsGeneratingData(true);
    setDataset(null);
    try {
      const data = await generateSyntheticDataset(selectedStyle);
      setDataset(data);
    } catch (error) {
      alert("Failed to generate data. Check API Key or quota.");
    } finally {
      setIsGeneratingData(false);
    }
  };

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const text = e.target.value;
    setInputText(text);

    if (debounceRef.current) clearTimeout(debounceRef.current);

    // Only predict if there is text and it ends with a space (word completed) or if the user stopped typing for a while
    if (text.trim().length === 0) {
        setPredictions([]);
        return;
    }

    debounceRef.current = setTimeout(async () => {
      if (!text.trim()) return;
      
      setIsPredicting(true);
      const result = await predictNextWord(text, selectedStyle);
      setPredictions(result.predictions);
      setLatency(result.latencyMs);
      setIsPredicting(false);
    }, 600); // 600ms debounce
  };

  const applyPrediction = (word: string) => {
    const newText = inputText + (inputText.endsWith(' ') ? '' : ' ') + word + ' ';
    setInputText(newText);
    // Focus back on textarea (simple implementation)
    document.getElementById('typing-area')?.focus();
    setPredictions([]); // Clear predictions after selection
  };

  return (
    <div className="min-h-screen bg-dark text-slate-200 p-4 md:p-8 font-sans">
      <div className="max-w-5xl mx-auto">
        
        {/* Header */}
        <header className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4 border-b border-slate-800 pb-6">
          <div>
            <h1 className="text-2xl font-bold text-white flex items-center gap-2">
              <svg className="w-8 h-8 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
              SmartType Simulator
            </h1>
            <p className="text-slate-400 text-sm mt-1">Automated Training & Real-time Inference</p>
          </div>
          <div className="flex items-center gap-2 text-xs font-mono text-slate-500 bg-slate-900 px-3 py-1.5 rounded-full border border-slate-800">
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
            System Active
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left Column: Configuration & Training */}
          <div className="lg:col-span-1 space-y-6">
            <section className="bg-card p-6 rounded-xl border border-slate-700 shadow-sm">
              <h2 className="text-sm font-semibold text-slate-300 uppercase tracking-wider mb-4">1. Model Configuration</h2>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm text-slate-400 mb-2">Target Domain / Style</label>
                  <select 
                    value={selectedStyle}
                    onChange={(e) => setSelectedStyle(e.target.value as DatasetStyle)}
                    className="w-full bg-slate-900 border border-slate-700 text-white rounded-lg px-3 py-2.5 focus:ring-1 focus:ring-indigo-500 outline-none text-sm"
                  >
                    {Object.values(DatasetStyle).map((style) => (
                      <option key={style} value={style}>{style}</option>
                    ))}
                  </select>
                </div>

                <div className="pt-2">
                  <Button 
                    onClick={handleGenerateData} 
                    isLoading={isGeneratingData} 
                    className="w-full justify-center text-sm"
                    variant="secondary"
                  >
                    Generate Training Data
                  </Button>
                  <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                    Uses Gemini to create a synthetic corpus based on the selected domain. This "fine-tunes" the prediction context.
                  </p>
                </div>
              </div>
            </section>

            {/* Simulated Dataset Display */}
            <TrainingPanel dataset={dataset} isGenerating={isGeneratingData} />
          </div>

          {/* Right Column: Testing Interface */}
          <div className="lg:col-span-2">
            <section className="bg-card rounded-xl border border-slate-700 shadow-xl overflow-hidden flex flex-col h-[600px]">
              <div className="p-4 border-b border-slate-700 bg-slate-800/50 flex justify-between items-center">
                <h2 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">2. Live Testing Environment</h2>
                {latency > 0 && (
                  <span className="text-xs font-mono text-slate-400">Last Latency: {latency}ms</span>
                )}
              </div>

              <div className="flex-1 p-6 relative flex flex-col">
                <textarea
                  id="typing-area"
                  value={inputText}
                  onChange={handleTextChange}
                  placeholder={dataset ? "Start typing to test predictions..." : "Please generate training data first..."}
                  disabled={!dataset}
                  className="flex-1 w-full bg-transparent text-lg md:text-xl text-white placeholder-slate-600 resize-none outline-none font-mono leading-relaxed"
                  spellCheck={false}
                />

                {/* Prediction Bar */}
                <div className="mt-4 pt-4 border-t border-slate-700/50">
                   <div className="flex items-center justify-between mb-2">
                      <span className="text-xs text-slate-500 font-medium">NEXT WORD CANDIDATES</span>
                      {isPredicting && <span className="text-xs text-indigo-400 animate-pulse">Thinking...</span>}
                   </div>
                   
                   <div className="flex gap-3 overflow-x-auto pb-2">
                     {predictions.length > 0 ? (
                       predictions.map((word, idx) => (
                         <button
                           key={idx}
                           onClick={() => applyPrediction(word)}
                           className="flex-1 min-w-[100px] bg-indigo-600/10 hover:bg-indigo-600/30 border border-indigo-500/30 text-indigo-200 px-4 py-3 rounded-lg text-center transition-all duration-200 font-medium hover:scale-[1.02] active:scale-95"
                         >
                           {word}
                         </button>
                       ))
                     ) : (
                       <div className="w-full text-center py-3 text-slate-600 italic text-sm border border-dashed border-slate-700 rounded-lg">
                         {dataset ? "Type to see suggestions..." : "Waiting for model configuration..."}
                       </div>
                     )}
                   </div>
                </div>
              </div>
              
              {/* Context Info Footer */}
              <div className="bg-slate-900/80 p-3 text-xs text-slate-500 font-mono border-t border-slate-800 flex justify-between">
                 <span>Model: gemini-3-flash-preview</span>
                 <span>Context Window: {inputText.length} chars</span>
              </div>
            </section>
          </div>

        </div>
      </div>
    </div>
  );
};

export default App;