
import React, { useContext, useEffect, useState, useRef } from 'react';
import { ThemeContext } from '../App';
import gsap from 'gsap';
import { ImageWithFallback } from './ImageWithFallback';

interface CreatorSlide {
  id: string;
  name: string;
  handle: string;
  category: string;
  image: string;
  location: string;
}

export const CreatorsGrid: React.FC = () => {
  const { setView, setSelectedProfileId, branding } = useContext(ThemeContext);
  const [creators, setCreators] = useState<CreatorSlide[]>([]);
  const [loading, setLoading] = useState(true);
  const sectionRef = useRef<HTMLElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchCreators = async () => {
      try {
        const response = await fetch('/api/profiles');
        if (response.ok) {
          const data = await response.json();
          const verified = data
            .filter((c: any) => c.role === 'creator' && (c.isVerified || c.is_verified))
            .slice(0, 12)
            .map((c: any) => {
              const extData = c.extendedData || c.extended_data || {};
              const nicheData = extData.niche || {};
              const specialization = c.specialization || 'influencer';
              const categoryMap: Record<string, string> = {
                'influencer': 'Influencer',
                'smm': 'SMM',
                'editor': 'Video Editor',
                'writer': 'Writer'
              };
              return {
                id: c.id,
                name: c.fullName || c.full_name || 'Creator',
                handle: c.handle || '@creator',
                category: nicheData.primary || categoryMap[specialization] || 'Creator',
                image: c.avatarUrl || c.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(c.fullName || c.full_name || 'C')}&background=7e1122&color=fff&size=400`,
                location: c.location || 'Africa'
              };
            });
          setCreators(verified);
        }
      } catch (error) {
        console.error('Failed to fetch creators:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchCreators();
  }, []);

  const handleViewProfile = (id: string) => {
    setSelectedProfileId(id);
    setView('profile');
  };

  useEffect(() => {
    if (!sectionRef.current || !headerRef.current || loading || creators.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            gsap.fromTo(headerRef.current,
              { opacity: 0, y: 40 },
              { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out' }
            );
            if (buttonRef.current) {
              gsap.fromTo(buttonRef.current,
                { opacity: 0, y: 30 },
                { opacity: 1, y: 0, duration: 0.5, delay: 0.4, ease: 'power3.out' }
              );
            }
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );

    observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, [loading, creators.length]);

  if (loading) {
    return (
      <section className="w-full py-24 md:py-32 bg-slate-50 dark:bg-black">
        <div className="container mx-auto px-6 text-center">
          <div className="animate-pulse text-slate-400">Loading creators...</div>
        </div>
      </section>
    );
  }

  if (creators.length === 0) {
    return (
      <section className="w-full py-24 md:py-32 overflow-hidden bg-slate-50 dark:bg-black relative transition-colors duration-500">
        <div className="container mx-auto px-6 mb-12 md:mb-16 relative z-10 text-center flex flex-col items-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-maroon-900/10 dark:bg-maroon-900/20 text-maroon-600 dark:text-maroon-500 text-[10px] font-black uppercase tracking-[0.25em] mb-6 border border-maroon-900/5 dark:border-transparent">
            <span className="w-1.5 h-1.5 rounded-full bg-maroon-500 animate-pulse"></span>
            Coming Soon
          </div>
          <h2 className="text-4xl md:text-7xl font-black mb-4 text-slate-900 dark:text-white tracking-tighter max-w-4xl">
            The <span style={{ color: branding.primaryColor }}>Creator</span> Pulse
          </h2>
          <p className="text-slate-500 dark:text-zinc-500 text-base md:text-lg font-medium max-w-2xl mx-auto mb-8">
            Verified creators will appear here once they complete onboarding and are approved by our team.
          </p>
          <button 
            onClick={() => setView('auth')}
            className="group px-8 py-3.5 md:px-12 md:py-5 rounded-full bg-maroon-900 text-white font-black uppercase text-[10px] md:text-xs tracking-[0.35em] hover:bg-maroon-800 transition-all active:scale-95 flex items-center gap-5 shadow-lg"
          >
            Join as Creator
            <span className="material-symbols-outlined text-lg md:text-xl group-hover:translate-x-1.5 transition-transform">arrow_forward</span>
          </button>
        </div>
      </section>
    );
  }

  const displayCreators = creators.length >= 3 ? [...creators, ...creators, ...creators] : [...creators, ...creators, ...creators, ...creators, ...creators, ...creators];

  return (
    <section ref={sectionRef} className="w-full py-24 md:py-32 overflow-hidden bg-slate-50 dark:bg-black relative transition-colors duration-500">
      <div ref={headerRef} className="container mx-auto px-6 mb-12 md:mb-16 relative z-10 text-center flex flex-col items-center" style={{ opacity: 0 }}>
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-maroon-900/10 dark:bg-maroon-900/20 text-maroon-600 dark:text-maroon-500 text-[10px] font-black uppercase tracking-[0.25em] mb-6 border border-maroon-900/5 dark:border-transparent">
          <span className="w-1.5 h-1.5 rounded-full bg-maroon-500 animate-pulse"></span>
          Meet the Icons
        </div>
        <h2 className="text-4xl md:text-7xl font-black mb-4 text-slate-900 dark:text-white tracking-tighter max-w-4xl">
          The <span style={{ color: branding.primaryColor }}>Creator</span> Pulse
        </h2>
        <p className="text-slate-500 dark:text-zinc-500 text-base md:text-lg font-medium max-w-2xl mx-auto">
          Discover vetted YouTubers, Streamers, and Content Creators ready to amplify your brand across Africa.
        </p>
      </div>

      <div className="relative w-full flex overflow-hidden group">
        <style>
          {`
            @keyframes marquee-discovery {
              0% { transform: translateX(0); }
              100% { transform: translateX(-33.33%); }
            }
            .animate-marquee-discovery {
              animation: marquee-discovery 50s linear infinite;
            }
            .group:hover .animate-marquee-discovery {
              animation-play-state: paused;
            }
          `}
        </style>
        
        <div className="flex whitespace-nowrap animate-marquee-discovery">
          {displayCreators.map((creator, idx) => (
            <div 
              key={`${creator.id}-${idx}`}
              onClick={() => handleViewProfile(creator.id)}
              className="relative aspect-square w-[280px] md:w-[450px] mx-3 md:mx-4 rounded-[2rem] md:rounded-[3rem] overflow-hidden group/card cursor-pointer border border-slate-200 dark:border-white/5 transition-all hover:border-maroon-900/40 hover:shadow-[0_0_80px_rgba(139,30,47,0.15)] shrink-0"
            >
              <ImageWithFallback 
                src={creator.image} 
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-[2.5s] group-hover/card:scale-110" 
                alt={creator.name}
                fallbackText={creator.name}
              />
              
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent opacity-70 group-hover/card:opacity-90 transition-opacity"></div>
              
              <div className="absolute top-6 right-6 z-20">
                <span className="bg-white/10 dark:bg-black/60 backdrop-blur-2xl px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest text-white border border-white/20">
                  {creator.category}
                </span>
              </div>

              <div className="absolute bottom-0 left-0 p-6 md:p-10 w-full z-20">
                <p className="text-maroon-400 dark:text-maroon-500 font-black text-[9px] md:text-[10px] uppercase tracking-[0.4em] mb-2">{creator.handle}</p>
                <h3 className="text-xl md:text-3xl font-bold text-white mb-3 tracking-tight">{creator.name}</h3>
                
                <div className="flex items-center gap-2 text-zinc-300 text-[10px] md:text-[11px] font-bold uppercase tracking-widest opacity-0 group-hover/card:opacity-100 transition-all transform translate-y-2 group-hover/card:translate-y-0">
                  <span className="material-symbols-outlined text-sm text-maroon-500">location_on</span>
                  {creator.location}
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="absolute inset-y-0 left-0 w-24 md:w-64 bg-gradient-to-r from-slate-50 dark:from-black via-transparent to-transparent z-20 pointer-events-none"></div>
        <div className="absolute inset-y-0 right-0 w-24 md:w-64 bg-gradient-to-l from-slate-50 dark:from-black via-transparent to-transparent z-20 pointer-events-none"></div>
      </div>

      <div ref={buttonRef} className="mt-12 md:mt-16 flex justify-center relative z-10" style={{ opacity: 0 }}>
        <button 
          onClick={() => setView('discovery')}
          className="group px-8 py-3.5 md:px-12 md:py-5 rounded-full border border-slate-200 dark:border-white/10 text-slate-800 dark:text-white font-black uppercase text-[10px] md:text-xs tracking-[0.35em] hover:bg-slate-900 dark:hover:bg-white hover:text-white dark:hover:text-black transition-all active:scale-95 flex items-center gap-5 shadow-sm"
        >
          Explore All Talent
          <span className="material-symbols-outlined text-lg md:text-xl group-hover:translate-x-1.5 transition-transform">arrow_forward</span>
        </button>
      </div>
    </section>
  );
};
