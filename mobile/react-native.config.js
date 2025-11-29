module.exports = {
  dependencies: {
    '@rnmapbox/maps': {
      platforms: {
        android: {
          packageInstance: 'new RNMapboxMapsPackage()',
        },
        ios: null,
      },
    },
  },
};
