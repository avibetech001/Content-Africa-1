import React, { useContext, useState, useEffect } from 'react';
import { ThemeContext, DashboardTab } from '../App';

interface NavItemProps {
  icon: string;
  label: string;
  active: boolean;
  onClick: () => void;
  badge?: string;
}

const NavItem: React.FC<NavItemProps> = ({ icon, label, active, onClick, badge }) => (
  <button
    onClick={onClick}
    className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all group relative w-full ${
      active 
        ? 'bg-gradient-to-r from-primary/15 to-transparent text-primary dark:text-white font-bold' 
        : 'text-slate-500 dark:text-text-secondary hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5'
    }`}
  >
    {active && (
      <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-5 bg-primary rounded-r-full"></div>
    )}
    <span className={`material-symbols-outlined transition-colors ${active ? 'text-primary' : 'group-hover:text-primary'}`}>{icon}</span>
    <span className="text-sm font-medium">{label}</span>
    {badge && (
      <span className="ml-auto bg-primary/20 border border-primary/30 text-primary text-[10px] font-bold px-2 py-0.5 rounded-md shadow-[0_0_10px_rgba(158,28,49,0.2)]">
        {badge}
      </span>
    )}
  </button>
);

export const DashboardPage: React.FC = () => {
  const { 
    logout, userName, setUserName, userAvatar, setUserAvatar, userRole, 
    dashboardTab, setDashboardTab, setView, toggleTheme, isDark
  } = useContext(ThemeContext);
  
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [profileData, setProfileData] = useState<any>({
    fullName: userName,
    handle: "@" + userName.toLowerCase(),
    avatarUrl: userAvatar,
    email: "",
    bio: "",
    location: "Nigeria",
    languages: "English",
    specialization: "influencer"
  });

  const isBrand = userRole === 'brand';

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const response = await fetch('/api/my/profile', { credentials: 'include' });
        if (response.ok) {
          const profile = await response.json();
          if (profile) {
            setProfileData({
              fullName: profile.fullName || profile.full_name || "",
              handle: profile.handle || "",
              avatarUrl: profile.avatarUrl || profile.avatar_url || userAvatar,
              email: profile.email || "",
              bio: profile.bio || "",
              location: profile.location || "Nigeria",
              languages: profile.languages || "English",
              specialization: profile.specialization || (isBrand ? "brand" : "influencer")
            });
          }
        }
      } catch (err) {
        console.error('Failed to load profile:', err);
      }
    };
    loadProfile();
  }, [userName, userAvatar, isBrand]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const response = await fetch('/api/profiles', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: profileData.fullName,
          handle: profileData.handle,
          avatarUrl: profileData.avatarUrl,
          email: profileData.email,
          bio: profileData.bio,
          location: profileData.location,
          languages: profileData.languages,
          specialization: profileData.specialization,
          role: userRole
        })
      });
      
      if (!response.ok) {
        throw new Error('Failed to save profile');
      }
      
      setUserName(profileData.fullName.split(' ')[0]);
      setUserAvatar(profileData.avatarUrl);
      setDashboardTab('dashboard');
    } catch (err: any) {
      console.error('Save failed:', err);
      alert('Failed to save profile: ' + (err.message || 'Unknown error'));
    } finally {
      setSaving(false);
    }
  };

  const renderContent = () => {
    if (dashboardTab === 'settings') {
      return (
        <div className="bg-white dark:bg-[#1E1E1E] rounded-xl border border-slate-200 dark:border-[#333] p-8 text-left max-w-4xl mx-auto space-y-10 shadow-lg animate-fade-in transition-colors">
           <div className="flex items-center gap-6 mb-12">
             <img src={profileData.avatarUrl} className="size-24 rounded-2xl object-cover border border-slate-200 dark:border-[#333] shadow-xl" alt="Avatar" />
             <div className="flex-1">
               <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-1">{profileData.fullName}</h2>
               <p className="text-primary text-xs font-bold uppercase tracking-widest">{profileData.handle}</p>
             </div>
             <button onClick={() => setView('profile')} className="bg-slate-900 dark:bg-white text-white dark:text-black px-6 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest hover:opacity-90 transition-all">Preview Profile</button>
           </div>

           <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
             <AdminInput label="Full Name" value={profileData.fullName} onChange={(v:string) => setProfileData({...profileData, fullName: v})} />
             <AdminInput label="Handle" value={profileData.handle} onChange={(v:string) => setProfileData({...profileData, handle: v})} />
             <AdminInput label="Avatar URL" value={profileData.avatarUrl} onChange={(v:string) => setProfileData({...profileData, avatarUrl: v})} />
             <AdminInput label="Email" value={profileData.email} onChange={(v:string) => setProfileData({...profileData, email: v})} />
           </div>

           <div className="pt-8 border-t border-slate-200 dark:border-[#333] flex justify-end">
             <button onClick={handleSave} disabled={saving} className="bg-primary text-white px-10 py-3 rounded-lg font-bold uppercase tracking-widest text-[11px] hover:bg-primary-hover transition-colors disabled:opacity-50">
               {saving ? 'Saving...' : 'Sync Profile'}
             </button>
           </div>
        </div>
      );
    }

    if (isBrand) {
      return (
        <div className="space-y-8 animate-fade-in text-left">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 relative">
            <div>
              <h2 className="text-3xl lg:text-4xl font-bold tracking-tight text-slate-900 dark:text-white mb-2">Hello, Brand Manager! <span className="text-2xl">✨</span></h2>
              <p className="text-slate-500 dark:text-text-secondary text-base font-light">Your influencer marketing overview for this month.</p>
            </div>
            <div className="flex gap-2">
              <button className="bg-white dark:bg-surface-card hover:bg-slate-50 dark:hover:bg-white/5 text-slate-500 dark:text-text-secondary hover:text-slate-900 dark:hover:text-white text-xs font-medium px-4 py-2 rounded-full border border-slate-200 dark:border-white/5 transition-colors flex items-center gap-2 shadow-sm">
                <span>This Quarter</span>
                <span className="material-symbols-outlined text-[16px]">expand_more</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <StatCard label="Total Influencers Engaged" value="124" trend="+8" trendUp icon="groups" color="primary" />
            <StatCard label="Active Campaigns" value="12" icon="campaign" color="orange" />
            <StatCard label="Remaining Budget" value="$24,850" icon="account_balance_wallet" color="purple" />
            <StatCard label="Overall ROI" value="3.4x" trend="14%" trendUp icon="monitoring" color="rose" />
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            <div className="xl:col-span-2 glass-card rounded-2xl p-8 flex flex-col bg-white dark:bg-surface-card/40 shadow-sm transition-colors">
              <div className="flex justify-between items-center mb-8">
                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight">Campaign Performance</h3>
                  <p className="text-slate-500 dark:text-text-secondary text-sm mt-1">Cross-campaign engagement tracking</p>
                </div>
                <div className="flex gap-4 items-center">
                  <div className="flex items-center gap-2">
                    <span className="size-2.5 rounded-full bg-primary"></span>
                    <span className="text-xs text-slate-500 dark:text-text-secondary font-medium">Engagement</span>
                  </div>
                  <button className="text-primary hover:text-primary-hover text-sm font-bold flex items-center gap-1 transition-colors">
                    Detailed Report <span className="material-symbols-outlined text-sm">arrow_forward</span>
                  </button>
                </div>
              </div>
              <div className="flex-1 flex flex-col justify-end min-h-[280px] relative">
                <div className="absolute inset-0 flex flex-col justify-between pointer-events-none pb-8">
                  {[1, 2, 3, 4].map(i => <div key={i} className="w-full h-px bg-slate-200 dark:bg-white/5 border-t border-dashed border-slate-200 dark:border-white/10"></div>)}
                </div>
                <div className="w-full h-full relative z-10 pl-2">
                  <svg className="w-full h-full overflow-visible" fill="none" preserveAspectRatio="none" viewBox="0 0 478 150">
                    <defs>
                      <linearGradient id="chartGradientBrand" x1="0" x2="0" y1="0" y2="1">
                        <stop stopColor="#9e1c31" stopOpacity="0.4"></stop>
                        <stop offset="1" stopColor="#9e1c31" stopOpacity="0"></stop>
                      </linearGradient>
                    </defs>
                    <path d="M0 120 C40 120 60 40 100 40 C140 40 160 90 200 90 C240 90 260 20 300 20 C340 20 360 70 400 70 C440 70 460 30 478 30 V150 H0 Z" fill="url(#chartGradientBrand)"></path>
                    <path d="M0 120 C40 120 60 40 100 40 C140 40 160 90 200 90 C240 90 260 20 300 20 C340 20 360 70 400 70 C440 70 460 30 478 30" stroke="#9e1c31" strokeWidth="3" strokeLinecap="round"></path>
                  </svg>
                </div>
                <div className="flex justify-between mt-6 text-[10px] font-bold text-slate-400 dark:text-text-secondary uppercase tracking-widest px-2">
                  <span>Week 1</span><span>Week 2</span><span>Week 3</span><span>Week 4</span>
                </div>
              </div>
            </div>

            <div className="xl:col-span-1 glass-card rounded-2xl p-6 flex flex-col bg-white dark:bg-surface-card/40 shadow-sm transition-colors">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-6 tracking-tight flex items-center gap-2">
                Recent Proposals <span className="w-2 h-2 rounded-full bg-primary animate-pulse"></span>
              </h3>
              <div className="space-y-5 flex-1 overflow-y-auto pr-2 custom-scrollbar">
                <div className="flex flex-col items-center justify-center py-8 text-center">
                  <span className="material-symbols-outlined text-4xl text-slate-300 dark:text-zinc-700 mb-3">inbox</span>
                  <p className="text-slate-500 dark:text-zinc-500 text-sm font-medium">No proposals yet</p>
                  <p className="text-slate-400 dark:text-zinc-600 text-xs mt-1">Proposals from creators will appear here</p>
                </div>
              </div>
              <button className="w-full mt-6 py-3 border border-slate-200 dark:border-white/10 rounded-xl text-sm font-bold text-slate-700 dark:text-white hover:bg-slate-50 dark:hover:bg-white/5 transition active:scale-[0.98]">
                Review All Proposals
              </button>
            </div>
          </div>

          <div className="glass-card rounded-2xl overflow-hidden bg-white dark:bg-surface-card/40 shadow-sm transition-colors">
            <div className="p-6 border-b border-slate-200 dark:border-white/5 flex flex-wrap gap-4 justify-between items-center text-left">
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight">Active Campaigns</h3>
                <p className="text-xs text-slate-500 dark:text-text-secondary mt-0.5">Manage your ongoing brand collaborations</p>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="text-slate-500 dark:text-text-secondary text-[11px] uppercase tracking-wider border-b border-slate-100 dark:border-white/5 bg-slate-50 dark:bg-white/[0.01]">
                    <th className="px-8 py-4 font-bold">Campaign</th>
                    <th className="px-6 py-4 font-bold">Partners</th>
                    <th className="px-6 py-4 font-bold">Status</th>
                    <th className="px-6 py-4 font-bold">ROI Tracker</th>
                    <th className="px-8 py-4 font-bold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-white/5 text-sm">
                  <tr className="group">
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-4">
                        <div className="bg-purple-500/10 text-purple-600 dark:text-purple-400 rounded-xl p-2.5 border border-purple-500/20"><span className="material-symbols-outlined">shopping_bag</span></div>
                        <div>
                          <p className="text-slate-900 dark:text-white font-bold text-sm group-hover:text-primary transition-colors">Tech Week Nigeria</p>
                          <p className="text-slate-500 dark:text-text-secondary text-xs mt-0.5">Jan 12 - Feb 20</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      <div className="flex -space-x-3">
                        <div className="size-8 rounded-full ring-2 ring-white dark:ring-[#161B21] bg-cover bg-center" style={{backgroundImage: `url('https://picsum.photos/seed/c1/100')`}}></div>
                        <div className="size-8 rounded-full ring-2 ring-white dark:ring-[#161B21] bg-cover bg-center" style={{backgroundImage: `url('https://picsum.photos/seed/c2/100')`}}></div>
                        <div className="size-8 rounded-full ring-2 ring-white dark:ring-[#161B21] bg-slate-100 dark:bg-surface-dark flex items-center justify-center text-[10px] font-bold text-slate-900 dark:text-white border border-slate-200 dark:border-white/10">+4</div>
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-primary/10 text-primary border border-primary/20">
                        <span className="size-1.5 rounded-full bg-primary animate-pulse"></span> Live
                      </span>
                    </td>
                    <td className="px-6 py-5 min-w-[180px]">
                      <div className="w-full bg-slate-100 dark:bg-surface-dark border border-slate-200 dark:border-white/5 rounded-full h-2 overflow-hidden">
                        <div className="bg-gradient-to-r from-primary to-rose-600 h-2 rounded-full" style={{width: '78%'}}></div>
                      </div>
                      <p className="text-slate-500 dark:text-text-secondary text-[10px] mt-1.5 font-bold text-right w-full">2.8x ROI</p>
                    </td>
                    <td className="px-8 py-5 text-right"><button className="text-slate-700 dark:text-white font-bold text-xs border border-slate-200 dark:border-white/10 hover:bg-primary hover:border-primary hover:text-white rounded-full px-5 py-2.5 transition-all">Analytics</button></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
          
          <div className="text-left mt-10">
            <div className="flex justify-between items-end mb-6">
              <h3 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">Discover Creators</h3>
              <a className="text-primary hover:text-slate-900 dark:hover:text-white text-sm font-bold flex items-center gap-1 transition-all group" href="#" onClick={(e) => { e.preventDefault(); setView('discovery'); }}>
                Influencer Search <span className="material-symbols-outlined text-sm transform group-hover:translate-x-1 transition-transform">arrow_forward</span>
              </a>
            </div>
            <div className="bg-white dark:bg-surface-card/40 rounded-2xl p-8 border border-slate-200/50 dark:border-white/5 text-center">
              <span className="material-symbols-outlined text-5xl text-slate-300 dark:text-zinc-700 mb-4 block">person_search</span>
              <h4 className="text-lg font-bold text-slate-700 dark:text-white mb-2">Find Your Perfect Creators</h4>
              <p className="text-slate-500 dark:text-zinc-500 text-sm mb-6 max-w-md mx-auto">Browse our network of verified African creators to find the perfect match for your brand campaigns.</p>
              <button 
                onClick={() => setView('discovery')} 
                className="bg-primary text-white px-6 py-3 rounded-full font-bold text-sm hover:bg-primary-hover transition-all"
              >
                Explore Creators
              </button>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="space-y-8 animate-fade-in text-left">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 relative">
          <div className="relative">
            <div className="absolute -left-20 -top-20 w-64 h-64 bg-primary/10 rounded-full blur-[80px] -z-10"></div>
            <h2 className="text-3xl lg:text-4xl font-bold tracking-tight text-slate-900 dark:text-white mb-2">Hello, {userName}! <span className="text-2xl animate-pulse">👋</span></h2>
            <p className="text-slate-500 dark:text-text-secondary text-base font-light">Here’s what’s happening in your network today.</p>
          </div>
          <div className="flex gap-2">
            <button className="bg-white dark:bg-surface-card hover:bg-slate-50 dark:hover:bg-white/5 text-slate-500 dark:text-text-secondary hover:text-slate-900 dark:hover:text-white text-xs font-medium px-4 py-2 rounded-full border border-slate-200 dark:border-white/5 transition-colors flex items-center gap-2 shadow-sm">
              <span>Last 30 Days</span>
              <span className="material-symbols-outlined text-[16px]">expand_more</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <StatCard label="Total Reach" value="1.2M" trend="12%" trendUp icon="visibility" color="primary" />
          <StatCard label="Active Collabs" value="4" trend="0%" icon="handshake" color="orange" />
          <StatCard label="Budget Spent" value="$4,500" trend="5%" trendUp icon="account_balance_wallet" color="purple" />
          <StatCard label="Engagement Rate" value="4.8%" trend="1%" trendUp={false} icon="favorite" color="rose" />
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <div className="xl:col-span-2 glass-card rounded-2xl p-8 flex flex-col bg-white dark:bg-surface-card/40 shadow-sm transition-colors">
            <div className="flex justify-between items-center mb-8">
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight">Campaign Performance</h3>
                <p className="text-slate-500 dark:text-text-secondary text-sm mt-1">Engagement trends over time</p>
              </div>
              <button className="text-primary hover:text-primary-hover text-sm font-bold flex items-center gap-1 transition-colors">
                View Report <span className="material-symbols-outlined text-sm">arrow_forward</span>
              </button>
            </div>
            <div className="flex-1 flex flex-col justify-end min-h-[280px] relative">
              <div className="absolute inset-0 flex flex-col justify-between pointer-events-none pb-8">
                {[1, 2, 3, 4].map(i => <div key={i} className="w-full h-px bg-slate-200 dark:bg-white/5 border-t border-dashed border-slate-200 dark:border-white/10"></div>)}
              </div>
              <div className="w-full h-full relative z-10 pl-2 mt-4">
                <svg className="w-full h-full overflow-visible" fill="none" preserveAspectRatio="none" viewBox="0 0 478 150">
                  <defs>
                    <linearGradient id="chartGradientCreator" x1="0" x2="0" y1="0" y2="1">
                      <stop stopColor="#9e1c31" stopOpacity="0.4"></stop>
                      <stop offset="1" stopColor="#9e1c31" stopOpacity="0"></stop>
                    </linearGradient>
                  </defs>
                  <path d="M0 109 C18 109 18 21 36 21 C54 21 54 41 72 41 C90 41 90 93 108 93 C127 93 127 33 145 33 C163 33 163 101 181 101 C199 101 199 61 217 61 C236 61 236 45 254 45 C272 45 272 121 290 121 C308 121 308 149 326 149 C344 149 344 1 363 1 C381 1 381 81 399 81 C417 81 417 129 435 129 C453 129 453 25 472 25 V150 H0 Z" fill="url(#chartGradientCreator)"></path>
                  <path d="M0 109 C18 109 18 21 36 21 C54 21 54 41 72 41 C90 41 90 93 108 93 C127 93 127 33 145 33 C163 33 163 101 181 101 C199 101 199 61 217 61 C236 61 236 45 254 45 C272 45 272 121 290 121 C308 121 308 149 326 149 C344 149 344 1 363 1 C381 1 381 81 399 81 C417 81 417 129 435 129 C453 129 453 25 472 25" stroke="#9e1c31" strokeWidth="3" strokeLinecap="round"></path>
                </svg>
              </div>
              <div className="flex justify-between mt-6 text-xs font-semibold text-slate-400 dark:text-text-secondary uppercase tracking-widest px-2">
                <span>Week 1</span><span>Week 2</span><span>Week 3</span><span>Week 4</span>
              </div>
            </div>
          </div>
          <div className="xl:col-span-1 glass-card rounded-2xl p-6 flex flex-col bg-white dark:bg-surface-card/40 shadow-sm transition-colors">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-6 tracking-tight flex items-center gap-2">
              Recent Activity <span className="w-1.5 h-1.5 rounded-full bg-primary animate-ping"></span>
            </h3>
            <div className="space-y-6 flex-1 overflow-y-auto pr-2 custom-scrollbar">
              <div className="flex flex-col items-center justify-center py-6 text-center">
                <span className="material-symbols-outlined text-3xl text-slate-300 dark:text-zinc-700 mb-2">history</span>
                <p className="text-slate-500 dark:text-zinc-500 text-sm">No recent activity</p>
                <p className="text-slate-400 dark:text-zinc-600 text-xs mt-1">Your activity will appear here</p>
              </div>
            </div>
            <button className="w-full mt-6 py-3 border border-slate-200 dark:border-white/10 rounded-xl text-sm font-bold text-slate-700 dark:text-white hover:bg-slate-50 dark:hover:bg-white/5 transition active:scale-[0.98]">
              View All Activity
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="flex h-screen w-full overflow-hidden bg-slate-50 dark:bg-[#0B0F13] font-sans text-slate-900 dark:text-white transition-colors duration-500">
      {/* Sidebar Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        ></div>
      )}

      {/* Sidebar */}
      <aside className={`
        fixed inset-y-0 left-0 w-72 bg-white dark:bg-[#0B0F13] border-r border-slate-200 dark:border-border-subtle 
        flex flex-col flex-shrink-0 z-50 transition-transform duration-300 transform 
        lg:relative lg:translate-x-0 ${isSidebarOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'}
      `}>
        <div className="h-24 px-8 flex items-center justify-between border-b border-slate-100 dark:border-border-subtle/50 shrink-0">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => setView('landing')}>
            <div className="relative flex items-center justify-center size-10 rounded-xl bg-gradient-to-br from-primary to-[#5a0c1a] shadow-[0_0_20px_rgba(158,28,49,0.3)]">
              <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5.14v14.72a1 1 0 001.5.87l12-7.36a1 1 0 000-1.74l-12-7.36a1 1 0 00-1.5.87z"></path></svg>
            </div>
            <div className="flex flex-col text-left">
              <h1 className="text-slate-900 dark:text-white text-lg font-bold tracking-tight leading-none mb-1">Content Africa</h1>
              <p className="text-slate-400 dark:text-text-secondary text-[11px] font-medium tracking-wide uppercase opacity-70">{isBrand ? 'Brand Portal' : 'Creator OS'}</p>
            </div>
          </div>
          <button onClick={() => setIsSidebarOpen(false)} className="lg:hidden text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors">
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-4 py-8 flex flex-col gap-1.5 scrollbar-hide">
          <p className="px-4 text-[10px] font-semibold text-slate-400 dark:text-gray-500 uppercase tracking-wider mb-2">Main Menu</p>
          <NavItem icon="dashboard" label="Dashboard" active={dashboardTab === 'dashboard'} onClick={() => { setDashboardTab('dashboard'); setIsSidebarOpen(false); }} />
          {isBrand ? (
            <>
              <NavItem icon="person_search" label="Influencer Search" active={dashboardTab === 'analytics'} onClick={() => { setDashboardTab('analytics'); setIsSidebarOpen(false); }} />
              <NavItem icon="assignment" label="Campaign Management" active={dashboardTab === 'campaigns'} onClick={() => { setDashboardTab('campaigns'); setIsSidebarOpen(false); }} />
            </>
          ) : (
            <>
              <NavItem icon="bar_chart" label="Analytics" active={dashboardTab === 'analytics'} onClick={() => { setDashboardTab('analytics'); setIsSidebarOpen(false); }} />
              <NavItem icon="campaign" label="Campaigns" active={dashboardTab === 'campaigns'} onClick={() => { setDashboardTab('campaigns'); setIsSidebarOpen(false); }} />
            </>
          )}
          <NavItem icon="chat" label="Messages" active={dashboardTab === 'messages'} onClick={() => { setDashboardTab('messages'); setIsSidebarOpen(false); }} badge={isBrand ? "8" : "3"} />
          
          <p className="px-4 text-[10px] font-semibold text-slate-400 dark:text-gray-500 uppercase tracking-wider mb-2 mt-6">{isBrand ? 'Finances' : 'Monetization'}</p>
          {isBrand ? (
            <>
              <NavItem icon="account_balance_wallet" label="Budget" active={false} onClick={() => {}} />
              <NavItem icon="payments" label="Payments" active={false} onClick={() => {}} />
              <NavItem icon="description" label="Invoices" active={false} onClick={() => {}} />
            </>
          ) : (
            <>
              <NavItem icon="handshake" label="UGC & Brand Deals" active={dashboardTab === 'payments'} onClick={() => { setDashboardTab('payments'); setIsSidebarOpen(false); }} />
              <NavItem icon="menu_book" label="Courses" active={false} onClick={() => {}} />
              <NavItem icon="payments" label="Earnings" active={false} onClick={() => {}} />
            </>
          )}

          <p className="px-4 text-[10px] font-semibold text-slate-400 dark:text-gray-500 uppercase tracking-wider mb-2 mt-6">Account</p>
          <NavItem icon="settings" label="Settings" active={dashboardTab === 'settings'} onClick={() => { setDashboardTab('settings'); setIsSidebarOpen(false); }} />
          <NavItem icon="home" label="Return Home" active={false} onClick={() => setView('landing')} />
        </div>
        <div className="p-4 border-t border-slate-100 dark:border-border-subtle/50">
          <div className="flex items-center gap-3 p-3 rounded-2xl bg-slate-50 dark:bg-gradient-to-r dark:from-surface-card dark:to-transparent border border-slate-100 dark:border-white/5 hover:border-slate-300 dark:hover:border-white/10 transition-colors group cursor-pointer">
            <div className="relative">
              <img src={userAvatar} className="rounded-full size-10 ring-2 ring-primary/20 object-cover" alt="Profile" />
              <div className="absolute bottom-0 right-0 size-2.5 bg-green-500 rounded-full border-2 border-white dark:border-[#161B21]"></div>
            </div>
            <div className="flex flex-col overflow-hidden text-left">
              <p className="text-slate-900 dark:text-white text-sm font-bold truncate group-hover:text-primary transition-colors">{userName}</p>
              <p className="text-slate-500 dark:text-text-secondary text-[10px] uppercase font-bold tracking-tight">{isBrand ? 'Brand Manager' : 'Marketing Director'}</p>
            </div>
            <button onClick={logout} className="ml-auto text-slate-400 dark:text-text-secondary hover:text-slate-900 dark:hover:text-white transition-colors"><span className="material-symbols-outlined text-[20px]">logout</span></button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-full relative overflow-hidden bg-slate-50 dark:bg-background-dark transition-colors duration-500">
        <header className="h-24 flex items-center justify-between px-6 lg:px-10 z-10 shrink-0 border-b border-slate-200/50 dark:border-none">
          <button 
            onClick={() => setIsSidebarOpen(true)}
            className="lg:hidden p-2 text-slate-700 dark:text-white mr-4 rounded-lg bg-white dark:bg-surface-card border border-slate-200 dark:border-white/10 shadow-sm"
          >
            <span className="material-symbols-outlined">menu</span>
          </button>
          <div className="hidden md:flex flex-1 max-w-lg h-12">
            <div className="glass-search-input flex w-full items-center rounded-full px-5 h-full relative overflow-hidden group">
              <span className="material-symbols-outlined text-slate-400 dark:text-text-secondary/60 relative z-10 text-[20px]">search</span>
              <input className="bg-transparent border-none text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-text-secondary/50 focus:ring-0 w-full ml-3 text-sm relative z-10 font-medium tracking-wide" placeholder={isBrand ? "Find creators, manage campaigns..." : "Search influencers, campaigns, or tags..."} type="text"/>
            </div>
          </div>
          <div className="flex items-center gap-4 ml-auto">
            <button 
              onClick={toggleTheme}
              className="p-3 rounded-full text-slate-500 dark:text-text-secondary hover:text-slate-900 dark:hover:text-white transition hover:bg-slate-100 dark:hover:bg-white/5 border border-slate-200 dark:border-transparent"
            >
              <span className="material-symbols-outlined text-[22px]">{isDark ? 'light_mode' : 'dark_mode'}</span>
            </button>
            <button className="relative p-3 rounded-full text-slate-500 dark:text-text-secondary hover:text-slate-900 dark:hover:text-white transition hover:bg-slate-100 dark:hover:bg-white/5 border border-slate-200 dark:border-transparent">
              <span className="material-symbols-outlined text-[22px]">notifications</span>
              <span className="absolute top-3 right-3 w-2 h-2 bg-primary rounded-full shadow-[0_0_8px_rgba(158,28,49,0.8)]"></span>
            </button>
            <button onClick={() => setDashboardTab('dashboard')} className="flex items-center gap-2 bg-primary text-white pl-4 pr-5 py-2.5 rounded-full text-sm font-semibold hover:bg-primary-hover transition-all shadow-[0_4px_20px_rgba(158,28,49,0.4)] hover:shadow-[0_6px_25px_rgba(158,28,49,0.5)] transform hover:-translate-y-0.5 active:translate-y-0">
              <span className="material-symbols-outlined text-[20px]">add</span>
              <span className="hidden sm:inline">{isBrand ? 'Create Campaign' : 'New Campaign'}</span>
            </button>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-6 lg:p-10 scroll-smooth pb-20">
          <div className="max-w-7xl mx-auto">{renderContent()}</div>
        </div>
      </main>
    </div>
  );
};

const StatCard = ({ label, value, trend, trendUp, icon, color = 'primary' }: any) => {
  const iconColors: any = {
    primary: 'text-primary',
    orange: 'text-orange-600 dark:text-orange-500',
    purple: 'text-purple-600 dark:text-purple-500',
    rose: 'text-rose-600 dark:text-rose-500'
  };
  return (
    <div className="glass-card p-6 rounded-2xl relative overflow-hidden group hover:bg-slate-50 dark:hover:bg-white/[0.02] transition-colors text-left bg-white dark:bg-surface-card/40 shadow-sm border border-slate-200 dark:border-white/5">
      <div className="absolute top-0 right-0 p-4 opacity-5 dark:opacity-10 group-hover:opacity-20 transition-opacity">
        <span className={`material-symbols-outlined text-6xl ${iconColors[color]}`}>{icon}</span>
      </div>
      <div className="flex justify-between items-start mb-6 relative z-10">
        <div className={`bg-slate-100 dark:bg-surface-dark border border-slate-200 dark:border-white/10 p-2.5 rounded-xl text-slate-500 dark:text-text-secondary group-hover:${iconColors[color]} transition-colors shadow-sm`}>
          <span className="material-symbols-outlined text-[20px]">{icon}</span>
        </div>
        {trend && (
          <span className={`${trendUp === undefined ? 'text-slate-400' : trendUp ? 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/20' : 'text-rose-600 dark:text-rose-400 bg-rose-500/10 border-rose-500/20'} text-xs font-bold border px-2.5 py-1 rounded-full flex items-center gap-1 shadow-sm`}>
            {trendUp !== undefined && <span className="material-symbols-outlined text-[14px]">{trendUp ? 'trending_up' : 'trending_down'}</span>} {trend}
          </span>
        )}
      </div>
      <div className="relative z-10">
        <h3 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight mb-1">{value}</h3>
        <p className="text-slate-500 dark:text-text-secondary text-sm font-medium">{label}</p>
      </div>
      <div className="absolute -bottom-10 -right-10 w-32 h-32 bg-primary/10 dark:bg-primary/20 rounded-full blur-[50px] opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
    </div>
  );
};

