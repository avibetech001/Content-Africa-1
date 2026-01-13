
import React, { useContext, useState, useEffect, useMemo } from 'react';
import { ThemeContext } from '../App';
import { dbService } from '../services/dbService';

interface AdminSidebarItemProps {
  icon: string;
  label: string;
  active: boolean;
  onClick: () => void;
  badge?: string;
}

const AdminSidebarItem: React.FC<AdminSidebarItemProps> = ({ icon, label, active, onClick, badge }) => (
  <button
    onClick={onClick}
    className={`flex items-center gap-3 px-3 py-2.5 rounded-lg w-full transition-colors group ${
      active 
        ? 'bg-maroon-900/10 text-maroon-500 border border-maroon-900/20' 
        : 'text-zinc-500 hover:bg-white/5 hover:text-white'
    }`}
  >
    <span className={`material-symbols-outlined text-[20px] ${active ? 'fill-1' : ''}`}>{icon}</span>
    <span className="text-sm font-medium flex-1 text-left">{label}</span>
    {badge && (
      <span className="bg-maroon-900 text-white text-[10px] font-bold px-1.5 py-0.5 rounded min-w-[20px] text-center">
        {badge}
      </span>
    )}
  </button>
);

export const AdminDashboard: React.FC = () => {
  const { branding, updateBranding, siteContent, updateSiteContent, setView, logout, userName } = useContext(ThemeContext);
  const [activeTab, setTab] = useState('dashboard');
  
  const [allUsers, setAllUsers] = useState<any[]>([]);
  const [allCampaigns, setAllCampaigns] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      const [users, campaigns] = await Promise.all([
        dbService.getAllProfiles(),
        dbService.getAllCampaigns()
      ]);
      setAllUsers(users || []);
      setAllCampaigns(campaigns || []);
    } catch (err) {
      console.error("Admin Dashboard Fetch failed:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const financials = useMemo(() => {
    const total = allCampaigns.reduce((acc, c) => {
      const budget = parseFloat(c.budget?.replace(/[^0-9.]/g, '') || '0');
      return acc + budget;
    }, 0);
    return { gross: total, payouts: total * 0.8, commission: total * 0.2 };
  }, [allCampaigns]);

  const handleVerifyUser = async (userId: string, currentOnboarded: boolean) => {
    await dbService.verifyUser(userId, !currentOnboarded);
    fetchAdminData();
  };

  const handleCampaignAction = async (campaignId: string, status: string) => {
    await dbService.updateCampaignStatus(campaignId, status);
    fetchAdminData();
  };

  const renderContent = () => {
    if (loading) {
      return (
        <div className="flex flex-col items-center justify-center py-40 opacity-20">
          <div className="w-12 h-12 border-4 border-white/20 border-t-maroon-900 rounded-full animate-spin mb-4"></div>
          <p className="font-black uppercase tracking-widest text-xs text-white">Syncing Global Console...</p>
        </div>
      );
    }

    switch (activeTab) {
      case 'dashboard':
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard label="Total Users" value={allUsers.length.toLocaleString()} trend="+5.2%" trendUp icon="group" />
              <StatCard label="Active Campaigns" value={allCampaigns.length.toLocaleString()} trend="+12.1%" trendUp icon="campaign" />
              <StatCard label="Pending Payments" value="$12,200" trend="8 pending" warning icon="payments" />
              <StatCard label="System Health" value="98%" trend="Stable" icon="dns" />
            </div>

            <div className="bg-[#1E1E1E] rounded-xl border border-[#333] shadow-sm overflow-hidden">
               <div className="p-6 border-b border-[#333] flex items-center justify-between">
                 <div className="flex items-center gap-3">
                   <div className="bg-maroon-900/20 p-2 rounded-lg"><span className="material-symbols-outlined text-maroon-500 text-[24px]">tune</span></div>
                   <div className="text-left">
                     <h3 className="text-lg font-semibold text-white">Front-End Customization</h3>
                     <p className="text-sm text-zinc-500">Manage site branding and content</p>
                   </div>
                 </div>
                 <button onClick={() => setView('landing')} className="text-maroon-500 hover:text-white hover:bg-maroon-900/20 bg-maroon-900/10 px-3 py-1.5 rounded-lg text-sm font-medium border border-maroon-900/20">Preview Changes</button>
               </div>
               <div className="grid grid-cols-1 lg:grid-cols-3 divide-y lg:divide-y-0 lg:divide-x divide-[#333]">
                 <div className="p-6 space-y-6">
                   <h4 className="text-white font-medium flex items-center gap-2"><span className="material-symbols-outlined text-[20px] text-zinc-500">palette</span> Branding & Colors</h4>
                   <div className="flex items-center gap-4">
                     <ColorInput value={branding.primaryColor} label="Primary" onChange={(c:string) => updateBranding({primaryColor: c})} />
                     <ColorInput value={branding.bgDark} label="Bg Dark" onChange={(c:string) => updateBranding({bgDark: c})} />
                     <ColorInput value={branding.accentColor} label="Accent" onChange={(c:string) => updateBranding({accentColor: c})} />
                   </div>
                 </div>
                 <div className="p-6 space-y-4">
                   <h4 className="text-white font-medium flex items-center gap-2"><span className="material-symbols-outlined text-[20px] text-zinc-500">article</span> Pages</h4>
                   <div className="space-y-2">
                     <div className="flex items-center justify-between p-2 bg-[#121212] rounded-lg border border-[#333]">
                        <span className="text-xs text-white">Landing Page</span>
                        <button onClick={() => setTab('pages')} className="material-symbols-outlined text-sm text-zinc-500">edit</button>
                     </div>
                     <button className="w-full py-2 text-xs font-medium text-maroon-500 border border-maroon-900/20 rounded-lg hover:bg-maroon-900/10 flex items-center justify-center gap-1">
                        <span className="material-symbols-outlined text-[16px]">add</span> Add Page
                     </button>
                   </div>
                 </div>
                 <div className="p-6 space-y-4">
                   <h4 className="text-white font-medium flex items-center gap-2"><span className="material-symbols-outlined text-[20px] text-zinc-500">image</span> Library</h4>
                   <div className="grid grid-cols-3 gap-2">
                      {[1,2,3].map(i => <div key={i} className="aspect-square bg-[#121212] rounded-lg border border-[#333] bg-cover bg-center" style={{backgroundImage: `url('https://picsum.photos/seed/${i+50}/100')`}}></div>)}
                   </div>
                 </div>
               </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 bg-[#1E1E1E] rounded-xl border border-[#333] p-6 shadow-sm text-left">
                <div className="flex items-center justify-between mb-6">
                  <div><h3 className="text-lg font-semibold text-white">Platform Growth</h3><p className="text-sm text-zinc-500">Signup velocity</p></div>
                </div>
                <div className="h-64 relative">
                   <svg className="w-full h-full" preserveAspectRatio="none" viewBox="0 0 800 200">
                     <path d="M0,150 C50,140 100,160 150,120 C200,80 250,100 300,70 C350,40 400,60 450,40 C500,20 550,50 600,30 C650,10 700,40 750,20 L800,10 L800,200 L0,200 Z" fill="rgba(212,17,50,0.1)" />
                     <path d="M0,150 C50,140 100,160 150,120 C200,80 250,100 300,70 C350,40 400,60 450,40 C500,20 550,50 600,30 C650,10 700,40 750,20 L800,10" fill="none" stroke="#D41132" strokeWidth="3" />
                   </svg>
                </div>
              </div>
              <div className="bg-[#1E1E1E] rounded-xl border border-[#333] p-6 shadow-sm flex flex-col text-left">
                <h3 className="text-lg font-semibold text-white mb-2">Revenue</h3>
                <p className="text-sm text-zinc-500 mb-6">Distribution source</p>
                <div className="flex-1 flex flex-col items-center justify-center relative">
                   <div className="relative size-44">
                     <svg className="size-full transform -rotate-90" viewBox="0 0 100 100">
                       <circle className="text-[#333]" cx="50" cy="50" fill="transparent" r="40" stroke="currentColor" strokeWidth="10"></circle>
                       <circle className="text-maroon-600" cx="50" cy="50" fill="transparent" r="40" stroke="currentColor" strokeDasharray="175 251.2" strokeWidth="10"></circle>
                     </svg>
                     <div className="absolute inset-0 flex flex-col items-center justify-center">
                       <span className="text-3xl font-bold text-white">$450k</span>
                       <span className="text-xs text-zinc-500 uppercase font-medium">Total</span>
                     </div>
                   </div>
                </div>
              </div>
            </div>
          </div>
        );
      case 'users':
        return (
          <div className="bg-[#1E1E1E] rounded-xl border border-[#333] overflow-hidden text-left">
            <div className="p-6 border-b border-[#333]"><h3 className="text-lg font-semibold text-white">Registry Oversight</h3></div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-[#333] text-zinc-500 text-[10px] uppercase font-bold tracking-widest">
                    <th className="p-6">User</th>
                    <th className="p-6">Role</th>
                    <th className="p-6">Location</th>
                    <th className="p-6">Status</th>
                    <th className="p-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#333]">
                  {allUsers.map((u) => (
                    <tr key={u.id} className="hover:bg-white/[0.02] transition-colors">
                      <td className="p-6"><div className="flex items-center gap-3"><div className="size-8 rounded-full bg-[#121212] flex items-center justify-center text-white font-bold">{u.full_name?.charAt(0)}</div><div><p className="text-sm font-bold text-white">{u.full_name}</p><p className="text-[10px] text-zinc-500">{u.email}</p></div></div></td>
                      <td className="p-6 text-sm text-zinc-300 capitalize">{u.role}</td>
                      <td className="p-6 text-sm text-zinc-300">{u.location}</td>
                      <td className="p-6">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide border ${u.onboarded ? 'bg-emerald-900/10 text-emerald-500 border-emerald-900/20' : 'bg-amber-900/10 text-amber-500 border-amber-900/20'}`}>
                          {u.onboarded ? 'Verified' : 'Pending'}
                        </span>
                      </td>
                      <td className="p-6 text-right">
                        <button onClick={() => handleVerifyUser(u.id, !!u.onboarded)} className="text-xs font-bold uppercase tracking-widest text-maroon-500 hover:text-white transition-colors">{u.onboarded ? 'Suspend' : 'Verify'}</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );
      case 'branding':
        return (
          <div className="bg-[#1E1E1E] rounded-xl border border-[#333] p-10 text-left space-y-10">
            <h3 className="text-white text-xl font-bold mb-8">Brand Customization</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <ColorInput label="Primary Color" value={branding.primaryColor} onChange={(c:string) => updateBranding({primaryColor: c})} />
              <ColorInput label="Background Dark" value={branding.bgDark} onChange={(c:string) => updateBranding({bgDark: c})} />
              <ColorInput label="Accent Color" value={branding.accentColor} onChange={(c:string) => updateBranding({accentColor: c})} />
            </div>
          </div>
        );
      case 'pages':
        return (
          <div className="bg-[#1E1E1E] rounded-xl border border-[#333] p-10 text-left space-y-8">
            <h3 className="text-white text-xl font-bold mb-6">Page Content Editor</h3>
            <div className="space-y-6">
              <AdminInput label="Hero Title" value={siteContent.hero.title} onChange={(v:string) => updateSiteContent({hero: {...siteContent.hero, title: v}})} />
              <AdminInput label="Hero Gradient Text" value={siteContent.hero.titleGradient} onChange={(v:string) => updateSiteContent({hero: {...siteContent.hero, titleGradient: v}})} />
              <AdminInput label="Final CTA Title" value={siteContent.finalCTA.title} onChange={(v:string) => updateSiteContent({finalCTA: {...siteContent.finalCTA, title: v}})} />
            </div>
          </div>
        );
      default:
        return <div className="py-20 text-zinc-500 font-bold uppercase tracking-widest bg-white/5 rounded-xl border border-dashed border-[#333]">Module Coming Soon</div>;
    }
  };

  return (
    <div className="flex h-screen w-full overflow-hidden bg-[#121212] font-display text-white">
      <aside className="hidden md:flex flex-col w-64 bg-[#1A1A1A] border-r border-[#333] flex-shrink-0">
        <div className="p-6 flex items-center gap-3">
          <div className="bg-maroon-600 aspect-square rounded-lg size-8 flex items-center justify-center text-white font-bold text-lg">C</div>
          <div className="flex flex-col text-left">
            <h1 className="text-white text-base font-bold leading-none mb-1">Content Africa</h1>
            <p className="text-zinc-500 text-[10px] uppercase tracking-wide font-medium">Admin Console</p>
          </div>
        </div>
        <nav className="flex-1 overflow-y-auto px-4 py-2 space-y-1">
          <AdminSidebarItem icon="dashboard" label="Dashboard" active={activeTab === 'dashboard'} onClick={() => setTab('dashboard')} />
          <AdminSidebarItem icon="group" label="User Management" active={activeTab === 'users'} onClick={() => setTab('users')} />
          <AdminSidebarItem icon="verified_user" label="Moderation" active={activeTab === 'moderation'} onClick={() => setTab('moderation')} badge="12" />
          <AdminSidebarItem icon="campaign" label="Campaigns" active={activeTab === 'campaigns'} onClick={() => setTab('campaigns')} />
          <AdminSidebarItem icon="payments" label="Payments" active={activeTab === 'payments'} onClick={() => setTab('payments')} />
          <div className="h-px bg-[#333] my-4 mx-2"></div>
          <AdminSidebarItem icon="palette" label="Branding" active={activeTab === 'branding'} onClick={() => setTab('branding')} />
          <AdminSidebarItem icon="web" label="Pages" active={activeTab === 'pages'} onClick={() => setTab('pages')} />
        </nav>
        <div className="p-4 border-t border-[#333]">
           <button onClick={logout} className="flex items-center gap-3 p-2 rounded-lg hover:bg-white/5 cursor-pointer transition-colors w-full">
             <div className="size-8 rounded-full bg-[#333] flex items-center justify-center border border-[#444]"><span className="material-symbols-outlined text-sm text-zinc-400">person</span></div>
             <div className="flex flex-col overflow-hidden text-left"><p className="text-white text-sm font-medium truncate">Admin User</p><p className="text-zinc-600 text-[10px] truncate">Super Admin</p></div>
           </button>
        </div>
      </aside>

      <main className="flex-1 flex flex-col h-full bg-[#121212] relative overflow-hidden">
        <header className="flex items-center justify-between border-b border-[#333] h-16 px-6 bg-[#121212]/80 backdrop-blur-sm z-20 shrink-0">
          <div className="relative w-full max-w-md hidden md:block">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none"><span className="material-symbols-outlined text-zinc-500 text-[20px]">search</span></span>
            <input className="block w-full pl-10 pr-3 py-2 border border-[#333] rounded-lg leading-5 bg-[#1E1E1E] text-white placeholder-zinc-500 focus:outline-none focus:border-maroon-600 sm:text-sm transition-all" placeholder="Search system..." type="text"/>
          </div>
          <div className="flex items-center gap-4">
            <button className="text-zinc-500 hover:text-white relative"><span className="material-symbols-outlined">notifications</span><span className="absolute top-0 right-0 block h-2 w-2 rounded-full bg-maroon-600 ring-2 ring-[#121212]"></span></button>
            <button onClick={() => setView('landing')} className="text-maroon-600 hover:text-white border border-maroon-900/20 bg-maroon-900/10 px-4 py-1.5 rounded-lg text-xs font-bold uppercase tracking-widest transition-all">Exit Admin</button>
          </div>
        </header>
        <div className="flex-1 overflow-y-auto p-6 scroll-smooth">
          <div className="max-w-7xl mx-auto">{renderContent()}</div>
        </div>
      </main>
    </div>
  );
};

const StatCard = ({ label, value, trend, trendUp, warning, icon }: any) => (
  <div className="bg-[#1E1E1E] rounded-xl p-5 border border-[#333] shadow-sm text-left group hover:border-[#444] transition-colors">
    <div className="flex justify-between items-start mb-4">
      <div><p className="text-zinc-500 text-xs font-medium uppercase tracking-wider">{label}</p><h3 className="text-white text-2xl font-bold mt-1">{value}</h3></div>
      <div className="p-2 bg-[#121212] rounded-lg border border-[#333]"><span className="material-symbols-outlined text-zinc-500 text-[20px]">{icon}</span></div>
    </div>
    <div className="flex items-center text-xs">
      <span className={`${trendUp ? 'text-emerald-500' : warning ? 'text-amber-500' : 'text-zinc-400'} font-medium flex items-center mr-2`}><span className="material-symbols-outlined text-[16px] mr-0.5">{trendUp ? 'trending_up' : warning ? 'hourglass_empty' : 'info'}</span> {trend}</span>
      <span className="text-zinc-600">vs last month</span>
    </div>
  </div>
);

const ColorInput = ({ label, value, onChange }: any) => (
  <div className="flex flex-col items-center gap-2">
    <input type="color" value={value} onChange={(e) => onChange(e.target.value)} className="cursor-pointer size-10 rounded-full appearance-none border-none p-0 overflow-hidden bg-transparent" />
    <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">{label}</span>
  </div>
);

const AdminInput = ({ label, value, onChange }: any) => (
  <label className="block space-y-2">
    <span className="text-[10px] font-black uppercase text-zinc-500 tracking-widest ml-4">{label}</span>
    <input type="text" value={value} onChange={(e) => onChange(e.target.value)} className="w-full bg-[#121212] border border-[#333] rounded-xl p-4 text-white text-sm focus:border-maroon-600 outline-none transition-all" />
  </label>
);
