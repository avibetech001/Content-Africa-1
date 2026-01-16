import React, { useEffect, useRef, useState, useCallback } from 'react';
import gsap from 'gsap';
import { DotLottieReact } from '@lottiefiles/dotlottie-react';
import type { DotLottie } from '@lottiefiles/dotlottie-react';

interface LoadingScreenProps {
  onComplete: () => void;
}

export const LoadingScreen: React.FC<LoadingScreenProps> = ({ onComplete }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const lottieRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const taglineRef = useRef<HTMLParagraphElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const [dotLottie, setDotLottie] = useState<DotLottie | null>(null);
  
  const lottieCompleteRef = useRef(false);
  const gsapCompleteRef = useRef(false);
  const hasExitedRef = useRef(false);

  const checkAndExit = useCallback(() => {
    if (lottieCompleteRef.current && gsapCompleteRef.current && !hasExitedRef.current) {
      hasExitedRef.current = true;
      gsap.to(containerRef.current, {
        opacity: 0,
        duration: 0.5,
        ease: 'power2.inOut',
        onComplete
      });
    }
  }, [onComplete]);

  useEffect(() => {
    if (!dotLottie) return;

    const onLottieComplete = () => {
      lottieCompleteRef.current = true;
      checkAndExit();
    };

    dotLottie.addEventListener('complete', onLottieComplete);
    return () => dotLottie.removeEventListener('complete', onLottieComplete);
  }, [dotLottie, checkAndExit]);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => {
          gsapCompleteRef.current = true;
          checkAndExit();
        }
      });

      tl.fromTo(lottieRef.current,
        { scale: 0, opacity: 0 },
        { scale: 1, opacity: 1, duration: 0.8, ease: 'back.out(1.7)' }
      )
      .fromTo(textRef.current?.children || [],
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.4, stagger: 0.04, ease: 'power3.out' },
        '-=0.3'
      )
      .fromTo(taglineRef.current,
        { opacity: 0, y: 10 },
        { opacity: 1, y: 0, duration: 0.5, ease: 'power3.out' },
        '-=0.2'
      )
      .fromTo(progressRef.current,
        { scaleX: 0 },
        { scaleX: 1, duration: 1.2, ease: 'power2.inOut' },
        '-=0.3'
      );
    });

    return () => ctx.revert();
  }, [checkAndExit]);

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-gradient-to-br from-deep-wine via-dark-maroon to-burgundy"
    >
      <div className="absolute inset-0 opacity-20">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-sand-gold/20 rounded-full blur-[120px]" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-champagne/20 rounded-full blur-[100px]" />
      </div>

      <div ref={lottieRef} className="relative mb-6 w-32 h-32 md:w-40 md:h-40">
        <DotLottieReact
          src="/attached_assets/Map_Africa_(1)_1768547562721.lottie"
          autoplay
          dotLottieRefCallback={setDotLottie}
          style={{ width: '100%', height: '100%' }}
        />
      </div>

      <div ref={textRef} className="flex items-center gap-0.5 text-xl md:text-2xl font-black tracking-tight mb-2">
        {'CONTENT AFRICA'.split('').map((char, i) => (
          <span
            key={i}
            className={char === ' ' ? 'w-2' : 'text-champagne'}
            style={{ display: 'inline-block' }}
          >
            {char}
          </span>
        ))}
      </div>

      <p ref={taglineRef} className="text-sand-gold text-sm md:text-base font-medium tracking-wide mb-8">
        Show them Africa
      </p>

      <div className="w-40 h-0.5 bg-champagne/20 rounded-full overflow-hidden">
        <div
          ref={progressRef}
          className="h-full bg-gradient-to-r from-champagne via-sand-gold to-champagne rounded-full origin-left"
        />
      </div>

      <p className="mt-4 text-champagne/50 text-xs tracking-widest uppercase">
        Loading Experience
      </p>
    </div>
  );
};
