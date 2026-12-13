// Android durability safeguard (no-op in a normal browser).
// The WebView batches localStorage writes and only flushes them to disk a few seconds later, so killing the app
// right after an edit can lose that edit. Every change is therefore also mirrored into app-private native storage
// (Capacitor Preferences), which reaches disk within milliseconds. On startup the newer copy wins.
// storage.ts is untouched: localStorage stays the single source of truth for the app.
import { isNative } from './platform'

const NOTES_KEY = 'tiny-knowledge-vault:notes:v1'
const REV_KEY = 'tiny-knowledge-vault:rev' // monotonically increasing write counter, kept next to the notes
const MIRROR_KEY = 'tiny-knowledge-vault:mirror'
const num = (s: string | null) => (s !== null && /^\d+$/.test(s) ? Number(s) : 0)

/** Call once before the first render: restores the mirror if localStorage lost its last writes. Never throws. */
export async function restoreFromNativeMirror(): Promise<void> {
  if (!isNative()) return
  try {
    const { Preferences } = await import('@capacitor/preferences')
    const { value } = await Preferences.get({ key: MIRROR_KEY })
    if (!value) return
    const m = JSON.parse(value) as { rev?: unknown; data?: unknown }
    if (typeof m.rev !== 'number' || typeof m.data !== 'string') return
    if (m.rev > num(localStorage.getItem(REV_KEY))) {
      localStorage.setItem(NOTES_KEY, m.data)
      localStorage.setItem(REV_KEY, String(m.rev))
    }
  } catch { /* fall back to whatever localStorage holds */ }
}

let busy = false
let dirty = false

/** Mirrors the current vault to native storage. Bursts of edits are coalesced into as few native writes as possible. */
export function mirrorToNative() {
  if (!isNative()) return
  dirty = true
  if (busy) return
  busy = true
  void (async () => {
    try {
      const { Preferences } = await import('@capacitor/preferences')
      while (dirty) {
        dirty = false
        const data = localStorage.getItem(NOTES_KEY)
        if (data === null) continue
        const rev = num(localStorage.getItem(REV_KEY)) + 1
        localStorage.setItem(REV_KEY, String(rev))
        await Preferences.set({ key: MIRROR_KEY, value: JSON.stringify({ rev, data }) })
      }
    } catch { /* best effort: localStorage still holds the data */ }
    busy = false
  })()
}
