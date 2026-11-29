import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' so the build works on GitHub Pages under /MindTrainer365/ or any sub-path
export default defineConfig({
  plugins: [react()],
  base: './',
});
