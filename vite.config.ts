import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { cloudflare } from '@cloudflare/vite-plugin';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  // `@/` is the root of the repo, set in tsconfig.json.
  resolve: { tsconfigPaths: true },
  plugins: [react(), cloudflare(), tailwindcss()],
});
