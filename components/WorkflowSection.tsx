import React, { useContext } from 'react';
import { ThemeContext } from '../App';

interface WorkflowStep {
  number: string;
  title: string;
  description: string;
  icon: string;
}

const CREATOR_STEPS: WorkflowStep[] = [
  { 
    number: '01', 
    title: 'Create an Account', 
    description: 'Sign up to register your profile and gain access to creator features like brand deals and monetization tools.', 
    icon: 'person_add' 
  },
  { 
    number: '02', 
    title: 'Set Up Your Profile', 
    description: 'Add your niche, content examples, audience size, and pricing range so brands can find and evaluate your talent.', 
    icon: 'badge' 
  },
  { 
    number: '03', 
    title: 'Browse Opportunities', 
    description: 'Browse active brand campaigns or optimize your profile to be discovered directly by brands looking for your niche.', 
    icon: 'explore' 
  },
  { 
    number: '04', 
    title: 'Receive Invitations', 
    description: 'Brands send campaign invitations or offers with deliverables, deadlines, and payment terms shared in the offer.', 
    icon: 'mail' 
  },
  { 
    number: '05', 
    title: 'Agree to the Project', 
    description: 'Accept the brand offer to lock in the payment using our secure system, ensuring your funds are protected.', 
    icon: 'handshake' 
  },
  { 
    number: '06', 
    title: 'Create & Submit', 
    description: 'Produce the agreed UGC content (TikToks, Reels, etc.) and deliver it directly through your dashboard.', 
    icon: 'upload_file' 
  },
  { 
    number: '07', 
    title: 'Brand Review', 
    description: 'The brand reviews your submission for brief alignment. You can easily revise and resubmit if changes are needed.', 
    icon: 'rate_review' 
  },
  { 
    number: '08', 
    title: 'Release & Get Paid', 
    description: 'Once work is marked as complete, the platform releases payment to you instantly, minus a small fee.', 
    icon: 'payments' 
  }
];

export const WorkflowSection: React.FC = () => {
  const { branding } = useContext(ThemeContext);

  return (
    <section className="w-full py-24 md:py-32 bg-white dark:bg-black transition-colors duration-500 overflow-hidden">
      <div className="container mx-auto px-6 text-center flex flex-col items-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-maroon-900/10 dark:bg-maroon-900/20 text-maroon-600 dark:text-maroon-500 text-[10px] font-black uppercase tracking-[0.25em] mb-6 border border-maroon-900/5 dark:border-transparent">
          The Creator Journey
        </div>
        <h2 className="text-4xl md:text-6xl font-black mb-6 text-slate-900 dark:text-white tracking-tighter max-w-4xl">
          How to get <span style={{ color: branding.primaryColor }}>UGC Brand Deals</span>
        </h2>
        <p className="text-slate-500 dark:text-zinc-500 text-base md:text-lg font-medium max-w-2xl mx-auto mb-20">
          A step-by-step workflow designed to get African creators discovered and paid securely for their work.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8 max-w-7xl">
          {CREATOR_STEPS.map((step, i) => (
            <div 
              key={i} 
              className="group relative bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/5 p-8 rounded-[2.5rem] text-left transition-all hover:border-maroon-900/30 hover:shadow-xl hover:shadow-maroon-900/5 flex flex-col"
            >
              <div className="absolute -top-4 -right-4 size-12 bg-white dark:bg-zinc-900 border border-slate-200 dark:border-white/10 rounded-2xl flex items-center justify-center text-maroon-900 dark:text-maroon-500 font-black text-xs shadow-lg group-hover:bg-maroon-900 group-hover:text-white transition-all z-10">
                {step.number}
              </div>
              
              <div className="size-14 rounded-2xl bg-white dark:bg-black border border-slate-200 dark:border-white/5 flex items-center justify-center mb-6 shadow-sm group-hover:scale-110 transition-transform">
                <span className="material-symbols-outlined text-slate-400 dark:text-zinc-600 group-hover:text-maroon-700 dark:group-hover:text-maroon-500 transition-colors">
                  {step.icon}
                </span>
              </div>
              
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-3 tracking-tight">
                {step.title}
              </h3>
              <p className="text-slate-500 dark:text-zinc-500 text-sm leading-relaxed">
                {step.description}
              </p>
            </div>
          ))}
        </div>
        
        <div className="mt-20 flex flex-col md:flex-row items-center gap-4 text-[11px] font-black uppercase tracking-[0.2em] text-slate-400 dark:text-zinc-700">
          <span>Authenticated Matches</span>
          <span className="hidden md:block w-1.5 h-1.5 rounded-full bg-maroon-900/30"></span>
          <span>Secured Payments</span>
          <span className="hidden md:block w-1.5 h-1.5 rounded-full bg-maroon-900/30"></span>
          <span>Transparent Fees</span>
        </div>
      </div>
    </section>
  );
};