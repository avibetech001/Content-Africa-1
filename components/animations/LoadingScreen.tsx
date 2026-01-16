import React, { useEffect, useState, useRef } from 'react';
import gsap from 'gsap';

interface LoadingScreenProps {
  onComplete: () => void;
}

export const LoadingScreen: React.FC<LoadingScreenProps> = ({ onComplete }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const logoRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const svgPathRef = useRef<SVGPathElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => {
          gsap.to(containerRef.current, {
            opacity: 0,
            duration: 0.5,
            ease: 'power2.inOut',
            onComplete
          });
        }
      });

      if (svgPathRef.current) {
        const pathLength = svgPathRef.current.getTotalLength();
        gsap.set(svgPathRef.current, {
          strokeDasharray: pathLength,
          strokeDashoffset: pathLength
        });
      }

      tl.fromTo(logoRef.current,
        { scale: 0, rotation: -180 },
        { scale: 1, rotation: 0, duration: 0.8, ease: 'back.out(1.7)' }
      )
      .to(svgPathRef.current, {
        strokeDashoffset: 0,
        duration: 1,
        ease: 'power2.inOut'
      }, '-=0.3')
      .fromTo(textRef.current?.children || [],
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.4, stagger: 0.05, ease: 'power3.out' },
        '-=0.5'
      )
      .fromTo(progressRef.current,
        { scaleX: 0 },
        { scaleX: 1, duration: 1.2, ease: 'power2.inOut' },
        '-=0.3'
      );
    });

    return () => ctx.revert();
  }, [onComplete]);

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-gradient-to-br from-deep-wine via-dark-maroon to-burgundy"
    >
      <div className="absolute inset-0 opacity-20">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-sand-gold/20 rounded-full blur-[120px]" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-champagne/20 rounded-full blur-[100px]" />
      </div>

      <div ref={logoRef} className="relative mb-8">
        <svg width="120" height="120" viewBox="0 0 48 48" className="drop-shadow-2xl">
          <defs>
            <linearGradient id="loadingLogoGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#F2E5C6" />
              <stop offset="50%" stopColor="#F2D900" />
              <stop offset="100%" stopColor="#F2E5C6" />
            </linearGradient>
            <clipPath id="africaClipLoading">
              <path d="M24 8c-2 0-3.5 1-4.5 2.5-1.5 2-2 3.5-3.5 5-1 1-2.5 1.5-3 3-.5 1.5 0 3 .5 4.5.8 2 1.5 3.5 1 5.5-.3 1.2-1 2.5-.5 4 .5 1.8 2 3 3.5 4 2 1.3 4 2 6.5 2.5 2 .4 4 .2 5.5-.5 1.5-.7 2.5-2 3.5-3.5 1.2-1.8 2-3.5 2.5-5.5.4-1.5.3-3-.2-4.5-.5-1.5-1.2-2.8-1.5-4.3-.3-1.8.2-3.5 1-5 .6-1.2.8-2.5.3-3.7-.7-1.5-2-2.5-3.5-3-1.5-.5-3.2-.8-4.6-1-.5-.1-1.8 0-3 0z" />
            </clipPath>
          </defs>
          <circle cx="24" cy="24" r="22" fill="url(#loadingLogoGradient)" />
          <circle cx="24" cy="24" r="22" fill="#75162D" clipPath="url(#africaClipLoading)" />
          <path
            ref={svgPathRef}
            d="M20 16 L20 32 L34 24 Z"
            fill="none"
            stroke="url(#loadingLogoGradient)"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M20 16 L20 32 L34 24 Z" fill="url(#loadingLogoGradient)" opacity="0.9" />
        </svg>
      </div>

      <div ref={textRef} className="flex items-center gap-1 text-3xl md:text-4xl font-black tracking-tight mb-12">
        {'CONTENT AFRICA'.split('').map((char, i) => (
          <span
            key={i}
            className={char === ' ' ? 'w-3' : 'text-champagne'}
            style={{ display: 'inline-block' }}
          >
            {char}
          </span>
        ))}
      </div>

      <div className="w-48 h-1 bg-champagne/20 rounded-full overflow-hidden">
        <div
          ref={progressRef}
          className="h-full bg-gradient-to-r from-champagne via-sand-gold to-champagne rounded-full origin-left"
        />
      </div>

      <p className="mt-6 text-champagne/60 text-sm tracking-widest uppercase">
        Loading Experience
      </p>
    </div>
  );
};
