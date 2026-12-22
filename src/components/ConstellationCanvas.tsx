import React, { useEffect, useRef } from 'react';

interface ConstellationCanvasProps {
  enabled: boolean;
  intensity: number;
}

interface NodePt {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
}

// Interactive geometric constellation particle formation reacting to pointer
export const ConstellationCanvas: React.FC<ConstellationCanvasProps> = ({
  enabled,
  intensity,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!enabled) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = (canvas.width = canvas.offsetWidth);
    let height = (canvas.height = canvas.offsetHeight);
    const count = Math.min(48, Math.max(22, Math.floor((width * height) / 14000)));

    const nodes: NodePt[] = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.45 * Math.max(0.4, intensity),
      vy: (Math.random() - 0.5) * 0.45 * Math.max(0.4, intensity),
      r: 1.4 + Math.random() * 1.8,
    }));

    const pointer = { x: -999, y: -999 };
    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
    };
    const onLeave = () => {
      pointer.x = -999;
      pointer.y = -999;
    };
    const onResize = () => {
      width = canvas.width = canvas.offsetWidth;
      height = canvas.height = canvas.offsetHeight;
    };

    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerleave', onLeave);
    window.addEventListener('resize', onResize);

    let rafId = 0;
    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      const dotColor = 'rgba(235, 240, 246, 0.72)';
      const lineBase = '212, 218, 227';

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        n.x += n.vx;
        n.y += n.vy;
        if (n.x < 0 || n.x > width) n.vx *= -1;
        if (n.y < 0 || n.y > height) n.vy *= -1;

        const dxP = pointer.x - n.x;
        const dyP = pointer.y - n.y;
        const distP = Math.hypot(dxP, dyP);
        if (distP < 120 && distP > 1) {
          n.x -= (dxP / distP) * 0.85 * intensity;
          n.y -= (dyP / distP) * 0.85 * intensity;
        }

        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fillStyle = dotColor;
        ctx.fill();

        for (let j = i + 1; j < nodes.length; j++) {
          const m = nodes[j];
          const d = Math.hypot(m.x - n.x, m.y - n.y);
          if (d < 115) {
            ctx.beginPath();
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(m.x, m.y);
            ctx.strokeStyle = `rgba(${lineBase}, ${(1 - d / 115) * 0.28})`;
            ctx.lineWidth = 0.8;
            ctx.stroke();
          }
        }
      }

      rafId = requestAnimationFrame(draw);
    };
    draw();

    return () => {
      cancelAnimationFrame(rafId);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('resize', onResize);
    };
  }, [enabled, intensity]);

  if (!enabled) {
    return (
      <div className="flex h-full w-full items-center justify-center rounded-xl border border-white/10 bg-[#0E0F12]/80 text-xs text-[#9EA7B3]">
        Constellation particles paused (prefers-reduced-motion active).
      </div>
    );
  }

  return (
    <canvas
      ref={canvasRef}
      className="h-full w-full rounded-xl"
      aria-label="Interactive geometric constellation particle canvas reacting to pointer movement"
    />
  );
};
