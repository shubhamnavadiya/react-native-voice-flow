import { defineConfig } from 'vitest/config';
import { resolve } from 'node:path';

export default defineConfig({
  resolve: {
    alias: {
      '@shubhamnavadiya/voice-flow-core': resolve(
        import.meta.dirname,
        'packages/core/src/index.ts',
      ),
      '@shubhamnavadiya/voice-flow-adapter-mock': resolve(
        import.meta.dirname,
        'packages/adapter-mock/src/index.ts',
      ),
      '@shubhamnavadiya/react-native-voice-flow': resolve(
        import.meta.dirname,
        'packages/react-native/src/index.ts',
      ),
    },
  },
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts', 'packages/*/tests/**/*.test.ts'],
    coverage: {
      provider: 'v8',
      include: ['packages/core/src/**/*.ts', 'packages/adapter-mock/src/**/*.ts'],
      exclude: [
        'packages/*/src/**/*.d.ts',
        'packages/*/src/contracts.ts',
        'packages/*/src/**/*.types.ts',
        'packages/core/src/engine/form.actions.ts',
      ],
      reporter: ['text', 'json-summary'],
      reportsDirectory: './coverage',
    },
  },
});
