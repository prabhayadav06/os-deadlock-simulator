import netlify from '@netlify/vite-plugin';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  // The Netlify plugin runs our function on this computer during "npm run dev".
  plugins: [react(), tailwindcss(), netlify({ edgeFunctions: { enabled: false } })],
});
