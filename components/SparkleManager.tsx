
import React, { useState, useEffect, useCallback } from 'react';

interface Sparkle {
  id: number;
  x: number;
  y: number;
  size: number;
  color: string;
  angle: number;
  velocity: number;
  isStar: boolean;
}

export const SparkleManager: React.FC = () => {
  const [sparkles, setSparkles] = useState<Sparkle[]>([]);

  const createBurst = useCallback((x: number, y: number) => {
    const newSparkles: Sparkle[] = [];
    const count = 12;
    const colors = ['#7e1122', '#d9445e', '#ffffff', '#f8cbd2'];

    for (let i = 0; i < count; i++) {
      newSparkles.push({
        id: Date.now() + Math.random(),
        x,
        y,
        size: Math.random() * 8 + 4,
        color: colors[Math.floor(Math.random() * colors.length)],
        angle: (Math.PI * 2 * i) / count + (Math.random() * 0.5),
        velocity: Math.random() * 4 + 2,
        isStar: Math.random() > 0.5,
      });
    }

    setSparkles((prev) => [...prev, ...newSparkles]);

    // Clean up after animation duration
    setTimeout(() => {
      setSparkles((prev) => prev.filter((s) => !newSparkles.find(ns => ns.id === s.id)));
    }, 800);
  }, []);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (target.closest('button, a, [role="button"]')) {
        createBurst(e.clientX, e.clientY);
      }
    };

    window.addEventListener('mousedown', handleClick);
    return () => window.removeEventListener('mousedown', handleClick);
  }, [createBurst]);

  return (
    <div className="fixed inset-0 pointer-events-none z-[9999] overflow-hidden">
      {sparkles.map((s) => (
        <SparkleItem key={s.id} {...s} />
      ))}
    </div>
  );
};

const SparkleItem: React.FC<Sparkle> = ({ x, y, size, color, angle, velocity, isStar }) => {
  const [pos, setPos] = useState({ x, y });
  const [opacity, setOpacity] = useState(1);

  useEffect(() => {
    const startTime = Date.now();
    const duration = 800;

    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = elapsed / duration;

      if (progress < 1) {
        const currentDist = velocity * progress * 40;
        setPos({
          x: x + Math.cos(angle) * currentDist,
          y: y + Math.sin(angle) * currentDist + (progress * progress * 30), // slight gravity
        });
        setOpacity(1 - progress);
        requestAnimationFrame(animate);
      }
    };

    requestAnimationFrame(animate);
  }, [x, y, angle, velocity]);

  return (
    <div
      style={{
        position: 'absolute',
        left: pos.x,
        top: pos.y,
        width: size,
        height: size,
        backgroundColor: isStar ? 'transparent' : color,
        opacity,
        transform: `translate(-50%, -50%) rotate(${opacity * 360}deg)`,
        borderRadius: isStar ? '0' : '50%',
        pointerEvents: 'none',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {isStar && (
        <svg
          viewBox="0 0 24 24"
          style={{ width: '100%', height: '100%', fill: color }}
        >
          <path d="M12 0L14.5 9.5L24 12L14.5 14.5L12 24L9.5 14.5L0 12L9.5 9.5Z" />
        </svg>
      )}
    </div>
  );
};
