// Official minimal Expo SDK 52+ monorepo Metro configuration.
// No speculative resolver overrides required.
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

module.exports = config;
