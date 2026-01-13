
import React, { useContext } from 'react';
import { ThemeContext } from '../App';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { WorkflowSection } from './WorkflowSection';
import { Features } from './Features';
import { FinalCTA } from './FinalCTA';

export const ForCreatorsPage: React.FC = () => {
  const { branding, setView, userName } = useContext(ThemeContext);
  const isLoggedIn = userName && userName !== 'Guest';

  return (
    <div className="flex flex-col min-h-screen bg-slate-50 dark:bg-black transition-colors duration-500">
      <Navbar />
      
      <main className="flex-grow pt-32 md:pt-48">
        {/* Creator Hero */}
        <section className="container mx-auto px-6 text-center mb-24 relative">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[500px] bg-maroon-900/5 blur-[120px] pointer-events-none -z-10"></div>
          
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-maroon-900/30 bg-maroon-900/10 text-maroon-700 dark:text-maroon-500 text-[10px] md:text-xs font-bold uppercase tracking-[0.25em] mb-7 animate-pulse">
            For African Talent
          </div>
          
          <h1 className="text-5xl md:text-8xl font-black mb-6 tracking-tighter text-slate-900 dark:text-white leading-[0.9]">
            Monetize Your <br />
            <span className="text-gradient">Digital Influence</span>
          </h1>
          
          <p className="text-slate-500 dark:text-zinc-500 text-lg md:text-xl max-w-2xl mx-auto mb-10 leading-relaxed">
            Content Africa connects top-tier talent with global brands seeking authentic African voices. Turn your creativity into a professional career.
          </p>
          
          <div className="flex justify-center gap-5">
            <button 
              onClick={() => setView(isLoggedIn ? 'dashboard' : 'auth')}
              className="bg-maroon-900 hover:bg-maroon-800 text-white px-10 py-4 rounded-full font-black uppercase text-xs tracking-widest shadow-2xl transition-all hover:scale-105 active:scale-95"
              style={{ backgroundColor: branding.primaryColor }}
            >
              Join the Network
            </button>
          </div>
        </section>

        {/* The Workflow Section (Moved here from landing) */}
        <WorkflowSection />

        {/* Benefits Section (Reusing Features but could be filtered) */}
        <section className="py-24 bg-slate-50 dark:bg-zinc-950/20">
          <Features />
        </section>

        {/* Creator Specific CTA */}
        <div className="py-24">
          <FinalCTA />
        </div>
      </main>

      <Footer />
    </div>
  );
};
