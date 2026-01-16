
import React, { useContext } from 'react';
import { ThemeContext } from '../App';

export const StatsSection: React.FC = () => {
  const { siteContent } = useContext(ThemeContext);
  const { stats } = siteContent;

  return (
    <section className="container mx-auto px-6 py-8 flex justify-center">
      <div className="glass rounded-[2.5rem] p-8 md:p-12 flex flex-wrap items-center justify-center gap-10 md:gap-16 text-center shadow-soft-elevation dark:shadow-2xl border border-slate-200 dark:border-white/5 max-w-4xl w-full">
        {stats.map((s, i) => (
          <StatItem key={i} value={s.value} label={s.label} />
        ))}
      </div>
    </section>
  );
};

const StatItem: React.FC<{ value: string; label: string }> = ({ value, label }) => (
  <div className="flex flex-col items-center min-w-[120px]">
    <p className="text-3xl md:text-4xl font-black mb-2 tracking-tight text-slate-900 dark:text-white transition-all">{value}</p>
    <p className="text-slate-400 dark:text-zinc-500 text-[10px] font-bold uppercase tracking-[0.25em]">{label}</p>
  </div>
);
