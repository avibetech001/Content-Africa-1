
import React, { useContext } from 'react';
import { ThemeContext } from '../App';

interface CreatorSlide {
  id: string;
  name: string;
  handle: string;
  category: 'YouTuber' | 'UGC Creator' | 'Influencer' | 'Streamer' | 'Podcaster';
  image: string;
  location: string;
}

const FEATURED_CREATORS: CreatorSlide[] = [
  {
    id: 'c1',
    name: 'Zainab Aliyu',
    handle: '@zainab_tech',
    category: 'YouTuber',
    image: 'https://images.unsplash.com/photo-1531123897727-8f129e1688ce?auto=format&fit=crop&q=80&w=800',
    location: 'Lagos, Nigeria'
  },
  {
    id: 'c2',
    name: 'Kofi Mensah',
    handle: '@koficodes',
    category: 'Streamer',
    image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=800',
    location: 'Accra, Ghana'
  },
  {
    id: 'c3',
    name: 'Nala J.',
    handle: '@nala_styles',
    category: 'UGC Creator',
    image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=800',
    location: 'Nairobi, Kenya'
  },
  {
    id: 'c4',
    name: 'David Kojo',
    handle: '@kojo_pod',
    category: 'Podcaster',
    image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=800',
    location: 'Kumasi, Ghana'
  },
  {
    id: 'c5',
    name: 'Amara Okoro',
    handle: '@amara_vibe',
    category: 'Influencer',
    image: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&q=80&w=800',
    location: 'Enugu, Nigeria'
  },
  {
    id: 'c6',
    name: 'Zola Mavuso',
    handle: '@zola_creates',
    category: 'UGC Creator',
    image: 'https://images.unsplash.com/photo-1531384441138-2736e62e0919?auto=format&fit=crop&q=80&w=800',
    location: 'Cape Town, SA'
  }
];

export const CreatorsGrid: React.FC = () => {
  const { setView, setSelectedProfileId, branding } = useContext(ThemeContext);

  const handleViewProfile = (id: string) => {
    setSelectedProfileId(id);
    setView('profile');
  };

  const displayCreators = [...FEATURED_CREATORS, ...FEATURED_CREATORS, ...FEATURED_CREATORS];

  return (
    <section className="w-full py-24 md:py-32 overflow-hidden bg-slate-50 dark:bg-black relative transition-colors duration-500">
      <div className="container mx-auto px-6 mb-12 md:mb-16 relative z-10 text-center flex flex-col items-center">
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
              <img 
                src={creator.image} 
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-[2.5s] group-hover/card:scale-110" 
                alt={creator.name} 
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

      <div className="mt-12 md:mt-16 flex justify-center relative z-10">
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
