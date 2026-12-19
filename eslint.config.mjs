import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import eslintConfigPrettier from 'eslint-config-prettier';
import globals from 'globals';

export default tseslint.config(
  {
    ignores: [
      '**/node_modules/**',
      '**/dist/**',
      '**/dist-android/**',
      '**/coverage/**',
      '.git/**',
      '.agents/**',
      'docs/**',
      'prompts/**',
      'pnpm-lock.yaml',
      'packages/react-native/jest.config.cjs',
      'examples/expo-demo/metro.config.js',
      'examples/expo-demo/index.js',
    ],
  },
  js.configs.recommended,
  {
    files: ['**/*.ts', '**/*.tsx'],
    extends: [...tseslint.configs.strictTypeChecked, ...tseslint.configs.stylisticTypeChecked],
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/consistent-type-imports': [
        'error',
        { prefer: 'type-imports', fixStyle: 'inline-type-imports' },
      ],
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
      '@typescript-eslint/consistent-type-definitions': ['error', 'interface'],
      'no-eval': 'error',
      'no-implied-eval': 'error',
      'no-new-func': 'error',
      'no-console': ['error', { allow: ['warn', 'error'] }],
    },
  },
  {
    files: [
      'eslint.config.mjs',
      'scripts/**/*.mjs',
      'examples/core-demo/**/*.mjs',
      'examples/mock-conversation/**/*.mjs',
    ],
    languageOptions: {
      globals: {
        ...globals.node,
      },
    },
    rules: {
      'no-eval': 'error',
      'no-implied-eval': 'error',
      'no-new-func': 'error',
      'no-console': 'off',
    },
  },
  {
    files: ['packages/*/src/**/*.ts', 'tests/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['react-native/Libraries/*'],
              message:
                'Deep imports from react-native/Libraries/* are forbidden (RN 0.88 strict TS API).',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['packages/core/src/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [
            'react',
            'react-native',
            'expo',
            'node:fs',
            'node:http',
            'node:https',
            'node:net',
            'node:child_process',
            'fs',
            'http',
            'https',
            'net',
            'child_process',
          ],
          patterns: [
            {
              group: ['openai*', '@livekit/*', 'livekit-*', '@pipecat-ai/*', 'expo-*'],
              message:
                'Core package must remain pure TypeScript and provider/platform independent.',
            },
          ],
        },
      ],
    },
  },
  eslintConfigPrettier,
);
