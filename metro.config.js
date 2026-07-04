const { getDefaultConfig, mergeConfig } = require('@react-native/metro-config');

// Always use port 8082 — 8081 is often occupied by other processes

const defaultConfig = getDefaultConfig(__dirname);

const config = {
  server: {
    port: 8082,
  },
  resolver: {
    assetExts: [...(defaultConfig.resolver?.assetExts ?? []), 'ttf', 'otf'],
    sourceExts: [...(defaultConfig.resolver?.sourceExts ?? []), 'ts', 'tsx', 'cjs'],
  },
  transformer: {
    getTransformOptions: async () => ({
      transform: { experimentalImportSupport: false, inlineRequires: true },
    }),
    babelTransformerPath: require.resolve('react-native-svg-transformer'),
  },
};

module.exports = mergeConfig(defaultConfig, config);
