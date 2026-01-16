
import React, { useContext, useEffect, useRef } from 'react';
import { ThemeContext } from '../App';
import gsap from 'gsap';

export const StatsSection: React.FC = () => {
  const { siteContent } = useContext(ThemeContext);
  const { stats } = siteContent;
  const sectionRef = useRef<HTMLElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!sectionRef.current || !containerRef.current) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            gsap.fromTo(containerRef.current,
              { opacity: 0, y: 40, scale: 0.95 },
              { opacity: 1, y: 0, scale: 1, duration: 0.7, ease: 'power3.out' }
            );
            
            const items = Array.from(containerRef.current?.querySelectorAll('.stat-item') || []);
            if (items.length > 0) {
              gsap.fromTo(items,
                { opacity: 0, y: 20 },
                { opacity: 1, y: 0, duration: 0.5, stagger: 0.1, delay: 0.3, ease: 'power3.out' }
              );
            }
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.3 }
    );

    observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section ref={sectionRef} className="container mx-auto px-6 py-8 flex justify-center">
      <div ref={containerRef} className="glass rounded-[2.5rem] p-6 md:p-10 shadow-soft-elevation dark:shadow-2xl border border-slate-200 dark:border-white/5 max-w-4xl w-full" style={{ opacity: 0 }}>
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
  <div className="stat-item flex flex-col items-center min-w-[120px]" style={{ opacity: 0 }}>
    <p className="text-3xl md:text-4xl font-black mb-2 tracking-tight text-slate-900 dark:text-white transition-all">{value}</p>
    <p className="text-slate-400 dark:text-zinc-500 text-[10px] font-bold uppercase tracking-[0.25em]">{label}</p>
  </div>
);
