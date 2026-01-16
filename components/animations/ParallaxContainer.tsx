import React, { useEffect, useRef, ReactNode } from 'react';
import gsap from 'gsap';

interface ParallaxLayerProps {
  children: ReactNode;
  speed?: number;
  className?: string;
  direction?: 'vertical' | 'horizontal';
}

export const ParallaxLayer: React.FC<ParallaxLayerProps> = ({
  children,
  speed = 0.5,
  className = '',
  direction = 'vertical'
}) => {
  const layerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!layerRef.current) return;

    const layer = layerRef.current;

    const handleScroll = () => {
      const scrollY = window.scrollY;
      const rect = layer.getBoundingClientRect();
      const elementCenter = rect.top + scrollY + rect.height / 2;
      const viewportCenter = scrollY + window.innerHeight / 2;
      const distance = (viewportCenter - elementCenter) * speed;

      if (direction === 'vertical') {
        gsap.set(layer, { y: distance });
      } else {
        gsap.set(layer, { x: distance });
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    return () => window.removeEventListener('scroll', handleScroll);
  }, [speed, direction]);

  return (
    <div ref={layerRef} className={className}>
      {children}
    </div>
  );
};

interface ParallaxContainerProps {
  children: ReactNode;
  className?: string;
}

export const ParallaxContainer: React.FC<ParallaxContainerProps> = ({
  children,
  className = ''
}) => {
  return (
    <div className={`relative overflow-hidden ${className}`}>
      {children}
    </div>
  );
};

interface FloatingElementProps {
  children: ReactNode;
  className?: string;
  amplitude?: number;
  duration?: number;
  delay?: number;
}

export const FloatingElement: React.FC<FloatingElementProps> = ({
  children,
  className = '',
  amplitude = 15,
  duration = 3,
  delay = 0
}) => {
  const elementRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!elementRef.current) return;

    const tween = gsap.to(elementRef.current, {
      y: amplitude,
      duration,
      delay,
      ease: 'sine.inOut',
      yoyo: true,
      repeat: -1
    });

    return () => { tween.kill(); };
  }, [amplitude, duration, delay]);

  return (
    <div ref={elementRef} className={className}>
      {children}
    </div>
  );
};

interface RotatingElementProps {
  children: ReactNode;
  className?: string;
  duration?: number;
  direction?: 'clockwise' | 'counterclockwise';
}

export const RotatingElement: React.FC<RotatingElementProps> = ({
  children,
  className = '',
  duration = 20,
  direction = 'clockwise'
}) => {
  const elementRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!elementRef.current) return;

    const tween = gsap.to(elementRef.current, {
      rotation: direction === 'clockwise' ? 360 : -360,
      duration,
      ease: 'none',
      repeat: -1
    });

    return () => { tween.kill(); };
  }, [duration, direction]);

  return (
    <div ref={elementRef} className={className}>
      {children}
    </div>
  );
};

interface ScaleOnScrollProps {
  children: ReactNode;
  className?: string;
  startScale?: number;
  endScale?: number;
}

export const ScaleOnScroll: React.FC<ScaleOnScrollProps> = ({
  children,
  className = '',
  startScale = 0.8,
  endScale = 1
}) => {
  const elementRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!elementRef.current) return;

    const element = elementRef.current;

    const handleScroll = () => {
      const rect = element.getBoundingClientRect();
      const viewportHeight = window.innerHeight;
      const elementCenter = rect.top + rect.height / 2;
      const progress = 1 - Math.abs(elementCenter - viewportHeight / 2) / (viewportHeight / 2);
      const clampedProgress = Math.max(0, Math.min(1, progress));
      const scale = startScale + (endScale - startScale) * clampedProgress;

      gsap.set(element, { scale });
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    return () => window.removeEventListener('scroll', handleScroll);
  }, [startScale, endScale]);

  return (
    <div ref={elementRef} className={className}>
      {children}
    </div>
  );
};

interface ParallaxBackgroundProps {
  className?: string;
}

export const ParallaxBackground: React.FC<ParallaxBackgroundProps> = ({ className = '' }) => {
  return (
    <ParallaxContainer className={`absolute inset-0 pointer-events-none ${className}`}>
      <ParallaxLayer speed={0.1} className="absolute top-[10%] left-[5%]">
        <FloatingElement amplitude={20} duration={4}>
          <div className="w-32 h-32 bg-burgundy/10 rounded-full blur-2xl" />
        </FloatingElement>
      </ParallaxLayer>

      <ParallaxLayer speed={0.2} className="absolute top-[30%] right-[10%]">
        <FloatingElement amplitude={15} duration={5} delay={1}>
          <div className="w-24 h-24 bg-sand-gold/15 rounded-full blur-xl" />
        </FloatingElement>
      </ParallaxLayer>

      <ParallaxLayer speed={0.15} className="absolute bottom-[20%] left-[15%]">
        <FloatingElement amplitude={25} duration={6} delay={0.5}>
          <div className="w-40 h-40 bg-champagne/10 rounded-full blur-3xl" />
        </FloatingElement>
      </ParallaxLayer>

      <ParallaxLayer speed={0.25} className="absolute top-[60%] right-[20%]">
        <RotatingElement duration={30}>
          <div className="w-16 h-16 border border-burgundy/20 rounded-lg" />
        </RotatingElement>
      </ParallaxLayer>

      <ParallaxLayer speed={0.05} className="absolute bottom-[40%] right-[5%]">
        <FloatingElement amplitude={10} duration={3.5} delay={2}>
          <div className="w-20 h-20 bg-dark-maroon/15 rounded-full blur-xl" />
        </FloatingElement>
      </ParallaxLayer>
    </ParallaxContainer>
  );
};
