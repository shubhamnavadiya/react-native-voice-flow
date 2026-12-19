/** @type {import('jest').Config} */
module.exports = {
  preset: 'jest-expo',
  testTimeout: 15000,
  testMatch: ['<rootDir>/tests/**/*.test.ts', '<rootDir>/tests/**/*.test.tsx'],
  moduleNameMapper: {
    '^@shubhamnavadiya/voice-flow-core$': '<rootDir>/../core/src/index.ts',
    '^@shubhamnavadiya/voice-flow-adapter-mock$': '<rootDir>/../adapter-mock/src/index.ts',
    '^(\\.{1,2}/.*)\\.js$': '$1',
  },
  transformIgnorePatterns: [
    'node_modules/(?!(\\.pnpm/)?(react-native|@react-native|expo|@expo|@testing-library|zod))',
  ],
  collectCoverageFrom: ['src/**/*.{ts,tsx}', '!src/**/*.types.ts', '!src/**/index.ts'],
  coverageReporters: ['text', 'json-summary'],
};