const ProposalItem = ({ name, bid, campaign, time, seed }: any) => (
  <div className="flex gap-4 items-center group p-3 hover:bg-slate-50 dark:hover:bg-white/5 rounded-xl border border-transparent hover:border-slate-200 dark:hover:border-white/10 transition-all cursor-pointer">
    <img src={`https://picsum.photos/seed/${seed}/100`} className="size-10 rounded-full border border-slate-200 dark:border-white/10 shrink-0 object-cover" alt={name} />
    <div className="overflow-hidden">
      <p className="text-sm text-slate-900 dark:text-white font-bold leading-snug truncate">{name} <span className="text-primary font-medium text-xs ml-1">{bid} bid</span></p>
      <p className="text-[11px] text-slate-500 dark:text-text-secondary mt-0.5 truncate font-medium">{campaign}</p>
    </div>
    <span className="ml-auto text-[10px] text-slate-400 dark:text-text-secondary shrink-0">{time}</span>
  </div>
);

const ActivityItem = ({ icon, title, time, color }: any) => (
  <div className="flex gap-4 items-start group cursor-pointer">
    <div className={`bg-slate-100 dark:bg-surface-dark border border-slate-200 dark:border-white/10 p-2.5 rounded-xl ${color} shrink-0 shadow-sm group-hover:border-slate-300 dark:group-hover:border-white/20 transition-colors`}>
      <span className="material-symbols-outlined text-sm">{icon}</span>
    </div>
    <div className="text-left">
      <p className="text-sm text-slate-900 dark:text-white font-medium leading-snug">{title}</p>
      <p className="text-xs text-slate-400 dark:text-text-secondary mt-1.5 font-medium">{time}</p>
    </div>
  </div>
);

