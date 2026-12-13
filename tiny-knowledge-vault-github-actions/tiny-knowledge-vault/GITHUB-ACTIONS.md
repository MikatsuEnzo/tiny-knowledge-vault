# Build APK with GitHub Actions

This project includes `.github/workflows/build-android.yml`.

## One-time setup

1. Create a new GitHub repository (Public or Private).
2. Upload the **contents** of this project folder to the repository. The `.github/workflows/build-android.yml` file must be included.
3. Wait for the first workflow run after pushing to `main`/`master`, or open the repository's **Actions** tab.
4. If GitHub asks, enable Actions for the repository.

## Download the APK

1. Open the repository's **Actions** tab.
2. Select **Build Android APK**.
3. Open the latest successful run (green check).
4. Under **Artifacts**, download `tiny-knowledge-vault-debug-apk`.
5. Extract the downloaded artifact ZIP. It contains `app-debug.apk`.
6. Transfer `app-debug.apk` to your Android phone, open it, allow installs from that source if prompted, then tap **Install**.

The workflow builds a debug-signed APK. It is suitable for installing on your own phone, but is not a Play Store release. The artifact is retained for 14 days.

## Run it again

Use **Actions → Build Android APK → Run workflow** to create a fresh APK without changing the source code.

No Android Studio, local Android SDK, signing key, or GitHub secret is required for this debug build.
