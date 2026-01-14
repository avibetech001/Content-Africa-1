
import React, { useContext, useState, useMemo, useEffect } from 'react';
import { ThemeContext, DashboardTab } from '../App';
import { Logo } from './Logo';

const NICHE_COLORS: Record<string, string> = {
  'Content Creation': 'bg-purple-600',
  'Dance': 'bg-orange-500',
  'Business': 'bg-blue-600',
  'Skincare': 'bg-teal-500',
  'Beauty': 'bg-pink-500',
  'Storytelling': 'bg-yellow-500',
  'Tech': 'bg-cyan-500',
  'Education': 'bg-indigo-500',
  'Health': 'bg-green-500',
  'Lifestyle': 'bg-rose-500',
  'Fashion': 'bg-fuchsia-500',
  'Travel': 'bg-sky-500',
  'Finance': 'bg-emerald-500',
  'Video Editing': 'bg-violet-500',
  'Food': 'bg-amber-500',
  'Fitness': 'bg-lime-500',
};

const getNicheColor = (niche: string): string => {
  const key = Object.keys(NICHE_COLORS).find(k => 
    niche.toLowerCase().includes(k.toLowerCase()) || k.toLowerCase().includes(niche.toLowerCase())
  );
  return key ? NICHE_COLORS[key] : 'bg-primary';
};

