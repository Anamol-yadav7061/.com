import React, { useEffect, useState } from 'react';

/**
 * Pure read-only profile photo loader.
 * Automatically checks `./logo.png` (placed next to index.html or inside public/).
 * Zero upload controls for visitors — only the site owner manages logo.png in the repo.
 */
export function useProfilePhoto(): string | null {
  const [src, setSrc] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const probe = new window.Image();
    probe.onload = () => {
      if (active) setSrc('./logo.png');
    };
    probe.onerror = () => {
      if (active) setSrc(null);
    };
    probe.src = './logo.png';
    return () => {
      active = false;
    };
  }, []);

  return src;
}

interface ProfilePhotoSlotProps {
  src: string | null;
  className?: string;
}

export const ProfilePhotoSlot: React.FC<ProfilePhotoSlotProps> = ({
  src,
  className = '',
}) => {
  return (
    <div
      className={`relative aspect-[4/5] w-full overflow-hidden rounded-2xl border border-white/15 bg-[#0A0B0E]/82 ${className}`}
    >
      {src ? (
        <>
          <img
            src={src}
            alt="Anmol Kumar Yadav"
            className="h-full w-full object-cover object-top"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#060607]/65 via-transparent to-transparent" />
        </>
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center bg-[radial-gradient(circle_at_50%_40%,rgba(40,44,54,0.45)_0%,rgba(10,11,14,0.72)_70%)] p-8 text-center">
          <div className="flex h-28 w-28 items-center justify-center rounded-full border border-white/25 bg-[#060607]/85">
            <svg width="52" height="52" viewBox="0 0 64 64" aria-hidden="true">
              <path
                d="M32 10L50 50H42L37.5 39H26.5L22 50H14L32 10ZM29.4 32H34.6L32 25.2L29.4 32Z"
                fill="#F5F7FA"
              />
            </svg>
          </div>
          <p className="mt-6 font-display text-2xl font-bold tracking-[0.16em] text-[#F5F7FA]">
            ANAMOL
          </p>
          <p className="mt-2 font-mono-tech text-[11px] tracking-wider text-[#9EA7B3] uppercase">
            Developer · Ethical Hacker
          </p>
        </div>
      )}
    </div>
  );
};
