
import React, { useContext, useEffect, useRef } from 'react';
import { DashboardPreview } from './DashboardPreview';
import { ThemeContext } from '../App';
import gsap from 'gsap';
import { TextSplit, GradientTextSplit } from './animations/TextSplit';
import { DecorativeLine } from './animations/SVGDraw';

export const Hero: React.FC = () => {
  const { setView, branding, siteContent, userName } = useContext(ThemeContext);
  const { hero } = siteContent;
  const badgeRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const subtitleRef = useRef<HTMLParagraphElement>(null);
  const buttonsRef = useRef<HTMLDivElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const trustRef = useRef<HTMLDivElement>(null);
  
  const isLoggedIn = userName && userName !== 'Guest';

  useEffect(() => {
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
    
    tl.fromTo(badgeRef.current, 
      { opacity: 0, y: -20 }, 
      { opacity: 1, y: 0, duration: 0.5 }
    )
    .fromTo(titleRef.current, 
      { opacity: 0, y: 40 }, 
      { opacity: 1, y: 0, duration: 0.7 },
      '-=0.3'
    )
    .fromTo(subtitleRef.current, 
      { opacity: 0, y: 30 }, 
      { opacity: 1, y: 0, duration: 0.6 },
      '-=0.4'
    )
    .fromTo(buttonsRef.current, 
      { opacity: 0, y: 20 }, 
      { opacity: 1, y: 0, duration: 0.5 },
      '-=0.3'
    )
    .fromTo(previewRef.current, 
      { opacity: 0, y: 60, scale: 0.95 }, 
      { opacity: 1, y: 0, scale: 1, duration: 0.8 },
      '-=0.2'
    )
    .fromTo(trustRef.current, 
      { opacity: 0, y: 20 }, 
      { opacity: 1, y: 0, duration: 0.5 },
      '-=0.4'
    );
  }, []);

  return (
    <section className="pt-24 md:pt-48 pb-8 md:pb-12 px-4 md:px-6 flex flex-col items-center text-center relative min-h-screen transition-colors duration-500 overflow-hidden max-w-full">
      <div className="absolute top-[40%] left-1/2 -translate-x-1/2 w-[80%] max-w-[100vw] h-[50%] bg-burgundy/15 blur-[100px] md:blur-[180px] rounded-full pointer-events-none z-0"></div>
      <div className="absolute bottom-0 right-0 w-[60%] max-w-[50vw] h-[40%] bg-dark-maroon/20 blur-[80px] md:blur-[150px] rounded-tl-[100%] pointer-events-none z-0"></div>
      <div className="absolute bottom-0 right-0 w-[30%] max-w-[30vw] h-[30%] bg-deep-wine/30 blur-[60px] md:blur-[100px] rounded-full pointer-events-none z-0"></div>
      <div className="absolute top-[20%] left-0 w-[40%] max-w-[40vw] h-[30%] bg-sand-gold/5 blur-[80px] rounded-full pointer-events-none z-0"></div>

      <div ref={badgeRef} className="inline-flex items-center gap-1.5 md:gap-2 px-2.5 md:px-3.5 py-0.5 md:py-1 rounded-full border border-champagne/20 bg-burgundy/10 text-burgundy dark:text-sand-gold text-[8px] md:text-xs font-bold uppercase tracking-[0.15em] md:tracking-[0.25em] mt-4 md:mt-0 mb-5 md:mb-7 animate-pulse relative z-20" style={{ opacity: 0 }}>
        <span className="w-1.5 h-1.5 md:w-2 md:h-2 rounded-full bg-sand-gold"></span>
        {hero.badge}
      </div>
      
      <h1 ref={titleRef} className="text-4xl md:text-7xl font-black leading-[1.05] mb-4 md:mb-6 max-w-5xl tracking-tight text-deep-wine dark:text-champagne z-20" style={{ opacity: 0 }}>
        <TextSplit text={hero.title} delay={0.8} stagger={0.04} animationType="words" /> <br />
        <span className="relative inline-block">
          <GradientTextSplit 
            text={hero.titleGradient} 
            delay={1.2} 
            stagger={0.03}
            gradientFrom="from-burgundy"
            gradientVia="via-sand-gold"
            gradientTo="to-dark-maroon"
          />
          <div className="absolute -bottom-2 left-0 w-full">
            <DecorativeLine type="wave" color="#75162D" width={300} height={12} delay={1.8} />
          </div>
        </span>
      </h1>

      <p ref={subtitleRef} className="text-dark-maroon/80 dark:text-champagne/70 text-base md:text-lg max-w-2xl mb-8 md:mb-10 leading-relaxed px-4 z-20" style={{ opacity: 0 }}>
        {hero.subtitle}
      </p>

      <div ref={buttonsRef} className="flex flex-row items-center justify-center gap-2 md:gap-4 mb-14 md:mb-24 z-20 w-full max-w-md mx-auto px-4" style={{ opacity: 0 }}>
        <button 
          onClick={() => setView('discovery')}
          className="bg-gradient-to-r from-burgundy to-dark-maroon hover:from-dark-maroon hover:to-deep-wine text-champagne px-3 py-2 md:px-6 md:py-3 rounded-full font-bold text-[9px] md:text-sm uppercase tracking-wider shadow-lg shadow-burgundy/30 transition-all flex items-center justify-center gap-1 md:gap-2 hover:scale-105 active:scale-95 whitespace-nowrap border border-champagne/10"
        >
          {hero.primaryCTA}
        </button>
        <button 
          onClick={() => setView(isLoggedIn ? 'dashboard' : 'auth')}
          className="glass hover:bg-champagne/30 border border-burgundy/20 dark:border-champagne/15 text-burgundy dark:text-champagne px-3 py-2 md:px-6 md:py-3 rounded-full font-bold text-[9px] md:text-sm uppercase tracking-wider transition-all flex items-center justify-center gap-1 md:gap-2 hover:scale-105 active:scale-95 whitespace-nowrap"
        >
          {isLoggedIn ? 'Go to Dashboard' : hero.secondaryCTA}
        </button>
      </div>

      <div ref={previewRef} className="w-full max-w-5xl relative flex flex-col items-center mb-8 md:mb-0 z-10 px-2 md:px-0" style={{ opacity: 0 }}>
        <DashboardPreview />
      </div>

      <div ref={trustRef} className="flex flex-col items-center gap-4 mt-12 md:mt-20 relative z-20 w-full px-6" style={{ opacity: 0 }}>
        <div className="flex -space-x-2 md:-space-x-3">
          {['A', 'K', 'Z', 'N'].map((initial, i) => (
            <div key={i} className="w-8 h-8 md:w-12 md:h-12 rounded-full border-2 border-champagne dark:border-deep-wine bg-gradient-to-br from-burgundy to-dark-maroon flex items-center justify-center text-xs md:text-sm font-bold text-champagne shadow-sm">
              {initial}
            </div>
          ))}
          <div className="w-8 h-8 md:w-12 md:h-12 rounded-full border-2 border-champagne dark:border-deep-wine bg-gradient-to-br from-burgundy to-dark-maroon flex items-center justify-center text-[10px] md:text-xs font-bold text-champagne shadow-sm">+2k</div>
        </div>
        <div className="flex flex-col sm:flex-row items-center gap-3 sm:gap-4">
          <div className="flex text-sand-gold">
            {[1,2,3,4,5].map(i => <svg key={i} className="w-4 h-4 md:w-5 md:h-5 fill-current" viewBox="0 0 24 24"><path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/></svg>)}
          </div>
          <span className="text-[9px] md:text-[10px] font-black text-dark-maroon/60 dark:text-champagne/50 uppercase tracking-[0.25em] text-center">Trusted by 2,000+ top creators</span>
        </div>
      </div>
    </section>
  );
};
