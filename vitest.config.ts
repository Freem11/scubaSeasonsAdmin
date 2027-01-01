import { defineConfig } from 'vitest/config';

// The configuration of the tests. It is apart from vite.config.ts, so the build does not change.
export default defineConfig({
  // Vite reads the .env files from this folder. The folder has none, so a test gets no URL and no key.
  envDir: 'src/test',
  // A style sheet is empty in a test. Sass still starts for each one and prints this warning of Vite 5.
  css: { preprocessorOptions: { scss: { silenceDeprecations: ['legacy-js-api'] } } },
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.{ts,tsx}'],
    setupFiles: ['src/test/setup.ts'],
    // Two workers at most: a machine with 8 GB of RAM can run the tests.
    maxWorkers: 2,
    minWorkers: 1,
  },
});