export const DiscoveryPage: React.FC = () => {
  const { setView, userName, userRole, setDashboardTab, setSelectedProfileId, userAvatar } = useContext(ThemeContext);
  
  const [creators, setCreators] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [visibleCount, setVisibleCount] = useState(12);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedNiche, setSelectedNiche] = useState('');
  const [location, setLocation] = useState('');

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
      const matchesSearch = !searchQuery || 
        fullName.toLowerCase().includes(searchQuery.toLowerCase()) || 
        (c.bio && c.bio.toLowerCase().includes(searchQuery.toLowerCase()));
      
      const extData = c.extendedData || c.extended_data || {};
      const nicheData = extData.niche || {};
      const primaryNiche = nicheData.primary || '';
      const secondaryNiches = nicheData.secondary || [];
      const allNiches = [primaryNiche, ...secondaryNiches].filter(Boolean);
      
      const matchesNiche = !selectedNiche || 
        allNiches.some(n => n.toLowerCase().includes(selectedNiche.toLowerCase())) ||
        (c.bio && c.bio.toLowerCase().includes(selectedNiche.toLowerCase())) ||
        (c.specialization && c.specialization.toLowerCase().includes(selectedNiche.toLowerCase()));

      const matchesLocation = !location || (c.location && c.location.toLowerCase().includes(location.toLowerCase()));

      return matchesSearch && matchesNiche && matchesLocation;
    });
  }, [creators, searchQuery, selectedNiche, location]);

  const displayedCreators = filteredCreators.slice(0, visibleCount);
  const hasMore = visibleCount < filteredCreators.length;

  const handleViewProfile = (id: string) => {
    setSelectedProfileId(id);
    setView('profile');
  };

  const loadMore = () => {
    setVisibleCount(prev => prev + 12);
  };

  const handleProfileClick = () => {
    if (isAuthenticated) {
      setView('dashboard');
    } else {
      setView('auth');
    }
  };

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedNiche('');
    setLocation('');
    setIsFilterOpen(false);
  };

  return (
    <div className="min-h-screen font-sans bg-[#0A0A0F] text-white selection:bg-primary selection:text-white">
      <div className="fixed top-0 left-0 w-full h-full pointer-events-none z-0 overflow-hidden">
        <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-primary/5 rounded-full blur-[120px]"></div>
        <div className="absolute bottom-[-10%] right-[-5%] w-[40%] h-[40%] bg-indigo-900/10 rounded-full blur-[100px]"></div>
      </div>

      <header className="relative z-50 flex items-center justify-between border-b border-white/5 bg-[#0A0A0F]/80 backdrop-blur-md px-4 lg:px-12 py-4">
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => setView('landing')}>
          <div className="size-8 md:size-9 flex items-center justify-center text-primary bg-primary/10 rounded-xl shadow-lg">
            <Logo iconOnly className="size-5 md:size-6" />
          </div>
          <h2 className="text-lg md:text-xl font-bold tracking-tight text-white hidden sm:block">Content Africa</h2>
        </div>
        
        <nav className="hidden lg:flex items-center gap-6 text-sm">
          <button onClick={() => setView('landing')} className="text-zinc-400 hover:text-white transition-colors font-medium">UGC & Brand Deals</button>
          <button className="text-zinc-400 hover:text-white transition-colors font-medium">Pricing</button>
        </nav>

        <div className="flex items-center gap-4">
          {isAuthenticated ? (
            <>
              <button onClick={() => setView('dashboard')} className="text-zinc-400 hover:text-white transition-colors text-sm font-medium">Dashboard</button>
              <div 
                className="size-9 rounded-full bg-gradient-to-tr from-primary to-rose-500 p-[2px] cursor-pointer overflow-hidden border border-white/10 hover:shadow-glow transition-all" 
                onClick={handleProfileClick}
              >
                <img src={userAvatar || `https://picsum.photos/seed/default/200`} className="w-full h-full rounded-full object-cover" alt="Profile" />
              </div>
            </>
          ) : (
            <>
              <button onClick={() => setView('auth')} className="text-zinc-400 hover:text-white transition-colors text-sm font-medium">Log in</button>
              <button 
                onClick={() => setView('auth')}
                className="bg-primary text-white px-5 py-2.5 rounded-lg text-sm font-semibold hover:bg-primary-hover transition-all"
              >
                Create Account
              </button>
            </>
          )}
        </div>
      </header>

      <main className="relative z-10 max-w-7xl mx-auto px-4 lg:px-8 py-8 md:py-12">
        <div className="mb-8 md:mb-10 text-left">
          <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-3">Influencers & UGC Creators</h1>
          <p className="text-zinc-400 text-base md:text-lg max-w-2xl">
            Find and hire influencers, UGC creators, streamers, and podcasters to promote your brand with authentic content.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 mb-4">
          <div className="flex-1 relative">
            <select 
              value={selectedNiche}
              onChange={(e) => setSelectedNiche(e.target.value)}
              className="w-full bg-[#12121A] border border-white/10 rounded-lg py-3.5 px-4 text-sm text-zinc-300 focus:ring-1 focus:ring-primary focus:border-primary appearance-none cursor-pointer transition-all"
            >
              <option value="">Select niche...</option>
              <option value="Content Creation">Content Creation</option>
              <option value="Beauty">Beauty</option>
              <option value="Skincare">Skincare</option>
              <option value="Business">Business</option>
              <option value="Tech">Tech</option>
              <option value="Lifestyle">Lifestyle</option>
              <option value="Fashion">Fashion</option>
              <option value="Dance">Dance</option>
              <option value="Storytelling">Storytelling</option>
              <option value="Education">Education</option>
              <option value="Health">Health</option>
              <option value="Finance">Finance</option>
            </select>
            <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 pointer-events-none">expand_more</span>
          </div>
          
          <button 
            onClick={() => setIsFilterOpen(!isFilterOpen)}
            className="flex items-center gap-2 px-5 py-3.5 bg-[#12121A] border border-white/10 rounded-lg text-sm text-zinc-300 hover:border-white/20 transition-all"
          >
            <span className="material-symbols-outlined text-lg">tune</span>
            Filter
          </button>
        </div>

        {isFilterOpen && (
          <div className="mb-6 p-4 bg-[#12121A] border border-white/10 rounded-xl animate-fade-in">
            <div className="flex flex-wrap gap-4">
              <div className="flex-1 min-w-[200px]">
                <label className="block text-xs text-zinc-500 mb-2 font-medium">Search</label>
                <input 
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by name..."
                  className="w-full bg-[#0A0A0F] border border-white/10 rounded-lg py-2.5 px-4 text-sm text-white placeholder-zinc-600 focus:ring-1 focus:ring-primary outline-none"
                />
              </div>
              <div className="flex-1 min-w-[200px]">
                <label className="block text-xs text-zinc-500 mb-2 font-medium">Location</label>
                <select 
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full bg-[#0A0A0F] border border-white/10 rounded-lg py-2.5 px-4 text-sm text-zinc-300 appearance-none cursor-pointer focus:ring-1 focus:ring-primary outline-none"
                >
                  <option value="">All Locations</option>
                  <option value="Nigeria">Nigeria</option>
                  <option value="Kenya">Kenya</option>
                  <option value="South Africa">South Africa</option>
                  <option value="Ghana">Ghana</option>
                </select>
              </div>
              <div className="flex items-end">
                <button 
                  onClick={clearFilters}
                  className="text-sm text-primary hover:text-rose-400 font-medium transition-colors"
                >
                  Clear All
                </button>
              </div>
            </div>
          </div>
        )}

        <button className="flex items-center gap-2 text-primary hover:text-rose-400 text-sm font-medium mb-8 transition-colors group">
          <span className="material-symbols-outlined text-lg group-hover:rotate-12 transition-transform">auto_awesome</span>
          Try AI Search
        </button>

        {loading ? (
          <div className="flex items-center justify-center py-32">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
          </div>
        ) : displayedCreators.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-32 text-center">
            <span className="material-symbols-outlined text-6xl text-zinc-700 mb-4">search_off</span>
            <h3 className="text-xl font-bold text-white mb-2">No creators found</h3>
            <p className="text-zinc-500 max-w-md">
              No verified creators match your current filters. Try adjusting your search criteria or check back later.
            </p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-5">
              {displayedCreators.map((creator, index) => (
                <CreatorCard 
                  key={creator.id} 
                  creator={creator} 
                  onView={() => handleViewProfile(creator.id)}
                  index={index}
                />
              ))}
            </div>

            {hasMore && (
              <div className="flex justify-center mt-12">
                <button 
                  onClick={loadMore}
                  className="text-primary hover:text-rose-400 text-sm font-medium transition-colors"
                >
                  Load More
                </button>
              </div>
            )}
          </>
        )}
      </main>

      <footer className="relative z-10 border-t border-white/5 bg-[#0A0A0F] mt-20">
        <div className="max-w-7xl mx-auto px-4 lg:px-8 py-12">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="size-8 flex items-center justify-center text-primary bg-primary/10 rounded-lg">
                  <Logo iconOnly className="size-5" />
                </div>
              </div>
            </div>
            
            <div>
              <h4 className="text-white font-semibold mb-4">Explore</h4>
              <ul className="space-y-2 text-sm text-zinc-500">
                <li><button className="hover:text-white transition-colors">Communities</button></li>
                <li><button className="hover:text-white transition-colors">Pricing</button></li>
                <li><button className="hover:text-white transition-colors">Resources</button></li>
              </ul>
            </div>
            
            <div>
              <h4 className="text-white font-semibold mb-4">Legal</h4>
              <ul className="space-y-2 text-sm text-zinc-500">
                <li><button className="hover:text-white transition-colors">Privacy</button></li>
                <li><button className="hover:text-white transition-colors">Terms & Conditions</button></li>
              </ul>
            </div>
            
            <div>
              <h4 className="text-white font-semibold mb-4">Contact</h4>
              <ul className="space-y-2 text-sm text-zinc-500">
                <li><button className="hover:text-white transition-colors">Contact Us</button></li>
              </ul>
              <div className="flex items-center gap-3 mt-4">
                <button className="text-zinc-500 hover:text-white transition-colors">
                  <span className="material-symbols-outlined">photo_camera</span>
                </button>
                <button className="text-zinc-500 hover:text-white transition-colors">
                  <span className="material-symbols-outlined">music_note</span>
                </button>
                <button className="text-zinc-500 hover:text-white transition-colors">
                  <span className="material-symbols-outlined">close</span>
                </button>
                <button className="text-zinc-500 hover:text-white transition-colors">
                  <span className="material-symbols-outlined">work</span>
                </button>
                <button className="text-zinc-500 hover:text-white transition-colors">
                  <span className="material-symbols-outlined">play_circle</span>
                </button>
              </div>
            </div>
          </div>
          
          <div className="border-t border-white/5 mt-8 pt-8 text-center text-sm text-zinc-600">
            © 2026 Content Africa. All Rights Reserved.
          </div>
        </div>
      </footer>
    </div>
  );
};

