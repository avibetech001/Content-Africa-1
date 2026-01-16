
import React, { useState, useContext } from 'react';
import { suggestCreators } from '../services/geminiService';
import { ThemeContext } from '../App';

export const CreatorSearchAI: React.FC = () => {
  const { setSelectedProfileId, setView, branding } = useContext(ThemeContext);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<any[]>([]);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query) return;
    setLoading(true);
    
    try {
      const response = await fetch('/api/profiles');
      const allProfiles = response.ok ? await response.json() : [];
      const realCreators = allProfiles.filter((p: any) => p.role === 'creator');

      const contextList = realCreators.map((c: any) => ({
        id: c.id,
        name: c.fullName || c.full_name,
        location: c.location,
        niche: c.bio ? c.bio.substring(0, 80) + "..." : "General Creator",
        reach: (c.extendedData || c.extended_data)?.stats?.totalReach || "N/A"
      }));

      const data = await suggestCreators(query, contextList);
      setResults(data);
    } catch (error) {
      console.error("Scout search failed:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleView = (id: string) => {
    setSelectedProfileId(id);
    setView('profile');
  };

  return (
    <div className="relative w-full max-w-6xl mx-auto">
      <div className="absolute -top-24 -left-24 w-96 h-96 bg-maroon-900/[0.05] dark:bg-maroon-900/10 blur-[120px] rounded-full pointer-events-none"></div>
      <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-maroon-900/[0.03] dark:bg-maroon-900/5 blur-[100px] rounded-full pointer-events-none"></div>

      <div className="glass rounded-[2rem] md:rounded-[2.5rem] p-6 md:p-10 border border-slate-200 dark:border-white/5 shadow-soft-elevation dark:shadow-[0_20px_60px_-10px_rgba(0,0,0,0.4)] relative overflow-hidden z-10">
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 md:gap-8 mb-8 md:mb-10">
          <div className="text-left space-y-3 max-w-xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-maroon-900/10 border border-maroon-900/20 text-maroon-700 dark:text-maroon-500 text-[9px] font-black uppercase tracking-[0.2em]">
               <span className="material-symbols-outlined text-xs animate-pulse">auto_awesome</span>
               Content Africa AI
            </div>
            <h2 className="text-2xl md:text-4xl font-black text-slate-900 dark:text-white tracking-tight leading-tight">
              AI Creator <span style={{ color: branding.primaryColor }}>Discovery</span>
            </h2>
            <p className="text-slate-500 dark:text-zinc-500 text-sm md:text-base font-medium leading-relaxed">
              Find the perfect African creators using natural language.
              <span className="text-slate-400 dark:text-zinc-600 text-xs block mt-1">e.g. "Tech reviewer in Nairobi" or "Fashion influencer in Lagos"</span>
            </p>
          </div>
          
          <form onSubmit={handleSearch} className="w-full lg:w-auto flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1 lg:w-[320px]">
              <input 
                type="text" 
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Describe your ideal creator..." 
                className="w-full bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl md:rounded-2xl px-5 py-3.5 text-slate-900 dark:text-white focus:outline-none focus:border-maroon-700 dark:focus:border-maroon-800 transition-all placeholder:text-slate-400 dark:placeholder:text-zinc-600 text-sm font-medium"
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 material-symbols-outlined text-slate-300 dark:text-zinc-600 text-lg">psychology</span>
            </div>
            <button 
              type="submit" 
              disabled={loading}
              className="group relative overflow-hidden text-white px-6 py-3.5 rounded-xl md:rounded-2xl font-bold uppercase tracking-wider text-xs transition-all shadow-lg active:scale-95 flex items-center justify-center gap-2"
              style={{ backgroundColor: branding.primaryColor }}
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
              ) : (
                <>
                  Find
                  <span className="material-symbols-outlined text-base group-hover:translate-x-0.5 transition-transform">search</span>
                </>
              )}
            </button>
          </form>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {results.length > 0 ? (
            results.map((c, i) => (
              <div 
                key={`${c.id}-${i}`} 
                onClick={() => handleView(c.id)} 
                className="group/card bg-white/50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/5 rounded-xl p-5 hover:bg-white dark:hover:bg-white/[0.07] hover:border-maroon-900/30 dark:hover:border-maroon-900/30 transition-all cursor-pointer text-left flex flex-col relative overflow-hidden shadow-sm hover:shadow-lg"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="w-10 h-10 rounded-xl bg-maroon-900/10 dark:bg-maroon-900/20 border border-maroon-900/10 dark:border-maroon-900/30 flex items-center justify-center text-maroon-700 dark:text-maroon-500 font-bold text-lg shadow-sm group-hover/card:scale-110 transition-transform">
                    {c.name.charAt(0)}
                  </div>
                  <div className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/5 text-[8px] font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-500">
                    <span className="w-1 h-1 rounded-full bg-green-500"></span>
                    Match
                  </div>
                </div>

                <div className="space-y-1 mb-4">
                  <h4 className="font-bold text-slate-900 dark:text-white text-sm tracking-tight group-hover/card:text-maroon-700 dark:group-hover/card:text-maroon-500 transition-colors">{c.name}</h4>
                  <div className="flex items-center gap-1.5 text-slate-500 dark:text-zinc-600 text-[9px] font-bold uppercase tracking-wider">
                    <span className="material-symbols-outlined text-xs text-maroon-700 dark:text-maroon-800">location_on</span>
                    {c.location}
                  </div>
                </div>

                <p className="text-slate-600 dark:text-zinc-400 text-xs leading-relaxed italic border-t border-slate-100 dark:border-white/5 pt-4 group-hover/card:text-slate-800 dark:group-hover/card:text-zinc-300 transition-colors line-clamp-2">
                  "{c.whyFit}"
                </p>

                <div className="mt-4 flex items-center justify-between opacity-0 group-hover/card:opacity-100 transition-all translate-y-1 group-hover/card:translate-y-0">
                  <span className="text-[9px] font-bold uppercase tracking-wider text-maroon-700 dark:text-maroon-500">View</span>
                  <span className="material-symbols-outlined text-maroon-700 dark:text-maroon-500 text-sm">arrow_outward</span>
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-full py-12 flex flex-col items-center justify-center text-slate-400 dark:text-zinc-700 border-2 border-dashed border-slate-200 dark:border-white/5 rounded-2xl bg-slate-50 dark:bg-white/[0.01]">
              <span className="material-symbols-outlined text-4xl mb-4 opacity-40">person_search</span>
              <p className="text-[10px] font-bold uppercase tracking-widest opacity-60">Describe your ideal creator</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
