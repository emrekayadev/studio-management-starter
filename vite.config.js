// Vite’ın React kodunu nasıl işleyeceğini belirler.
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base: göreli yol. Site GitHub Pages'te alt klasörde yayınlanır (/studio-management-starter/).
export default defineConfig({ base: './', plugins: [react()], server: { host: 'localhost', port: 5173, strictPort: true }, preview: { host: 'localhost', port: 5173, strictPort: true } });
