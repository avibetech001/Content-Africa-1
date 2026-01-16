import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import logoImage from '@assets/Content-africa-updated-december_1768545300999.png';

interface LoadingScreenProps {
  onComplete: () => void;
}

export const LoadingScreen: React.FC<LoadingScreenProps> = ({ onComplete }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const logoRef = useRef<HTMLImageElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const progressTrackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => {
          gsap.to(containerRef.current, {
            opacity: 0,
            scale: 1.05,
            duration: 0.6,
            ease: 'power3.inOut',
            onComplete
          });
        }
      });

      gsap.set([logoRef.current, textRef.current, progressTrackRef.current], { opacity: 0 });

      tl.fromTo(logoRef.current,
        { opacity: 0, scale: 0.3, rotate: -10 },
        { opacity: 1, scale: 1, rotate: 0, duration: 1, ease: 'elastic.out(1, 0.5)' }
      )
      .fromTo(glowRef.current,
        { opacity: 0, scale: 0.5 },
        { opacity: 1, scale: 1.2, duration: 0.8, ease: 'power2.out' },
        '-=0.7'
      )
      .to(glowRef.current, {
        scale: 1,
        opacity: 0.6,
        duration: 0.4,
        ease: 'power2.inOut'
      })
      .fromTo(textRef.current,
        { opacity: 0, y: 30 },
        { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out' },
        '-=0.3'
      )
      .fromTo(progressTrackRef.current,
        { opacity: 0, scaleX: 0.8 },
        { opacity: 1, scaleX: 1, duration: 0.4, ease: 'power2.out' },
        '-=0.2'
      )
      .fromTo(progressRef.current,
        { scaleX: 0 },
        { scaleX: 1, duration: 1.5, ease: 'power2.inOut' },
        '-=0.1'
      );

      gsap.to(logoRef.current, {
        y: -8,
        duration: 2,
        ease: 'sine.inOut',
        yoyo: true,
        repeat: -1
      });

      gsap.to(glowRef.current, {
        opacity: 0.3,
        scale: 1.3,
        duration: 1.5,
        ease: 'sine.inOut',
        yoyo: true,
        repeat: -1
      });
    });

    return () => ctx.revert();
  }, [onComplete]);

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-black"
    >
      <div className="absolute inset-0 bg-gradient-to-br from-black via-deep-wine/20 to-black opacity-80" />
      
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-burgundy/10 rounded-full blur-[150px]" />
      </div>

      <div className="relative flex flex-col items-center">
        <div
          ref={glowRef}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 bg-burgundy/40 rounded-full blur-[60px]"
        />
        
        <img
          ref={logoRef}
          src={logoImage}
          alt="Content Africa"
          className="relative w-40 h-40 md:w-52 md:h-52 object-contain drop-shadow-2xl"
          style={{ filter: 'drop-shadow(0 0 30px rgba(117, 22, 45, 0.5))' }}
        />
      </div>

      <div ref={textRef} className="mt-8 mb-10">
        <h1 className="text-2xl md:text-3xl font-bold tracking-[0.2em] text-champagne uppercase">
          Content Africa
        </h1>
        <p className="text-center text-champagne/50 text-xs tracking-[0.3em] uppercase mt-2">
          Influencer Marketing Platform
        </p>
      </div>

      <div ref={progressTrackRef} className="w-48 md:w-64 h-0.5 bg-champagne/10 rounded-full overflow-hidden">
        <div
          ref={progressRef}
          className="h-full bg-gradient-to-r from-burgundy via-champagne to-burgundy rounded-full origin-left"
          style={{ boxShadow: '0 0 20px rgba(242, 229, 198, 0.5)' }}
        />
      </div>
    </div>
  );
};
