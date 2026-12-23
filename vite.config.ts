import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    base: './',
    plugins: [
      react(),
      tailwindcss(),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }

          const imageExt = /\.(png|jpe?g|webp)$/i;
          const formatTitle = (filename: string) =>
            filename
              .replace(imageExt, '')
              .replace(/[-_]+/g, ' ')
              .replace(/\s+/g, ' ')
              .trim()
              .replace(/\b\w/g, (c) => c.toUpperCase()) || filename;

          const seen = new Set<string>();
          let logo: string | null = null;
          const photos: Array<{src: string; title: string; filename: string}> = [];

          const scanDir = (dir: string, copyToDist: boolean) => {
            if (!fs.existsSync(dir)) return;
            const entries = fs.readdirSync(dir, {withFileTypes: true});
            for (const entry of entries) {
              if (!entry.isFile()) continue;
              const name = entry.name;
              if (name.startsWith('.') || !imageExt.test(name)) continue;
              if (copyToDist && fs.existsSync(distDir)) {
                fs.copyFileSync(path.join(dir, name), path.join(distDir, name));
              }
              const lower = name.toLowerCase();
              if (seen.has(lower)) continue;
              seen.add(lower);
              if (lower === 'logo.png') {
                logo = `./${name}`;
              } else {
                photos.push({src: `./${name}`, title: formatTitle(name), filename: name});
              }
            }
          };

          scanDir(path.resolve(__dirname), true);
          scanDir(path.resolve(__dirname, 'public'), false);

          photos.sort((a, b) => a.filename.localeCompare(b.filename));
          if (fs.existsSync(distDir)) {
            fs.writeFileSync(
              path.join(distDir, 'owner-media.json'),
              JSON.stringify({logo, photos}, null, 2),
              'utf-8'
            );
          }
        },
      },
    ],
    // Pre-bundle pre-installed React hook libraries at boot so lazy discovery
    // with HMR disabled cannot split React across mismatched .vite/deps hashes.
    optimizeDeps: {
      include: ['react', 'react-dom', 'react-dom/client', 'lucide-react'],
    },
    resolve: {
      dedupe: ['react', 'react-dom'],
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
