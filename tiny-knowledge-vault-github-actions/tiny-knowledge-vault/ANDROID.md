# Tiny Knowledge Vault — Android (Capacitor)

The Android app is the same React/Vite web app wrapped with [Capacitor](https://capacitorjs.com). The web app is unchanged:
`npm run dev` / `npm run build:web` work as before.

## Prerequisites
- Node.js 22+ (same as the web project) and `npm install`
- JDK 21 on your `PATH`
- Android Studio (or the Android command-line tools) with **SDK Platform 36** and Build-Tools installed, licenses accepted
  (`sdkmanager --licenses`), and `ANDROID_HOME` pointing at the SDK (or `sdk.dir=…` in `android/local.properties`)
- Internet access on the first build (Gradle 8.14 and the Android dependencies are downloaded)

## Build
```bash
npm install
npm run build:android              # build web → cap sync → Gradle assembleDebug
# → android/app/build/outputs/apk/debug/app-debug.apk   (debug-signed, installable)
adb install -r android/app/build/outputs/apk/debug/app-debug.apk

npm run build:android -- release   # unsigned release APK – sign it (apksigner) before distributing
npx cap open android               # or open android/ in Android Studio and press Run
```
`build:web` only builds the web bundle; `build:android` runs it first and then syncs it into `android/`.

## What is Android-specific
- **Back button / gesture:** closes dialog → sidebar → open note → active filters → exits from the main list (`src/App.tsx`).
- **Export:** opens the Android share sheet (Save to Drive/Files, e-mail…) because blob downloads don't work in a WebView (`src/platform.ts`).
- **Data:** stays in `localStorage` (origin `https://localhost`; do not change `server.androidScheme` or existing notes become unreachable).
  Each change is also mirrored to app-private native storage so a force-kill right after typing can't lose it (`src/nativeBackup.ts`).
  Android cloud backup is disabled (`allowBackup="false"`); use **Export** to keep a copy.
- **Keyboard / insets:** `windowSoftInputMode="adjustResize"` + Capacitor's SystemBars handling; app theme is dark.
- **Min Android version:** 8.0 (API 26). Needs an up-to-date *Android System WebView* (Chrome 111+) for the Tailwind v4 styles.
- **Icons / splash:** regenerate with `python3 scripts/generate-android-assets.py` (needs Pillow).
