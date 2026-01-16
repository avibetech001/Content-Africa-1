import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';

interface TextSplitProps {
  text: string;
  className?: string;
  delay?: number;
  stagger?: number;
  duration?: number;
  animationType?: 'chars' | 'words';
  triggerOnScroll?: boolean;
}

export const TextSplit: React.FC<TextSplitProps> = ({
  text,
  className = '',
  delay = 0,
  stagger = 0.03,
  duration = 0.5,
  animationType = 'chars',
  triggerOnScroll = false
}) => {
  const containerRef = useRef<HTMLSpanElement>(null);
  const hasAnimated = useRef(false);

  useEffect(() => {
    if (!containerRef.current) return;

    const container = containerRef.current;
    const elements = container.querySelectorAll('.split-element');

    gsap.set(elements, { 
      opacity: 0, 
      y: 30,
      rotateX: -90,
      transformOrigin: 'center bottom'
    });

    const animate = () => {
      if (hasAnimated.current) return;
      hasAnimated.current = true;

      gsap.to(elements, {
        opacity: 1,
        y: 0,
        rotateX: 0,
        duration,
        stagger,
        delay,
        ease: 'power3.out'
      });
    };

    if (triggerOnScroll) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              animate();
              observer.unobserve(container);
            }
          });
        },
        { threshold: 0.3 }
      );
      observer.observe(container);
      return () => observer.disconnect();
    } else {
      const timeout = setTimeout(animate, delay * 1000);
      return () => clearTimeout(timeout);
    }
  }, [delay, stagger, duration, triggerOnScroll]);

  const renderElements = () => {
    if (animationType === 'words') {
      return text.split(' ').map((word, wordIndex) => (
        <span key={wordIndex} className="inline-block mr-[0.25em]">
          <span className="split-element inline-block">{word}</span>
        </span>
      ));
    }

    return text.split('').map((char, charIndex) => (
      <span
        key={charIndex}
        className={`split-element inline-block ${char === ' ' ? 'w-[0.25em]' : ''}`}
        style={{ perspective: '1000px' }}
      >
        {char === ' ' ? '\u00A0' : char}
      </span>
    ));
  };

  return (
    <span ref={containerRef} className={`inline-block ${className}`} style={{ perspective: '1000px' }}>
      {renderElements()}
    </span>
  );
};

interface GradientTextSplitProps extends TextSplitProps {
  gradientFrom?: string;
  gradientVia?: string;
  gradientTo?: string;
}

export const GradientTextSplit: React.FC<GradientTextSplitProps> = ({
  text,
  className = '',
  gradientFrom = 'from-burgundy',
  gradientVia = 'via-sand-gold',
  gradientTo = 'to-dark-maroon',
  ...props
}) => {
  const containerRef = useRef<HTMLSpanElement>(null);
  const hasAnimated = useRef(false);

  useEffect(() => {
    if (!containerRef.current) return;

    const container = containerRef.current;
    const elements = container.querySelectorAll('.gradient-split-element');

    gsap.set(elements, {
      y: 40,
      scale: 0.8,
      rotateY: -45
    });

    gsap.set(container, { opacity: 0 });

    const animate = () => {
      if (hasAnimated.current) return;
      hasAnimated.current = true;

      gsap.to(container, {
        opacity: 1,
        duration: 0.3,
        delay: props.delay || 0
      });

      gsap.to(elements, {
        y: 0,
        scale: 1,
        rotateY: 0,
        duration: props.duration || 0.6,
        stagger: props.stagger || 0.04,
        delay: props.delay || 0,
        ease: 'back.out(1.7)'
      });
    };

    if (props.triggerOnScroll) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              animate();
              observer.unobserve(container);
            }
          });
        },
        { threshold: 0.3 }
      );
      observer.observe(container);
      return () => observer.disconnect();
    } else {
      const timeout = setTimeout(animate, (props.delay || 0) * 1000);
      return () => clearTimeout(timeout);
    }
  }, [props.delay, props.stagger, props.duration, props.triggerOnScroll]);

  return (
    <span
      ref={containerRef}
      className={`inline-block text-transparent bg-clip-text bg-gradient-to-r ${gradientFrom} ${gradientVia} ${gradientTo} ${className}`}
      style={{ perspective: '1000px' }}
    >
      {text.split('').map((char, i) => (
        <span
          key={i}
          className={`gradient-split-element inline-block ${char === ' ' ? 'w-[0.25em]' : ''}`}
        >
          {char === ' ' ? '\u00A0' : char}
        </span>
      ))}
    </span>
  );
};
