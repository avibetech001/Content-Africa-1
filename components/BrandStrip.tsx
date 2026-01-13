
import React from 'react';

export const BrandStrip: React.FC = () => {
  const brands = ["AFRICELL", "MTN GROUP", "JUMIA", "FLUTTERWAVE", "BOLT"];
  return (
    <div className="w-full border-y border-black/5 dark:border-white/5 py-8 mb-10 transition-colors duration-500">
      <div className="container mx-auto px-6 flex flex-col items-center">
        <p className="text-center text-slate-500 dark:text-slate-600 text-[10px] font-bold uppercase tracking-[0.3em] mb-8">Trusted by leading brands</p>
        <div className="flex flex-wrap justify-center items-center gap-8 md:gap-20 opacity-40 dark:opacity-30">
          {brands.map(brand => (
            <span key={brand} className="text-lg md:text-3xl font-black text-slate-900 dark:text-white hover:opacity-100 transition-opacity cursor-default tracking-tighter">
              {brand}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};
