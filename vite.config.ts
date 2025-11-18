import path from 'path';
import fs from 'fs';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, '.', '');
    return {
      server: {
        port: 3000,
        host: '0.0.0.0',
      },
      plugins: [
        react(),
        {
          name: 'copy-static-files',
          closeBundle() {
            // Use path.resolve() instead of process.cwd()
            const rootDir = path.resolve();
            const distDir = path.resolve(rootDir, 'dist');
            
            // Define mapping of source files to destination filenames
            const filesToCopy = [
              { src: 'manifest.json', dest: 'manifest.json' },
              { src: 'service-worker.js', dest: 'service-worker.js' },
              { src: 'icon-192.svg', dest: 'icon-192.svg' },
              { src: 'icon-512.svg', dest: 'icon-512.svg' },
              { src: 'screenshot-desktop.svg', dest: 'screenshot-desktop.svg' },
              { src: 'screenshot-mobile.svg', dest: 'screenshot-mobile.svg' },
              { src: '_redirects.txt', dest: '_redirects' } // Source is .txt, Destination is no-extension
            ];
            
            if (!fs.existsSync(distDir)) {
                fs.mkdirSync(distDir);
            }

            filesToCopy.forEach(({ src, dest }) => {
              const srcPath = path.resolve(rootDir, src);
              const destPath = path.resolve(distDir, dest);
              
              if (fs.existsSync(srcPath)) {
                  fs.copyFileSync(srcPath, destPath);
                  console.log(`[vite.config] Copied ${src} to dist/${dest}`);
              } else {
                  // Optional: Fallback to check if the file exists without .txt if the user renamed it locally
                  const altSrc = src.replace('.txt', '');
                  const altSrcPath = path.resolve(rootDir, altSrc);
                  
                  if (fs.existsSync(altSrcPath)) {
                      fs.copyFileSync(altSrcPath, destPath);
                      console.log(`[vite.config] Copied ${altSrc} to dist/${dest}`);
                  } else {
                      console.warn(`[vite.config] Warning: ${src} (or ${altSrc}) not found in root.`);
                  }
              }
            });
          }
        }
      ],
      define: {
        'process.env.API_KEY': JSON.stringify(env.GEMINI_API_KEY),
        'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY)
      },
      resolve: {
        alias: {
          '@': path.resolve('.'),
        }
      }
    };
});