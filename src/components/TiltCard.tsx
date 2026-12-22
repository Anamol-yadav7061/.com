import React, { useRef, useState } from 'react';

interface TiltCardProps {
  children: React.ReactNode;
  className?: string;
  enabled: boolean;
  intensity: number;
}

// Feature 06: Spring-reset 3D perspective tilt card with keyboard/touch safety
export const TiltCard: React.FC<TiltCardProps> = ({
  children,
  className = '',
  enabled,
  intensity,
}) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const [transform, setTransform] = useState('perspective(950px) rotateX(0deg) rotateY(0deg) translateZ(0px)');

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!enabled || e.pointerType === 'touch' || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    const maxDeg = 9 * Math.max(0.25, intensity);
    const rotX = (-y * maxDeg).toFixed(2);
    const rotY = (x * maxDeg).toFixed(2);
    setTransform(`perspective(950px) rotateX(${rotX}deg) rotateY(${rotY}deg) translateZ(6px)`);
  };

  const reset = () => {
    setTransform('perspective(950px) rotateX(0deg) rotateY(0deg) translateZ(0px)');
  };

  return (
    <div
      ref={ref}
      onPointerMove={handleMove}
      onPointerLeave={reset}
      onBlur={reset}
      className={className}
      style={{
        transform: enabled ? transform : undefined,
        transition: 'transform 260ms cubic-bezier(0.16, 1, 0.3, 1)',
        transformStyle: 'preserve-3d',
      }}
    >
      {children}
    </div>
  );
};
