import type { CapacitorConfig } from '@capacitor/cli';

/**
 * Ready-to-wrap Android APK configuration.
 * Pure domain logic lives in src/core/ with zero browser dependencies.
 * To build a native APK locally or in CI:
 *   npm install @capacitor/core @capacitor/cli @capacitor/android
 *   npm run build && npx cap add android && npx cap sync android
 */
const config: CapacitorConfig = {
  appId: 'dev.junaed.kerf',
  appName: 'Kerf',
  webDir: 'dist',
  android: {
    allowMixedContent: false,
    backgroundColor: '#121110',
  },
};

export default config;
