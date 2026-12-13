import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId: 'com.tinyknowledgevault.app',
  appName: 'Tiny Knowledge Vault',
  webDir: 'dist',
  backgroundColor: '#0e1013',
  server: {
    // Keep this value stable: it forms the WebView origin (https://localhost) that localStorage is bound to.
    androidScheme: 'https',
  },
  android: {
    allowMixedContent: false,
  },
  plugins: {
    SplashScreen: {
      // The launch splash itself is styled in android/app/src/main/res/values/styles.xml (Android 12 Splash Screen API).
      launchShowDuration: 800,
      launchAutoHide: true,
    },
    SystemBars: {
      // Light status/navigation bar icons on the dark app background. Insets are handled natively (default 'css' mode).
      style: 'DARK',
    },
  },
}

export default config
