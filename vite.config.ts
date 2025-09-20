import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react(),
    // Strip sourceMappingURL comments from lucide-react ESM icon files to avoid
    // Vite attempting to fetch missing .map files in dev.
    {
      name: 'strip-lucide-sourcemaps',
      enforce: 'pre',
      apply: 'serve',
      transform(code, id) {
        const normalized = id.replace(/\\/g, '/');
        if (normalized.includes('node_modules/lucide-react/dist/esm/icons/')) {
          return {
            code: code.replace(/\/\/[#@]\s*sourceMappingURL=.*$/gm, ''),
            map: null,
          };
        }
        return null;
      },
    },
  ],
  optimizeDeps: {
    exclude: ['lucide-react'],
  },
});
