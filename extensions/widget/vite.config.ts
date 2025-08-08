import { defineConfig } from 'vite';
import preact from '@preact/preset-vite';

export default defineConfig({
  plugins: [preact()],
  build: {
    outDir: 'assets',
    lib: {
      entry: './src/index.tsx',
      name: 'CountdownTimerWidget',
      fileName: 'widget-bundle',
      formats: ['umd'],
    },
    rollupOptions: {
      output: {
        entryFileNames: 'widget-bundle.js'
      }
    }
  }
});
