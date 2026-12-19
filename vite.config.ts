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
    // Without this a CSS import is an empty string in tests.
    css: true,
    include: ['test/**/*.test.ts'],
    coverage: {
      provider: 'v8',
      include: ['src/**/*.ts'],
      reporter: ['text'],
      // The bundle test runs the built script, which coverage can't trace
      // back to src/, so index.ts, mappings.ts and settings.ts count as
      // uncovered though that test exercises them.
      thresholds: {
        statements: 68,
        branches: 76,
        functions: 63,
        lines: 70,
      },
    },
  },
});
