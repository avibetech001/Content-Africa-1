import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, '.', '');
    return {
      appType: 'spa',
      publicDir: 'public',
      build: {
        outDir: 'dist',
        emptyDirBeforeWrite: true,
      },
      server: {
        port: 5000,
        host: '0.0.0.0',
        allowedHosts: true,
        proxy: {
          '/api': {
            target: 'http://localhost:3001',
            changeOrigin: true,
          }
        }
      },
      plugins: [tailwindcss(), react()],
      define: {
        'process.env.API_KEY': JSON.stringify(env.GEMINI_API_KEY),
        'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY),
        'process.env.GOOGLE_CLIENT_ID': JSON.stringify(env.GOOGLE_CLIENT_ID || '616064802232-8hmef4ckpk7d91pe28cc9dvl3qf5rvnd.apps.googleusercontent.com')
      },
      resolve: {
        alias: {
          '@': path.resolve(__dirname, './'),
          '@shared': path.resolve(__dirname, './shared'),
          '@assets': path.resolve(__dirname, './attached_assets'),
        }
      }
    };
});
