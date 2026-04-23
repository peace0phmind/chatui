// vitest.config.no-db.ts
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    // No setupFiles for configuration validation tests
  },
});