import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// '@rh/ui' is the shared code in the ui folder of this project.
export default defineConfig({
  plugins: [react()],
  resolve: { alias: { '@rh/ui': '/ui/src/index.ts' } },
});
