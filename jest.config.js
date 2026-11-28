const path = require('path');

const expoModulesCoreEntry = require.resolve('expo-modules-core', {
  paths: [path.dirname(require.resolve('expo'))],
});
const expoModulesCoreRoot = path.dirname(path.dirname(expoModulesCoreEntry));

module.exports = {
  preset: 'jest-expo',
  setupFilesAfterEnv: [],
  testPathIgnorePatterns: ['/node_modules/', '/specs/'],
  moduleNameMapper: {
    '^expo-modules-core$': path.join(expoModulesCoreRoot, 'build', 'index.js'),
    '^expo-modules-core/(.*)$': path.join(expoModulesCoreRoot, '$1'),
  },
};
