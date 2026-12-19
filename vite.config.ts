import { defineConfig } from 'vitest/config';

export default defineConfig({
  build: {
    lib: {
      entry: 'src/index.ts',
      // Surfingkeys pastes the settings file into a function body, where
      // import and export statements are syntax errors.
      formats: ['iife'],
      // Vite requires a global name for an iife build; with no exports, it
      // is never assigned.
      name: 'surfingkeysConfig',
      fileName: () => 'surfingkeys.js',
    },
    minify: false,
  },
  test: {
    environment: 'jsdom',
    include: ['test/**/*.test.ts'],
  },
});
