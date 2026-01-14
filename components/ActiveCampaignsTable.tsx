
import React, { useEffect, useState } from 'react';

export const ActiveCampaignsTable: React.FC = () => {
  const [campaigns, setCampaigns] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isMobile, setIsMobile] = useState(typeof window !== 'undefined' && window.innerWidth < 768);
  const [isExpanded, setIsExpanded] = useState(typeof window !== 'undefined' ? window.innerWidth >= 768 : true);

  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    const fetchCampaigns = async () => {
      setLoading(true);
      try {
        const response = await fetch('/api/campaigns');
        if (response.ok) {
          const data = await response.json();
          setCampaigns(data || []);
        }
      } catch (err) {
        console.error('Failed to fetch campaigns:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchCampaigns();
  }, []);

  const getStatusClasses = (status: string) => {
    switch (status) {
      case 'Active':
        return 'bg-green-500/10 text-green-600 dark:text-green-500 border-green-500/20';
      case 'Completed':
        return 'bg-blue-500/10 text-blue-600 dark:text-blue-500 border-blue-500/20';
      default:
        return 'bg-zinc-500/10 text-zinc-600 dark:text-zinc-500 border-zinc-500/20';
    }
  };

  const getStatusDotColor = (status: string) => {
    switch (status) {
      case 'Active': return 'bg-green-500';
      case 'Completed': return 'bg-blue-500';
      default: return 'bg-zinc-500';
    }
  };

  if (loading) {
    return (
      <div className="w-full py-20 flex flex-col items-center opacity-40">
        <div className="w-10 h-10 border-4 border-slate-200 dark:border-white/10 border-t-maroon-900 rounded-full animate-spin mb-4"></div>
        <p className="text-[10px] font-black uppercase tracking-widest text-slate-900 dark:text-white">Fetching Live Market Pulse...</p>
      </div>
    );
  }

  return (
    <div className="w-full bg-white dark:bg-[#121417]/70 backdrop-blur-[120px] border border-slate-200 dark:border-white/5 rounded-2xl md:rounded-[2.5rem] overflow-hidden shadow-2xl transition-colors duration-500">
      <div 
        className="p-4 md:p-8 border-b border-slate-200 dark:border-white/5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 cursor-pointer hover:bg-slate-50 dark:hover:bg-white/[0.02] transition-colors"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-center gap-3">
          <button className="w-6 h-6 flex items-center justify-center rounded-lg bg-slate-100 dark:bg-white/10 text-slate-500 dark:text-zinc-400 transition-transform duration-300" style={{ transform: isExpanded ? 'rotate(0deg)' : 'rotate(-90deg)' }}>
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>
          <h3 className="text-slate-900 dark:text-white text-base md:text-lg font-bold">Live Network Campaigns</h3>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-[9px] md:text-[10px] font-bold text-slate-500 dark:text-zinc-600 uppercase tracking-widest bg-slate-100 dark:bg-white/5 px-2.5 md:px-3 py-1 rounded-full">{campaigns.length} Total</span>
        </div>
      </div>
      
      <div className={`transition-all duration-300 ease-in-out overflow-hidden ${isExpanded ? 'max-h-[2000px] opacity-100' : 'max-h-0 opacity-0'}`}>
      {/* Mobile Card Layout */}
      <div className="md:hidden divide-y divide-slate-100 dark:divide-white/5">
        {campaigns.map((c, i) => (
          <div key={c.id || i} className="p-4 space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1 min-w-0">
                <h4 className="text-slate-900 dark:text-white text-sm font-bold truncate">{c.title || 'Untitled Campaign'}</h4>
                <p className="text-slate-500 dark:text-[#888] text-xs font-medium uppercase tracking-wider mt-0.5">{c.platform || 'General'}</p>
              </div>
              <div className={`shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[9px] font-bold uppercase tracking-wider border ${getStatusClasses(c.status)}`}>
                <span className={`w-1.5 h-1.5 rounded-full ${getStatusDotColor(c.status)}`}></span>
                {c.status || 'Pending'}
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-slate-50 dark:bg-white/5 rounded-xl p-3">
                <p className="text-slate-400 dark:text-zinc-600 text-[9px] font-bold uppercase tracking-wider mb-1">Budget</p>
                <p className="text-slate-900 dark:text-white text-sm font-bold">{c.budget || 'N/A'}</p>
              </div>
              <div className="bg-slate-50 dark:bg-white/5 rounded-xl p-3">
                <p className="text-slate-400 dark:text-zinc-600 text-[9px] font-bold uppercase tracking-wider mb-1">Est. Reach</p>
                <p className="text-slate-900 dark:text-white text-sm font-bold truncate">{c.estimated_reach || 'Calculating...'}</p>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <div className="flex-1 h-2 bg-slate-100 dark:bg-white/10 rounded-full overflow-hidden">
                <div className="h-full bg-maroon-900 rounded-full transition-all" style={{ width: c.status === 'Completed' ? '100%' : '35%' }}></div>
              </div>
              <span className="text-maroon-700 dark:text-maroon-500 text-xs font-black shrink-0">{c.status === 'Completed' ? '100%' : '35%'}</span>
            </div>
          </div>
        ))}
        {campaigns.length === 0 && (
          <div className="px-4 py-16 text-center text-slate-400 dark:text-zinc-700 text-xs font-bold uppercase tracking-widest opacity-40">
            No campaigns currently broadcast in network
          </div>
        )}
      </div>

      {/* Desktop Table Layout */}
      <div className="hidden md:block overflow-x-auto scrollbar-hide">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-slate-200 dark:border-white/5 bg-slate-50/50 dark:bg-transparent">
              <th className="px-8 py-5 text-slate-400 dark:text-[#444] text-[10px] font-black uppercase tracking-[0.2em]">Campaign</th>
              <th className="px-8 py-5 text-slate-400 dark:text-[#444] text-[10px] font-black uppercase tracking-[0.2em]">Platform</th>
              <th className="px-8 py-5 text-slate-400 dark:text-[#444] text-[10px] font-black uppercase tracking-[0.2em]">Status</th>
              <th className="px-8 py-5 text-slate-400 dark:text-[#444] text-[10px] font-black uppercase tracking-[0.2em]">Budget</th>
              <th className="px-8 py-5 text-slate-400 dark:text-[#444] text-[10px] font-black uppercase tracking-[0.2em]">Est. Reach</th>
              <th className="px-8 py-5 text-slate-400 dark:text-[#444] text-[10px] font-black uppercase tracking-[0.2em]">Progress</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-white/5">
            {campaigns.map((c, i) => (
              <tr key={c.id || i} className="group hover:bg-slate-50 dark:hover:bg-white/[0.04] transition-colors">
                <td className="px-8 py-6">
                  <span className="text-slate-900 dark:text-white text-sm font-bold">{c.title || 'Untitled Campaign'}</span>
                </td>
                <td className="px-8 py-6">
                  <span className="text-slate-500 dark:text-[#888] text-xs font-medium uppercase tracking-widest">{c.platform || 'General'}</span>
                </td>
                <td className="px-8 py-6">
                  <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[9px] font-bold uppercase tracking-widest border ${getStatusClasses(c.status)}`}>
                    <span className={`w-1 h-1 rounded-full ${getStatusDotColor(c.status)}`}></span>
                    {c.status || 'Pending'}
                  </div>
                </td>
                <td className="px-8 py-6">
                  <span className="text-slate-900 dark:text-white text-sm font-bold">{c.budget || 'N/A'}</span>
                </td>
                <td className="px-8 py-6">
                  <span className="text-slate-900 dark:text-white text-sm font-bold">{c.estimated_reach || 'Calculating...'}</span>
                </td>
                <td className="px-8 py-6">
                  <div className="flex items-center gap-3">
                    <div className="flex-1 w-24 h-1.5 bg-slate-100 dark:bg-white/10 rounded-full overflow-hidden">
                      <div className="h-full bg-maroon-900" style={{ width: c.status === 'Completed' ? '100%' : '35%' }}></div>
                    </div>
                    <span className="text-maroon-700 dark:text-maroon-500 text-[10px] font-black">{c.status === 'Completed' ? '100%' : '35%'}</span>
                  </div>
                </td>
              </tr>
            ))}
            {campaigns.length === 0 && (
              <tr>
                <td colSpan={6} className="px-8 py-20 text-center text-slate-400 dark:text-zinc-700 text-xs font-bold uppercase tracking-[0.3em] opacity-40">
                  No campaigns currently broadcast in network
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      </div>
    </div>
  );
};
