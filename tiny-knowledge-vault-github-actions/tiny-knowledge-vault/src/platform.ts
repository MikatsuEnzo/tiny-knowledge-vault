// Thin adapter around Capacitor. Everything here is a no-op (or unused) in a normal browser,
// so the web build behaves exactly as before. Plugins are imported lazily and only run natively.
import { Capacitor } from '@capacitor/core'

export const isNative = () => Capacitor.isNativePlatform()

/** Subscribes to the Android back button / back gesture. Returns an unsubscribe function. */
export function onNativeBack(handler: () => void): () => void {
  if (!isNative()) return () => {}
  let cancelled = false
  let remove: (() => void) | undefined
  void import('@capacitor/app')
    .then(({ App }) => App.addListener('backButton', handler))
    .then((h) => { if (cancelled) void h.remove(); else remove = () => void h.remove() })
  return () => { cancelled = true; remove?.() }
}

export async function exitApp() {
  const { App } = await import('@capacitor/app')
  await App.exitApp()
}

/**
 * Hands a text file to the Android share sheet ("Save to Drive", "Files", e-mail, ...).
 * Blob downloads via <a download> are not supported inside the Android WebView.
 * Resolves false if the user dismissed the sheet.
 */
export async function shareFile(filename: string, text: string): Promise<boolean> {
  const [{ Filesystem, Directory, Encoding }, { Share }] = await Promise.all([import('@capacitor/filesystem'), import('@capacitor/share')])
  const { uri } = await Filesystem.writeFile({ path: filename, data: text, directory: Directory.Cache, encoding: Encoding.UTF8 })
  try {
    await Share.share({ title: filename, files: [uri] })
    return true
  } catch (e) {
    if (e instanceof Error && /cancel/i.test(e.message)) return false
    throw e
  }
}
