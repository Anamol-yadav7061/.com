import React, { useEffect, useState } from 'react';

interface SplitTextProps {
  text: string;
  className?: string;
  delayMs?: number;
}

export const SplitText: React.FC<SplitTextProps> = ({
  text,
  className = '',
  delayMs = 45,
}) => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const id = requestAnimationFrame(() => setVisible(true));
    return () => cancelAnimationFrame(id);
  }, []);

  const chars = text.split('');

  return (
    <span className={`inline-flex flex-wrap ${className}`} aria-label={text}>
      {chars.map((char, idx) => (
        <span key={idx} className="inline-block overflow-hidden" aria-hidden="true">
          <span
            className="inline-block transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
            style={{
              transform: visible ? 'translate3d(0,0,0)' : 'translate3d(0,110%,0)',
              opacity: visible ? 1 : 0,
              transitionDelay: `${idx * delayMs}ms`,
            }}
          >
            {char === ' ' ? '\u00A0' : char}
          </span>
        </span>
      ))}
    </span>
  );
};
