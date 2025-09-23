export default {
  testEnvironment: 'node',
  transform: {},
  setupFilesAfterEnv: ['./__test__/setup.js'],
  testMatch: ['**/__tests__/**/*.js', '**/?(*.)+(spec|test).js'],
  verbose: true,
  forceExit: true,
  clearMocks: true,
  resetMocks: true,
  restoreMocks: true,
};
