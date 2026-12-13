// Builds the Android APK.   npm run build:android            -> debug APK (installable, debug-signed)
//                           npm run build:android -- release -> unsigned release APK (sign it before publishing)
// Run via the npm script so the web app is built and synced into android/ first.
import { spawnSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import process from 'node:process'

const androidDir = join(resolve(import.meta.dirname, '..'), 'android')
const release = process.argv[2] === 'release'
const win = process.platform === 'win32'
const fail = (msg) => { console.error(`\n✖ ${msg}\n`); process.exit(1) }

// 1. JDK 21+ (required by the Capacitor 8 Android project)
const java = spawnSync('java', ['-version'], { encoding: 'utf8', shell: win })
const major = /version "(\d+)/.exec(`${java.stderr ?? ''}${java.stdout ?? ''}`)?.[1]
if (java.error || !major) fail('Java was not found. Install JDK 21 and make sure `java` is on your PATH (or set JAVA_HOME).')
if (Number(major) < 21) fail(`Found JDK ${major}, but the Android project needs JDK 21 or newer.`)

// 2. Android SDK
const localProps = join(androidDir, 'local.properties')
const hasSdk = process.env.ANDROID_HOME || process.env.ANDROID_SDK_ROOT || (existsSync(localProps) && /^sdk\.dir\s*=/m.test(readFileSync(localProps, 'utf8')))
if (!hasSdk) fail('Android SDK not found. Install Android Studio, then set ANDROID_HOME to the SDK folder\n  (or create android/local.properties containing:  sdk.dir=/path/to/Android/sdk).')

// 3. Gradle (wrapper downloads Gradle on first run, so internet access is needed)
const task = release ? 'assembleRelease' : 'assembleDebug'
const [cmd, args] = win ? ['gradlew.bat', [task]] : ['sh', ['./gradlew', task]]
const result = spawnSync(cmd, args, { cwd: androidDir, stdio: 'inherit', shell: win })
if (result.status !== 0) process.exit(result.status ?? 1)
console.log(release
  ? '\n✔ Built android/app/build/outputs/apk/release/app-release-unsigned.apk (unsigned: sign it before installing or publishing)'
  : '\n✔ Built android/app/build/outputs/apk/debug/app-debug.apk')
