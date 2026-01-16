
import React, { useState, useContext, useEffect, useRef } from 'react';
import { ThemeContext } from '../App';
import gsap from 'gsap';

export const Features: React.FC = () => {
  const { siteContent, branding } = useContext(ThemeContext);
  const { features } = siteContent;
  const [activeTab, setActiveTab] = useState<'brands' | 'creators'>('brands');
  const sectionRef = useRef<HTMLElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const cardsRef = useRef<HTMLDivElement>(null);

  const currentFeatures = activeTab === 'brands' ? features.brandItems : features.creatorItems;

  const [hasAnimated, setHasAnimated] = useState(false);

  useEffect(() => {
    if (!sectionRef.current || !headerRef.current || !cardsRef.current) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            gsap.fromTo(headerRef.current,
              { opacity: 0, y: 40 },
              { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out' }
            );
            
            const cards = Array.from(cardsRef.current?.querySelectorAll('.feature-card') || []);
            if (cards.length > 0) {
              gsap.fromTo(cards,
                { opacity: 0, y: 30, scale: 0.95 },
                { 
                  opacity: 1, 
                  y: 0, 
                  scale: 1,
                  duration: 0.5, 
                  stagger: 0.1, 
                  delay: 0.3,
                  ease: 'power3.out' 
                }
              );
            }
            setHasAnimated(true);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.2 }
    );

    observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!cardsRef.current || !hasAnimated) return;
    
    const cards = Array.from(cardsRef.current.querySelectorAll('.feature-card'));
    if (cards.length === 0) return;
    
    gsap.fromTo(cards,
      { opacity: 0, y: 30, scale: 0.95 },
      { 
        opacity: 1, 
        y: 0, 
        scale: 1,
        duration: 0.5, 
        stagger: 0.1, 
        ease: 'power3.out' 
      }
    );
  }, [activeTab, hasAnimated]);

  return (
    <section ref={sectionRef} className="container mx-auto px-6 py-16">
      <div ref={headerRef} className="text-center mb-14" style={{ opacity: 0 }}>
        <h2 className="text-3xl md:text-5xl font-black mb-5 text-slate-900 dark:text-white tracking-tight">
          {features.title} <span className="text-maroon-700" style={{ color: branding.primaryColor }}>{features.highlight}</span>
        </h2>
        <p className="text-slate-500 dark:text-slate-400 text-base md:text-lg max-w-2xl mx-auto leading-relaxed">
          {features.subtitle}
        </p>
        
        <div className="flex items-center justify-center mt-8">
           <div className="glass p-1.5 rounded-full border border-white/10 inline-flex shadow-xl overflow-hidden backdrop-blur-[120px]">
              <button 
                onClick={() => setActiveTab('brands')}
                className={`px-7 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider transition-all duration-300 ${activeTab === 'brands' ? 'bg-maroon-900 text-white shadow-sm' : 'text-slate-500 hover:text-white'}`}
                style={activeTab === 'brands' ? { backgroundColor: branding.primaryColor } : {}}
              >
                For Brands
              </button>
              <button 
                onClick={() => setActiveTab('creators')}
                className={`px-7 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider transition-all duration-300 ${activeTab === 'creators' ? 'bg-maroon-900 text-white shadow-sm' : 'text-slate-500 hover:text-white'}`}
                style={activeTab === 'creators' ? { backgroundColor: branding.primaryColor } : {}}
              >
                For Creators
              </button>
           </div>
        </div>
      </div>

      <div ref={cardsRef} className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto place-items-center">
        {currentFeatures.map((feature, index) => (
          <FeatureCard 
            key={`${activeTab}-${index}`}
            icon={feature.icon}
            title={feature.title}
            desc={feature.desc}
          />
        ))}
      </div>
    </section>
  );
};

const FeatureCard: React.FC<{ icon: string; title: string; desc: string }> = ({ icon, title, desc }) => {
  const { branding } = useContext(ThemeContext);
  const cardRef = useRef<HTMLDivElement>(null);

  const handleMouseEnter = () => {
    if (cardRef.current) {
      gsap.to(cardRef.current, { scale: 1.03, y: -5, duration: 0.3, ease: 'power2.out' });
    }
  };

  const handleMouseLeave = () => {
    if (cardRef.current) {
      gsap.to(cardRef.current, { scale: 1, y: 0, duration: 0.3, ease: 'power2.out' });
    }
  };

  return (
    <div 
      ref={cardRef}
      className="feature-card glass p-8 md:p-10 rounded-[2.5rem] border border-white/5 hover:border-maroon-900/30 transition-colors group cursor-default flex flex-col items-center text-center w-full max-w-[360px] backdrop-blur-[140px]"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-6 transition-all duration-300 bg-maroon-900/10 text-maroon-400 group-hover:bg-maroon-900/60`} style={{ color: branding.primaryColor }}>
        <span className="material-symbols-outlined text-3xl">{icon}</span>
      </div>
      <h3 className="text-xl font-bold mb-3 text-slate-900 dark:text-white tracking-tight">{title}</h3>
      <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">{desc}</p>
    </div>
  );
};