const RecommendationCard = ({ name, loc, score, tags, seed }: any) => (
  <div className="glass-card rounded-2xl p-6 hover:border-primary/40 transition-all group flex flex-col items-center text-center relative cursor-pointer bg-white dark:bg-surface-card/40 border border-slate-200 dark:border-white/5 shadow-sm">
    <div className="relative mb-4">
      <img src={`https://picsum.photos/seed/${seed}/200`} className="size-20 rounded-full border-2 border-white dark:border-surface-card shadow-lg ring-2 ring-transparent group-hover:ring-primary/50 transition-all object-cover" alt={name} />
      <div className="absolute bottom-0 right-0 bg-primary text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full border border-white dark:border-surface-card shadow-md">{score}</div>
    </div>
    <h4 className="text-slate-900 dark:text-white font-bold text-lg">{name}</h4>
    <p className="text-slate-400 dark:text-text-secondary text-xs mb-4 flex items-center gap-1">
      <span className="material-symbols-outlined text-[12px]">location_on</span> {loc}
    </p>
    <div className="flex gap-2 mb-6 justify-center flex-wrap">
      {tags.map((tag: string) => (
        <span key={tag} className="text-[9px] bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-500 dark:text-text-secondary px-2.5 py-1 rounded-full uppercase tracking-wider font-bold">{tag}</span>
      ))}
    </div>
    <button className="w-full py-2.5 bg-slate-900 dark:bg-white/5 hover:bg-primary text-white dark:text-slate-900 dark:hover:text-white text-xs font-bold rounded-xl transition-all shadow-sm">
      View Profile
    </button>
  </div>
);

const AdminInput = ({ label, value, onChange }: any) => (
  <label className="block space-y-2">
    <span className="text-[10px] font-black uppercase text-slate-500 dark:text-zinc-500 tracking-widest ml-4">{label}</span>
    <input 
      type="text" 
      value={value} 
      onChange={(e) => onChange(e.target.value)} 
      className="w-full bg-slate-50 dark:bg-[#121212] border border-slate-200 dark:border-[#333] rounded-xl p-4 text-slate-900 dark:text-white text-sm focus:border-primary outline-none transition-all placeholder-slate-300 dark:placeholder-zinc-800 shadow-sm"
    />
  </label>
);