import React, { useState, useEffect } from 'react';
import { InputForm } from './components/InputForm';
import { RecommendationCard } from './components/RecommendationCard';
import { ComparisonTable } from './components/ComparisonTable';
import { TimelineView } from './components/TimelineView';
import { SimulationChat } from './components/SimulationChat';
import { SavedSimulationsList } from './components/SavedSimulationsList';
import { LandingPage } from './components/LandingPage';
import { simulateFuture, generateClarifyingQuestions } from './services/geminiService';
import { SimulationFormData, SimulationResponse, DecisionType, TimeHorizon, RiskTolerance, SavedSimulation } from './types';
import { History, Sparkles, Save, FolderOpen, AlertCircle } from 'lucide-react';

const App: React.FC = () => {
  const [showLanding, setShowLanding] = useState(true);
  const [formData, setFormData] = useState<SimulationFormData>({
    decisionType: DecisionType.Career,
    situation: '',
    options: '',
    timeHorizon: TimeHorizon.Medium,
    riskTolerance: RiskTolerance.Medium,
    clarifyingQuestions: []
  });

  const [simulationResult, setSimulationResult] = useState<SimulationResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Saving & History State
  const [savedSimulations, setSavedSimulations] = useState<SavedSimulation[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [hasSavedCurrent, setHasSavedCurrent] = useState(false);

  // Load from local storage on mount
  useEffect(() => {
    const saved = localStorage.getItem('regretGPT_saves');
    if (saved) {
      try {
        setSavedSimulations(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse saved simulations", e);
      }
    }
  }, []);

  const handleSaveSimulation = () => {
    if (!simulationResult) return;

    const newSave: SavedSimulation = {
      id: crypto.randomUUID(),
      timestamp: Date.now(),
      formData: { ...formData }, // Create a copy
      result: simulationResult
    };

    const updatedSaves = [newSave, ...savedSimulations];
    setSavedSimulations(updatedSaves);
    localStorage.setItem('regretGPT_saves', JSON.stringify(updatedSaves));
    setHasSavedCurrent(true);
  };

  const handleDeleteSimulation = (id: string) => {
    const updatedSaves = savedSimulations.filter(s => s.id !== id);
    setSavedSimulations(updatedSaves);
    localStorage.setItem('regretGPT_saves', JSON.stringify(updatedSaves));
  };

  const handleLoadSimulation = (save: SavedSimulation) => {
    setFormData(save.formData);
    setSimulationResult(save.result);
    setHasSavedCurrent(true); // It's already saved if we loaded it
    setShowLanding(false); // Ensure we are not on landing page
    
    // Scroll to top or results
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAnalyze = async () => {
    if (!formData.situation || !formData.options) return;
    
    setIsAnalyzing(true);
    setError(null);
    try {
      const questions = await generateClarifyingQuestions(formData);
      setFormData(prev => ({ ...prev, clarifyingQuestions: questions }));
    } catch (err) {
      console.error(err);
      setError("Failed to generate analysis questions. Please try again.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSubmit = async () => {
    setIsLoading(true);
    setError(null);
    setSimulationResult(null);
    setHasSavedCurrent(false);

    try {
      const result = await simulateFuture(formData);
      setSimulationResult(result);
    } catch (err) {
      console.error(err);
      setError("Failed to generate simulation. Please check your API key and try again.");
    } finally {
      setIsLoading(false);
    }
  };

  if (showLanding) {
    return <LandingPage onStart={() => setShowLanding(false)} />;
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-indigo-500 selection:text-white">
      
      {/* Background Ambience */}
      <div className="fixed inset-0 z-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-5 pointer-events-none mix-blend-overlay"></div>
      <div className="fixed top-0 left-0 w-full h-full bg-gradient-to-br from-slate-950 via-[#0a0a16] to-slate-950 -z-10"></div>
      <div className="fixed top-[-20%] right-[-10%] w-[600px] h-[600px] bg-indigo-900/20 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="fixed bottom-[-20%] left-[-10%] w-[600px] h-[600px] bg-violet-900/10 rounded-full blur-[120px] pointer-events-none"></div>

      {/* Navbar / Header */}
      <nav className="border-b border-white/5 sticky top-0 z-50 backdrop-blur-md bg-slate-950/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center gap-3 cursor-pointer group" onClick={() => setShowLanding(true)}>
              <div className="relative">
                 <div className="absolute inset-0 bg-indigo-500 blur-sm opacity-50 group-hover:opacity-100 transition-opacity"></div>
                 <div className="relative bg-slate-900 border border-white/10 p-2 rounded-lg">
                   <History className="text-indigo-400 h-5 w-5" />
                 </div>
              </div>
              <div>
                <h1 className="text-lg font-bold tracking-tight text-white group-hover:text-indigo-300 transition-colors">RegretGPT</h1>
                <p className="text-[9px] text-slate-500 font-bold uppercase tracking-[0.2em]">Multiverse Engine</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <button
                onClick={() => setShowHistory(true)}
                className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400 hover:text-white transition-colors px-3 py-2 rounded-lg hover:bg-white/5"
              >
                <FolderOpen className="w-4 h-4" />
                <span className="hidden sm:inline">Saved Futures</span>
              </button>
              <div className="h-6 w-px bg-white/10"></div>
              <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 shadow-[0_0_10px_rgba(99,102,241,0.2)]">
                <Sparkles className="w-3 h-3 mr-1.5" /> Gemini 3 Pro
              </span>
            </div>
          </div>
        </div>
      </nav>

      {/* History Sidebar */}
      <SavedSimulationsList 
        isOpen={showHistory} 
        onClose={() => setShowHistory(false)}
        saves={savedSimulations}
        onLoad={handleLoadSimulation}
        onDelete={handleDeleteSimulation}
      />

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16 relative z-10">
        
        {/* Intro Text (Mini) */}
        {!simulationResult && (
          <div className="text-center space-y-4 max-w-2xl mx-auto mb-8 animate-fade-in-up">
            <h2 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-white via-slate-200 to-slate-400 tracking-tight">
              Initialize Parameters
            </h2>
            <p className="text-slate-400 text-base leading-relaxed">
              Input your decision variables below. The neural engine will extrapolate potential timelines and calculate regret probability.
            </p>
          </div>
        )}
        
        {/* Input Section */}
        <section className="animate-fade-in-up">
          <InputForm 
            formData={formData} 
            setFormData={setFormData} 
            onSubmit={handleSubmit} 
            onAnalyze={handleAnalyze}
            isLoading={isLoading}
            isAnalyzing={isAnalyzing}
          />
        </section>

        {/* Error Message */}
        {error && (
          <div className="bg-red-500/10 border border-red-500/50 p-4 rounded-xl shadow-[0_0_20px_rgba(239,68,68,0.2)] animate-fade-in-up">
            <div className="flex">
              <div className="flex-shrink-0">
                <AlertCircle className="h-5 w-5 text-red-400" />
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium text-red-300">{error}</p>
              </div>
            </div>
          </div>
        )}

        {/* Results Section */}
        {simulationResult && (
          <div className="space-y-24 animate-fade-in-up animation-delay-200">
            
            <div className="relative">
              <div className="absolute inset-0 flex items-center" aria-hidden="true">
                <div className="w-full border-t border-white/10"></div>
              </div>
              <div className="relative flex justify-center items-center gap-4">
                <span className="px-4 bg-slate-950 text-xs font-bold text-slate-500 uppercase tracking-[0.2em]">
                  Analysis Complete
                </span>
                
                <button
                  onClick={handleSaveSimulation}
                  disabled={hasSavedCurrent}
                  className={`flex items-center gap-2 px-5 py-2 rounded-full text-[10px] font-bold uppercase tracking-wider transition-all border
                    ${hasSavedCurrent 
                      ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400 cursor-default shadow-[0_0_15px_rgba(16,185,129,0.1)]' 
                      : 'bg-indigo-600 border-indigo-500 text-white hover:bg-indigo-500 shadow-[0_0_20px_rgba(79,70,229,0.4)] hover:shadow-[0_0_30px_rgba(79,70,229,0.6)]'
                    }`}
                >
                  {hasSavedCurrent ? (
                    <>Saved to Memory</>
                  ) : (
                    <>
                      <Save className="w-3 h-3" /> Save to Memory
                    </>
                  )}
                </button>
              </div>
            </div>

            <RecommendationCard recommendation={simulationResult.recommended_option} />
            
            <div className="space-y-8">
               <div className="flex items-center gap-4">
                 <div className="h-px bg-white/10 flex-grow"></div>
                 <h3 className="text-2xl font-bold text-white tracking-tight">Comparative Metrics</h3>
                 <div className="h-px bg-white/10 flex-grow"></div>
               </div>
              <ComparisonTable options={simulationResult.options} />
            </div>

            <TimelineView options={simulationResult.options} />
            
            <div className="space-y-8">
              <SimulationChat 
                simulationResult={simulationResult} 
                formData={formData} 
              />
            </div>
          </div>
        )}
        
      </main>

      {/* Footer */}
      <footer className="border-t border-white/5 bg-slate-950 py-12 relative z-10">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <p className="text-slate-500 text-xs leading-relaxed max-w-xl mx-auto">
            <span className="font-bold text-slate-400">DISCLAIMER:</span> Simulated outputs are probabilistic hallucinations generated by AI. 
            RegretGPT is a conceptual tool, not a substitute for professional counsel.
          </p>
          <div className="mt-6 text-slate-600 text-[10px] uppercase tracking-[0.2em] font-medium">
            System Online • Powered by Google Gemini 3 Pro
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;