const CreatorCard: React.FC<{ creator: any; onView: () => void; index: number }> = ({ creator, onView, index }) => {
  const extData = creator.extendedData || creator.extended_data || {};
  const nicheData = extData.niche || {};
  const allNiches = [nicheData.primary, ...(nicheData.secondary || [])].filter(Boolean);
  
  if (allNiches.length === 0 && creator.specialization) {
    allNiches.push(creator.specialization);
  }
  if (allNiches.length === 0) {
    allNiches.push('Creator');
  }

  const displayedNiches = allNiches.slice(0, 2);
  const extraCount = allNiches.length - 2;
  const fullName = creator.fullName || creator.full_name || 'Creator';
  const avatarUrl = creator.avatarUrl || creator.avatar_url || `https://picsum.photos/seed/${creator.id}/400/500`;

  return (
    <article 
      onClick={onView}
      className="relative aspect-[4/5] rounded-2xl overflow-hidden cursor-pointer group animate-fade-in"
      style={{ animationDelay: `${index * 0.05}s` }}
    >
      <img 
        src={avatarUrl}
        alt={fullName}
        className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
      />
      
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"></div>
      
      <div className="absolute bottom-0 left-0 right-0 p-4">
        <h3 className="text-white font-semibold text-base mb-2">{fullName}</h3>
        
        <div className="flex flex-wrap items-center gap-1.5">
          {displayedNiches.map((niche, i) => (
            <span 
              key={i}
              className={`px-2.5 py-1 rounded-md text-[10px] font-medium text-white ${getNicheColor(niche)}`}
            >
              {niche}
            </span>
          ))}
          {extraCount > 0 && (
            <span className="px-2.5 py-1 rounded-md text-[10px] font-medium text-white bg-zinc-700">
              +{extraCount}
            </span>
          )}
        </div>
      </div>
    </article>
  );
};

export default DiscoveryPage;
