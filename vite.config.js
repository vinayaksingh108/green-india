import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.endsWith('/plantImages.json')) return 'plant-images';
          if (id.endsWith('/india-states.json')) return 'india-boundaries';
          if (id.endsWith('/up-districts.json')) return 'up-boundaries';
        },
      },
    },
  },
});
