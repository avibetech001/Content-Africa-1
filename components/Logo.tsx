
import React, { useContext } from 'react';
import { ThemeContext } from '../App';

export const Logo: React.FC<{ className?: string, iconOnly?: boolean }> = ({ className = "w-8 h-8", iconOnly = false }) => {
  const { branding } = useContext(ThemeContext);
  
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <div className="shrink-0 relative w-full h-full">
        {/* Maroon Triangle Background */}
        <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-lg" preserveAspectRatio="xMidYMid meet">
          <path 
            d="M20,10 L85,45 Q90,50 85,55 L20,90 Q15,93 15,85 L15,15 Q15,7 20,10 Z" 
            fill={branding.primaryColor || "#7e1122"} 
          />
          {/* Simplified Africa Silhouette */}
          <path 
            d="M38,35 C35,35 32,38 31,41 C30,44 32,48 35,50 C38,52 38,55 39,58 C40,61 41,65 44,68 C47,71 50,75 51,78 L53,82 L55,75 C56,70 60,65 64,62 C68,59 71,55 70,51 C69,47 65,45 61,43 C57,41 53,38 50,36 C47,34 42,35 38,35 Z" 
            fill="black" 
          />
        </svg>
      </div>
      {!iconOnly && (
        <span className="font-extrabold text-lg tracking-tight text-slate-900 dark:text-white whitespace-nowrap">Content Africa</span>
      )}
    </div>
  );
};
