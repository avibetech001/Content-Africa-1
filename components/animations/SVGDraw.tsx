import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';

interface SVGDrawProps {
  children: React.ReactElement<SVGPathElement>;
  duration?: number;
  delay?: number;
  ease?: string;
  triggerOnScroll?: boolean;
  strokeColor?: string;
  strokeWidth?: number;
  fillAfterDraw?: boolean;
  fillColor?: string;
}

export const SVGDraw: React.FC<SVGDrawProps> = ({
  children,
  duration = 1.5,
  delay = 0,
  ease = 'power2.inOut',
  triggerOnScroll = true,
  strokeColor = 'currentColor',
  strokeWidth = 2,
  fillAfterDraw = false,
  fillColor = 'currentColor'
}) => {
  const pathRef = useRef<SVGPathElement>(null);
  const hasAnimated = useRef(false);

  useEffect(() => {
    if (!pathRef.current) return;

    const path = pathRef.current;
    const pathLength = path.getTotalLength();

    gsap.set(path, {
      strokeDasharray: pathLength,
      strokeDashoffset: pathLength,
      fill: 'transparent'
    });

    const animate = () => {
      if (hasAnimated.current) return;
      hasAnimated.current = true;

      const tl = gsap.timeline();

      tl.to(path, {
        strokeDashoffset: 0,
        duration,
        delay,
        ease
      });

      if (fillAfterDraw) {
        tl.to(path, {
          fill: fillColor,
          duration: 0.5,
          ease: 'power2.out'
        }, '-=0.2');
      }
    };

    if (triggerOnScroll) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              animate();
              observer.unobserve(path);
            }
          });
        },
        { threshold: 0.3 }
      );
      observer.observe(path);
      return () => observer.disconnect();
    } else {
      const timeout = setTimeout(animate, delay * 1000);
      return () => clearTimeout(timeout);
    }
  }, [duration, delay, ease, triggerOnScroll, fillAfterDraw, fillColor]);

  return React.cloneElement(children, {
    ref: pathRef,
    stroke: strokeColor,
    strokeWidth,
    fill: 'transparent'
  });
};

interface DecorativeLineProps {
  className?: string;
  color?: string;
  width?: number;
  height?: number;
  delay?: number;
  type?: 'wave' | 'zigzag' | 'curve' | 'circle' | 'underline';
}

export const DecorativeLine: React.FC<DecorativeLineProps> = ({
  className = '',
  color = '#F2D900',
  width = 200,
  height = 20,
  delay = 0,
  type = 'wave'
}) => {
  const pathRef = useRef<SVGPathElement>(null);

  useEffect(() => {
    if (!pathRef.current) return;

    const path = pathRef.current;
    const pathLength = path.getTotalLength();

    gsap.set(path, {
      strokeDasharray: pathLength,
      strokeDashoffset: pathLength
    });

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            gsap.to(path, {
              strokeDashoffset: 0,
              duration: 1,
              delay,
              ease: 'power2.out'
            });
            observer.unobserve(path);
          }
        });
      },
      { threshold: 0.5 }
    );
    observer.observe(path);

    return () => observer.disconnect();
  }, [delay]);

  const getPath = () => {
    switch (type) {
      case 'wave':
        return `M0,${height / 2} Q${width / 4},0 ${width / 2},${height / 2} T${width},${height / 2}`;
      case 'zigzag':
        return `M0,${height} L${width / 4},0 L${width / 2},${height} L${width * 0.75},0 L${width},${height}`;
      case 'curve':
        return `M0,${height} Q${width / 2},${-height} ${width},${height}`;
      case 'circle':
        const r = Math.min(width, height) / 2;
        return `M${width / 2},${height / 2} m-${r},0 a${r},${r} 0 1,1 ${r * 2},0 a${r},${r} 0 1,1 -${r * 2},0`;
      case 'underline':
        return `M0,${height / 2} L${width},${height / 2}`;
      default:
        return `M0,${height / 2} L${width},${height / 2}`;
    }
  };

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className={className}
      preserveAspectRatio="none"
    >
      <path
        ref={pathRef}
        d={getPath()}
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

interface AnimatedIconProps {
  icon: 'play' | 'check' | 'arrow' | 'star' | 'heart';
  size?: number;
  color?: string;
  delay?: number;
  className?: string;
}

export const AnimatedIcon: React.FC<AnimatedIconProps> = ({
  icon,
  size = 24,
  color = '#F2D900',
  delay = 0,
  className = ''
}) => {
  const pathRef = useRef<SVGPathElement>(null);

  useEffect(() => {
    if (!pathRef.current) return;

    const path = pathRef.current;
    const pathLength = path.getTotalLength();

    gsap.set(path, {
      strokeDasharray: pathLength,
      strokeDashoffset: pathLength,
      fill: 'transparent'
    });

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            gsap.to(path, {
              strokeDashoffset: 0,
              duration: 1,
              delay,
              ease: 'power2.out',
              onComplete: () => {
                gsap.to(path, {
                  fill: color,
                  duration: 0.3,
                  ease: 'power2.out'
                });
              }
            });
            observer.unobserve(path);
          }
        });
      },
      { threshold: 0.5 }
    );
    observer.observe(path);

    return () => observer.disconnect();
  }, [delay, color]);

  const getIconPath = () => {
    switch (icon) {
      case 'play':
        return 'M8 5v14l11-7z';
      case 'check':
        return 'M4 12l5 5 11-11';
      case 'arrow':
        return 'M4 12h16m-6-6l6 6-6 6';
      case 'star':
        return 'M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z';
      case 'heart':
        return 'M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z';
      default:
        return '';
    }
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={className}
    >
      <path
        ref={pathRef}
        d={getIconPath()}
        fill="transparent"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};
