import { useEffect, useRef, useCallback } from 'react';
import gsap from 'gsap';

export const usePageTransition = (isActive: boolean) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    if (isActive) {
      gsap.fromTo(
        containerRef.current,
        {
          opacity: 0,
          x: 60,
        },
        {
          opacity: 1,
          x: 0,
          duration: 0.5,
          ease: 'power3.out',
        }
      );
    }
  }, [isActive]);

  return containerRef;
};

export const useSlideIn = (direction: 'left' | 'right' | 'up' | 'down' = 'up', delay: number = 0) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ref.current) return;

    const directions = {
      left: { x: -60, y: 0 },
      right: { x: 60, y: 0 },
      up: { x: 0, y: 60 },
      down: { x: 0, y: -60 },
    };

    const { x, y } = directions[direction];

    gsap.fromTo(
      ref.current,
      { opacity: 0, x, y },
      {
        opacity: 1,
        x: 0,
        y: 0,
        duration: 0.6,
        delay,
        ease: 'power3.out',
      }
    );
  }, [direction, delay]);

  return ref;
};

export const useScrollReveal = (threshold: number = 0.2) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ref.current) return;

    const element = ref.current;
    
    gsap.set(element, { opacity: 0, y: 40 });

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            gsap.to(element, {
              opacity: 1,
              y: 0,
              duration: 0.7,
              ease: 'power3.out',
            });
            observer.unobserve(element);
          }
        });
      },
      { threshold }
    );

    observer.observe(element);

    return () => observer.disconnect();
  }, [threshold]);

  return ref;
};

export const useStaggerReveal = (staggerDelay: number = 0.1) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const container = containerRef.current;
    const children = container.children;

    gsap.set(children, { opacity: 0, y: 30 });

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            gsap.to(children, {
              opacity: 1,
              y: 0,
              duration: 0.5,
              stagger: staggerDelay,
              ease: 'power3.out',
            });
            observer.unobserve(container);
          }
        });
      },
      { threshold: 0.1 }
    );

    observer.observe(container);

    return () => observer.disconnect();
  }, [staggerDelay]);

  return containerRef;
};

export const animateIn = (
  element: HTMLElement | null,
  options: {
    from?: gsap.TweenVars;
    to?: gsap.TweenVars;
    duration?: number;
    delay?: number;
    ease?: string;
  } = {}
) => {
  if (!element) return;

  const {
    from = { opacity: 0, y: 30 },
    to = { opacity: 1, y: 0 },
    duration = 0.6,
    delay = 0,
    ease = 'power3.out',
  } = options;

  gsap.fromTo(element, from, { ...to, duration, delay, ease });
};

export const animateOut = (
  element: HTMLElement | null,
  options: {
    to?: gsap.TweenVars;
    duration?: number;
    ease?: string;
    onComplete?: () => void;
  } = {}
) => {
  if (!element) return;

  const {
    to = { opacity: 0, x: -60 },
    duration = 0.3,
    ease = 'power3.in',
    onComplete,
  } = options;

  gsap.to(element, { ...to, duration, ease, onComplete });
};

export const useHoverScale = (scale: number = 1.05) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ref.current) return;

    const element = ref.current;

    const handleMouseEnter = () => {
      gsap.to(element, { scale, duration: 0.3, ease: 'power2.out' });
    };

    const handleMouseLeave = () => {
      gsap.to(element, { scale: 1, duration: 0.3, ease: 'power2.out' });
    };

    element.addEventListener('mouseenter', handleMouseEnter);
    element.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      element.removeEventListener('mouseenter', handleMouseEnter);
      element.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [scale]);

  return ref;
};

export const useFadeIn = (delay: number = 0) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ref.current) return;

    gsap.fromTo(
      ref.current,
      { opacity: 0 },
      { opacity: 1, duration: 0.6, delay, ease: 'power2.out' }
    );
  }, [delay]);

  return ref;
};

export const useParallax = (speed: number = 0.5) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ref.current) return;

    const element = ref.current;

    const handleScroll = () => {
      const scrollY = window.scrollY;
      const rect = element.getBoundingClientRect();
      const elementTop = rect.top + scrollY;
      const offset = (scrollY - elementTop) * speed;
      
      gsap.set(element, { y: offset });
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [speed]);

  return ref;
};
