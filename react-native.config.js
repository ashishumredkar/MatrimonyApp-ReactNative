/** @type {import('@react-native-community/cli-types').Config} */
module.exports = {
  project: {
    android: {
      // Must match android.namespace in app/build.gradle — NOT applicationIdSuffix.
      // Use --appId on npm scripts to launch the correct installed variant.
      packageName: 'com.matrimonyapp',
    },
  },
  assets: ['./node_modules/react-native-vector-icons/Fonts'],
};
