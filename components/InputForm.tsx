import React, { useState } from 'react';
import { DecisionType, RiskTolerance, TimeHorizon, SimulationFormData } from '../types';
import { Sparkles, Brain, Search, ArrowRight, MessageCircle, HelpCircle, AlertCircle, Settings2, Loader2, Wand2 } from 'lucide-react';
import { generateExampleInput } from '../services/geminiService';

interface InputFormProps {
  formData: SimulationFormData;
  setFormData: React.Dispatch<React.SetStateAction<SimulationFormData>>;
  onSubmit: () => void;
  onAnalyze: () => void;
  isLoading: boolean;
  isAnalyzing: boolean;
}

export const InputForm: React.FC<InputFormProps> = ({ 
  formData, 
  setFormData, 
  onSubmit, 
  onAnalyze, 
  isLoading,
  isAnalyzing 
}) => {
  const [generatingExample, setGeneratingExample] = useState<{ situation: boolean, options: boolean }>({
    situation: false,
    options: false
  });
  
  const hasQuestions = formData.clarifyingQuestions && formData.clarifyingQuestions.length > 0;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleQuestionAnswer = (id: string, answer: string) => {
    setFormData(prev => ({
      ...prev,
      clarifyingQuestions: prev.clarifyingQuestions?.map(q => 
        q.id === id ? { ...q, answer } : q
      ) || []
    }));
  };

  const handleGenerateExample = async (field: 'situation' | 'options') => {
    if (generatingExample[field]) return;
    
    setGeneratingExample(prev => ({ ...prev, [field]: true }));
    try {
      const currentVal = formData[field];
      const contextVal = field === 'options' ? formData.situation : "";
      
      const example = await generateExampleInput(
        formData.decisionType, 
        field, 
        currentVal, 
        contextVal
      );
      
      setFormData(prev => ({ ...prev, [field]: example }));
    } catch (error) {
      console.error(`Failed to generate ${field} example:`, error);
    } finally {
      setGeneratingExample(prev => ({ ...prev, [field]: false }));
    }
  };

  const getButtonLabel = (field: 'situation' | 'options') => {
    if (generatingExample[field]) return 'Thinking...';
    if (field === 'options' && formData.situation && formData.options.length < 5) return 'Generate from Context';
    return formData[field].length > 10 ? 'Refine with AI' : 'Auto-Generate';
  };

  return (
    <div className="relative group rounded-2xl p-[1px] bg-gradient-to-b from-white/10 to-white/0 shadow-2xl backdrop-blur-sm">
      <div className="bg-slate-900/60 backdrop-blur-md rounded-2xl overflow-hidden relative">
        
        {/* Form Header */}
        <div className="bg-white/5 px-8 py-5 border-b border-white/5 flex justify-between items-center">
          <h3 className="text-base font-bold text-white flex items-center tracking-wide uppercase">
            <Settings2 className="w-4 h-4 mr-3 text-indigo-400" />
            Simulation Config
          </h3>
          <div className="flex gap-1">
             <div className="w-2 h-2 rounded-full bg-red-500/50"></div>
             <div className="w-2 h-2 rounded-full bg-yellow-500/50"></div>
             <div className="w-2 h-2 rounded-full bg-emerald-500/50"></div>
          </div>
        </div>

        <div className="p-6 md:p-10 space-y-10">
          
          {/* Row 1: Selects */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <label className="block text-xs font-bold text-slate-400 mb-3 uppercase tracking-wider">Decision Domain</label>
              <div className="relative group">
                <select
                  name="decisionType"
                  value={formData.decisionType}
                  onChange={handleChange}
                  disabled={hasQuestions}
                  className="w-full bg-slate-950/50 border border-white/10 text-white text-sm rounded-xl focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 block p-4 pr-8 appearance-none shadow-inner transition-all disabled:opacity-50 cursor-pointer hover:bg-slate-900"
                >
                  {Object.values(DecisionType).map((type) => (
                    <option key={type} value={type} className="bg-slate-900">{type}</option>
                  ))}
                </select>
                {!hasQuestions && (
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-slate-500 group-hover:text-indigo-400 transition-colors">
                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
                  </div>
                )}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-400 mb-3 uppercase tracking-wider">Time Horizon</label>
              <div className="relative group">
                <select
                  name="timeHorizon"
                  value={formData.timeHorizon}
                  onChange={handleChange}
                  disabled={hasQuestions}
                  className="w-full bg-slate-950/50 border border-white/10 text-white text-sm rounded-xl focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 block p-4 pr-8 appearance-none shadow-inner transition-all disabled:opacity-50 cursor-pointer hover:bg-slate-900"
                >
                  {Object.values(TimeHorizon).map((time) => (
                    <option key={time} value={time} className="bg-slate-900">{time}</option>
                  ))}
                </select>
                {!hasQuestions && (
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-slate-500 group-hover:text-indigo-400 transition-colors">
                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Row 2: Text Inputs */}
          <div className="space-y-8">
            <div>
              <div className="flex justify-between items-center mb-3">
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider">
                  Current State
                </label>
                {!hasQuestions && (
                  <button 
                    onClick={() => handleGenerateExample('situation')}
                    disabled={generatingExample.situation}
                    className="flex items-center text-[10px] text-indigo-400 hover:text-indigo-300 font-bold uppercase tracking-wider bg-indigo-500/10 hover:bg-indigo-500/20 px-3 py-1.5 rounded-full transition-colors disabled:opacity-50"
                  >
                    {generatingExample.situation ? (
                      <Loader2 className="w-3 h-3 animate-spin mr-1.5" />
                    ) : (
                      formData.situation.length > 10 ? <Wand2 className="w-3 h-3 mr-1.5" /> : <Sparkles className="w-3 h-3 mr-1.5" />
                    )}
                    {getButtonLabel('situation')}
                  </button>
                )}
              </div>
              <textarea
                name="situation"
                value={formData.situation}
                onChange={handleChange}
                rows={3}
                disabled={hasQuestions || generatingExample.situation}
                placeholder="Describe your current situation. e.g. I have a stable job as a Senior Dev but feel unfulfilled..."
                className="w-full bg-slate-950/50 border border-white/10 text-white text-sm rounded-xl focus:bg-slate-900 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 block p-4 shadow-inner transition-all resize-none disabled:opacity-50 placeholder-slate-600"
              />
            </div>

            <div>
              <div className="flex justify-between items-center mb-3">
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider">
                  Projected Paths
                </label>
                {!hasQuestions && (
                  <button 
                    onClick={() => handleGenerateExample('options')}
                    disabled={generatingExample.options}
                    className="flex items-center text-[10px] text-indigo-400 hover:text-indigo-300 font-bold uppercase tracking-wider bg-indigo-500/10 hover:bg-indigo-500/20 px-3 py-1.5 rounded-full transition-colors disabled:opacity-50"
                  >
                    {generatingExample.options ? (
                      <Loader2 className="w-3 h-3 animate-spin mr-1.5" />
                    ) : (
                      formData.options.length > 10 ? <Wand2 className="w-3 h-3 mr-1.5" /> : <Sparkles className="w-3 h-3 mr-1.5" />
                    )}
                    {getButtonLabel('options')}
                  </button>
                )}
              </div>
              <textarea
                name="options"
                value={formData.options}
                onChange={handleChange}
                rows={3}
                disabled={hasQuestions || generatingExample.options}
                placeholder="List options. e.g. Option A: Stay for 2 years. Option B: Quit to travel..."
                className="w-full bg-slate-950/50 border border-white/10 text-white text-sm rounded-xl focus:bg-slate-900 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 block p-4 shadow-inner transition-all resize-none disabled:opacity-50 placeholder-slate-600"
              />
            </div>
          </div>

          {/* Row 3: Risk Tolerance */}
          <div>
            <label className="block text-xs font-bold text-slate-400 mb-4 uppercase tracking-wider">Risk Tolerance Setting</label>
            <div className="flex flex-wrap gap-3 w-full">
              {Object.values(RiskTolerance).map((level) => (
                <button
                  key={level}
                  type="button"
                  onClick={() => setFormData(prev => ({ ...prev, riskTolerance: level }))}
                  disabled={hasQuestions}
                  className={`flex-1 min-w-[80px] py-3 px-4 text-xs font-bold uppercase tracking-wider rounded-lg border transition-all duration-300 focus:outline-none relative overflow-hidden group
                    ${formData.riskTolerance === level
                      ? 'bg-indigo-600 text-white border-indigo-500 shadow-[0_0_20px_rgba(79,70,229,0.3)]'
                      : 'bg-slate-950/30 text-slate-500 border-white/5 hover:bg-white/5 hover:border-white/20 disabled:opacity-30'
                    }`}
                >
                  {level}
                  {formData.riskTolerance === level && (
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent translate-x-[-100%] animate-blob" />
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* AI Analysis Section */}
        {hasQuestions && (
          <div className="bg-indigo-950/30 border-t border-indigo-500/20 p-6 md:p-10 animate-fade-in-up">
             <div className="flex items-start gap-4 mb-8">
               <div className="bg-indigo-500/10 border border-indigo-500/30 p-2.5 rounded-lg shadow-[0_0_15px_rgba(99,102,241,0.2)]">
                 <MessageCircle className="w-5 h-5 text-indigo-400" />
               </div>
               <div>
                 <h3 className="font-bold text-white text-lg tracking-tight">System Inquiry</h3>
                 <p className="text-sm text-indigo-200/70 mt-1">
                   Additional variables required for high-fidelity simulation.
                 </p>
               </div>
             </div>
             
             <div className="space-y-6">
               {formData.clarifyingQuestions?.map((q) => (
                 <div key={q.id} className="bg-slate-950/50 p-5 rounded-xl border border-white/5 focus-within:border-indigo-500/50 transition-colors">
                   <label className="block text-sm font-semibold text-slate-200 mb-3">
                     {q.question}
                   </label>
                   <input 
                      type="text"
                      value={q.answer}
                      onChange={(e) => handleQuestionAnswer(q.id, e.target.value)}
                      className="w-full bg-transparent border-0 border-b border-slate-700 py-2 text-white placeholder-slate-600 focus:border-indigo-500 focus:ring-0 transition-all sm:text-sm"
                      placeholder="Input data..."
                   />
                 </div>
               ))}
             </div>
          </div>
        )}

        {/* Action Bar */}
        <div className="bg-white/5 px-6 py-5 border-t border-white/5 flex flex-col md:flex-row gap-4 items-center justify-between">
          {!hasQuestions ? (
             <div className="w-full">
               <button
                 onClick={onAnalyze}
                 disabled={isAnalyzing || !formData.situation || !formData.options}
                 className={`w-full group relative flex items-center justify-center py-4 px-6 border border-transparent rounded-xl text-sm font-bold uppercase tracking-wider text-white transition-all duration-300
                   ${isAnalyzing || !formData.situation || !formData.options
                     ? 'bg-slate-800 cursor-not-allowed opacity-50'
                     : 'bg-white text-slate-900 hover:bg-slate-200 shadow-[0_0_20px_rgba(255,255,255,0.1)]'
                   }`}
               >
                 {isAnalyzing ? (
                    <>
                      <Brain className="animate-spin h-4 w-4 mr-3 text-slate-900" />
                      Processing Context...
                    </>
                 ) : (
                   <>
                     <Search className="h-4 w-4 mr-3 group-hover:scale-110 transition-transform" />
                     Analyze Context
                   </>
                 )}
               </button>
               {(!formData.situation || !formData.options) && (
                  <p className="text-center text-[10px] text-slate-500 mt-3 flex items-center justify-center uppercase tracking-wider">
                    <AlertCircle className="w-3 h-3 mr-1.5" /> Awaiting Input Data
                  </p>
               )}
             </div>
          ) : (
            <>
               <button
                 onClick={() => setFormData(prev => ({ ...prev, clarifyingQuestions: [] }))}
                 className="w-full md:w-auto px-6 py-3 rounded-xl border border-white/10 text-slate-400 font-bold uppercase tracking-wider hover:bg-white/5 hover:text-white transition-colors text-xs"
               >
                 Back
               </button>
               <button
                 onClick={onSubmit}
                 disabled={isLoading}
                 className={`w-full md:flex-1 group flex items-center justify-center py-4 px-6 rounded-xl text-sm font-bold uppercase tracking-wider text-white transition-all shadow-[0_0_30px_rgba(79,70,229,0.3)]
                   ${isLoading
                     ? 'bg-indigo-900 cursor-not-allowed'
                     : 'bg-indigo-600 hover:bg-indigo-500 hover:shadow-[0_0_50px_rgba(79,70,229,0.5)]'
                   }`}
               >
                 {isLoading ? (
                    <>
                      <Brain className="animate-spin h-5 w-5 mr-3" />
                      Running Simulation...
                    </>
                 ) : (
                   <>
                     Initiate Simulation
                     <ArrowRight className="h-5 w-5 ml-2 group-hover:translate-x-1 transition-transform" />
                   </>
                 )}
               </button>
            </>
          )}
        </div>
        
      </div>
    </div>
  );
};
