import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.ashtachamma.game',
  appName: 'Ashta Chamma',
  webDir: 'dist',
  android: {
    allowMixedContent: false,
    backgroundColor: '#160E09',
  },
  server: {
    androidScheme: 'https',
  },
};

export default config;
