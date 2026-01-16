import React, { useContext } from 'react';
import { ThemeContext } from '../App';

export const FinalCTA: React.FC = () => {
  const { branding, siteContent } = useContext(ThemeContext);
  const { finalCTA } = siteContent;

  return (
    <section className="container mx-auto px-6 py-8 mb-12 flex justify-center">
      <div className="glass rounded-[2.5rem] md:rounded-[3.5rem] p-8 md:p-16 text-center relative overflow-hidden group border border-slate-200 dark:border-maroon-900/10 shadow-2xl max-w-4xl w-full">
        <div className="absolute inset-0 bg-maroon-900/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[60%] h-1 bg-gradient-to-r from-transparent via-maroon-900/30 to-transparent"></div>
        
        <h2 className="text-3xl md:text-6xl font-black mb-4 leading-tight tracking-tight text-slate-900 dark:text-white">
          {finalCTA.title} <span className="text-gradient drop-shadow-sm">{finalCTA.highlight}</span>
        </h2>
        
        <p className="text-slate-500 dark:text-slate-400 text-sm md:text-lg max-w-md mx-auto mb-8 leading-relaxed">
          {finalCTA.subtitle}
        </p>

        <div className="flex items-center justify-center">
          <button 
            className="bg-maroon-900 hover:bg-maroon-800 text-white px-8 py-3.5 rounded-full font-bold text-base shadow-xl transition-all hover:scale-105 active:scale-95 flex items-center gap-2 group"
            style={{ backgroundColor: branding.primaryColor }}
          >
            {finalCTA.buttonText}
            <svg className="w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M14 5l7 7m0 0l-7 7m7-7H3" />
            </svg>
          </button>
        </div>
      </div>
    </section>
  );
};