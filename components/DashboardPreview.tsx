import React, { useState } from 'react';
import { Logo } from './Logo';

export const DashboardPreview: React.FC = () => {
  const [isExpanded, setIsExpanded] = useState(true);

  return (
    <div className="w-full max-w-6xl mx-auto relative overflow-hidden">
      {/* Collapsible Header */}
      <div 
        className="flex items-center justify-between mb-4 px-4 md:px-0 cursor-pointer group"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-center gap-3">
          <button className="w-6 h-6 flex items-center justify-center rounded-lg bg-slate-100 dark:bg-white/10 text-slate-500 dark:text-zinc-400 transition-transform duration-300 group-hover:bg-slate-200 dark:group-hover:bg-white/20" style={{ transform: isExpanded ? 'rotate(0deg)' : 'rotate(-90deg)' }}>
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>
          <h3 className="text-slate-900 dark:text-white text-base md:text-lg font-bold">Dashboard Preview</h3>
        </div>
        <span className="text-[9px] md:text-[10px] font-bold text-slate-500 dark:text-zinc-600 uppercase tracking-widest bg-slate-100 dark:bg-white/5 px-2.5 md:px-3 py-1 rounded-full">
          {isExpanded ? 'Collapse' : 'Expand'}
        </span>
      </div>

      <div className={`transition-all duration-300 ease-in-out overflow-hidden ${isExpanded ? 'max-h-[2000px] opacity-100' : 'max-h-0 opacity-0'}`}>
      {/* Subtle Dynamic Glow Layer */}
      <div className="absolute inset-0 bg-maroon-900/[0.03] dark:bg-maroon-900/20 blur-[60px] md:blur-[120px] -z-10 rounded-[2rem] md:rounded-[4rem] scale-100 md:scale-110 group-hover:bg-maroon-900/[0.05] dark:group-hover:bg-maroon-900/30 transition-all duration-700"></div>
      
      {/* Mobile "Image" View - Compact */}
      <div className="block md:hidden px-4">
        <div className="relative group overflow-hidden rounded-2xl border border-slate-200 dark:border-white/10 shadow-lg dark:shadow-[0_16px_32px_-8px_rgba(0,0,0,0.6)] bg-white dark:bg-[#0A0B0D]/90 p-4 flex flex-col gap-3 backdrop-blur-[120px] transition-colors duration-500">
          {/* Mock Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Logo iconOnly className="w-5 h-5" />
              <div className="flex flex-col text-left">
                <span className="text-slate-900 dark:text-white text-[9px] font-bold leading-tight">Content Africa</span>
                <span className="text-slate-400 dark:text-[#666] text-[6px] font-black uppercase">Creator OS</span>
              </div>
            </div>
            <div className="size-6 rounded-full bg-maroon-900 flex items-center justify-center text-white">
              <span className="material-symbols-outlined text-xs">add</span>
            </div>
          </div>

          {/* Mock Stats Row */}
          <div className="grid grid-cols-3 gap-2">
            <div className="bg-slate-50 dark:bg-[#121417]/60 p-2 rounded-xl border border-slate-100 dark:border-white/5 text-left">
              <span className="text-slate-900 dark:text-white text-sm font-bold block">1.2M</span>
              <span className="text-slate-400 dark:text-[#444] text-[6px] font-bold uppercase">Reach</span>
            </div>
            <div className="bg-slate-50 dark:bg-[#121417]/60 p-2 rounded-xl border border-slate-100 dark:border-white/5 text-left">
              <span className="text-slate-900 dark:text-white text-sm font-bold block">$4.5k</span>
              <span className="text-slate-400 dark:text-[#444] text-[6px] font-bold uppercase">Earned</span>
            </div>
            <div className="bg-slate-50 dark:bg-[#121417]/60 p-2 rounded-xl border border-slate-100 dark:border-white/5 text-left">
              <span className="text-slate-900 dark:text-white text-sm font-bold block">4.8%</span>
              <span className="text-slate-400 dark:text-[#444] text-[6px] font-bold uppercase">Engage</span>
            </div>
          </div>

          {/* Mini Chart */}
          <div className="bg-slate-50 dark:bg-[#121417]/60 rounded-xl border border-slate-100 dark:border-white/5 p-2 h-12">
            <svg viewBox="0 0 100 30" className="w-full h-full opacity-60">
              <path d="M0,25 Q15,25 25,15 T50,18 T75,8 T100,12" fill="none" stroke="#7e1122" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </div>
        </div>
      </div>

      {/* Desktop View - Full Dashboard */}
      <div className="hidden md:flex w-full rounded-[3rem] overflow-hidden bg-white dark:bg-[#0A0B0D]/80 border border-slate-200 dark:border-white/5 relative shadow-soft-elevation dark:shadow-[0_32px_64px_-16px_rgba(0,0,0,0.8)] flex-row h-[720px] transition-all duration-500 text-left font-sans backdrop-blur-[120px]">
        
        {/* Sidebar */}
        <aside className="w-64 flex flex-col bg-slate-50 dark:bg-[#060709]/60 backdrop-blur-[140px] border-r border-slate-200 dark:border-white/5 h-full shrink-0 z-20 overflow-hidden transition-colors">
          <div className="flex flex-col h-full w-full">
            <div className="p-6">
              <div className="flex items-center gap-3">
                <Logo iconOnly className="w-8 h-8" />
                <div className="flex flex-col">
                  <h1 className="text-slate-900 dark:text-white text-sm font-bold leading-tight tracking-tight">Content Africa</h1>
                  <p className="text-slate-400 dark:text-[#666] text-[8px] uppercase tracking-[0.2em] font-black">CREATOR OS</p>
                </div>
              </div>
            </div>

            <div className="h-[1px] w-full bg-slate-200 dark:bg-white/5 mx-auto w-[85%]"></div>

            <div className="flex-1 px-4 py-8 overflow-y-auto scrollbar-hide flex flex-col gap-10">
              <div className="flex flex-col gap-1 w-full">
                <p className="text-slate-400 dark:text-[#444] text-[9px] font-black uppercase tracking-[0.2em] mb-4 px-3">Main Menu</p>
                <SidebarItem icon="grid_view" label="Dashboard" active />
                <SidebarItem icon="campaign" label="Campaigns" />
                <SidebarItem icon="group" label="Influencers" />
                <SidebarItem icon="leaderboard" label="Analytics" />
              </div>

              <div className="flex flex-col gap-1 w-full">
                <p className="text-slate-400 dark:text-[#444] text-[9px] font-black uppercase tracking-[0.2em] mb-4 px-3">Workspace</p>
                <SidebarItem icon="chat_bubble" label="Messages" badge="3" />
                <SidebarItem icon="payments" label="Payments" />
              </div>
            </div>

            <div className="p-4 mt-auto border-t border-slate-200 dark:border-white/5">
              <div className="bg-slate-100 dark:bg-white/5 rounded-2xl p-3 flex items-center justify-between group hover:bg-slate-200 dark:hover:bg-white/10 transition-all cursor-pointer">
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <img src="https://picsum.photos/seed/amara/100" className="w-9 h-9 rounded-full object-cover border border-slate-200 dark:border-white/10" alt="Amara" />
                    <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 border-2 border-white dark:border-[#060709] rounded-full"></div>
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="text-slate-900 dark:text-white text-[11px] font-bold truncate">Amara Okoro</span>
                    <span className="text-slate-400 dark:text-[#666] text-[9px] truncate">Creator</span>
                  </div>
                </div>
                <span className="material-symbols-outlined text-slate-400 dark:text-[#666] text-lg group-hover:text-slate-900 dark:group-hover:text-white transition-colors shrink-0">logout</span>
              </div>
            </div>
          </div>
        </aside>

        {/* Main Content Area */}
        <main className="flex-1 flex flex-col h-full bg-transparent overflow-y-auto scrollbar-hide">
          <header className="px-8 py-5 flex items-center justify-between sticky top-0 bg-white/70 dark:bg-[#0A0B0D]/40 backdrop-blur-[120px] z-30 border-b border-slate-100 dark:border-white/5">
            <div className="flex-1 max-w-md flex items-center bg-slate-50 dark:bg-[#15171B]/40 border border-slate-200 dark:border-white/5 rounded-xl px-4 py-2.5 backdrop-blur-[80px]">
              <span className="material-symbols-outlined text-slate-400 dark:text-[#444] text-lg">search</span>
              <input 
                type="text" 
                placeholder="Search market..." 
                className="bg-transparent border-none outline-none text-[11px] text-slate-900 dark:text-white ml-3 w-full placeholder:text-slate-400 dark:placeholder:text-[#444]" 
              />
            </div>
            
            <div className="flex items-center gap-6 ml-auto">
              <div className="relative p-1 text-slate-400 dark:text-[#666] hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer">
                <span className="material-symbols-outlined text-xl">notifications</span>
                <div className="absolute top-1 right-1 w-1.5 h-1.5 bg-maroon-600 rounded-full border border-white dark:border-[#0A0B0D]"></div>
              </div>
              <button className="bg-maroon-900 hover:bg-maroon-800 text-white px-5 py-2.5 rounded-xl text-[11px] font-bold flex items-center gap-2 transition-all shadow-lg border border-maroon-700/20">
                <span className="material-symbols-outlined text-sm">add</span>
                Join Campaign
              </button>
            </div>
          </header>

          <div className="p-8 flex flex-col gap-10">
            <div className="flex items-end justify-between">
              <div>
                <h2 className="text-slate-900 dark:text-white text-3xl font-bold mb-2 tracking-tight">Hello, Amara! 👋</h2>
                <p className="text-slate-500 dark:text-[#666] text-xs font-medium">Your creative performance is up 12% this week.</p>
              </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
              <DashboardStatCard label="Total Reach" value="1.2M" trend="+12%" trendUp icon="visibility" />
              <DashboardStatCard label="Collabs" value="4" trend="0%" icon="handshake" />
              <DashboardStatCard label="Payouts" value="$4,500" trend="+5%" trendUp icon="account_balance_wallet" />
              <DashboardStatCard label="Engagement" value="4.8%" trend="-1%" trendUp={false} icon="favorite" />
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
              <div className="xl:col-span-2 bg-slate-50 dark:bg-[#121417]/40 backdrop-blur-[140px] border border-slate-200 dark:border-white/5 rounded-[2.5rem] p-8 flex flex-col relative overflow-hidden group">
                <div className="flex items-center justify-between mb-8">
                  <div>
                    <h3 className="text-slate-900 dark:text-white text-base font-bold">Audience Growth</h3>
                    <p className="text-slate-400 dark:text-[#666] text-[10px] font-medium">Monthly engagement metrics</p>
                  </div>
                  <button className="text-maroon-700 dark:text-maroon-500 text-[10px] font-bold uppercase tracking-widest hover:text-maroon-900 transition-colors flex items-center gap-1.5">
                    View Analytics
                    <span className="material-symbols-outlined text-sm">arrow_forward</span>
                  </button>
                </div>

                <div className="relative h-64 w-full mt-4">
                  <div className="absolute inset-0 flex flex-col justify-between py-1 opacity-10 dark:opacity-20">
                    <div className="border-t border-dashed border-slate-900 dark:border-[#444]"></div>
                    <div className="border-t border-dashed border-slate-900 dark:border-[#444]"></div>
                    <div className="border-t border-dashed border-slate-900 dark:border-[#444]"></div>
                    <div className="border-t border-slate-900 dark:border-[#444]"></div>
                  </div>

                  <svg viewBox="0 0 800 300" className="w-full h-full relative z-10" preserveAspectRatio="none">
                    <defs>
                      <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#7e1122" stopOpacity="0.2" />
                        <stop offset="100%" stopColor="#7e1122" stopOpacity="0" />
                      </linearGradient>
                    </defs>
                    <path 
                      d="M0,230 Q100,230 150,150 T300,180 T450,100 T600,200 T800,120" 
                      fill="url(#chartGradient)"
                    />
                    <path 
                      d="M0,230 Q100,230 150,150 T300,180 T450,100 T600,200 T800,120" 
                      fill="none" 
                      stroke="#7e1122" 
                      strokeWidth="5" 
                      strokeLinecap="round"
                    />
                  </svg>
                </div>
              </div>

              <div className="bg-slate-50 dark:bg-[#121417]/40 backdrop-blur-[140px] border border-slate-200 dark:border-white/5 rounded-[2.5rem] p-8 flex flex-col text-left">
                <h3 className="text-slate-900 dark:text-white text-base font-bold mb-8">Recent Notifications</h3>
                <div className="flex flex-col gap-8">
                  <ActivityItem 
                    icon="mail" 
                    color="bg-maroon-500/10 text-maroon-600" 
                    title={<>New deal from <span className="text-maroon-700 dark:text-maroon-400">Jumia</span></>} 
                    time="2 mins ago" 
                  />
                  <ActivityItem 
                    icon="check_circle" 
                    color="bg-green-500/10 text-green-600" 
                    title={<>Campaign <span className="text-green-700 dark:text-green-400">Summer Fest</span> approved</>} 
                    time="1 hour ago" 
                  />
                  <ActivityItem 
                    icon="payments" 
                    color="bg-slate-500/10 text-slate-600" 
                    title={<>Payment of <span className="text-slate-900 dark:text-slate-400">$1,200</span> released</>} 
                    time="4 hours ago" 
                  />
                </div>
                
                <button className="mt-auto w-full py-4 rounded-xl border border-slate-200 dark:border-white/5 text-slate-500 dark:text-white text-[10px] font-bold hover:bg-slate-100 dark:hover:bg-white/5 transition-colors uppercase tracking-[0.2em]">
                  View Inbox
                </button>
              </div>
            </div>
          </div>
        </main>
      </div>
      </div>
    </div>
  );
};

const SidebarItem = ({ icon, label, active = false, badge }: { icon: string, label: string, active?: boolean, badge?: string }) => (
  <div className={`flex items-center justify-between px-3 py-3 rounded-xl cursor-pointer transition-all group ${active ? 'bg-maroon-900/10 dark:bg-maroon-900/10 text-maroon-900 dark:text-white' : 'text-slate-500 dark:text-[#666] hover:bg-slate-100 dark:hover:bg-white/5 hover:text-slate-900 dark:hover:text-white'}`}>
    <div className="flex items-center gap-3">
      <span className={`material-symbols-outlined text-xl ${active ? 'text-maroon-500' : 'text-slate-400 dark:text-[#666] group-hover:text-slate-900 dark:group-hover:text-white'}`}>{icon}</span>
      <span className={`text-[12px] font-bold ${active ? 'text-maroon-900 dark:text-white' : 'text-slate-500 dark:text-[#666] group-hover:text-slate-900 dark:group-hover:text-white'}`}>{label}</span>
    </div>
    {badge && (
      <span className="bg-maroon-900/10 dark:bg-maroon-950/40 text-maroon-600 dark:text-maroon-500 text-[9px] font-black w-5 h-5 flex items-center justify-center rounded-md border border-maroon-900/10 dark:border-maroon-900/20">{badge}</span>
    )}
  </div>
);

const DashboardStatCard = ({ label, value, trend, trendUp, icon }: { label: string, value: string, trend: string, trendUp?: boolean, icon: string }) => (
  <div className="bg-white dark:bg-[#121417]/40 border border-slate-200 dark:border-white/5 rounded-[1.8rem] p-6 flex flex-col gap-6 text-left relative overflow-hidden group hover:border-maroon-900/20 transition-all cursor-default shadow-sm">
    <div className="flex items-center justify-between">
      <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-white/5 text-slate-400 dark:text-[#666] group-hover:text-maroon-600 dark:group-hover:text-white transition-colors">
        <span className="material-symbols-outlined text-lg">{icon}</span>
      </div>
      <div className={`flex items-center gap-1 text-[10px] font-bold px-2 py-1 rounded-full ${trendUp === undefined ? 'bg-slate-50 text-slate-400' : trendUp ? 'bg-green-500/10 text-green-600' : 'bg-maroon-500/10 text-maroon-600'}`}>
        {trend}
      </div>
    </div>
    <div className="flex flex-col gap-1.5">
      <h3 className="text-slate-900 dark:text-white text-2xl font-black">{value}</h3>
      <p className="text-slate-400 dark:text-[#666] text-[9px] font-black uppercase tracking-[0.2em]">{label}</p>
    </div>
  </div>
);

const ActivityItem = ({ icon, color, title, time }: { icon: string, color: string, title: React.ReactNode, time: string }) => (
  <div className="flex gap-4 group cursor-pointer items-start">
    <div className={`shrink-0 w-10 h-10 rounded-xl flex items-center justify-center ${color} shadow-sm group-hover:scale-105 transition-transform border border-slate-200 dark:border-white/5`}>
      <span className="material-symbols-outlined text-lg">{icon}</span>
    </div>
    <div className="flex flex-col min-w-0">
      <p className="text-slate-700 dark:text-white text-[12px] font-medium leading-relaxed truncate">{title}</p>
      <p className="text-slate-400 dark:text-[#444] text-[9px] font-black uppercase tracking-[0.1em]">{time}</p>
    </div>
  </div>
);
