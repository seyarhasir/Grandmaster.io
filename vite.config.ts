import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, '.', '');
    return {
      server: {
        port: 3000,
        host: '0.0.0.0',
        // HTTPS enforcement in production
        https: mode === 'production' ? undefined : false,
      },
      plugins: [react()],
      // Note: Vite automatically exposes VITE_* prefixed env vars to import.meta.env
      // We only need to define non-VITE_ prefixed vars here
      define: {
        // Keep legacy support for now
        'process.env.API_KEY': JSON.stringify(env.GEMINI_API_KEY || ''),
        'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY || '')
      },
      resolve: {
        alias: {
          '@': path.resolve(__dirname, '.'),
        }
      },
      build: {
        rollupOptions: {
          output: {
            manualChunks: {
              'react-vendor': ['react', 'react-dom'],
              'firebase-vendor': ['firebase/app', 'firebase/auth', 'firebase/firestore'],
              'chess-logic': ['./utils/chessLogic'],
            },
          },
        },
        sourcemap: mode === 'development',
        minify: mode === 'production' ? 'esbuild' : false,
      },
    };
});
