import { ConfigContext, ExpoConfig } from '@expo/config';

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: 'Hydra Mobile',
  slug: 'hydra-mobile',
  version: '1.0.0',
  orientation: 'default',
  userInterfaceStyle: 'dark',
  icon: './assets/icon.png',
  splash: {
    image: './assets/splash.png',
    resizeMode: 'contain',
    backgroundColor: '#0A0A0A',
  },
  updates: {
    fallbackToCacheTimeout: 0,
  },
  assetBundlePatterns: ['**/*'],
  ios: {
    supportsTablet: false,
  },
  android: {
    package: 'com.hydra.mobile',
    versionCode: 1,
    adaptiveIcon: {
      foregroundImage: './assets/adaptive-icon.png',
      backgroundColor: '#0A0A0A',
    },
    edgeToEdgeEnabled: true,
    permissions: [
      'POST_NOTIFICATIONS',
      'FOREGROUND_SERVICE',
      'FOREGROUND_SERVICE_DATA_SYNC',
      'INTERNET',
      'WAKE_LOCK',
    ],
  },
  plugins: [
    'expo-router',
    [
      'expo-notifications',
      {
        icon: './assets/notification-icon.png',
        color: '#FF3366',
        sounds: ['./assets/notification-sound.wav'],
      },
    ],
    'expo-file-system',
    'expo-sharing',
    [
      'react-native-background-fetch',
      {
        fetchInterval: 15,
        stopOnTerminate: false,
        startOnBoot: true,
        enableHeadless: true,
      },
    ],
  ],
  extra: {
    apiBaseUrl: process.env.EXPO_PUBLIC_API_BASE_URL || 'https://api.hydra.example.com',
    runtimeArchiveUrl: process.env.EXPO_PUBLIC_RUNTIME_ARCHIVE_URL || 'https://runtime.hydra.example.com/wine-runtime.tar.xz',
  },
});
