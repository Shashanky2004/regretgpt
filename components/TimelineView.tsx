import React, { useState, useEffect } from 'react';
import { SimulationOption } from '../types';
import { generateVisualSnapshot } from '../services/geminiService';
import { 
  Clock, 
  Play, 
  Wallet, 
  Heart, 
  Activity, 
  AlertTriangle, 
  Loader2, 
  Image as ImageIcon,
  Film,
  RefreshCw
} from 'lucide-react';

export const TimelineView: React.FC<{ options: SimulationOption[] }> = ({ options }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [images, setImages] = useState<Record<number, string>>({});
  const [loadingImages, setLoadingImages] = useState<Record<number, boolean>>({});

  const activeOption = options[activeIndex];

  const handleGenerateImage = async (index: number) => {
    if (images[index] || loadingImages[index]) return;

    setLoadingImages(prev => ({ ...prev, [index]: true }));
    const opt = options[index];
    
    // Create a rich prompt
    const visualPrompt = `Cinematic shot, movie scene, photorealistic. Perspective: living the life of "${opt.name}". 
    Context: ${opt.long_term.slice(0, 300)}.
    Mood: ${opt.emotional_impact}.
    Lighting: Dramatic but realistic.`;

    try {
      const imageUrl = await generateVisualSnapshot(visualPrompt, opt.emotional_impact);
      if (imageUrl) {
        setImages(prev => ({ ...prev, [index]: imageUrl }));
      }
    } catch (error) {
      console.error("Failed to generate timeline image:", error);
    } finally {
      setLoadingImages(prev => ({ ...prev, [index]: false }));
    }
  };

  useEffect(() => {
    handleGenerateImage(activeIndex);
  }, [activeIndex]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <Film className="h-6 w-6 text-indigo-600" />
            Multiverse Viewer
          </h3>
          <p className="text-slate-500 text-sm mt-1">Explore the parallel timelines of your decisions.</p>
        </div>
      </div>

      <div className="bg-slate-900 rounded-2xl overflow-hidden shadow-2xl shadow-slate-900/40 border border-slate-800 flex flex-col lg:flex-row min-h-[650px]">
        
        {/* Sidebar / Episode Selector */}
        <div className="w-full lg:w-80 bg-slate-950 border-r border-slate-800 p-4 flex flex-col shrink-0">
          <h4 className="text-slate-500 text-xs font-bold uppercase tracking-wider mb-4 px-2 pt-2">Timeline Selection</h4>
          <div className="space-y-2 overflow-y-auto flex-grow custom-scrollbar">
            {options.map((opt, idx) => (
              <button
                key={idx}
                onClick={() => setActiveIndex(idx)}
                className={`w-full text-left p-4 rounded-xl transition-all duration-300 group relative border
                  ${activeIndex === idx 
                    ? 'bg-indigo-600 border-indigo-500 shadow-lg shadow-indigo-900/50' 
                    : 'bg-white/5 border-transparent hover:bg-white/10 text-slate-400 hover:text-slate-200'
                  }`}
              >
                <div className="flex justify-between items-start mb-2">
                  <span className={`text-[10px] font-bold uppercase tracking-wider ${activeIndex === idx ? 'text-indigo-200' : 'text-slate-600'}`}>
                    Timeline {String.fromCharCode(65 + idx)}
                  </span>
                  {activeIndex === idx && <Play className="h-3 w-3 text-white fill-current" />}
                </div>
                <h5 className={`font-bold text-sm leading-tight mb-3 ${activeIndex === idx ? 'text-white' : 'text-slate-300'}`}>
                  {opt.name}
                </h5>
                <div className="flex items-center gap-2">
                   {/* Mini progress bar for regret */}
                   <div className="flex-grow h-1 bg-black/20 rounded-full overflow-hidden">
                      <div 
                        className={`h-full ${opt.regret_index < 50 ? 'bg-emerald-400' : 'bg-rose-400'}`} 
                        style={{width: `${opt.regret_index}%`}}
                      ></div>
                   </div>
                   <span className="text-[10px] opacity-70">{opt.regret_index}% Risk</span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Main Stage */}
        <div className="flex-grow bg-slate-900 flex flex-col relative overflow-y-auto custom-scrollbar">
          
          {/* Visual Header */}
          <div className="relative w-full h-72 bg-black flex-shrink-0 group overflow-hidden">
            {images[activeIndex] ? (
              <>
                <img 
                  src={images[activeIndex]} 
                  alt={activeOption.name} 
                  className="w-full h-full object-cover opacity-60 transition-transform duration-1000 ease-out hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/40 to-transparent"></div>
              </>
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center text-slate-600 bg-slate-950 p-6 text-center relative overflow-hidden">
                 <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20"></div>
                 <div className="relative z-10 flex flex-col items-center">
                   {loadingImages[activeIndex] ? (
                     <>
                       <div className="p-3 bg-indigo-500/10 rounded-full mb-4">
                        <Loader2 className="h-8 w-8 text-indigo-500 animate-spin" />
                       </div>
                       <p className="text-sm text-indigo-300 font-medium tracking-wide">Synthesizing Future...</p>
                     </>
                   ) : (
                     <>
                       <ImageIcon className="h-12 w-12 mb-3 opacity-20" />
                       <button 
                        onClick={() => handleGenerateImage(activeIndex)}
                        className="px-5 py-2 bg-white/10 hover:bg-white/20 text-white rounded-full text-xs font-bold uppercase tracking-wide transition-colors flex items-center border border-white/5"
                       >
                         <RefreshCw className="h-3 w-3 mr-2" />
                         Generate Visualization
                       </button>
                     </>
                   )}
                 </div>
              </div>
            )}
            
            <div className="absolute bottom-0 left-0 right-0 p-8">
              <div className="flex items-center gap-3 mb-3">
                 <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider border
                    ${activeOption.risk_level === 'High' ? 'bg-rose-500/20 border-rose-500/30 text-rose-300' : 
                      activeOption.risk_level === 'Medium' ? 'bg-amber-500/20 border-amber-500/30 text-amber-300' : 
                      'bg-emerald-500/20 border-emerald-500/30 text-emerald-300'}`}>
                    {activeOption.risk_level} Risk
                 </span>
              </div>
              <h2 className="text-3xl font-bold text-white shadow-sm leading-tight max-w-3xl">{activeOption.name}</h2>
            </div>
          </div>

          {/* Episode Content */}
          <div className="p-8 space-y-10">
            
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                { icon: Wallet, label: 'Income', val: activeOption.financial_outlook, color: 'text-emerald-400' },
                { icon: Heart, label: 'Emotions', val: activeOption.emotional_impact, color: 'text-rose-400' },
                { icon: Activity, label: 'Lifestyle', val: activeOption.lifestyle_impact, color: 'text-indigo-400' }
              ].map((stat, i) => (
                <div key={i} className="bg-white/5 p-5 rounded-xl border border-white/5 hover:bg-white/10 transition-colors">
                  <div className="flex items-center text-slate-400 text-[10px] font-bold uppercase tracking-widest mb-3">
                    <stat.icon className={`w-4 h-4 mr-2 ${stat.color}`} /> {stat.label}
                  </div>
                  <p className="text-slate-200 text-sm font-medium leading-relaxed">{stat.val}</p>
                </div>
              ))}
            </div>

            {/* Timeline Narrative */}
            <div>
              <div className="flex items-center mb-8">
                 <div className="h-px bg-slate-800 flex-grow"></div>
                 <span className="px-4 text-slate-500 text-xs font-bold uppercase tracking-widest flex items-center gap-2">
                   <Clock className="w-4 h-4" /> Projected Timeline
                 </span>
                 <div className="h-px bg-slate-800 flex-grow"></div>
              </div>
              
              <div className="space-y-12 relative">
                {/* Connector Line */}
                <div className="absolute left-[19px] top-2 bottom-4 w-0.5 bg-gradient-to-b from-indigo-500 via-violet-500 to-fuchsia-500 opacity-30"></div>

                {[
                  { label: "Short Term (6-12 Months)", text: activeOption.short_term, color: "bg-indigo-500" },
                  { label: "Medium Term (1-3 Years)", text: activeOption.medium_term, color: "bg-violet-500" },
                  { label: "Long Term (5+ Years)", text: activeOption.long_term, color: "bg-fuchsia-500" }
                ].map((item, i) => (
                  <div key={i} className="relative pl-12 group">
                    <div className={`absolute left-[11px] top-1.5 w-4 h-4 rounded-full border-4 border-slate-900 ${item.color} shadow-[0_0_15px_rgba(124,58,237,0.5)] z-10 transition-transform group-hover:scale-125`}></div>
                    <h4 className="text-white text-sm font-bold mb-2">{item.label}</h4>
                    <p className="text-slate-400 text-sm leading-7 group-hover:text-slate-300 transition-colors">{item.text}</p>
                  </div>
                ))}
              </div>
            </div>

          </div>

        </div>
      </div>
    </div>
  );
};