
import React, { useContext } from 'react';
import { Logo } from './Logo';
import { ThemeContext } from '../App';

export const Footer: React.FC = () => {
  const { setView } = useContext(ThemeContext);

  return (
    <footer className="border-t border-slate-200 dark:border-white/5 bg-white dark:bg-black py-16 md:py-24 px-6 relative overflow-hidden transition-colors duration-500">
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-full h-[300px] bg-maroon-900/5 dark:bg-maroon-900/10 blur-[120px] pointer-events-none"></div>
      
      <div className="container mx-auto max-w-6xl relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-20">
          <div className="md:col-span-1">
            <div className="flex items-center gap-2 mb-8 cursor-pointer" onClick={() => setView('landing')}>
              <Logo className="w-11 h-11" />
            </div>
            <p className="text-slate-500 dark:text-zinc-500 text-base leading-relaxed mb-10 text-left">
              Empowering the next generation of African digital influence. Built for creators, by creators.
            </p>
            <div className="flex gap-5">
              {[1, 2, 3].map(i => (
                <div key={i} className="w-12 h-12 rounded-full border border-slate-200 dark:border-white/5 flex items-center justify-center text-slate-400 dark:text-zinc-500 hover:text-white hover:border-maroon-900 hover:bg-maroon-900 transition-all cursor-pointer bg-slate-50 dark:bg-zinc-900/50">
                  <span className="material-symbols-outlined text-xl">
                    {i === 1 ? 'public' : i === 2 ? 'share' : 'chat_bubble'}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 md:col-span-3 gap-10">
            <div className="flex flex-col gap-5 text-left">
              <h4 className="font-bold text-sm md:text-base text-slate-800 dark:text-zinc-300 mb-2 uppercase tracking-widest">Platform</h4>
              <div className="flex flex-col gap-3">
                <a href="#" className="text-slate-500 dark:text-zinc-500 hover:text-maroon-700 dark:hover:text-maroon-400 transition-colors text-sm md:text-base font-medium">For Brands</a>
                <button onClick={() => setView('creators')} className="text-left text-slate-500 dark:text-zinc-500 hover:text-maroon-700 dark:hover:text-maroon-400 transition-colors text-sm md:text-base font-medium">For Creators</button>
                <a href="#" className="text-slate-500 dark:text-zinc-500 hover:text-maroon-700 dark:hover:text-maroon-400 transition-colors text-sm md:text-base font-medium">Pricing</a>
                <a href="#" className="text-slate-500 dark:text-zinc-500 hover:text-maroon-700 dark:hover:text-maroon-400 transition-colors text-sm md:text-base font-medium">Case Studies</a>
              </div>
            </div>
            <FooterColumn title="Company" links={["About Us", "Careers", "Press Kit", "Contact"]} />
            <FooterColumn title="Support" links={["Help Center", "API Docs", "Security", "Privacy Policy"]} />
          </div>
        </div>

        <div className="pt-10 border-t border-slate-200 dark:border-white/5 flex flex-col md:flex-row justify-between items-center gap-8">
          <p className="text-slate-400 dark:text-zinc-600 text-sm md:text-base">© 2024 Content Africa. All rights reserved.</p>
          <div className="flex flex-col items-center md:items-end gap-4">
            <div className="flex flex-wrap justify-center gap-6 md:gap-10">
              {["LAGOS", "NAIROBI", "CAPE TOWN", "CAIRO"].map(city => (
                <span key={city} className="text-xs font-bold text-slate-300 dark:text-zinc-800 tracking-[0.3em]">{city}</span>
              ))}
            </div>
            <button 
              onClick={() => setView('admin')}
              className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 dark:text-maroon-900/40 hover:text-maroon-600 transition-colors border border-slate-200 dark:border-maroon-900/10 px-3 py-1 rounded-full hover:bg-slate-50 dark:hover:bg-maroon-900/5"
            >
              System Admin Login
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};

const FooterColumn = ({ title, links }: { title: string, links: string[] }) => (
  <div className="flex flex-col gap-5 text-left">
    <h4 className="font-bold text-sm md:text-base text-slate-800 dark:text-zinc-300 mb-2 uppercase tracking-widest">{title}</h4>
    <div className="flex flex-col gap-3">
      {links.map(link => (
        <a key={link} href="#" className="text-slate-500 dark:text-zinc-500 hover:text-maroon-700 dark:hover:text-maroon-400 transition-colors text-sm md:text-base font-medium">{link}</a>
      ))}
    </div>
  </div>
);
