
import React, { useContext, useState, useMemo, useEffect } from 'react';
import { ThemeContext } from '../App';
import { Logo } from './Logo';

export const DiscoveryPage: React.FC = () => {
  const { setView, userName, setSelectedProfileId, userAvatar } = useContext(ThemeContext);
  
  const [creators, setCreators] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const creatorsPerPage = 12;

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

  const categories = ['All', 'Beauty', 'Lifestyle', 'Tech', 'Fashion', 'Finance', 'Travel', 'Food', 'Fitness'];

  const filteredCreators = useMemo(() => {
    return creators.filter(c => {
      if (c.role !== 'creator') return false;
      const isVerified = c.isVerified || c.is_verified;
      if (!isVerified) return false;

      const fullName = c.fullName || c.full_name || '';
      const matchesSearch = searchQuery === '' || 
        fullName.toLowerCase().includes(searchQuery.toLowerCase()) || 
        (c.bio && c.bio.toLowerCase().includes(searchQuery.toLowerCase()));

      if (selectedCategory === 'All') return matchesSearch;

      const extData = c.extendedData || c.extended_data || {};
      const nicheData = extData.niche || {};
      const allNiches = [nicheData.primary, ...(nicheData.secondary || [])].filter(Boolean);
      const matchesCategory = allNiches.some(n => n.toLowerCase().includes(selectedCategory.toLowerCase())) ||
        (c.bio && c.bio.toLowerCase().includes(selectedCategory.toLowerCase()));

      return matchesSearch && matchesCategory;
    });
  }, [creators, searchQuery, selectedCategory]);

  const visibleCreators = useMemo(() => {
    return filteredCreators.slice(0, page * creatorsPerPage);
  }, [filteredCreators, page]);

  const hasMore = visibleCreators.length < filteredCreators.length;

  const handleViewProfile = (id: string) => {
    setSelectedProfileId(id);
    setView('profile');
  };

  const handleProfileClick = () => {
    if (isAuthenticated) {
      setView('dashboard');
    } else {
      setView('auth');
    }
  };

  return (
    <div className="min-h-screen bg-white font-sans">
      <header className="sticky top-0 z-50 bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3 cursor-pointer" onClick={() => setView('landing')}>
              <div className="size-9 flex items-center justify-center text-primary bg-primary/10 rounded-xl">
                <Logo iconOnly className="size-6" />
              </div>
              <span className="text-xl font-bold text-gray-900 hidden sm:block">Content Africa</span>
            </div>

            <nav className="hidden md:flex items-center gap-8">
              <button onClick={() => setView(isAuthenticated ? 'dashboard' : 'auth')} className="text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors">Dashboard</button>
              <button className="text-sm font-semibold text-primary">Discovery</button>
              <button onClick={() => !isAuthenticated && setView('auth')} className="text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors">Campaigns</button>
            </nav>

            <div className="flex items-center gap-4">
              {isAuthenticated ? (
                <div 
                  className="size-9 rounded-full overflow-hidden cursor-pointer border-2 border-gray-100 hover:border-primary transition-colors" 
                  onClick={handleProfileClick}
                >
                  <img src={userAvatar || `https://picsum.photos/seed/default/200`} className="w-full h-full object-cover" alt="Profile" />
                </div>
              ) : (
                <button 
                  onClick={() => setView('auth')}
                  className="bg-primary text-white px-5 py-2.5 rounded-full text-sm font-semibold hover:bg-primary/90 transition-all"
                >
                  Sign In
                </button>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
        <div className="text-center mb-10">
          <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 mb-4">
            Influencers & UGC Creators
          </h1>
          <p className="text-gray-600 text-lg max-w-2xl mx-auto">
            Find and hire influencers, UGC creators, and content producers to promote your brand with authentic content.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-8">
          <div className="relative w-full sm:w-auto">
            <select 
              value={selectedCategory}
              onChange={(e) => { setSelectedCategory(e.target.value); setPage(1); }}
              className="w-full sm:w-48 appearance-none bg-white border border-gray-200 rounded-xl py-3 px-4 pr-10 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary cursor-pointer"
            >
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat === 'All' ? 'All Categories' : cat}</option>
              ))}
            </select>
            <span className="material-symbols-outlined absolute right-3 top-3 text-gray-400 pointer-events-none text-lg">expand_more</span>
          </div>

          <div className="relative w-full sm:w-80">
            <span className="material-symbols-outlined absolute left-4 top-3 text-gray-400 text-xl">search</span>
            <input 
              value={searchQuery}
              onChange={(e) => { setSearchQuery(e.target.value); setPage(1); }}
              className="w-full bg-white border border-gray-200 rounded-xl py-3 pl-12 pr-4 text-sm text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary" 
              placeholder="Search creators..." 
              type="text"
            />
          </div>

          <button className="w-full sm:w-auto flex items-center justify-center gap-2 bg-gradient-to-r from-purple-600 to-pink-500 text-white px-6 py-3 rounded-xl text-sm font-semibold hover:opacity-90 transition-all">
            <span className="material-symbols-outlined text-lg">auto_awesome</span>
            Try A.I Search
          </button>
        </div>

        <div className="flex items-center justify-center gap-2 mb-8 overflow-x-auto pb-2 no-scrollbar">
          {categories.slice(1).map(cat => (
            <button
              key={cat}
              onClick={() => { setSelectedCategory(selectedCategory === cat ? 'All' : cat); setPage(1); }}
              className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
                selectedCategory === cat 
                  ? 'bg-primary text-white' 
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary"></div>
          </div>
        ) : visibleCreators.length === 0 ? (
          <div className="text-center py-20">
            <span className="material-symbols-outlined text-6xl text-gray-300 mb-4">person_search</span>
            <h3 className="text-xl font-semibold text-gray-700 mb-2">No creators found</h3>
            <p className="text-gray-500">Try adjusting your filters or search query</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
              {visibleCreators.map((creator, i) => (
                <CreatorCard 
                  key={creator.id} 
                  creator={creator} 
                  onView={() => handleViewProfile(creator.id)}
                  index={i}
                />
              ))}
            </div>

            {hasMore && (
              <div className="mt-12 flex justify-center">
                <button 
                  onClick={() => setPage(p => p + 1)}
                  className="px-8 py-3 bg-primary text-white rounded-xl font-semibold hover:bg-primary/90 transition-all"
                >
                  Load More
                </button>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
};

const CreatorCard = ({ creator, onView, index }: any) => {
  const extData = creator.extendedData || creator.extended_data || {};
  const nicheData = extData.niche || {};
  const allTags = [nicheData.primary, ...(nicheData.secondary || [])].filter(Boolean);
  
  if (allTags.length === 0 && creator.specialization) {
    allTags.push(creator.specialization);
  }
  if (allTags.length === 0) {
    allTags.push('Content Creator');
  }

  const visibleTags = allTags.slice(0, 2);
  const remainingCount = allTags.length - 2;

  const fullName = creator.fullName || creator.full_name || 'Creator';
  const avatarUrl = creator.avatarUrl || creator.avatar_url || `https://picsum.photos/seed/${creator.id}/400/400`;

  return (
    <div 
      onClick={onView}
      className="group bg-white border border-gray-100 rounded-2xl overflow-hidden hover:shadow-xl hover:border-gray-200 transition-all duration-300 cursor-pointer"
      style={{ animationDelay: `${index * 0.05}s` }}
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-gray-100">
        <img 
          src={avatarUrl} 
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
          alt={fullName}
          onError={(e) => {
            (e.target as HTMLImageElement).src = `https://picsum.photos/seed/${creator.id}/400/400`;
          }}
        />
        {(creator.isVerified || creator.is_verified) && (
          <div className="absolute top-3 right-3 bg-blue-500 text-white rounded-full p-1.5 shadow-lg">
            <span className="material-symbols-outlined text-sm font-bold">verified</span>
          </div>
        )}
      </div>

      <div className="p-4">
        <h3 className="text-lg font-bold text-gray-900 mb-3 group-hover:text-primary transition-colors">
          {fullName}
        </h3>
        
        <div className="flex flex-wrap items-center gap-2">
          {visibleTags.map((tag, i) => (
            <span 
              key={i}
              className="px-3 py-1 bg-gray-100 text-gray-600 rounded-full text-xs font-medium"
            >
              {tag.toLowerCase()}
            </span>
          ))}
          {remainingCount > 0 && (
            <span className="px-3 py-1 bg-primary/10 text-primary rounded-full text-xs font-semibold">
              +{remainingCount}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default DiscoveryPage;
