
import React, { useContext, useState, useEffect, useMemo } from 'react';
import { ThemeContext } from '../App';
import { Logo } from './Logo';
import { Navbar } from './Navbar';

type ProfileTab = 'overview' | 'portfolio' | 'audience' | 'reviews';

export const CreatorProfileView: React.FC = () => {
  const { setView, selectedProfileId, setSelectedProfileId, userName, userRole } = useContext(ThemeContext);

  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [data, setData] = useState<any>({});
  const [activeTab, setActiveTab] = useState<ProfileTab>('overview');
  const [portfolioFilter, setPortfolioFilter] = useState('All Works');
  const [platformFilter, setPlatformFilter] = useState('all');
  
  const [showProposalModal, setShowProposalModal] = useState(false);
  const [proposalForm, setProposalForm] = useState({
    title: '',
    description: '',
    budget: '',
    deliverables: '',
    timeline: '',
    brandNotes: ''
  });
  const [proposalSubmitting, setProposalSubmitting] = useState(false);
  const [proposalSuccess, setProposalSuccess] = useState(false);

  // Messaging state
  const [showMessageModal, setShowMessageModal] = useState(false);
  const [messageForm, setMessageForm] = useState({ subject: '', message: '' });
  const [messageSending, setMessageSending] = useState(false);
  const [messageSuccess, setMessageSuccess] = useState(false);

  // Permission Logic
  const isAuthenticated = userName && userName !== 'Guest';
  const isBrand = userRole === 'brand';
  const canSeePremiumTabs = isAuthenticated && isBrand;

  useEffect(() => {
    const fetchProfile = async () => {
      if (!selectedProfileId) {
        setUser(null);
        setData({});
        setLoading(false);
        return;
      }
      setUser(null);
      setData({});
      setLoading(true);
      try {
        const response = await fetch(`/api/profiles/${selectedProfileId}`);
        if (response.ok) {
          const profile = await response.json();
          if (profile) {
            setUser({
              fullName: profile.fullName || profile.full_name,
              location: profile.location,
              languages: profile.languages,
              bio: profile.bio,
              handle: profile.handle,
              id: profile.id,
              avatarUrl: profile.avatarUrl || profile.avatar_url,
              isVerified: profile.isVerified || profile.is_verified || false
            });
            setData(profile.extendedData || profile.extended_data || {});
          }
        }
      } catch (err) {
        console.error('Failed to fetch profile:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [selectedProfileId]);

  const handleBack = () => {
    setSelectedProfileId(null);
    setView('discovery');
  };

  const handleSendProposal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProfileId) return;
    
    setProposalSubmitting(true);
    try {
      const response = await fetch('/api/proposals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          creatorId: selectedProfileId,
          ...proposalForm
        })
      });
      
      if (response.ok) {
        setProposalSuccess(true);
        setTimeout(() => {
          setShowProposalModal(false);
          setProposalSuccess(false);
          setProposalForm({ title: '', description: '', budget: '', deliverables: '', timeline: '', brandNotes: '' });
        }, 2000);
      }
    } catch (err) {
      console.error('Failed to send proposal:', err);
    } finally {
      setProposalSubmitting(false);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProfileId || !messageForm.message.trim()) return;
    
    setMessageSending(true);
    try {
      const response = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          receiverId: selectedProfileId,
          content: messageForm.subject 
            ? `${messageForm.subject}\n\n${messageForm.message}` 
            : messageForm.message
        })
      });
      
      if (response.ok) {
        setMessageSuccess(true);
        setTimeout(() => {
          setShowMessageModal(false);
          setMessageSuccess(false);
          setMessageForm({ subject: '', message: '' });
        }, 2000);
      } else {
        const error = await response.json().catch(() => ({}));
        if (error.reason) {
          alert(error.reason + (error.hint ? '\n\n' + error.hint : ''));
        } else {
          alert('We couldn\'t deliver your message right now. Please check your connection and try again.');
        }
      }
    } catch (err) {
      console.error('Failed to send message:', err);
      alert('Something went wrong while sending your message. Please try again in a moment.');
    } finally {
      setMessageSending(false);
    }
  };

  if (loading) {
    return (
      <div className="h-screen flex flex-col items-center justify-center bg-slate-50 dark:bg-black text-slate-900 dark:text-white transition-colors duration-300">
        <div className="w-12 h-12 border-4 border-slate-200 dark:border-white/10 border-t-primary rounded-full animate-spin mb-6"></div>
        <p className="font-black uppercase tracking-[0.4em] text-xs">Syncing Talent Profile...</p>
      </div>
    );
  }

  if (!selectedProfileId || !user) {
    return (
      <div className="h-screen flex flex-col items-center justify-center bg-slate-50 dark:bg-black text-slate-900 dark:text-white px-6 text-center transition-colors duration-300">
        <span className="material-symbols-outlined text-6xl text-slate-300 dark:text-zinc-700 mb-6">person_search</span>
        <h2 className="text-2xl font-black mb-3">Select a Creator</h2>
        <p className="text-slate-500 dark:text-zinc-500 mb-8 max-w-md">Browse our discovery page to find verified creators and view their detailed profiles.</p>
        <button onClick={handleBack} className="bg-primary text-white px-8 py-3 rounded-full font-bold hover:bg-primary-hover transition-all">Browse Creators</button>
      </div>
    );
  }

  const renderLockedState = (tabName: string) => (
    <div className="py-20 md:py-32 flex flex-col items-center justify-center text-center animate-fade-in px-6">
      <div className="size-20 md:size-24 rounded-[1.5rem] md:rounded-[2rem] bg-primary/10 flex items-center justify-center text-primary mb-6 md:mb-8 border border-primary/20">
        <span className="material-symbols-outlined text-3xl md:text-4xl">lock</span>
      </div>
      <h3 className="text-xl md:text-2xl font-bold mb-3">Premium Insights Locked</h3>
      <p className="text-slate-500 dark:text-zinc-500 max-w-md mx-auto mb-8 md:mb-10 leading-relaxed text-sm md:text-base">
        Detailed {tabName} data is exclusively available to authenticated Brand Partners. Upgrade your account or sign in as a brand to access these metrics.
      </p>
      <div className="flex flex-col sm:flex-row gap-3 md:gap-4 w-full sm:w-auto">
        <button onClick={() => setView('auth')} className="bg-primary text-white px-8 py-4 rounded-full font-bold text-xs md:text-sm uppercase tracking-widest shadow-xl active:scale-95">Brand Sign In</button>
        <button onClick={handleBack} className="border border-slate-200 dark:border-white/10 text-slate-500 dark:text-zinc-400 px-8 py-4 rounded-full font-bold text-xs md:text-sm uppercase tracking-widest hover:bg-slate-100 dark:hover:bg-white/5 transition-all active:scale-95">Back to List</button>
      </div>
    </div>
  );

  const renderOverview = () => (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-8 text-left animate-fade-in">
      <div className="lg:col-span-8 space-y-8 md:space-y-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
          <ProfileStatCard label="Total Reach" value={data.stats?.totalReach || "--"} />
          <ProfileStatCard label="Engagement" value={data.stats?.engagement || "--"} highlight />
          <ProfileStatCard label="Avg. Likes" value={data.stats?.avgLikes || "--"} />
          <ProfileStatCard label="Completion" value={data.stats?.completion || "--"} />
        </div>

        <div className="space-y-4">
          <h3 className="text-lg md:text-xl font-bold px-1">About {user.fullName.split(' ')[0]}</h3>
          <div className="p-6 md:p-8 rounded-[1.5rem] md:rounded-[2rem] bg-[#141414]/50 border border-white/5 backdrop-blur-sm leading-relaxed text-zinc-400 text-sm md:text-base">
            {user.bio || "I am a content creator passionate about showcasing the vibrant intersection of modern technology and African lifestyle."}
          </div>
        </div>

        <div className="space-y-6">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-lg md:text-xl font-bold">Featured Content</h3>
          </div>
          {(data.portfolioItems && data.portfolioItems.length > 0) || (data.featuredContent && data.featuredContent.length > 0) ? (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 md:gap-5">
              {(data.portfolioItems || data.featuredContent || []).map((item: any, i: number) => (
                <div key={item.id || i} className="group relative rounded-2xl overflow-hidden bg-slate-100 dark:bg-[#141414] border border-slate-200 dark:border-white/5 hover:border-primary/30 transition-all">
                  <div className="aspect-video relative">
                    {item.imageUrl ? (
                      <img src={item.imageUrl} alt={item.title} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200 dark:from-zinc-900 dark:to-zinc-800">
                        <span className="material-symbols-outlined text-4xl text-slate-400 dark:text-zinc-600">
                          {item.type === 'video' ? 'play_circle' : item.type === 'photo' ? 'image' : 'article'}
                        </span>
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-all"></div>
                  </div>
                  <div className="p-4">
                    <h4 className="font-bold text-slate-900 dark:text-white text-sm mb-1 truncate">{item.title}</h4>
                    {item.description && (
                      <p className="text-slate-500 dark:text-zinc-500 text-xs line-clamp-2 mb-2">{item.description}</p>
                    )}
                    {item.link && (
                      <a 
                        href={item.link} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-primary text-xs font-medium hover:underline flex items-center gap-1"
                      >
                        <span className="material-symbols-outlined text-xs">open_in_new</span>
                        View Content
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-slate-100 dark:bg-[#141414] rounded-2xl p-8 border border-slate-200 dark:border-white/5 text-center">
              <span className="material-symbols-outlined text-3xl text-slate-400 dark:text-zinc-700 mb-2 block">video_library</span>
              <p className="text-slate-500 dark:text-zinc-500 text-sm">No featured content yet</p>
            </div>
          )}
        </div>

        <div className="space-y-6">
          <h3 className="text-lg md:text-xl font-bold px-1">Services & Rates</h3>
          {data.services && data.services.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-5">
              {data.services.map((service: any, i: number) => (
                <ServiceCard key={i} title={service.title} price={service.price} desc={service.description} tags={service.tags || []} icon={service.icon || "campaign"} wide={i === 2} />
              ))}
            </div>
          ) : (
            <div className="bg-[#141414] rounded-2xl p-8 border border-white/5 text-center">
              <span className="material-symbols-outlined text-3xl text-zinc-700 mb-2 block">sell</span>
              <p className="text-zinc-500 text-sm">No services listed yet</p>
            </div>
          )}
        </div>
      </div>

      <div className="lg:col-span-4 space-y-6">
        <div className="bg-[#141414]/80 backdrop-blur-sm rounded-[1.5rem] md:rounded-[2rem] p-6 md:p-8 border border-white/5 space-y-8 md:space-y-10">
          <h3 className="text-base md:text-lg font-bold flex items-center gap-2"><span className="material-symbols-outlined text-primary">pie_chart</span> Quick Audience</h3>
          {data.audience ? (
            <>
              <div className="space-y-4">
                <p className="text-zinc-500 text-[9px] md:text-[10px] font-black uppercase tracking-widest">Gender Distribution</p>
                <div className="h-3 w-full rounded-full bg-[#0F0F0F] border border-white/5 overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-primary to-rose-600" style={{ width: `${data.audience.female || 50}%` }}></div>
                </div>
                <div className="flex justify-between text-[10px] md:text-xs font-bold">
                  <div className="flex items-center gap-2"><span className="size-2 rounded-full bg-primary"></span> Female {data.audience.female || '--'}%</div>
                  <div className="flex items-center gap-2"><span className="size-2 rounded-full bg-white/10"></span> Male {data.audience.male || '--'}%</div>
                </div>
              </div>
              <div className="space-y-4 md:space-y-5">
                <p className="text-zinc-500 text-[9px] md:text-[10px] font-black uppercase tracking-widest">Age Range</p>
                {data.audience.ageRanges && data.audience.ageRanges.length > 0 ? (
                  data.audience.ageRanges.map((range: any, i: number) => (
                    <AgeBar key={i} label={range.label} percent={range.percent} />
                  ))
                ) : (
                  <p className="text-zinc-600 text-sm">No age data available</p>
                )}
              </div>
              <div className="space-y-4">
                <p className="text-zinc-500 text-[9px] md:text-[10px] font-black uppercase tracking-widest">Top Locations</p>
                {data.audience.geo && data.audience.geo.length > 0 ? (
                  data.audience.geo.slice(0, 2).map((loc: any, i: number) => (
                    <LocationItem key={i} name={loc.country} percent={`${loc.percent}%`} seed={loc.country.toLowerCase().slice(0, 2)} />
                  ))
                ) : (
                  <p className="text-zinc-600 text-sm">No location data available</p>
                )}
              </div>
            </>
          ) : (
            <div className="text-center py-4">
              <span className="material-symbols-outlined text-3xl text-zinc-700 mb-2 block">group</span>
              <p className="text-zinc-500 text-sm">No audience data available</p>
            </div>
          )}
        </div>
        <div className="bg-[#141414]/80 backdrop-blur-sm rounded-[1.5rem] md:rounded-[2rem] p-6 md:p-8 border border-white/5">
          <h3 className="text-base md:text-lg font-bold mb-6">Past Clients</h3>
          {data.pastClients && data.pastClients.length > 0 ? (
            <div className="grid grid-cols-3 gap-2 md:gap-3">
              {data.pastClients.slice(0, 3).map((client: string, i: number) => (
                <ClientLogo key={i} color="bg-zinc-700" label={client} />
              ))}
            </div>
          ) : (
            <div className="text-center py-4">
              <span className="text-zinc-600 text-sm">No past clients listed</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  const renderPortfolio = () => {
    if (!canSeePremiumTabs) return renderLockedState('Portfolio');
    
    const hasPortfolio = data.portfolio && data.portfolio.length > 0;
    
    return (
      <div className="animate-fade-in space-y-6 md:space-y-10">
        {!hasPortfolio ? (
          <div className="bg-[#141414] rounded-2xl p-12 border border-white/5 text-center">
            <span className="material-symbols-outlined text-5xl text-zinc-700 mb-4 block">folder_open</span>
            <h4 className="text-white text-lg font-bold mb-2">No Portfolio Items Yet</h4>
            <p className="text-zinc-500 text-sm max-w-md mx-auto">This creator hasn't added any portfolio items yet. Check back later for their work samples and campaign deliverables.</p>
          </div>
        ) : (
          <>
            <div className="flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-2">
                {['All Works', 'Tech', 'Lifestyle', 'Video', 'Photography'].map(tab => (
                  <button
                    key={tab}
                    onClick={() => setPortfolioFilter(tab)}
                    className={`px-4 md:px-6 py-2 md:py-2.5 rounded-full text-[8px] md:text-[10px] font-black uppercase tracking-widest transition-all ${portfolioFilter === tab ? 'bg-primary text-white' : 'bg-[#141414] text-zinc-500 border border-white/5 hover:border-white/10'}`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-3 md:gap-4 shrink-0">
                <span className="text-[8px] md:text-[9px] font-black uppercase text-zinc-500 tracking-[0.2em]">Platform:</span>
                <div className="flex items-center bg-[#141414] rounded-xl border border-white/5 p-1">
                   <PortfolioPlatformBtn active={platformFilter === 'all'} icon="grid_view" onClick={() => setPlatformFilter('all')} />
                   <PortfolioPlatformBtn active={platformFilter === 'instagram'} icon="photo_camera" onClick={() => setPlatformFilter('instagram')} />
                   <PortfolioPlatformBtn active={platformFilter === 'tiktok'} icon="music_note" onClick={() => setPlatformFilter('tiktok')} />
                   <PortfolioPlatformBtn active={platformFilter === 'youtube'} icon="play_circle" onClick={() => setPlatformFilter('youtube')} />
                </div>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
              {data.portfolio.map((item: any, i: number) => (
                <PortfolioItem 
                  key={i}
                  title={item.title} 
                  platform={item.platform || 'CONTENT'}
                  type={item.type || 'video'}
                  duration={item.duration}
                  stats={item.stats || []}
                  tags={item.tags}
                  seed={item.seed || `portfolio-${i}`}
                  aspect={item.aspect || 'aspect-video'}
                  rowSpan={item.rowSpan}
                />
              ))}
            </div>
          </>
        )}
      </div>
    );
  };

  const renderAudience = () => {
    if (!canSeePremiumTabs) return renderLockedState('Audience');
    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-8 text-left animate-fade-in">
        <div className="lg:col-span-8 flex flex-col gap-6 md:gap-8">
          <div className="bg-[#141414] rounded-[1.5rem] md:rounded-[2rem] p-6 md:p-8 border border-white/5 shadow-xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 gap-4">
              <div>
                <h3 className="text-white text-lg md:text-xl font-bold">Follower Growth</h3>
                <p className="text-zinc-500 text-xs md:text-sm mt-1">Monthly net growth across all platforms</p>
              </div>
              <select className="bg-[#0F0F0F] border border-white/5 text-zinc-400 text-[10px] md:text-xs rounded-xl px-4 py-2 outline-none focus:border-primary transition-all">
                <option>Last 6 Months</option>
                <option>Last Year</option>
              </select>
            </div>
            
            <div className="relative h-48 md:h-64 w-full">
              <svg className="w-full h-full" preserveAspectRatio="none" viewBox="0 0 800 200">
                <defs>
                  <linearGradient id="growthGradient" x1="0%" x2="0%" y1="0%" y2="100%">
                    <stop offset="0%" stopColor="#7e1627" stopOpacity="0.3"></stop>
                    <stop offset="100%" stopColor="#7e1627" stopOpacity="0"></stop>
                  </linearGradient>
                </defs>
                <path d="M0,180 C100,160 200,170 300,120 C400,70 500,90 600,40 C700,-10 800,20 800,20 L800,200 L0,200 Z" fill="url(#growthGradient)"></path>
                <path className="chart-line" d="M0,180 C100,160 200,170 300,120 C400,70 500,90 600,40 C700,-10 800,20 800,20" fill="none" stroke="#7e1627" strokeWidth="3" style={{ strokeDasharray: 1000, strokeDashoffset: 1000, animation: 'dash 3s linear forwards' }}></path>
                <circle cx="300" cy="120" fill="#7e1627" r="4"></circle>
                <circle cx="600" cy="40" fill="#7e1627" r="4"></circle>
              </svg>
              <div className="absolute inset-x-0 bottom-0 flex justify-between px-2 text-[8px] md:text-[10px] font-black uppercase text-zinc-600 tracking-widest">
                <span>Jan</span><span>Feb</span><span>Mar</span><span>Apr</span><span>May</span><span>Jun</span>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 md:gap-6 mt-10 md:mt-12 pt-6 md:pt-8 border-t border-white/5">
              <div>
                <p className="text-zinc-500 text-[8px] md:text-[10px] font-black uppercase tracking-widest mb-1">Total New</p>
                <p className="text-lg md:text-2xl font-black text-white">+14.2K</p>
              </div>
              <div>
                <p className="text-zinc-500 text-[8px] md:text-[10px] font-black uppercase tracking-widest mb-1">Growth Rate</p>
                <p className="text-lg md:text-2xl font-black text-emerald-500">+8.4%</p>
              </div>
              <div>
                <p className="text-zinc-500 text-[8px] md:text-[10px] font-black uppercase tracking-widest mb-1">Peak Month</p>
                <p className="text-lg md:text-2xl font-black text-white">May</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
            <div className="bg-[#141414] rounded-[1.5rem] md:rounded-[2rem] p-6 md:p-8 border border-white/5">
              <h3 className="text-white text-base md:text-lg font-bold mb-6 md:mb-8">Audience Interests</h3>
              <div className="space-y-6">
                <InterestBar label="Consumer Tech & Gadgets" percent={82} />
                <InterestBar label="Fashion & Aesthetics" percent={65} />
                <InterestBar label="Travel & Vlog Content" percent={48} />
                <InterestBar label="Personal Finance" percent={34} />
              </div>
            </div>

            <div className="bg-[#141414] rounded-[1.5rem] md:rounded-[2rem] p-6 md:p-8 border border-white/5">
              <h3 className="text-white text-base md:text-lg font-bold mb-6 md:mb-8">Peak Engagement Times</h3>
              <div className="flex items-end justify-between h-24 md:h-32 gap-1.5 mb-6">
                {[30, 45, 40, 55, 90, 100, 70].map((h, i) => (
                  <div key={i} className={`flex-1 rounded-t-lg transition-all duration-500 ${i === 5 ? 'bg-primary' : 'bg-primary/20 hover:bg-primary/40'}`} style={{ height: `${h}%` }}></div>
                ))}
              </div>
              <div className="flex justify-between text-[8px] md:text-[10px] font-black uppercase text-zinc-600 tracking-widest">
                <span>6am</span><span>12pm</span><span>6pm</span><span>12am</span>
              </div>
              <div className="mt-8 p-4 md:p-5 rounded-2xl bg-[#0F0F0F] border border-white/5 flex items-center gap-3 md:gap-4">
                <span className="material-symbols-outlined text-primary text-2xl md:text-3xl">schedule</span>
                <div className="text-left">
                  <p className="text-[8px] md:text-[10px] font-black uppercase text-zinc-500 tracking-widest">Best time to post</p>
                  <p className="text-xs md:text-sm font-bold text-white">Tue & Thu • 18:00 - 21:00 WAT</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-4 flex flex-col gap-6 md:gap-8">
          <div className="bg-[#141414] rounded-[1.5rem] md:rounded-[2rem] p-6 md:p-8 border border-white/5">
            <h3 className="text-white text-base md:text-lg font-bold mb-8 flex items-center gap-2">
              <span className="material-symbols-outlined text-primary">analytics</span>
              Core Demographics
            </h3>
            <div className="mb-10">
              <p className="text-zinc-500 text-[9px] md:text-[10px] font-black uppercase tracking-widest mb-4">Gender split</p>
              <div className="flex h-4 w-full rounded-full overflow-hidden bg-[#0F0F0F] mb-4 border border-white/5">
                <div className="h-full bg-primary" style={{ width: '65%' }}></div>
                <div className="h-full bg-primary/20" style={{ width: '35%' }}></div>
              </div>
              <div className="flex justify-between text-[10px] md:text-xs font-bold">
                <div className="flex items-center gap-2 text-white"><span className="size-2.5 rounded-full bg-primary"></span> Female (65%)</div>
                <div className="flex items-center gap-2 text-zinc-500"><span className="size-2.5 rounded-full bg-primary/20"></span> Male (35%)</div>
              </div>
            </div>
            <div className="space-y-6">
              <p className="text-zinc-500 text-[9px] md:text-[10px] font-black uppercase tracking-widest mb-2">Education Level</p>
              <div className="space-y-4">
                <EducationBar label="University Graduates" percent={72} desc="Bachelors/Masters" />
                <EducationBar label="Currently in University" percent={22} />
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-[#141414] to-[#050505] rounded-[1.5rem] md:rounded-[2rem] p-6 md:p-8 border border-white/5 relative overflow-hidden group shadow-2xl">
            <div className="absolute -right-8 -top-8 size-32 bg-primary/10 rounded-full blur-3xl group-hover:bg-primary/20 transition-all"></div>
            <h3 className="text-white text-base md:text-lg font-bold mb-6">Audience Authenticity</h3>
            <div className="flex items-center justify-center py-6 mb-4">
              <div className="relative size-28 md:size-36">
                <svg className="size-full -rotate-90" viewBox="0 0 36 36">
                  <circle cx="18" cy="18" r="15.915" fill="none" stroke="#0F0F0F" strokeWidth="3" />
                  <circle cx="18" cy="18" r="15.915" fill="none" stroke="#9e1c31" strokeWidth="3" strokeDasharray="94, 100" strokeLinecap="round" />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-2xl md:text-3xl font-black text-white">94%</span>
                  <span className="text-[8px] md:text-[9px] text-zinc-500 font-black uppercase tracking-tighter">Real Users</span>
                </div>
              </div>
            </div>
            <p className="text-[11px] md:text-xs text-zinc-400 text-center leading-relaxed mb-6 md:mb-8">Highly authentic audience with low bot/inactive presence. Engagement originates primarily from Nigeria and the UK.</p>
            <button className="w-full py-3 md:py-4 bg-[#0F0F0F] border border-white/5 rounded-xl md:rounded-2xl text-[9px] md:text-[10px] font-black uppercase tracking-widest text-white hover:bg-white/5 transition-colors shadow-lg">Download Full Data (PDF)</button>
          </div>
        </div>
      </div>
    );
  };

  const renderReviews = () => {
    if (!canSeePremiumTabs) return renderLockedState('Reviews');
    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-8 text-left animate-fade-in">
        <div className="lg:col-span-4 flex flex-col gap-6">
          <div className="bg-[#141414] rounded-[1.5rem] md:rounded-[2rem] p-6 md:p-8 border border-white/5 sticky top-40 shadow-xl">
            <h3 className="text-white text-lg font-bold mb-8">Review Summary</h3>
            <div className="flex items-center gap-6 mb-8 md:mb-10">
              <div className="flex flex-col items-center">
                <span className="text-white text-4xl md:text-5xl font-extrabold tracking-tighter">--</span>
                <span className="text-zinc-500 text-[9px] md:text-xs font-black uppercase mt-1 tracking-widest">No reviews yet</span>
              </div>
              <div className="flex flex-col gap-1 md:gap-1.5 flex-1">
                <div className="flex gap-0.5 text-zinc-600">
                  {[1,2,3,4,5].map(i => <span key={i} className="material-symbols-outlined text-[18px] md:text-[20px]">star</span>)}
                </div>
                <span className="text-zinc-500 text-[9px] md:text-[10px] font-bold">Be the first to review</span>
              </div>
            </div>
            <div className="space-y-6 border-t border-white/5 pt-8">
              <ReviewMetric label="Communication" value="--" percent={0} />
              <ReviewMetric label="Content Quality" value="--" percent={0} />
              <ReviewMetric label="Timeliness" value="--" percent={0} />
            </div>
          </div>
        </div>

        <div className="lg:col-span-8 flex flex-col gap-4 md:gap-6">
          <div className="flex items-center justify-between mb-2 md:mb-4 px-1">
            <h3 className="text-white text-lg md:text-xl font-bold">Reviews</h3>
          </div>
          
          <div className="bg-[#141414] rounded-2xl p-12 border border-white/5 text-center">
            <span className="material-symbols-outlined text-5xl text-zinc-700 mb-4 block">rate_review</span>
            <h4 className="text-white text-lg font-bold mb-2">No Reviews Yet</h4>
            <p className="text-zinc-500 text-sm max-w-md mx-auto">This creator hasn't received any reviews yet. Reviews from brands will appear here after completed collaborations.</p>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="flex-1 flex flex-col bg-slate-50 dark:bg-black text-slate-900 dark:text-white font-sans selection:bg-primary selection:text-white relative min-h-screen transition-colors duration-300 overflow-x-hidden">
      <div className="absolute top-[-200px] left-1/2 -translate-x-1/2 w-[800px] h-[800px] bg-[radial-gradient(circle,_rgba(158,28,49,0.08)_0%,_rgba(0,0,0,0)_70%)] dark:bg-[radial-gradient(circle,_rgba(158,28,49,0.15)_0%,_rgba(0,0,0,0)_70%)] pointer-events-none z-0"></div>

      <Navbar />

      <main className="flex-1 w-full max-w-[1280px] mx-auto px-4 md:px-6 pt-24 md:pt-28 pb-6 md:pb-8 relative z-10">
        <div className="rounded-[1.5rem] md:rounded-[2rem] bg-white/80 dark:bg-[#0F0F0F]/50 backdrop-blur-sm p-6 md:p-8 mb-6 md:mb-8 border border-slate-200 dark:border-white/5 shadow-lg dark:shadow-2xl">
          <div className="flex flex-col lg:flex-row gap-6 md:gap-8 items-center lg:items-center justify-between text-center lg:text-left">
            <div className="flex flex-col sm:flex-row gap-6 md:gap-8 items-center w-full">
              <div className="relative shrink-0 group">
                <div className="absolute inset-0 bg-primary/20 blur-xl rounded-full opacity-0 group-hover:opacity-100 transition-all duration-500"></div>
                {user.avatarUrl ? (
                  <div className="relative bg-center bg-no-repeat bg-cover rounded-full size-24 sm:size-32 md:size-36 border-2 border-primary/30 shadow-2xl" style={{ backgroundImage: `url('${user.avatarUrl}')` }}></div>
                ) : (
                  <div className="relative flex items-center justify-center rounded-full size-24 sm:size-32 md:size-36 border-2 border-primary/30 shadow-2xl bg-gradient-to-br from-burgundy to-dark-maroon">
                    <span className="text-champagne font-bold text-3xl sm:text-4xl md:text-5xl uppercase">
                      {user.fullName?.charAt(0) || 'C'}
                    </span>
                  </div>
                )}
                {user.isVerified && (
                  <div className="absolute bottom-1 right-1 bg-blue-500 text-white rounded-full p-1 border-4 border-[#0F0F0F] flex items-center justify-center shadow-lg" title="Verified Creator">
                    <span className="material-symbols-outlined text-[14px] md:text-[16px] font-bold">verified</span>
                  </div>
                )}
              </div>
              <div className="flex flex-col gap-3 flex-1 overflow-hidden">
                <div className="flex flex-col sm:flex-row flex-wrap items-center gap-2 md:gap-3 justify-center lg:justify-start">
                  <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight truncate max-w-full">{user.fullName}</h1>
                  <div className="flex gap-2">
                    <span className="px-2.5 py-1 rounded-full bg-slate-100 dark:bg-[#141414] border border-slate-200 dark:border-white/5 text-slate-500 dark:text-zinc-400 text-[8px] md:text-[10px] font-black uppercase tracking-wider">Lifestyle</span>
                    <span className="px-2.5 py-1 rounded-full bg-slate-100 dark:bg-[#141414] border border-slate-200 dark:border-white/5 text-slate-500 dark:text-zinc-400 text-[8px] md:text-[10px] font-black uppercase tracking-wider">Tech</span>
                  </div>
                </div>
                <p className="text-slate-500 dark:text-zinc-500 text-sm md:text-base max-w-xl leading-relaxed mx-auto lg:mx-0">
                  {activeTab === 'audience' ? 'Audience Analysis & Demographic Deep-dive • Last updated 2 hours ago' : 
                   activeTab === 'portfolio' ? 'Work History & Campaign Deliverables' : 
                   activeTab === 'reviews' ? 'Verified Client Feedback & Performance Metrics' : (user.bio || "Digital storyteller bridging aesthetics and tech.")}
                </p>
                <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 mt-1 md:mt-2">
                  <span className="flex items-center gap-1.5 text-[10px] md:text-xs text-slate-500 dark:text-zinc-500 font-bold uppercase tracking-widest"><span className="material-symbols-outlined text-[16px] md:text-[18px] text-primary">location_on</span> {user.location}</span>
                  <div className="hidden sm:block h-4 w-px bg-slate-200 dark:bg-white/10"></div>
                  <div className="flex items-center gap-4">
                    <button className="text-slate-400 dark:text-zinc-500 hover:text-slate-900 dark:hover:text-white transition-colors"><span className="material-symbols-outlined text-[18px] md:text-[20px]">photo_camera</span></button>
                    <button className="text-slate-400 dark:text-zinc-500 hover:text-slate-900 dark:hover:text-white transition-colors"><span className="material-symbols-outlined text-[18px] md:text-[20px]">music_note</span></button>
                    <button className="text-slate-400 dark:text-zinc-500 hover:text-slate-900 dark:hover:text-white transition-colors"><span className="material-symbols-outlined text-[18px] md:text-[20px]">play_circle</span></button>
                  </div>
                </div>
              </div>
            </div>
            <div className="w-full lg:w-auto shrink-0 flex flex-col gap-3 sm:flex-row lg:flex-col sm:justify-center">
              {isBrand && isAuthenticated ? (
                <>
                  <button 
                    onClick={() => setShowProposalModal(true)}
                    className="h-12 md:h-14 px-8 md:px-10 bg-gradient-to-br from-burgundy to-dark-maroon text-champagne text-xs md:text-sm font-bold rounded-full shadow-xl shadow-burgundy/20 transition-all flex items-center justify-center gap-2 whitespace-nowrap active:scale-95 hover:scale-105"
                  >
                    <span className="material-symbols-outlined text-[18px] md:text-[20px]">send</span> Send Proposal
                  </button>
                  <button 
                    onClick={() => setShowMessageModal(true)}
                    className="h-12 md:h-14 px-8 md:px-10 bg-champagne/20 dark:bg-burgundy/30 text-burgundy dark:text-champagne border border-burgundy/30 dark:border-champagne/20 text-xs md:text-sm font-bold rounded-full transition-all flex items-center justify-center gap-2 whitespace-nowrap active:scale-95 hover:scale-105 hover:bg-champagne/30 dark:hover:bg-burgundy/40"
                  >
                    <span className="material-symbols-outlined text-[18px] md:text-[20px]">chat</span> Message
                  </button>
                </>
              ) : isAuthenticated ? (
                <button 
                  className="h-12 md:h-14 px-8 md:px-10 bg-slate-200 dark:bg-zinc-800 text-slate-500 dark:text-zinc-400 text-xs md:text-sm font-bold rounded-full flex items-center justify-center gap-2 whitespace-nowrap cursor-not-allowed"
                  disabled
                >
                  <span className="material-symbols-outlined text-[18px] md:text-[20px]">lock</span> Brands Only
                </button>
              ) : (
                <button 
                  onClick={() => setView('auth')}
                  className="h-12 md:h-14 px-8 md:px-10 bg-gradient-to-br from-primary to-[#5a0c1a] text-white text-xs md:text-sm font-bold rounded-full shadow-xl shadow-primary/20 transition-all flex items-center justify-center gap-2 whitespace-nowrap active:scale-95 hover:scale-105"
                >
                  <span className="material-symbols-outlined text-[18px] md:text-[20px]">login</span> Sign In to Propose
                </button>
              )}
              <button onClick={handleBack} className="h-10 md:h-12 px-6 md:px-8 border border-slate-200 dark:border-white/10 rounded-full text-slate-500 dark:text-zinc-400 font-bold text-[10px] md:text-xs uppercase tracking-widest hover:bg-slate-100 dark:hover:bg-white/5 transition-all">Back</button>
            </div>
          </div>
        </div>

        <div className="border-b border-slate-200 dark:border-white/5 mb-8 sticky top-[72px] z-40 bg-white/80 dark:bg-black/80 backdrop-blur-xl -mx-4 px-4 md:px-10 transition-all overflow-x-auto no-scrollbar">
          <div className="flex gap-6 md:gap-10 min-w-max">
            <ProfileTabBtn active={activeTab === 'overview'} icon="dashboard" label="Overview" onClick={() => setActiveTab('overview')} />
            <ProfileTabBtn active={activeTab === 'portfolio'} icon="grid_view" label="Portfolio" onClick={() => setActiveTab('portfolio')} />
            <ProfileTabBtn active={activeTab === 'audience'} icon="group" label="Audience" onClick={() => setActiveTab('audience')} />
            <ProfileTabBtn active={activeTab === 'reviews'} icon="star" label="Reviews" onClick={() => setActiveTab('reviews')} />
          </div>
        </div>

        <div className="pb-20">
          {activeTab === 'overview' && renderOverview()}
          {activeTab === 'audience' && renderAudience()}
          {activeTab === 'portfolio' && renderPortfolio()}
          {activeTab === 'reviews' && renderReviews()}
        </div>
      </main>

      <footer className="mt-auto py-10 md:py-12 border-t border-slate-200 dark:border-white/5 text-center transition-all bg-white/50 dark:bg-[#0F0F0F]/30 shrink-0">
        <div className="max-w-[1280px] mx-auto px-6 md:px-10 flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex items-center gap-3">
             <Logo iconOnly className="h-5 md:h-6 w-auto opacity-50" />
             <p className="text-slate-500 dark:text-zinc-600 text-[8px] md:text-[10px] font-black uppercase tracking-widest">© 2024 Content Africa • All rights reserved</p>
          </div>
          <div className="flex gap-6 md:gap-8 text-slate-400 dark:text-zinc-500 font-bold text-[8px] md:text-[10px] uppercase tracking-widest">
            <a href="#" className="hover:text-slate-900 dark:hover:text-white transition-all">Privacy Policy</a>
            <a href="#" className="hover:text-slate-900 dark:hover:text-white transition-all">Terms</a>
            <a href="#" className="hover:text-slate-900 dark:hover:text-white transition-all">Support</a>
          </div>
        </div>
      </footer>

      {showProposalModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-[#141414] rounded-2xl md:rounded-3xl w-full max-w-lg max-h-[90vh] overflow-y-auto border border-slate-200 dark:border-white/10 shadow-2xl">
            {proposalSuccess ? (
              <div className="p-10 md:p-12 text-center">
                <div className="size-20 mx-auto mb-6 rounded-full bg-emerald-500/20 flex items-center justify-center">
                  <span className="material-symbols-outlined text-4xl text-emerald-500">check_circle</span>
                </div>
                <h3 className="text-2xl font-bold mb-2 text-slate-900 dark:text-white">Proposal Sent!</h3>
                <p className="text-slate-500 dark:text-zinc-400">Your proposal has been sent to {user?.fullName}. They will review and respond soon.</p>
              </div>
            ) : (
              <form onSubmit={handleSendProposal}>
                <div className="p-6 md:p-8 border-b border-slate-200 dark:border-white/5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="size-12 rounded-full bg-primary/10 flex items-center justify-center">
                        <span className="material-symbols-outlined text-xl text-primary">send</span>
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-slate-900 dark:text-white">Send Proposal</h3>
                        <p className="text-sm text-slate-500 dark:text-zinc-400">to {user?.fullName}</p>
                      </div>
                    </div>
                    <button 
                      type="button" 
                      onClick={() => setShowProposalModal(false)}
                      className="size-10 rounded-full hover:bg-slate-100 dark:hover:bg-white/5 flex items-center justify-center transition-all"
                    >
                      <span className="material-symbols-outlined text-slate-500 dark:text-zinc-400">close</span>
                    </button>
                  </div>
                </div>
                
                <div className="p-6 md:p-8 space-y-5">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-zinc-400 mb-2">Campaign Title *</label>
                    <input
                      type="text"
                      required
                      value={proposalForm.title}
                      onChange={(e) => setProposalForm(prev => ({ ...prev, title: e.target.value }))}
                      placeholder="e.g. Summer Fashion Collection Launch"
                      className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-[#0F0F0F] border border-slate-200 dark:border-white/5 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-zinc-600 focus:outline-none focus:border-primary transition-all"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-zinc-400 mb-2">Description *</label>
                    <textarea
                      required
                      rows={3}
                      value={proposalForm.description}
                      onChange={(e) => setProposalForm(prev => ({ ...prev, description: e.target.value }))}
                      placeholder="Describe your campaign goals and what you're looking for..."
                      className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-[#0F0F0F] border border-slate-200 dark:border-white/5 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-zinc-600 focus:outline-none focus:border-primary transition-all resize-none"
                    />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-zinc-400 mb-2">Budget (USD)</label>
                      <input
                        type="text"
                        value={proposalForm.budget}
                        onChange={(e) => setProposalForm(prev => ({ ...prev, budget: e.target.value }))}
                        placeholder="e.g. $2,500"
                        className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-[#0F0F0F] border border-slate-200 dark:border-white/5 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-zinc-600 focus:outline-none focus:border-primary transition-all"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-zinc-400 mb-2">Timeline</label>
                      <input
                        type="text"
                        value={proposalForm.timeline}
                        onChange={(e) => setProposalForm(prev => ({ ...prev, timeline: e.target.value }))}
                        placeholder="e.g. 2 weeks"
                        className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-[#0F0F0F] border border-slate-200 dark:border-white/5 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-zinc-600 focus:outline-none focus:border-primary transition-all"
                      />
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-zinc-400 mb-2">Deliverables</label>
                    <textarea
                      rows={2}
                      value={proposalForm.deliverables}
                      onChange={(e) => setProposalForm(prev => ({ ...prev, deliverables: e.target.value }))}
                      placeholder="e.g. 2 Instagram Reels, 3 Stories, 1 TikTok video"
                      className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-[#0F0F0F] border border-slate-200 dark:border-white/5 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-zinc-600 focus:outline-none focus:border-primary transition-all resize-none"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-zinc-400 mb-2">Additional Notes</label>
                    <textarea
                      rows={2}
                      value={proposalForm.brandNotes}
                      onChange={(e) => setProposalForm(prev => ({ ...prev, brandNotes: e.target.value }))}
                      placeholder="Any other details you'd like to share..."
                      className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-[#0F0F0F] border border-slate-200 dark:border-white/5 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-zinc-600 focus:outline-none focus:border-primary transition-all resize-none"
                    />
                  </div>
                </div>
                
                <div className="p-6 md:p-8 border-t border-slate-200 dark:border-white/5 flex gap-3">
                  <button
                    type="button"
                    onClick={() => setShowProposalModal(false)}
                    className="flex-1 py-3 px-6 rounded-xl border border-slate-200 dark:border-white/10 text-slate-600 dark:text-zinc-400 font-bold hover:bg-slate-50 dark:hover:bg-white/5 transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={proposalSubmitting}
                    className="flex-1 py-3 px-6 rounded-xl bg-gradient-to-br from-primary to-[#5a0c1a] text-white font-bold shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {proposalSubmitting ? (
                      <>
                        <div className="size-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                        Sending...
                      </>
                    ) : (
                      <>
                        <span className="material-symbols-outlined text-lg">send</span>
                        Send Proposal
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Messaging Modal */}
      {showMessageModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-deep-wine rounded-2xl md:rounded-3xl w-full max-w-lg max-h-[90vh] overflow-y-auto border border-burgundy/20 dark:border-champagne/10 shadow-2xl">
            {messageSuccess ? (
              <div className="p-10 md:p-12 text-center">
                <div className="size-20 mx-auto mb-6 rounded-full bg-emerald-500/20 flex items-center justify-center">
                  <span className="material-symbols-outlined text-4xl text-emerald-500">check_circle</span>
                </div>
                <h3 className="text-2xl font-bold mb-2 text-burgundy dark:text-champagne">Message Sent!</h3>
                <p className="text-dark-maroon/70 dark:text-champagne/70">Your message has been delivered to {user?.fullName}. They will respond soon.</p>
              </div>
            ) : (
              <form onSubmit={handleSendMessage}>
                <div className="p-6 border-b border-burgundy/10 dark:border-champagne/10 flex items-center justify-between bg-gradient-to-r from-champagne/20 to-transparent dark:from-burgundy/30">
                  <div>
                    <h3 className="text-xl font-bold text-burgundy dark:text-champagne">Message Creator</h3>
                    <p className="text-dark-maroon/60 dark:text-champagne/60 text-sm mt-1">Send a direct message to {user?.fullName}</p>
                  </div>
                  <button 
                    type="button"
                    onClick={() => setShowMessageModal(false)}
                    className="text-burgundy/60 dark:text-champagne/60 hover:text-burgundy dark:hover:text-champagne p-2 rounded-lg hover:bg-burgundy/10 dark:hover:bg-champagne/10 transition-all"
                  >
                    <span className="material-symbols-outlined">close</span>
                  </button>
                </div>

                <div className="p-6 space-y-5">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-burgundy dark:text-champagne/80 mb-2">Subject (Optional)</label>
                    <input
                      type="text"
                      value={messageForm.subject}
                      onChange={(e) => setMessageForm(prev => ({ ...prev, subject: e.target.value }))}
                      placeholder="e.g. Interested in working together"
                      className="w-full px-4 py-3 rounded-xl bg-champagne/20 dark:bg-dark-maroon/40 border border-burgundy/20 dark:border-champagne/10 text-burgundy dark:text-champagne placeholder-burgundy/40 dark:placeholder-champagne/40 focus:outline-none focus:border-burgundy dark:focus:border-champagne transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-burgundy dark:text-champagne/80 mb-2">Message *</label>
                    <textarea
                      value={messageForm.message}
                      onChange={(e) => setMessageForm(prev => ({ ...prev, message: e.target.value }))}
                      placeholder="Write your message here..."
                      rows={5}
                      required
                      className="w-full px-4 py-3 rounded-xl bg-champagne/20 dark:bg-dark-maroon/40 border border-burgundy/20 dark:border-champagne/10 text-burgundy dark:text-champagne placeholder-burgundy/40 dark:placeholder-champagne/40 focus:outline-none focus:border-burgundy dark:focus:border-champagne transition-all resize-none"
                    />
                  </div>
                </div>

                <div className="p-6 border-t border-burgundy/10 dark:border-champagne/10 flex justify-end gap-3 bg-gradient-to-r from-transparent to-champagne/10 dark:to-burgundy/20">
                  <button 
                    type="button"
                    onClick={() => setShowMessageModal(false)} 
                    className="px-6 py-3 rounded-xl border border-burgundy/20 dark:border-champagne/20 text-burgundy dark:text-champagne font-bold text-sm hover:bg-burgundy/10 dark:hover:bg-champagne/10 transition-all"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    disabled={messageSending || !messageForm.message.trim()}
                    className="px-6 py-3 rounded-xl bg-gradient-to-r from-burgundy to-dark-maroon text-champagne font-bold text-sm hover:from-dark-maroon hover:to-deep-wine transition-all shadow-lg shadow-burgundy/30 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                  >
                    {messageSending ? (
                      <>
                        <div className="w-4 h-4 border-2 border-champagne/30 border-t-champagne rounded-full animate-spin"></div>
                        Sending...
                      </>
                    ) : (
                      <>
                        <span className="material-symbols-outlined text-lg">send</span>
                        Send Message
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

// Subcomponents

const ReviewMetric = ({ label, value, percent }: any) => (
  <div>
    <div className="flex justify-between items-center mb-2.5 px-0.5">
      <span className="text-zinc-300 text-[10px] md:text-xs font-bold">{label}</span>
      <span className="text-white text-[10px] md:text-xs font-black">{value}</span>
    </div>
    <div className="h-1 md:h-1.5 w-full bg-[#0F0F0F] rounded-full overflow-hidden border border-white/5">
      <div className="h-full bg-primary" style={{ width: `${percent}%` }}></div>
    </div>
  </div>
);

const ReviewCard = ({ name, role, rating, content, date, helpful, avatar, brandColor }: any) => (
  <div className="bg-[#141414] rounded-[1.5rem] md:rounded-[2rem] p-6 md:p-8 border border-white/5 hover:border-white/10 transition-all shadow-lg group">
    <div className="flex flex-col gap-6 md:gap-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4 md:gap-5 text-left">
          <div className={`size-12 md:size-14 rounded-full border-2 border-white/10 bg-white flex items-center justify-center overflow-hidden shrink-0 shadow-xl`}>
             {avatar ? (
                <img src={`https://ui-avatars.com/api/?name=${encodeURIComponent(name || avatar)}&background=7e1122&color=fff&size=100`} className="size-full object-cover" alt={name} />
             ) : (
                <div className={`size-8 md:size-10 rounded-full ${brandColor} shadow-xl`}></div>
             )}
          </div>
          <div>
            <h4 className="text-white font-black text-sm md:text-base">{name}</h4>
            <p className="text-zinc-500 text-[8px] md:text-[9px] font-black uppercase tracking-widest mt-0.5">{role}</p>
          </div>
        </div>
        <div className="flex gap-0.5 text-yellow-500 justify-start sm:justify-end">
          {[1,2,3,4,5].map(i => (
            <span key={i} className={`material-symbols-outlined text-[18px] md:text-[20px] ${i <= rating ? 'fill-1' : 'text-zinc-700'}`}>star</span>
          ))}
        </div>
      </div>
      
      <div className="relative text-left">
        <span className="material-symbols-outlined absolute -left-3 md:-left-4 -top-3 md:-top-4 text-primary/10 text-4xl md:text-5xl select-none group-hover:text-primary/20 transition-all">format_quote</span>
        <p className="text-zinc-300 leading-relaxed font-medium pl-5 md:pl-6 text-xs md:text-sm lg:text-base">
          {content}
        </p>
      </div>

      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pt-6 md:pt-8 border-t border-white/5 gap-4">
        <div className="flex flex-wrap items-center gap-3 md:gap-5">
          <div className="flex items-center gap-1.5 px-3 md:px-4 py-1.5 rounded-full bg-[#0F0F0F] border border-white/5 text-[8px] md:text-[9px] font-black uppercase tracking-[0.1em] text-zinc-500">
            <span className="material-symbols-outlined text-[12px] md:text-[14px] text-emerald-500">verified</span>
            VERIFIED COLLABORATION
          </div>
          <span className="text-zinc-600 text-[8px] md:text-[10px] font-bold uppercase tracking-widest">{date}</span>
        </div>
        <div className="flex items-center gap-2 text-zinc-500 text-[8px] md:text-[9px] font-black uppercase tracking-widest hover:text-white cursor-pointer transition-colors px-3 md:px-4 py-1.5 rounded-full bg-white/5 shrink-0">
          <span className="material-symbols-outlined text-[16px] md:text-[18px]">thumb_up</span>
          Helpful ({helpful})
        </div>
      </div>
    </div>
  </div>
);

const PortfolioPlatformBtn = ({ active, icon, onClick }: any) => (
  <button
    onClick={onClick}
    className={`p-1.5 md:p-2.5 rounded-lg transition-all ${active ? 'bg-white/5 text-white' : 'text-zinc-600 hover:text-zinc-400'}`}
  >
    <span className="material-symbols-outlined text-[18px] md:text-[20px]">{icon}</span>
  </button>
);

const PortfolioItem = ({ title, platform, type, stats, tags, seed, aspect, rowSpan = "", duration }: any) => (
  <div className={`group relative ${aspect} ${rowSpan} rounded-xl md:rounded-2xl overflow-hidden cursor-pointer border border-white/5 bg-[#141414] shadow-lg`}>
    <div className="absolute inset-0 bg-center bg-cover transition-transform duration-[1.5s] group-hover:scale-105 bg-gradient-to-br from-burgundy/30 to-dark-maroon/50" style={{ backgroundImage: `url('https://ui-avatars.com/api/?name=${encodeURIComponent(title || seed)}&background=560B18&color=F2E5C6&size=800&bold=true')` }}></div>
    <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent opacity-80 group-hover:opacity-95 transition-opacity"></div>
    <div className="absolute top-3 left-3 md:top-4 md:left-4 z-10"><span className="bg-[#9e1c31] text-white text-[7px] md:text-[8px] font-black px-2 md:px-2.5 py-1 rounded md:rounded-md tracking-widest uppercase">{platform}</span></div>
    {duration && <div className="absolute bottom-3 right-3 md:bottom-4 md:right-4 z-10"><span className="bg-black/60 backdrop-blur-md text-white text-[8px] md:text-[9px] font-bold px-1.5 md:px-2 py-0.5 rounded md:rounded-md">{duration}</span></div>}
    <div className="absolute top-3 right-3 md:top-4 md:right-4 z-10 bg-black/40 backdrop-blur-md border border-white/10 rounded-full p-1.5 md:p-2 text-white/80"><span className="material-symbols-outlined text-xs md:text-sm block">{type === 'layers' ? 'layers' : type}</span></div>
    <div className="absolute bottom-4 md:bottom-6 left-4 md:left-6 right-4 md:right-6 space-y-3 md:space-y-4">
      <div className="flex flex-wrap gap-x-4 md:gap-x-6 gap-y-2 border-b border-white/10 pb-3 md:pb-4">
        {stats.map((s: any, i: number) => (
          <div key={i} className="flex flex-col">
            <span className="text-zinc-500 text-[7px] md:text-[8px] font-black uppercase tracking-widest mb-0.5">{s.label}</span>
            <span className={`text-[10px] md:text-xs font-black ${s.highlight ? 'text-primary' : 'text-white'}`}>{s.value}</span>
          </div>
        ))}
      </div>
      <p className="text-white text-xs md:text-sm font-bold leading-snug group-hover:text-primary transition-colors text-left line-clamp-2">{title}</p>
      {tags && <div className="flex gap-2 flex-wrap">{tags.map((t: string) => <span key={t} className="text-[7px] md:text-[8px] font-black uppercase text-zinc-500 tracking-widest">{t}</span>)}</div>}
    </div>
    <div className="absolute inset-0 bg-white/5 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"><span className="material-symbols-outlined text-white text-3xl md:text-4xl transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300">open_in_new</span></div>
  </div>
);

const ProfileTabBtn = ({ active, icon, label, onClick }: any) => (
  <button onClick={onClick} className={`flex items-center gap-2 border-b-2 pb-3 pt-2 font-black text-[10px] md:text-[11px] uppercase tracking-widest transition-all shrink-0 ${active ? 'border-primary text-white' : 'border-transparent text-zinc-500 hover:text-white'}`}>
    <span className={`material-symbols-outlined text-[18px] md:text-[20px] ${active ? 'text-primary' : ''}`}>{icon}</span>
    {label}
  </button>
);

const ProfileStatCard = ({ label, value, highlight = false }: any) => (
  <div className="bg-[#141414] p-4 md:p-6 rounded-xl md:rounded-2xl border border-white/5 flex flex-col items-center justify-center text-center group hover:border-primary/30 transition-all duration-300 shadow-lg">
    <span className="text-zinc-500 text-[8px] md:text-[10px] font-black uppercase tracking-widest mb-1.5 md:mb-2">{label}</span>
    <span className={`text-lg md:text-2xl font-black transition-transform group-hover:scale-110 ${highlight ? 'text-transparent bg-clip-text bg-gradient-to-r from-primary to-rose-500' : 'text-white'}`}>{value}</span>
  </div>
);

const FeaturedContentCard = ({ title, stats, type, seed }: any) => (
  <div className="group relative aspect-[4/5] rounded-[1.2rem] md:rounded-[1.5rem] overflow-hidden cursor-pointer border border-white/5 shadow-md">
    <div className="absolute inset-0 bg-center bg-cover transition-transform duration-700 group-hover:scale-110 bg-gradient-to-br from-burgundy/30 to-dark-maroon/50" style={{ backgroundImage: `url('https://ui-avatars.com/api/?name=${encodeURIComponent(title || seed)}&background=560B18&color=F2E5C6&size=600&bold=true')` }}></div>
    <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent opacity-70 group-hover:opacity-85 transition-opacity"></div>
    <div className="absolute bottom-4 left-4 right-4 md:bottom-6 md:left-6 md:right-6 space-y-2 text-left">
      <div className="flex items-center gap-2 text-white/80 text-[8px] md:text-[10px] font-black uppercase tracking-widest">
        <span className="material-symbols-outlined text-[14px] md:text-[16px]">{type}</span>
        <span>{stats}</span>
      </div>
      <p className="text-white text-xs md:text-sm font-bold line-clamp-2 leading-snug group-hover:text-primary transition-colors">{title}</p>
    </div>
  </div>
);

const ServiceCard = ({ title, price, desc, tags, icon, wide = false }: any) => (
  <div className={`bg-[#141414] rounded-[1.5rem] md:rounded-[2rem] p-6 md:p-8 border border-white/5 hover:border-primary/50 transition-all group cursor-pointer relative overflow-hidden ${wide ? 'md:col-span-2' : ''} shadow-lg`}>
    <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
    <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
      <div className="flex-1 space-y-3 md:space-y-4 text-left">
        <div className="flex items-center gap-3">
          <div className="p-2 md:p-3 bg-[#0F0F0F] border border-white/5 rounded-xl md:rounded-2xl text-primary group-hover:bg-primary group-hover:text-white transition-all"><span className="material-symbols-outlined text-lg md:text-base">{icon}</span></div>
          <h4 className="text-base md:text-lg font-bold group-hover:text-primary transition-colors">{title}</h4>
        </div>
        <p className="text-zinc-500 text-xs md:text-sm leading-relaxed">{desc}</p>
        <div className="flex gap-2 flex-wrap">
          {tags.map((t: string) => <span key={t} className="text-[8px] md:text-[9px] uppercase font-black bg-[#0F0F0F] border border-white/5 text-zinc-400 px-2 md:px-3 py-1 md:py-1.5 rounded-lg tracking-widest">{t}</span>)}
        </div>
      </div>
      <div className="text-left md:text-right shrink-0"><span className="text-xl md:text-2xl font-black text-white">{price}</span></div>
    </div>
  </div>
);

const AgeBar = ({ label, percent }: any) => (
  <div className="flex items-center gap-3 md:gap-4 text-sm group">
    <span className="text-zinc-500 w-10 md:w-12 shrink-0 text-[9px] md:text-[11px] font-black">{label}</span>
    <div className="flex-1 h-1.5 md:h-2 bg-[#0F0F0F] rounded-full overflow-hidden border border-white/5">
      <div className="h-full bg-primary rounded-full group-hover:bg-maroon-600 transition-all" style={{ width: `${percent}%` }}></div>
    </div>
    <span className="text-white w-8 md:w-10 text-right font-black text-[9px] md:text-[11px]">{percent}%</span>
  </div>
);

const EducationBar = ({ label, percent, desc }: any) => (
  <div className="space-y-1.5 md:space-y-2 group text-left">
    <div className="flex items-center gap-3 md:gap-4">
      <div className="flex-1 h-1.5 md:h-2 bg-[#0F0F0F] rounded-full overflow-hidden border border-white/5">
        <div className="h-full bg-primary" style={{ width: `${percent}%` }}></div>
      </div>
      <span className="text-[10px] md:text-xs text-white font-black w-8 md:w-10 text-right">{percent}%</span>
    </div>
    <div className="flex flex-col pl-1">
      <p className="text-[10px] md:text-[11px] font-bold text-white leading-tight">{label}</p>
      {desc && <p className="text-[8px] md:text-[9px] text-zinc-500 font-medium uppercase tracking-tighter">{desc}</p>}
    </div>
  </div>
);

const InterestBar = ({ label, percent }: any) => (
  <div className="space-y-2 md:space-y-3 group text-left">
    <div className="flex justify-between text-[10px] md:text-xs font-bold">
      <span className="text-zinc-400 group-hover:text-white transition-colors">{label}</span>
      <span className="text-white font-black">{percent}%</span>
    </div>
    <div className="h-1.5 md:h-2 bg-[#0F0F0F] rounded-full overflow-hidden border border-white/5">
      <div className="h-full bg-primary group-hover:bg-maroon-600 transition-all" style={{ width: `${percent}%` }}></div>
    </div>
  </div>
);

const CityRank = ({ rank, name, percent }: any) => (
  <div className="flex items-center justify-between border-b border-white/5 pb-3 md:pb-4 group hover:border-primary/20 transition-all text-left">
    <div className="flex items-center gap-3 md:gap-4">
      <span className="text-zinc-600 font-mono text-[9px] md:text-[10px] font-black">{rank}</span>
      <span className="text-white font-bold text-xs md:text-sm group-hover:text-primary transition-colors">{name}</span>
    </div>
    <span className="text-primary font-black text-xs md:text-sm">{percent}</span>
  </div>
);

const LocationItem = ({ name, percent, seed }: any) => (
  <div className="flex items-center justify-between p-3 md:p-4 rounded-xl md:rounded-2xl bg-[#0F0F0F] border border-white/5 hover:border-primary/20 transition-all cursor-default text-left">
    <div className="flex items-center gap-3 text-white">
      <div className="w-6 h-4 md:w-7 md:h-5 rounded-sm bg-cover bg-center border border-white/5" style={{ backgroundImage: `url('https://flagcdn.com/${seed}.svg')` }}></div>
      <span className="font-bold text-[10px] md:text-xs">{name}</span>
    </div>
    <span className="text-primary font-black text-[10px] md:text-xs">{percent}</span>
  </div>
);

const ClientLogo = ({ color, label }: any) => (
  <div className="aspect-square bg-[#0F0F0F] border border-white/5 rounded-xl md:rounded-2xl flex items-center justify-center p-2 md:p-3 hover:border-primary/50 transition-all group relative overflow-hidden" title={label}>
    <div className={`w-8 h-8 md:w-10 md:h-10 rounded-full ${color} opacity-80 group-hover:opacity-100 group-hover:scale-110 transition-all shadow-lg`}></div>
  </div>
);
