import React, { useEffect, useRef, useState } from 'react';

interface LazySectionProps {
  children: React.ReactNode;
  minHeight?: number | string;
  rootMargin?: string;
  /**
   * When true, unmounts heavy children (like WebGL shaders or physics sims)
   * once scrolled far away from the viewport so mobile memory stays light.
   */
  unmountOnExit?: boolean;
  className?: string;
  fallback?: React.ReactNode;
}

export const LazySection: React.FC<LazySectionProps> = ({
  children,
  minHeight = 200,
  rootMargin = '140px 0px',
  unmountOnExit = false,
  className = '',
  fallback = null,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [shouldRender, setShouldRender] = useState(false);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    if (typeof IntersectionObserver === 'undefined') {
      setShouldRender(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShouldRender(true);
          if (!unmountOnExit) {
            observer.disconnect();
          }
        } else if (unmountOnExit) {
          setShouldRender(false);
        }
      },
      { rootMargin, threshold: 0.01 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [rootMargin, unmountOnExit]);

  const style: React.CSSProperties =
    shouldRender && !unmountOnExit ? {} : { minHeight };

  return (
    <div ref={containerRef} className={className} style={style}>
      {shouldRender ? children : fallback}
    </div>
  );
};
