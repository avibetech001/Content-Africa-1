
import React, { useState } from 'react';
import { generateCampaignIdeas } from '../services/geminiService';

export const CampaignIdeatorAI: React.FC = () => {
  const [brandName, setBrandName] = useState('');
  const [niche, setNiche] = useState('');
  const [loading, setLoading] = useState(false);
  const [ideas, setIdeas] = useState<any[]>([]);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!brandName || !niche) return;
    setLoading(true);
    const data = await generateCampaignIdeas(brandName, niche);
    setIdeas(data);
    setLoading(false);
  };

  return (
    <div className="glass rounded-[3rem] p-8 md:p-12 border border-slate-200 dark:border-white/5 shadow-2xl overflow-hidden relative group transition-colors duration-500">
      <div className="absolute top-0 right-0 w-64 h-64 bg-maroon-900/5 blur-[100px] -z-10 group-hover:bg-maroon-900/10 transition-all"></div>
      
      <div className="flex flex-col items-center text-center mb-12">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-maroon-900/10 dark:bg-maroon-900/20 text-maroon-700 dark:text-maroon-500 text-[10px] font-bold uppercase tracking-widest mb-4">
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" /></svg>
          Creative Suite
        </div>
        <h2 className="text-3xl md:text-5xl font-bold mb-4 text-slate-900 dark:text-white">Campaign <span className="text-maroon-700 dark:text-maroon-500">Ideator</span></h2>
        <p className="text-slate-500 dark:text-zinc-400 max-w-xl">Input your brand details and let our AI engine generate high-converting creative concepts for the African landscape.</p>
      </div>

      <form onSubmit={handleGenerate} className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-16">
        <input 
          type="text" 
          value={brandName}
          onChange={(e) => setBrandName(e.target.value)}
          placeholder="Brand Name (e.g. Jumia)" 
          className="bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 rounded-2xl px-6 py-4 text-slate-900 dark:text-white focus:outline-none focus:border-maroon-700 dark:focus:border-maroon-900 transition-all placeholder:text-slate-400 dark:placeholder:text-zinc-600"
        />
        <input 
          type="text" 
          value={niche}
          onChange={(e) => setNiche(e.target.value)}
          placeholder="Niche (e.g. Fintech, Fashion)" 
          className="bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 rounded-2xl px-6 py-4 text-slate-900 dark:text-white focus:outline-none focus:border-maroon-700 dark:focus:border-maroon-900 transition-all placeholder:text-slate-400 dark:placeholder:text-zinc-600"
        />
        <button 
          type="submit" 
          disabled={loading}
          className="bg-maroon-900 hover:bg-maroon-800 disabled:opacity-50 text-white px-8 py-4 rounded-2xl font-bold transition-all shadow-xl hover:scale-[1.02] active:scale-95 flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
              Strategizing...
            </>
          ) : 'Generate Concepts'}
        </button>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {ideas.length > 0 ? ideas.map((idea, i) => (
          <div key={i} className="bg-white/60 dark:bg-zinc-900/30 backdrop-blur-3xl border border-slate-200 dark:border-white/5 rounded-3xl p-8 hover:border-maroon-900/40 transition-all hover:-translate-y-1">
            <div className="text-maroon-700 dark:text-maroon-500 font-black text-4xl mb-6 opacity-20">0{i+1}</div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-4">{idea.title}</h3>
            <p className="text-slate-600 dark:text-zinc-500 text-sm leading-relaxed mb-6">{idea.description}</p>
            {idea.keyCreators && (
              <div className="flex flex-wrap gap-2">
                {idea.keyCreators.map((c: string, j: number) => (
                  <span key={j} className="text-[10px] font-bold bg-black/5 dark:bg-white/5 px-2 py-1 rounded text-slate-500 dark:text-zinc-400">@{c}</span>
                ))}
              </div>
            )}
          </div>
        )) : (
          <div className="col-span-full py-20 flex flex-col items-center opacity-20">
             <svg className="w-16 h-16 mb-4 text-slate-400 dark:text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
             <p className="text-sm font-bold uppercase tracking-widest text-slate-900 dark:text-white">Waiting for input...</p>
          </div>
        )}
      </div>
    </div>
  );
};
