
import React, { useContext } from 'react';
import { ThemeContext } from '../App';

export const Logo: React.FC<{ className?: string, iconOnly?: boolean }> = ({ className = "w-8 h-8", iconOnly = false }) => {
  const { branding } = useContext(ThemeContext);
  
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <div className="shrink-0 relative w-full h-full">
        <img 
          src="/logo.png" 
          alt="Content Africa" 
          className="w-full h-full object-contain drop-shadow-lg"
        />
      </div>
      {!iconOnly && (
        <span className="font-extrabold text-lg tracking-tight text-slate-900 dark:text-white whitespace-nowrap">Content Africa</span>
      )}
    </div>
  );
};
