
import React, { useEffect, useState } from 'react';
import { dbService } from '../services/dbService';

export const ActiveCampaignsTable: React.FC = () => {
  const [campaigns, setCampaigns] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCampaigns = async () => {
      setLoading(true);
      const data = await dbService.getAllCampaigns();
      setCampaigns(data);
      setLoading(false);
    };
    fetchCampaigns();
  }, []);

  if (loading) {
    return (
      <div className="w-full py-20 flex flex-col items-center opacity-40">
        <div className="w-10 h-10 border-4 border-slate-200 dark:border-white/10 border-t-maroon-900 rounded-full animate-spin mb-4"></div>
        <p className="text-[10px] font-black uppercase tracking-widest text-slate-900 dark:text-white">Fetching Live Market Pulse...</p>
      </div>
    );
  }

  return (
    <div className="w-full bg-white dark:bg-[#121417]/70 backdrop-blur-[120px] border border-slate-200 dark:border-white/5 rounded-[2.5rem] overflow-hidden shadow-2xl transition-colors duration-500">
      <div className="p-8 border-b border-slate-200 dark:border-white/5 flex items-center justify-between">
        <h3 className="text-slate-900 dark:text-white text-lg font-bold">Live Network Campaigns</h3>
        <div className="flex items-center gap-3">
           <span className="text-[10px] font-bold text-slate-500 dark:text-zinc-600 uppercase tracking-widest bg-slate-100 dark:bg-white/5 px-3 py-1 rounded-full">{campaigns.length} Total</span>
        </div>
      </div>
      
      <div className="overflow-x-auto scrollbar-hide">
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
                  <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[9px] font-bold uppercase tracking-widest ${
                    c.status === 'Active' ? 'bg-green-500/10 text-green-600 dark:text-green-500 border border-green-500/20' :
                    c.status === 'Completed' ? 'bg-blue-500/10 text-blue-600 dark:text-blue-500 border border-blue-500/20' :
                    'bg-zinc-500/10 text-zinc-600 dark:text-zinc-500 border border-zinc-500/20'
                  }`}>
                    <span className={`w-1 h-1 rounded-full ${
                      c.status === 'Active' ? 'bg-green-500' :
                      c.status === 'Completed' ? 'bg-blue-500' :
                      'bg-zinc-500'
                    }`}></span>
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
  );
};
