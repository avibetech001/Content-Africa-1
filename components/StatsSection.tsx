
import React, { useContext } from 'react';
import { ThemeContext } from '../App';

export const StatsSection: React.FC = () => {
  const { siteContent } = useContext(ThemeContext);
  const { stats } = siteContent;

  return (
    <section className="container mx-auto px-6 py-8 flex justify-center">
      <div className="glass-card rounded-[2.5rem] p-8 md:p-12 max-w-4xl w-full border border-slate-200 dark:border-white/10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8">
          {stats.map((s, i) => (
            <StatItem key={i} value={s.value} label={s.label} />
          ))}
        </div>
      </div>
    </section>
  );
};

const StatItem: React.FC<{ value: string; label: string }> = ({ value, label }) => (
  <div className="flex flex-col items-center text-center">
    <p className="text-2xl sm:text-3xl md:text-4xl font-black mb-1 md:mb-2 tracking-tight text-slate-900 dark:text-white transition-all">{value}</p>
    <p className="text-slate-500 dark:text-zinc-400 text-[9px] sm:text-[10px] font-bold uppercase tracking-[0.2em] sm:tracking-[0.25em]">{label}</p>
  </div>
);
