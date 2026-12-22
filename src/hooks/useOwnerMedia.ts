import { useEffect, useState } from 'react';

export interface OwnerPhoto {
  src: string;
  title: string;
  filename: string;
}

interface OwnerMediaState {
  logoSrc: string | null;
  photos: OwnerPhoto[];
}

const probeImage = (src: string): Promise<boolean> =>
  new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(true);
    img.onerror = () => resolve(false);
    img.src = src;
  });

/**
 * Read-only auto-discovery hook for owner-placed images next to index.html (or in public/).
 * - logo.png (case-insensitive) is reserved as the main logo & portrait.
 * - Any other .png / .jpg / .jpeg / .webp files are returned as custom gallery photos.
 * Zero upload or visitor controls are exposed.
 */
export function useOwnerMedia(): OwnerMediaState {
  const [state, setState] = useState<OwnerMediaState>({ logoSrc: null, photos: [] });

  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        const res = await fetch('./owner-media.json', { cache: 'no-store' });
        if (res.ok) {
          const data = (await res.json()) as {
            logo?: string | null;
            photos?: OwnerPhoto[];
          };
          const verifiedPhotos = Array.isArray(data.photos)
            ? data.photos.filter(
                (p): p is OwnerPhoto =>
                  Boolean(p && typeof p.src === 'string' && typeof p.title === 'string')
              )
            : [];
          let logoSrc: string | null = typeof data.logo === 'string' ? data.logo : null;
          if (!logoSrc) {
            const exists = await probeImage('./logo.png');
            if (exists) logoSrc = './logo.png';
          }
          if (active) setState({ logoSrc, photos: verifiedPhotos });
          return;
        }
      } catch {
        // Static deploy without manifest — fall back to direct ./logo.png check
      }

      const exists = await probeImage('./logo.png');
      if (active && exists) {
        setState({ logoSrc: './logo.png', photos: [] });
      }
    };

    void load();
    return () => {
      active = false;
    };
  }, []);

  return state;
}
