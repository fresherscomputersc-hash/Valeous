'use client';

import React, { useEffect, useRef, useState } from 'react';

/**
 * Lightweight ThreeUI-inspired ambient dot-grid/constellation hero background.
 * - Zero external dependencies (< 3KB)
 * - Automatically falls back to static subtle gradient on mobile (< 768px)
 *   or when prefers-reduced-motion: reduce is set.
 */
export function HeroAmbientVisual() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [enableCanvas, setEnableCanvas] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isDesktop = window.matchMedia('(min-width: 768px)').matches;
    if (!reduced && isDesktop) {
      setEnableCanvas(true);
    }
  }, []);

  useEffect(() => {
    if (!enableCanvas) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let width = (canvas.width = canvas.offsetWidth);
    let height = (canvas.height = canvas.offsetHeight);

    const nodes = Array.from({ length: 22 }, (_, i) => ({
      x: ((i * 97) % Math.max(width, 400)),
      y: ((i * 61) % Math.max(height, 260)),
      vx: ((i % 3) - 1) * 0.18 + 0.08,
      vy: ((i % 2 === 0 ? 1 : -1)) * 0.12,
      r: (i % 3) + 1.5,
    }));

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = canvas.offsetWidth;
      height = canvas.height = canvas.offsetHeight;
    };
    window.addEventListener('resize', handleResize);

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        n.x += n.vx;
        n.y += n.vy;
        if (n.x < 0 || n.x > width) n.vx *= -1;
        if (n.y < 0 || n.y > height) n.vy *= -1;

        for (let j = i + 1; j < nodes.length; j++) {
          const m = nodes[j];
          const dx = n.x - m.x;
          const dy = n.y - m.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 140) {
            ctx.strokeStyle = `rgba(43, 104, 196, ${(1 - dist / 140) * 0.12})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(m.x, m.y);
            ctx.stroke();
          }
        }

        ctx.fillStyle = i % 3 === 0 ? 'rgba(132, 190, 130, 0.35)' : 'rgba(43, 104, 196, 0.22)';
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fill();
      }

      animId = requestAnimationFrame(draw);
    };

    animId = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
    };
  }, [enableCanvas]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl"
      style={{
        background:
          'radial-gradient(circle at 85% 15%, rgba(232, 240, 252, 0.75) 0%, rgba(255, 255, 255, 0) 55%), radial-gradient(circle at 12% 90%, rgba(237, 246, 235, 0.65) 0%, rgba(255, 255, 255, 0) 50%)',
      }}
    >
      {enableCanvas ? (
        <canvas ref={canvasRef} className="h-full w-full opacity-90" />
      ) : null}
    </div>
  );
}
