
import React, { useContext, useState, useMemo, useEffect } from 'react';
import { ThemeContext, DashboardTab } from '../App';
import { Logo } from './Logo';

export const DiscoveryPage: React.FC = () => {
  const { setView, userName, userRole, setDashboardTab, setSelectedProfileId, userAvatar } = useContext(ThemeContext);
  
  const [creators, setCreators] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  // Filter States
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>(['tiktok']); 
  const [selectedNiches, setSelectedNiches] = useState<string[]>(['Lifestyle']);
  const [engValue, setEngValue] = useState(2.5);
  const [searchQuery, setSearchQuery] = useState('');
  const [location, setLocation] = useState('All of Africa');

  const isAuthenticated = !!userName && userName.length > 0;

  useEffect(() => {
    const fetchCreators = async () => {
      setLoading(true);
      try {
        const response = await fetch('/api/profiles');
        if (response.ok) {
          const data = await response.json();
          setCreators(data || []);
        }
      } catch (err) {
        console.error('Failed to fetch creators:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchCreators();
  }, []);

  const filteredCreators = useMemo(() => {
    return creators.filter(c => {
      if (c.role !== 'creator') return false;
      
      const isVerified = c.isVerified || c.is_verified;
      if (!isVerified) return false;

      const fullName = c.fullName || c.full_name || '';
      const matchesSearch = fullName.toLowerCase().includes(searchQuery.toLowerCase()) || 
                           (c.bio && c.bio.toLowerCase().includes(searchQuery.toLowerCase()));
      
      const extData = c.extendedData || c.extended_data || {};
      const stats = extData.stats || {};
      const rateNum = parseFloat(stats.engagement?.replace('%', '') || '0');
      const matchesEng = rateNum >= engValue;

      const nicheData = extData.niche || {};
      const primaryNiche = nicheData.primary || '';
      const secondaryNiches = nicheData.secondary || [];
      const allNiches = [primaryNiche, ...secondaryNiches].filter(Boolean);
      
      const matchesNiche = selectedNiches.length === 0 || 
                          allNiches.some(n => selectedNiches.some(sn => n.toLowerCase().includes(sn.toLowerCase()))) ||
                          (c.bio && selectedNiches.some(n => c.bio.toLowerCase().includes(n.toLowerCase()))) ||
                          (c.specialization && selectedNiches.some(n => c.specialization.toLowerCase().includes(n.toLowerCase())));

      const matchesLocation = location === 'All of Africa' || (c.location && c.location.includes(location));

      return matchesSearch && matchesEng && matchesNiche && matchesLocation;
    });
  }, [creators, searchQuery, selectedNiches, engValue, location]);

  const handleViewProfile = (id: string) => {
    setSelectedProfileId(id);
    setView('profile');
  };

  const toggleNiche = (niche: string) => {
    setSelectedNiches(prev => prev.includes(niche) ? prev.filter(n => n !== niche) : [...prev, niche]);
  };

  const handleProfileClick = () => {
    if (isAuthenticated) {
      setView('dashboard');
    } else {
      setView('auth');
    }
  };

  return (
    <div className="flex h-screen overflow-hidden font-sans bg-[#0A0A0A] text-white selection:bg-primary selection:text-white transition-all">
      <div className="fixed top-0 left-0 w-full h-full pointer-events-none z-0 overflow-hidden">
        <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-primary/10 rounded-full blur-[120px]"></div>
        <div className="absolute bottom-[-10%] right-[-5%] w-[40%] h-[40%] bg-primary/5 rounded-full blur-[100px]"></div>
      </div>

      <div className="flex-1 flex flex-col relative z-10 h-screen overflow-hidden">
        
        <header className="relative z-50 flex items-center justify-between border-b border-white/5 bg-black/80 backdrop-blur-md px-4 lg:px-10 py-4 h-[73px] shrink-0">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => setView('landing')}>
            <div className="size-8 md:size-9 flex items-center justify-center text-primary bg-primary/10 rounded-xl shadow-lg">
              <Logo iconOnly className="size-5 md:size-6" />
            </div>
            <h2 className="text-lg md:text-xl font-bold tracking-tight text-white hidden sm:block">Content Africa</h2>
          </div>
          
          <nav className="hidden lg:flex items-center gap-1 p-1 bg-[#161616] rounded-full border border-white/5">
            <button onClick={() => setView(isAuthenticated ? 'dashboard' : 'auth')} className="px-5 py-2 text-sm font-medium text-zinc-400 hover:text-white transition-colors rounded-full">Dashboard</button>
            <button onClick={() => !isAuthenticated && setView('auth')} className="px-5 py-2 text-sm font-medium text-zinc-400 hover:text-white transition-colors rounded-full">Campaigns</button>
            <button className="px-5 py-2 text-sm font-bold text-white bg-white/5 shadow-inner rounded-full border border-white/5 cursor-default">Discovery</button>
            <button onClick={() => !isAuthenticated && setView('auth')} className="px-5 py-2 text-sm font-medium text-zinc-400 hover:text-white transition-colors rounded-full">Messages</button>
          </nav>

          <div className="flex items-center gap-3 md:gap-5">
            <div className="relative hidden md:flex items-center group">
              <span className="material-symbols-outlined absolute left-3 text-zinc-500 group-focus-within:text-primary transition-colors text-[20px]">search</span>
              <input 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-[#161616] border border-white/5 rounded-full py-2.5 pl-10 pr-4 text-sm w-40 lg:w-64 focus:ring-1 focus:ring-primary focus:border-primary text-white placeholder-zinc-600 transition-all outline-none" 
                placeholder="Search..." 
                type="text"
              />
            </div>
            <div className="flex items-center gap-3 pl-2 md:border-l border-white/5">
              <button className="relative p-2 text-zinc-500 hover:text-white hover:bg-white/5 rounded-full transition-colors">
                <span className="material-symbols-outlined">notifications</span>
                <span className="absolute top-2.5 right-2.5 size-2 bg-primary rounded-full shadow-[0_0_8px_rgba(125,25,38,0.6)]"></span>
              </button>
              
              {isAuthenticated ? (
                <div 
                  className="size-8 md:size-9 rounded-full bg-gradient-to-tr from-primary to-rose-500 p-[2px] cursor-pointer overflow-hidden border border-white/10 hover:shadow-glow transition-all" 
                  onClick={handleProfileClick}
                >
                  <img src={userAvatar || `https://picsum.photos/seed/default/200`} className="w-full h-full rounded-full object-cover" alt="Profile" />
                </div>
              ) : (
                <button 
                  onClick={() => setView('auth')}
                  className="bg-primary text-white px-4 md:px-5 py-2 rounded-full text-[10px] md:text-xs font-black uppercase tracking-widest hover:bg-primary-hover transition-all active:scale-95 whitespace-nowrap shadow-lg shadow-primary/20"
                >
                  Sign In
                </button>
              )}
            </div>
          </div>
        </header>

        <div className="flex flex-1 overflow-hidden h-[calc(100vh-73px)] relative">
          
          {/* Mobile Filter Toggle */}
          <button 
            onClick={() => setIsFilterOpen(!isFilterOpen)}
            className="lg:hidden fixed bottom-6 right-6 z-[60] size-14 rounded-full bg-primary text-white shadow-2xl flex items-center justify-center active:scale-90 transition-transform"
          >
            <span className="material-symbols-outlined">{isFilterOpen ? 'close' : 'filter_alt'}</span>
          </button>

          {/* Filters Sidebar */}
          <aside className={`
            fixed inset-0 lg:relative lg:flex z-50 lg:z-10 w-full lg:w-[340px] border-r border-white/5 bg-black/95 lg:bg-black/40 backdrop-blur-2xl flex flex-col h-full overflow-hidden shrink-0 transition-transform duration-300
            ${isFilterOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
          `}>
            <div className="p-6 pb-2 shrink-0">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-[10px] uppercase tracking-[0.3em] font-black text-zinc-500 flex items-center gap-2">Filters</h3>
                <button 
                  onClick={() => { setSelectedNiches([]); setEngValue(0); setLocation('All of Africa'); setIsFilterOpen(false); }}
                  className="text-xs font-bold text-primary hover:text-rose-400 transition-colors"
                >
                  Clear All
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto custom-scrollbar px-6 pb-32 space-y-10 text-left">
              <div>
                <p className="text-sm font-bold text-white mb-4">Platform</p>
                <div className="grid grid-cols-4 gap-3">
                  <PlatformBtn label="IG" icon="photo_camera" active={selectedPlatforms.includes('ig')} onClick={() => setSelectedPlatforms(['ig'])} />
                  <PlatformBtn label="TikTok" icon="music_note" active={selectedPlatforms.includes('tiktok')} onClick={() => setSelectedPlatforms(['tiktok'])} />
                  <PlatformBtn label="YT" icon="play_circle" active={selectedPlatforms.includes('yt')} onClick={() => setSelectedPlatforms(['yt'])} />
                  <PlatformBtn label="X" icon="chat" active={selectedPlatforms.includes('x')} onClick={() => setSelectedPlatforms(['x'])} />
                </div>
              </div>

              <div>
                <p className="text-sm font-bold text-white mb-4">Niche</p>
                <div className="flex flex-wrap gap-2">
                  {['Lifestyle', 'Beauty', 'Tech', 'Fashion', 'Travel', 'Finance'].map(n => (
                    <button
                      key={n}
                      onClick={() => toggleNiche(n)}
                      className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all ${selectedNiches.includes(n) ? 'bg-primary border-primary text-white shadow-[0_0_15px_rgba(158,28,49,0.3)]' : 'bg-[#161616] border-white/5 text-zinc-500 hover:border-white/20'}`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-sm font-bold text-white mb-4">Location</p>
                <div className="relative">
                  <select 
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="w-full bg-[#161616] border border-white/5 rounded-xl py-3.5 px-5 text-sm text-white focus:ring-1 focus:ring-primary focus:border-primary appearance-none cursor-pointer hover:border-white/20 transition-all font-medium"
                  >
                    <option>All of Africa</option>
                    <option>Nigeria</option>
                    <option>Kenya</option>
                    <option>South Africa</option>
                    <option>Ghana</option>
                  </select>
                  <span className="material-symbols-outlined absolute right-4 top-3.5 text-zinc-500 pointer-events-none text-lg">expand_more</span>
                </div>
              </div>

              <div className="pb-2">
                <div className="flex items-center justify-between mb-4">
                  <p className="text-sm font-bold text-white">Engagement Rate</p>
                  <span className="text-xs font-black text-primary bg-primary/10 px-2.5 py-1 rounded-lg border border-primary/20">{">"} {engValue}%</span>
                </div>
                <div className="relative h-1.5 bg-[#161616] rounded-full">
                  <div className="absolute h-full bg-primary rounded-full shadow-[0_0_10px_rgba(158,28,49,0.4)]" style={{ width: `${engValue * 10}%` }}></div>
                  <input 
                    className="absolute w-full h-full opacity-0 cursor-pointer z-10" 
                    max="10" min="0" step="0.5" type="range" 
                    value={engValue} 
                    onChange={(e) => setEngValue(parseFloat(e.target.value))}
                  />
                  <div className="absolute -top-1 size-3.5 bg-primary rounded-full border-2 border-white shadow-xl cursor-grab pointer-events-none z-0" style={{ left: `calc(${engValue * 10}% - 7px)` }}></div>
                </div>
              </div>
            </div>

            <div className="p-6 mt-auto border-t border-white/5 bg-black/60 shrink-0">
              <button 
                onClick={() => setIsFilterOpen(false)}
                className="w-full flex items-center justify-center gap-3 bg-primary hover:bg-rose-800 text-white font-black py-4 px-6 rounded-2xl transition-all shadow-[0_4px_20px_rgba(158,28,49,0.4)] active:scale-[0.98] uppercase text-[11px] tracking-widest"
              >
                Show {filteredCreators.length} Results
              </button>
            </div>
          </aside>

          {/* Results Area */}
          <section className="flex-1 flex flex-col h-full overflow-hidden relative">
            <div className="px-4 md:px-8 py-6 md:py-8 flex-shrink-0 z-10 text-left">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div>
                  <h1 className="text-2xl md:text-3xl lg:text-4xl font-black text-white tracking-tighter mb-2">Find the perfect voice</h1>
                  <p className="text-zinc-500 text-sm max-w-lg leading-relaxed font-medium">Connect with vetted creators across Africa tailored for your brand.</p>
                </div>
                <div className="flex items-center gap-3 md:gap-4 overflow-x-auto pb-1 no-scrollbar">
                  <div className="flex items-center bg-[#161616] rounded-xl p-1 border border-white/5 shadow-inner shrink-0">
                    <button className="p-2 rounded-lg bg-black text-primary shadow-lg border border-white/5">
                      <span className="material-symbols-outlined text-[20px] fill-1">grid_view</span>
                    </button>
                    <button className="p-2 rounded-lg text-zinc-500 hover:text-white transition-colors">
                      <span className="material-symbols-outlined text-[20px]">view_list</span>
                    </button>
                  </div>
                  <div className="relative shrink-0">
                    <select className="bg-[#161616] border border-white/5 rounded-xl py-2.5 px-4 pr-10 text-xs md:text-sm text-zinc-400 hover:text-white focus:ring-1 focus:ring-primary outline-none appearance-none cursor-pointer font-bold transition-all min-w-[140px] md:min-w-[180px]">
                      <option>Sort by: Recommended</option>
                      <option>Highest Engagement</option>
                      <option>Most Followers</option>
                    </select>
                    <span className="material-symbols-outlined absolute right-3 top-2.5 text-zinc-500 pointer-events-none text-lg">sort</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-4 md:px-8 pb-32 custom-scrollbar z-10 scroll-smooth">
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-4 md:gap-6">
                {filteredCreators.map((c, i) => (
                  <CreatorArticle 
                    key={c.id} 
                    creator={c} 
                    onView={() => handleViewProfile(c.id)}
                    index={i}
                  />
                ))}
                {filteredCreators.length === 0 && (
                  <div className="col-span-full py-40 flex flex-col items-center justify-center opacity-30 animate-pulse">
                    <span className="material-symbols-outlined text-6xl mb-6">search_off</span>
                    <p className="font-black uppercase tracking-[0.4em] text-xs">No matching talent found</p>
                  </div>
                )}
              </div>

              {filteredCreators.length > 0 && (
                <div className="mt-12 md:mt-16 flex justify-center pb-10">
                  <nav className="flex items-center gap-2 md:gap-3 p-1.5 md:p-2 rounded-2xl bg-[#161616] border border-white/5 shadow-2xl overflow-x-auto">
                    <button className="size-8 md:size-10 shrink-0 flex items-center justify-center rounded-xl bg-transparent hover:bg-white/5 text-zinc-500">
                      <span className="material-symbols-outlined">chevron_left</span>
                    </button>
                    <button className="size-8 md:size-10 shrink-0 flex items-center justify-center rounded-xl bg-primary text-white font-black shadow-lg">1</button>
                    <button className="size-8 md:size-10 shrink-0 flex items-center justify-center rounded-xl bg-transparent hover:bg-white/5 text-zinc-500 font-bold">2</button>
                    <button className="size-8 md:size-10 shrink-0 flex items-center justify-center rounded-xl bg-transparent hover:bg-white/5 text-zinc-500 font-bold">3</button>
                    <span className="text-zinc-700 px-1 font-black">...</span>
                    <button className="size-8 md:size-10 shrink-0 flex items-center justify-center rounded-xl bg-transparent hover:bg-white/5 text-zinc-500 font-bold">12</button>
                    <button className="size-8 md:size-10 shrink-0 flex items-center justify-center rounded-xl bg-transparent hover:bg-white/5 text-zinc-500">
                      <span className="material-symbols-outlined">chevron_right</span>
                    </button>
                  </nav>
                </div>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

const PlatformBtn = ({ label, icon, active, onClick }: any) => (
  <button 
    onClick={onClick}
    className={`group flex flex-col items-center justify-center gap-1.5 p-2 md:p-3 rounded-2xl border transition-all ${
      active 
        ? 'bg-primary/10 border-primary text-white shadow-lg' 
        : 'bg-[#161616] border-white/5 text-zinc-500 hover:border-white/20 hover:bg-[#1E1E1E]'
    }`}
  >
    <span className={`material-symbols-outlined text-[20px] md:text-[22px] transition-colors ${active ? 'text-primary' : 'text-zinc-600 group-hover:text-zinc-400'}`}>{icon}</span>
    <span className={`text-[8px] md:text-[9px] font-black uppercase tracking-widest ${active ? 'text-white' : 'text-zinc-600'}`}>{label}</span>
  </button>
);

const CreatorArticle = ({ creator, onView, index }: any) => {
  const coverSeeds = ['skin', 'desk', 'phone', 'coffee', 'fashion', 'vlog'];
  const coverSeed = coverSeeds[index % coverSeeds.length];
  
  return (
    <article className="bg-[#161616] rounded-[20px] md:rounded-[24px] overflow-hidden group hover:-translate-y-1 transition-all duration-300 border border-white/5 shadow-xl flex flex-col h-full animate-fade-in" style={{ animationDelay: `${index * 0.05}s` }}>
      <div className="relative h-44 md:h-56 w-full overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-t from-[#161616] via-transparent to-transparent z-10 opacity-90"></div>
        <img 
          src={`https://picsum.photos/seed/${creator.id || coverSeed}/800/600`} 
          className="w-full h-full object-cover transition-transform duration-[2.5s] group-hover:scale-110" 
          alt={creator.full_name} 
        />
        <div className="absolute top-3 right-3 md:top-4 md:right-4 z-20">
          <button className="size-8 md:size-10 rounded-full bg-black/40 backdrop-blur-md border border-white/10 text-white hover:bg-primary hover:border-primary transition-all flex items-center justify-center shadow-lg">
            <span className="material-symbols-outlined text-[16px] md:text-[18px]">bookmark_border</span>
          </button>
        </div>
        <div className="absolute bottom-3 left-3 md:bottom-4 md:left-4 z-20 flex gap-1.5">
          {(() => {
            const extData = creator.extendedData || creator.extended_data || {};
            const nicheData = extData.niche || {};
            const niches = [nicheData.primary, ...(nicheData.secondary || [])].filter(Boolean).slice(0, 2);
            if (niches.length === 0) niches.push(creator.specialization || 'Creator');
            return niches.map(tag => (
              <span key={tag} className="px-2 py-0.5 md:px-3 md:py-1 rounded-lg bg-black/60 backdrop-blur-md border border-white/10 text-[8px] md:text-[9px] font-black text-white uppercase tracking-widest shadow-xl">{tag}</span>
            ));
          })()}
        </div>
      </div>

      <div className="p-4 md:p-6 flex flex-col flex-1 text-left relative z-20">
        <div className="flex justify-between items-start mb-4 md:mb-6">
          <div className="flex items-center gap-3 md:gap-4 overflow-hidden">
            <div className="relative shrink-0">
              <div className="size-10 md:size-14 rounded-full border-2 border-[#161616] overflow-hidden ring-4 ring-primary/10">
                <img 
                  src={creator.avatar_url || `https://picsum.photos/seed/${creator.id}_avatar/200`} 
                  className="size-full object-cover" 
                  alt={creator.full_name} 
                />
              </div>
              {creator.is_verified && (
                <div className="absolute -bottom-1 -right-1 bg-blue-500 text-white rounded-full p-[2px] md:p-[3px] border-2 border-[#161616] shadow-lg" title="Verified Creator">
                  <span className="material-symbols-outlined text-[8px] md:text-[10px] block font-black">verified</span>
                </div>
              )}
            </div>
            <div className="overflow-hidden">
              <h3 className="text-base md:text-lg font-black text-white leading-tight truncate">{creator.full_name}</h3>
              <p className="text-[10px] md:text-xs text-zinc-500 flex items-center gap-1 md:gap-1.5 mt-0.5 md:mt-1 font-bold uppercase tracking-widest">
                <span className="material-symbols-outlined text-[12px] md:text-[14px] text-primary">location_on</span>
                {creator.location}
              </p>
            </div>
          </div>
          <div className="flex gap-1.5 md:gap-2 bg-black/30 p-1 md:p-1.5 rounded-xl border border-white/5 shrink-0">
             <div className="p-1 md:p-1.5 rounded-lg bg-white/5"><span className="material-symbols-outlined text-xs md:text-sm text-zinc-400">photo_camera</span></div>
             <div className="p-1 md:p-1.5 rounded-lg hover:bg-white/5 transition-colors"><span className="material-symbols-outlined text-xs md:text-sm text-zinc-500">music_note</span></div>
          </div>
        </div>

        <p className="text-xs md:text-sm text-zinc-400 mb-6 md:mb-8 line-clamp-2 leading-relaxed font-medium">
          {creator.bio || "Digital storyteller bridging aesthetics and tech. Creating globally."}
        </p>

        <div className="grid grid-cols-2 gap-px bg-white/5 rounded-xl md:rounded-[1.2rem] overflow-hidden mb-6 md:mb-8 border border-white/5">
          <div className="bg-[#1C1C1C] p-3 md:p-4 text-center">
            <p className="text-[8px] md:text-[9px] text-zinc-500 uppercase font-black tracking-[0.1em] md:tracking-[0.2em] mb-0.5 md:mb-1">Followers</p>
            <p className="text-base md:text-xl font-black text-white">{creator.extended_data?.stats?.totalReach || '125k'}</p>
          </div>
          <div className="bg-[#1C1C1C] p-3 md:p-4 text-center">
            <p className="text-[8px] md:text-[9px] text-zinc-500 uppercase font-black tracking-[0.1em] md:tracking-[0.2em] mb-0.5 md:mb-1">Eng. Rate</p>
            <p className="text-base md:text-xl font-black text-primary">{creator.extended_data?.stats?.engagement || '5.2%'}</p>
          </div>
        </div>

        <div className="mt-auto grid grid-cols-2 gap-2 md:gap-3">
          <button 
            onClick={onView}
            className="py-3 md:py-4 px-2 md:px-4 rounded-xl md:rounded-2xl border border-white/5 text-[9px] md:text-[10px] font-black uppercase tracking-[0.1em] md:tracking-[0.2em] text-zinc-500 hover:text-white transition-all shadow-sm"
          >
            Profile
          </button>
          <button className="py-3 md:py-4 px-2 md:px-4 rounded-xl md:rounded-2xl bg-white text-[9px] md:text-[10px] font-black uppercase tracking-[0.1em] md:tracking-[0.2em] text-black hover:bg-zinc-200 transition-all shadow-xl active:scale-95">
            Invite
          </button>
        </div>
      </div>
    </article>
  );
};
