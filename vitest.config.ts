import { defineConfig } from 'vitest/config';

export default defineConfig({
  // `@/` is the root of the repo, set in tsconfig.json.
  resolve: { tsconfigPaths: true },
  test: {
    environment: 'node',
    include: ['test/**/*.test.ts', 'test/**/*.test.tsx'],
  },
});
