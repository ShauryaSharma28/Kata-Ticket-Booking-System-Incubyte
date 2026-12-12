import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    include: ['tests/**/*.test.ts'],
    // Tests always run against the separate test database defined in .env.test.
    setupFiles: ['tests/setup/loadTestEnv.ts'],
    globalSetup: ['tests/setup/globalSetup.ts'],
    // Integration tests share one database, so run test files one after another.
    fileParallelism: false,
    coverage: {
      provider: 'v8',
      include: ['src/**/*.ts'],
      exclude: ['src/server.ts'],
      reporter: ['text', 'html'],
    },
  },
});
