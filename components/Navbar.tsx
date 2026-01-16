
import React, { useContext, useState } from 'react';
import { ThemeContext } from '../App';
import { Logo } from './Logo';

export const Navbar: React.FC = () => {
  const { isDark, toggleTheme, setView, userName, setAuthMode } = useContext(ThemeContext);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  
  const isLoggedIn = userName && userName !== 'Guest';

  return (
    <div className="fixed top-0 left-0 right-0 z-50 flex flex-col items-center pt-3 md:pt-4 px-3 md:px-4 transition-all duration-300">
      <nav className="menu-header-blur rounded-2xl md:rounded-full px-4 md:px-7 py-3 md:py-2.5 w-full max-w-5xl flex items-center justify-between shadow-lg relative overflow-hidden group border border-white/10">
        {/* Subtle Premium Shine */}
        <div className="absolute inset-0 bg-burgundy/[0.02] dark:bg-burgundy/[0.05] pointer-events-none"></div>
        
        <div className="z-10 cursor-pointer flex items-center gap-2.5" onClick={() => setView('landing')}>
          <Logo iconOnly className="w-[28px] h-[28px] md:w-[36px] md:h-[36px]" />
          <span className="text-burgundy dark:text-champagne font-bold text-base tracking-tight">Content Africa</span>
        </div>

        {/* Desktop Links */}
        <div className="hidden md:flex items-center gap-8 text-sm font-bold uppercase tracking-wider text-dark-maroon dark:text-champagne/80 z-10">
          <a href="#" className="hover:text-sand-gold dark:hover:text-sand-gold transition-all">For Brands</a>
          <button 
            onClick={() => setView('creators')} 
            className="hover:text-sand-gold dark:hover:text-sand-gold transition-all text-sm font-bold uppercase tracking-wider"
          >
            For Creators
          </button>
          <button 
            onClick={() => setView('academy')} 
            className="hover:text-sand-gold dark:hover:text-sand-gold transition-all text-sm font-bold uppercase tracking-wider"
          >
            Creator Academy
          </button>
        </div>

        <div className="flex items-center gap-3 md:gap-5 z-10">
          <button 
            onClick={toggleTheme}
            className="p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition-all active:scale-90"
            title="Toggle Theme"
          >
            {isDark ? (
              <svg className="w-5 h-5 text-sand-gold" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707m12.728 0l-.707-.707M6.343 6.343l-.707-.707M12 5a7 7 0 100 14 7 7 0 000-14z" />
              </svg>
            ) : (
              <svg className="w-5 h-5 text-burgundy" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
              </svg>
            )}
          </button>

          <div className="hidden md:flex items-center gap-4">
            {isLoggedIn ? (
              <button 
                onClick={() => setView('dashboard')}
                className="bg-gradient-to-r from-burgundy to-dark-maroon hover:from-dark-maroon hover:to-deep-wine text-champagne px-6 py-2 rounded-full text-xs font-bold transition-all flex items-center gap-2 group shadow-md shadow-burgundy/30 hover:scale-105 active:scale-95 uppercase tracking-widest border border-champagne/10"
              >
                Dashboard
                <span className="material-symbols-outlined text-sm">space_dashboard</span>
              </button>
            ) : (
              <>
                <button 
                  onClick={() => { setAuthMode('login'); setView('auth'); }}
                  className="text-xs font-bold uppercase tracking-widest text-dark-maroon dark:text-champagne/70 hover:text-sand-gold dark:hover:text-sand-gold transition-colors"
                >
                  Login
                </button>
                <button 
                  onClick={() => { setAuthMode('signup'); setView('auth'); }}
                  className="bg-gradient-to-r from-burgundy to-dark-maroon hover:from-dark-maroon hover:to-deep-wine text-champagne px-5 py-2 rounded-full text-xs font-bold transition-all flex items-center gap-2 group shadow-md shadow-burgundy/30 hover:scale-105 active:scale-95 uppercase tracking-tight border border-champagne/10"
                >
                  Sign Up
                  <svg className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                  </svg>
                </button>
              </>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <button 
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="md:hidden p-2 text-slate-900 dark:text-white"
          >
            {isMenuOpen ? (
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : (
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16m-7 6h7" />
              </svg>
            )}
          </button>
        </div>
      </nav>

      {/* Mobile Menu Drawer */}
      <div className={`w-full max-w-4xl mt-2 overflow-hidden transition-all duration-300 ease-in-out md:hidden ${isMenuOpen ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'}`}>
        <div className="menu-header-blur rounded-[2rem] p-6 border border-white/10 flex flex-col gap-5 text-center shadow-lg">
          <div className="flex flex-col gap-4 pb-4 border-b border-white/5">
            <a href="#" className="font-bold text-sm text-slate-800 dark:text-slate-200">For Brands</a>
            <button 
              onClick={() => { setView('creators'); setIsMenuOpen(false); }} 
              className="font-bold text-sm text-slate-800 dark:text-slate-200"
            >
              For Creators
            </button>
            <button 
              onClick={() => { setView('academy'); setIsMenuOpen(false); }} 
              className="font-bold text-sm text-slate-800 dark:text-slate-200"
            >
              Creator Academy
            </button>
          </div>
          <div className="flex flex-col gap-3 pt-1">
            {isLoggedIn ? (
               <button onClick={() => { setView('dashboard'); setIsMenuOpen(false); }} className="bg-maroon-900 text-white px-5 py-3 rounded-full font-bold text-xs uppercase tracking-tight">Go to Dashboard</button>
            ) : (
              <>
                <button onClick={() => { setAuthMode('login'); setView('auth'); setIsMenuOpen(false); }} className="text-slate-600 dark:text-slate-400 font-bold text-xs uppercase tracking-widest py-2">Login</button>
                <button onClick={() => { setAuthMode('signup'); setView('auth'); setIsMenuOpen(false); }} className="bg-maroon-900 text-white px-5 py-3 rounded-full font-bold text-xs uppercase tracking-tight">Sign Up</button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
