import { defineConfig } from 'vitest/config';
export default defineConfig({ test: { include: ['*.spec.mjs', 'ui/*.spec.mjs'], testTimeout: 10000 } });
