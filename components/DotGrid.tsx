
import React, { useRef, useEffect, useCallback, useMemo } from 'react';

interface DotGridProps {
  dotSize?: number;
  gap?: number;
  baseColor?: string;
  activeColor?: string;
  proximity?: number;
  className?: string;
}

export const DotGrid: React.FC<DotGridProps> = ({
  dotSize = 3.5, // Increased from 2.5 for much better visibility
  gap = 40,      // Slightly wider gap for premium look
  baseColor = '#444444',
  activeColor = '#7e1122',
  proximity = 140, // Wider interaction range
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const dotsRef = useRef<any[]>([]);
  const pointerRef = useRef({ x: -2000, y: -2000 });

  const hexToRgb = (hex: string) => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
      r: parseInt(result[1], 16),
      g: parseInt(result[2], 16),
      b: parseInt(result[3], 16)
    } : { r: 128, g: 128, b: 128 };
  };

  const baseRgb = useMemo(() => hexToRgb(baseColor), [baseColor]);
  const activeRgb = useMemo(() => hexToRgb(activeColor), [activeColor]);

  const buildGrid = useCallback(() => {
    const canvas = canvasRef.current;
    const wrapper = wrapperRef.current;
    if (!canvas || !wrapper) return;

    const { width, height } = wrapper.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;

    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;

    const ctx = canvas.getContext('2d');
    if (ctx) ctx.scale(dpr, dpr);

    const cell = dotSize + gap;
    const cols = Math.ceil(width / cell) + 1;
    const rows = Math.ceil(height / cell) + 1;

    const dots = [];
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        dots.push({
          x: x * cell,
          y: y * cell,
          originX: x * cell,
          originY: y * cell,
          vx: 0,
          vy: 0,
        });
      }
    }
    dotsRef.current = dots;
  }, [dotSize, gap]);

  useEffect(() => {
    buildGrid();
    window.addEventListener('resize', buildGrid);
    
    const handleMove = (e: MouseEvent | TouchEvent) => {
      if (!wrapperRef.current) return;
      const rect = wrapperRef.current.getBoundingClientRect();
      const clientX = 'touches' in e ? e.touches[0].clientX : (e as MouseEvent).clientX;
      const clientY = 'touches' in e ? e.touches[0].clientY : (e as MouseEvent).clientY;
      
      pointerRef.current = {
        x: clientX - rect.left,
        y: clientY - rect.top,
      };
    };

    const handleLeave = () => {
      pointerRef.current = { x: -2000, y: -2000 };
    };

    window.addEventListener('mousemove', handleMove);
    window.addEventListener('touchstart', handleMove, { passive: true });
    window.addEventListener('touchmove', handleMove, { passive: true });
    window.addEventListener('mouseout', handleLeave);

    return () => {
      window.removeEventListener('resize', buildGrid);
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('touchstart', handleMove);
      window.removeEventListener('touchmove', handleMove);
      window.removeEventListener('mouseout', handleLeave);
    };
  }, [buildGrid]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let rafId: number;

    const draw = () => {
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const { x: px, y: py } = pointerRef.current;

      const dots = dotsRef.current;
      const proxSq = proximity * proximity;

      for (let i = 0; i < dots.length; i++) {
        const dot = dots[i];
        const dx = px - dot.x;
        const dy = py - dot.y;
        const dsq = dx * dx + dy * dy;

        let r = baseRgb.r;
        let g = baseRgb.g;
        let b = baseRgb.b;
        let currentSize = dotSize;

        if (dsq < proxSq) {
          const dist = Math.sqrt(dsq);
          const ratio = 1 - dist / proximity;
          
          r = Math.round(baseRgb.r + (activeRgb.r - baseRgb.r) * ratio);
          g = Math.round(baseRgb.g + (activeRgb.g - baseRgb.g) * ratio);
          b = Math.round(baseRgb.b + (activeRgb.b - baseRgb.b) * ratio);
          currentSize = dotSize + ratio * 4;

          const angle = Math.atan2(dy, dx);
          const force = ratio * 4.0;
          dot.vx -= Math.cos(angle) * force;
          dot.vy -= Math.sin(angle) * force;
        }

        dot.vx += (dot.originX - dot.x) * 0.08;
        dot.vy += (dot.originY - dot.y) * 0.08;
        dot.vx *= 0.85;
        dot.vy *= 0.85;
        dot.x += dot.vx;
        dot.y += dot.vy;

        ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
        ctx.beginPath();
        ctx.arc(dot.x, dot.y, currentSize / 2, 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = requestAnimationFrame(draw);
    };

    draw();
    return () => cancelAnimationFrame(rafId);
  }, [baseRgb, activeRgb, dotSize, proximity]);

  return (
    <div 
      ref={wrapperRef} 
      className={`fixed inset-0 pointer-events-none ${className}`}
      style={{ zIndex: 1 }}
    >
      <canvas ref={canvasRef} className="block w-full h-full" />
    </div>
  );
};
