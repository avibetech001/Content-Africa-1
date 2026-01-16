
import React, { useState, useContext } from 'react';
import { ThemeContext } from '../App';

export const Features: React.FC = () => {
  const { siteContent, branding } = useContext(ThemeContext);
  const { features } = siteContent;
  const [activeTab, setActiveTab] = useState<'brands' | 'creators'>('brands');

  const currentFeatures = activeTab === 'brands' ? features.brandItems : features.creatorItems;

  return (
    <section className="container mx-auto px-6 py-16">
      <div className="text-center mb-14">
        <h2 className="text-3xl md:text-5xl font-black mb-5 text-slate-900 dark:text-white tracking-tight">
          {features.title} <span className="text-maroon-700" style={{ color: branding.primaryColor }}>{features.highlight}</span>
        </h2>
        <p className="text-slate-500 dark:text-slate-400 text-base md:text-lg max-w-2xl mx-auto leading-relaxed">
          {features.subtitle}
        </p>
        
        <div className="flex items-center justify-center mt-8">
           <div className="glass p-1.5 rounded-full border border-slate-200 dark:border-white/10 inline-flex shadow-xl overflow-hidden backdrop-blur-[120px]">
              <button 
                onClick={() => setActiveTab('brands')}
                className={`px-7 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider transition-all duration-300 ${activeTab === 'brands' ? 'bg-maroon-900 text-white shadow-sm' : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'}`}
                style={activeTab === 'brands' ? { backgroundColor: branding.primaryColor } : {}}
              >
                For Brands
              </button>
              <button 
                onClick={() => setActiveTab('creators')}
                className={`px-7 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider transition-all duration-300 ${activeTab === 'creators' ? 'bg-maroon-900 text-white shadow-sm' : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'}`}
                style={activeTab === 'creators' ? { backgroundColor: branding.primaryColor } : {}}
              >
                For Creators
              </button>
           </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto place-items-center">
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
  return (
    <div className="glass p-8 md:p-10 rounded-[2.5rem] border border-slate-200 dark:border-white/5 hover:border-maroon-900/30 transition-all group cursor-default hover:-translate-y-1 animate-fade-in flex flex-col items-center text-center w-full max-w-[360px] backdrop-blur-[140px]">
      <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-6 transition-all duration-300 bg-maroon-900/10 text-maroon-400 group-hover:bg-maroon-900/60`} style={{ color: branding.primaryColor }}>
        <span className="material-symbols-outlined text-3xl">{icon}</span>
      </div>
      <h3 className="text-xl font-bold mb-3 text-slate-900 dark:text-white tracking-tight">{title}</h3>
      <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">{desc}</p>
    </div>
  );
};
