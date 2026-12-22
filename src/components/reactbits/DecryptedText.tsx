import React, { useEffect, useState } from 'react';

interface DecryptedTextProps {
  text: string;
  className?: string;
  speed?: number;
  animateOnMount?: boolean;
}

const CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/_-#*+';

export const DecryptedText: React.FC<DecryptedTextProps> = ({
  text,
  className = '',
  speed = 32,
  animateOnMount = true,
}) => {
  const [display, setDisplay] = useState(text);
  const [runKey, setRunKey] = useState(animateOnMount ? 1 : 0);

  useEffect(() => {
    if (runKey === 0) return;
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setDisplay(text);
      return;
    }

    let iteration = 0;
    const timer = window.setInterval(() => {
      iteration += 0.5;
      const next = text
        .split('')
        .map((char, idx) => {
          if (char === ' ' || char === '•' || char === '/') return char;
          if (idx < iteration) return text[idx];
          return CHARS[Math.floor(Math.random() * CHARS.length)];
        })
        .join('');
      setDisplay(next);
      if (iteration >= text.length) {
        setDisplay(text);
        window.clearInterval(timer);
      }
    }, speed);

    return () => window.clearInterval(timer);
  }, [text, speed, runKey]);

  return (
    <span
      className={className}
      onMouseEnter={() => setRunKey((k) => k + 1)}
      aria-label={text}
    >
      <span aria-hidden="true">{display}</span>
    </span>
  );
};
