import React, { useEffect, useState } from 'react';
import { RecommendedOption } from '../types';
import { CheckCircle2, AlertTriangle, Lightbulb, Image as ImageIcon, Loader2 } from 'lucide-react';
import { generateVisualSnapshot } from '../services/geminiService';

export const RecommendationCard: React.FC<{ recommendation: RecommendedOption }> = ({ recommendation }) => {
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [loadingImage, setLoadingImage] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const fetchImage = async () => {
      setLoadingImage(true);
      const image = await generateVisualSnapshot(
        recommendation.summary, 
        "Optimistic, clear, high quality, photorealistic, cinematic lighting"
      );
      if (isMounted) {
        setImageUrl(image);
        setLoadingImage(false);
      }
    };

    if (recommendation) {
      fetchImage();
    }

    return () => { isMounted = false; };
  }, [recommendation]);

  return (
    <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-slate-900/40 backdrop-blur-md shadow-2xl">
      
      {/* Background decoration */}
      <div className="absolute top-0 right-0 -mr-32 -mt-32 w-80 h-80 bg-indigo-600 rounded-full blur-[120px] opacity-20 pointer-events-none"></div>
      <div className="absolute bottom-0 left-0 -ml-32 -mb-32 w-80 h-80 bg-violet-600 rounded-full blur-[120px] opacity-20 pointer-events-none"></div>

      <div className="relative z-10 p-8 md:p-12">
        
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
            <div className="flex items-center space-x-3">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-500/10 ring-1 ring-emerald-500/50 shadow-[0_0_15px_rgba(16,185,129,0.3)]">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              </span>
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-400 shadow-emerald-500/20 drop-shadow-sm">
                Recommended Path
              </span>
            </div>
          </div>

          <h2 className="text-4xl md:text-5xl font-black text-white mb-8 tracking-tighter leading-tight drop-shadow-xl">
            {recommendation.name}
          </h2>
          
          <p className="text-lg md:text-xl text-slate-300 leading-relaxed font-light mb-12 border-l-2 border-indigo-500 pl-6 py-1">
            {recommendation.summary}
          </p>

          {/* AI Image */}
          <div className="mb-12 w-full rounded-2xl overflow-hidden bg-slate-950 border border-white/10 aspect-video md:aspect-[21/9] relative group">
            {loadingImage ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-400 bg-slate-900/80 backdrop-blur-sm">
                <Loader2 className="h-8 w-8 animate-spin mb-4 text-indigo-400" />
                <span className="text-[10px] font-bold uppercase tracking-[0.2em]">Rendering Future Probability...</span>
              </div>
            ) : imageUrl ? (
              <div className="relative w-full h-full">
                 <img 
                  src={imageUrl} 
                  alt="AI Generated Future" 
                  className="w-full h-full object-cover opacity-90 transition-transform duration-[3s] group-hover:scale-105" 
                 />
                 <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-transparent to-transparent opacity-80"></div>
                 <div className="absolute bottom-6 left-6 flex items-center text-[10px] font-bold uppercase tracking-wider text-white/80 bg-black/40 backdrop-blur-md px-4 py-2 rounded-full border border-white/10">
                   <ImageIcon className="w-3 h-3 mr-2 text-indigo-400" /> AI Visualization
                 </div>
              </div>
            ) : (
              <div className="absolute inset-0 flex items-center justify-center text-slate-600 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20">
                <span className="text-sm font-mono">Visualization unavailable</span>
              </div>
            )}
          </div>

          {/* Reasoning Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10 border-t border-white/5 pt-10">
            <div className="space-y-4">
              <div className="flex items-center space-x-3 text-indigo-300">
                <div className="p-2 bg-indigo-500/10 rounded-lg">
                  <Lightbulb className="h-5 w-5" />
                </div>
                <h3 className="font-bold text-sm uppercase tracking-wider">Strategic Advantage</h3>
              </div>
              <p className="text-slate-400 text-sm leading-7 pl-1">
                {recommendation.why}
              </p>
            </div>

            <div className="space-y-4">
              <div className="flex items-center space-x-3 text-amber-300">
                <div className="p-2 bg-amber-500/10 rounded-lg">
                  <AlertTriangle className="h-5 w-5" />
                </div>
                <h3 className="font-bold text-sm uppercase tracking-wider">Critical Caveats</h3>
              </div>
              <p className="text-slate-400 text-sm leading-7 pl-1">
                {recommendation.caveats}
              </p>
            </div>
          </div>

      </div>
    </div>
  );
};