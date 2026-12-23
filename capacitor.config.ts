const config = {
  appId: 'com.waliullah.ai',
  appName: 'WALIULLAH AI',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
  },
  android: {
    backgroundColor: '#080B10',
    allowMixedContent: false,
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 1200,
      backgroundColor: '#080B10',
      showSpinner: false,
    },
  },
};

export default config;
