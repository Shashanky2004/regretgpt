import React from 'react';
import { SavedSimulation } from '../types';
import { X, Trash2, ArrowRight, Calendar, Bookmark, HardDrive } from 'lucide-react';

interface SavedSimulationsListProps {
  isOpen: boolean;
  onClose: () => void;
  saves: SavedSimulation[];
  onLoad: (sim: SavedSimulation) => void;
  onDelete: (id: string) => void;
}

export const SavedSimulationsList: React.FC<SavedSimulationsListProps> = ({
  isOpen,
  onClose,
  saves,
  onLoad,
  onDelete,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] flex justify-end">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm transition-opacity" 
        onClick={onClose}
      ></div>

      {/* Sidebar Panel */}
      <div className="relative w-full max-w-md bg-slate-900 h-full shadow-2xl flex flex-col animate-fade-in-up border-l border-white/10">
        
        {/* Header */}
        <div className="p-6 border-b border-white/5 flex items-center justify-between bg-black/20">
          <div className="flex items-center gap-3">
            <div className="bg-indigo-500/10 border border-indigo-500/20 p-2.5 rounded-lg text-indigo-400">
              <HardDrive className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white uppercase tracking-wider">Saved Timelines</h2>
              <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">{saves.length} / ∞</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-2 text-slate-500 hover:text-white hover:bg-white/10 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* List */}
        <div className="flex-grow overflow-y-auto custom-scrollbar p-4 space-y-3">
          {saves.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-slate-600 p-8 text-center">
              <Calendar className="w-12 h-12 mb-4 opacity-10" />
              <p className="text-sm font-medium">No archived futures.</p>
              <p className="text-xs mt-2 opacity-50 uppercase tracking-wide">Save a simulation to persist data.</p>
            </div>
          ) : (
            saves.map((save) => (
              <div 
                key={save.id} 
                className="group bg-slate-800/50 border border-white/5 rounded-xl p-4 hover:border-indigo-500/50 hover:bg-slate-800 transition-all duration-300 relative overflow-hidden"
              >
                <div className="flex justify-between items-start mb-3">
                  <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider border
                    ${save.formData.riskTolerance === 'High' || save.formData.riskTolerance === 'Very High' ? 'bg-rose-500/10 border-rose-500/20 text-rose-400' : 'bg-slate-700/50 border-white/5 text-slate-400'}`}>
                    {save.formData.decisionType}
                  </span>
                  <span className="text-[10px] text-slate-600 font-medium font-mono">
                    {new Date(save.timestamp).toLocaleDateString()}
                  </span>
                </div>

                <h3 className="text-white font-bold text-sm mb-1.5 line-clamp-1 group-hover:text-indigo-300 transition-colors">
                  {save.result.recommended_option.name}
                </h3>
                <p className="text-slate-400 text-xs mb-5 line-clamp-2 leading-relaxed">
                  {save.formData.situation}
                </p>

                <div className="flex items-center gap-2 mt-auto">
                  <button
                    onClick={() => { onLoad(save); onClose(); }}
                    className="flex-1 bg-white/5 hover:bg-indigo-600 hover:text-white text-slate-300 py-2.5 px-3 rounded-lg text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2 group-hover:shadow-[0_0_15px_rgba(79,70,229,0.3)]"
                  >
                    Load Data <ArrowRight className="w-3 h-3" />
                  </button>
                  <button
                    onClick={() => onDelete(save.id)}
                    className="p-2.5 text-slate-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                    title="Delete"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

      </div>
    </div>
  );
};