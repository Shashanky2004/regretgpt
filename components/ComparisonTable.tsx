import React from 'react';
import { SimulationOption } from '../types';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell } from 'recharts';

export const ComparisonTable: React.FC<{ options: SimulationOption[] }> = ({ options }) => {
  
  const chartData = options.map(opt => ({
    name: opt.name.length > 15 ? opt.name.substring(0, 15) + '...' : opt.name,
    regret: opt.regret_index,
    fullParams: opt
  }));

  const getRegretColor = (score: number) => {
    if (score < 30) return '#10b981'; // emerald-500
    if (score < 60) return '#eab308'; // yellow-500
    if (score < 80) return '#f97316'; // orange-500
    return '#ef4444'; // red-500
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-12">
      
      {/* Chart Card */}
      <div className="lg:col-span-1 bg-slate-900/60 backdrop-blur-md p-6 rounded-2xl border border-white/5 flex flex-col">
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-6 border-b border-white/5 pb-2">Regret Probability</h3>
        <div className="flex-grow min-h-[250px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} layout="vertical" margin={{ top: 0, right: 30, left: 0, bottom: 0 }} barSize={32}>
              <XAxis type="number" domain={[0, 100]} hide />
              <YAxis 
                type="category" 
                dataKey="name" 
                width={100} 
                tick={{fontSize: 11, fill: '#94a3b8', fontWeight: 600}} 
                axisLine={false}
                tickLine={false}
              />
              <Tooltip 
                cursor={{fill: 'rgba(255,255,255,0.05)', radius: 4}}
                contentStyle={{ 
                  backgroundColor: '#0f172a', 
                  borderRadius: '12px', 
                  border: '1px solid rgba(255,255,255,0.1)', 
                  boxShadow: '0 10px 30px -5px rgba(0, 0, 0, 0.5)', 
                  fontSize: '12px',
                  color: '#f8fafc'
                }}
                itemStyle={{ color: '#e2e8f0' }}
              />
              <Bar dataKey="regret" radius={[0, 4, 4, 0]} background={{ fill: 'rgba(255,255,255,0.02)' }}>
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={getRegretColor(entry.regret)} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="mt-4 flex justify-between text-[10px] uppercase font-bold text-slate-500 px-2 tracking-wider">
          <span>Safe Bet</span>
          <span>High Regret</span>
        </div>
      </div>

      {/* Table Card */}
      <div className="lg:col-span-2 bg-slate-900/60 backdrop-blur-md rounded-2xl border border-white/5 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-400">
            <thead>
              <tr className="bg-white/5 border-b border-white/5">
                <th className="px-6 py-4 font-bold text-slate-500 uppercase text-[10px] tracking-widest">Option</th>
                <th className="px-6 py-4 font-bold text-slate-500 uppercase text-[10px] tracking-widest">Risk Profile</th>
                <th className="px-6 py-4 font-bold text-slate-500 uppercase text-[10px] tracking-widest">Outcome Matrix</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {options.map((opt, idx) => (
                <tr key={idx} className="hover:bg-white/5 transition-colors group">
                  <td className="px-6 py-5 align-top">
                    <div className="font-bold text-white mb-1.5 group-hover:text-indigo-300 transition-colors">{opt.name}</div>
                    <div className="text-xs text-slate-500 flex items-center">
                      Index: 
                      <span className="ml-2 font-mono font-medium text-slate-300 bg-white/5 px-1.5 rounded">{opt.regret_index}</span>
                    </div>
                  </td>
                  <td className="px-6 py-5 align-top">
                    <span className={`inline-flex items-center px-2.5 py-1 rounded border text-[10px] font-bold uppercase tracking-wider
                      ${opt.risk_level === 'High' ? 'bg-rose-500/10 text-rose-400 border-rose-500/20' : 
                        opt.risk_level === 'Medium' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' : 
                        'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'}`}>
                      {opt.risk_level}
                    </span>
                  </td>
                  <td className="px-6 py-5 align-top space-y-4">
                    <div className="flex flex-col">
                      <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wider mb-0.5">Financial</span>
                      <span className="text-slate-300 leading-snug">{opt.financial_outlook}</span>
                    </div>
                    <div className="flex flex-col">
                      <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wider mb-0.5">Emotional</span>
                      <span className="text-slate-300 leading-snug">{opt.emotional_impact}</span>
                    </div>
                    <div className="flex flex-col">
                      <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wider mb-0.5">Lifestyle</span>
                      <span className="text-slate-300 leading-snug">{opt.lifestyle_impact}</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};