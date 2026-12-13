import type { Filters, Note, NotePatch } from './types'

const KEY = 'tiny-knowledge-vault:notes:v1'
export class VaultError extends Error {
  constructor(readonly code: 'save' | 'json' | 'shape' | 'entry', readonly n?: number) { super(code) }
}
export interface LoadWarning { code: 'skipped' | 'unreadable'; n?: number }
let loadWarning: LoadWarning | null = null
export const takeLoadWarning = () => {
  const w = loadWarning
  loadWarning = null
  return w
}

const isStr = (v: unknown): v is string => typeof v === 'string'
const isDate = (v: unknown) => isStr(v) && !Number.isNaN(Date.parse(v))
const uid = () => globalThis.crypto?.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`

export function isNote(x: unknown): x is Note {
  if (typeof x !== 'object' || x === null) return false
  const n = x as Record<string, unknown>
  return (
    isStr(n.id) && n.id !== '' && isStr(n.title) && isStr(n.content) &&
    Array.isArray(n.tags) && n.tags.every(isStr) &&
    (n.type === 'note' || n.type === 'bookmark') &&
    (n.url === undefined || isStr(n.url)) &&
    isDate(n.createdAt) && isDate(n.updatedAt) && typeof n.favorite === 'boolean'
  )
}

function backup(raw: string | null) {
  try { if (raw) localStorage.setItem(KEY + ':backup', raw) } catch { /* ignore */ }
}

function write(notes: Note[]) {
  try { localStorage.setItem(KEY, JSON.stringify(notes)) }
  catch { throw new VaultError('save') }
}

export function getAllNotes(): Note[] {
  let raw: string | null = null
  try {
    raw = localStorage.getItem(KEY)
    if (!raw) return []
    const data: unknown = JSON.parse(raw)
    if (!Array.isArray(data)) throw new Error('unexpected format')
    const valid = data.filter(isNote)
    if (valid.length < data.length) {
      loadWarning = { code: 'skipped', n: data.length - valid.length }
      backup(raw)
    }
    return valid
  } catch {
    loadWarning = { code: 'unreadable' }
    backup(raw)
    return []
  }
}

export function createNote(init: NotePatch = {}): Note {
  const now = new Date().toISOString()
  const note: Note = { id: uid(), title: '', content: '', tags: [], type: 'note', favorite: false, createdAt: now, updatedAt: now, ...init }
  write([note, ...getAllNotes()])
  return note
}

export function updateNote(id: string, patch: NotePatch): Note | null {
  const all = getAllNotes()
  const i = all.findIndex((n) => n.id === id)
  if (i < 0) return null
  const favoriteOnly = Object.keys(patch).every((k) => k === 'favorite')
  const next = { ...all[i], ...patch, updatedAt: favoriteOnly ? all[i].updatedAt : new Date().toISOString() }
  all[i] = next
  write(all)
  return next
}

export function deleteNote(id: string) {
  write(getAllNotes().filter((n) => n.id !== id))
}

export function searchNotes(notes: Note[], f: Filters): Note[] {
  const q = f.query.trim().toLowerCase()
  const title = (n: Note) => n.title || 'Untitled'
  return notes
    .filter((n) =>
      (f.type === 'all' || n.type === f.type) && (!f.favOnly || n.favorite) && (!f.tag || n.tags.includes(f.tag)) &&
      (!q || n.title.toLowerCase().includes(q) || n.content.toLowerCase().includes(q)))
    .sort((a, b) =>
      f.sort === 'alpha' ? title(a).localeCompare(title(b))
        : f.sort === 'oldest' ? a.updatedAt.localeCompare(b.updatedAt)
        : b.updatedAt.localeCompare(a.updatedAt))
}

export function getTagCounts(notes: Note[]) {
  const m = new Map<string, number>()
  notes.forEach((n) => n.tags.forEach((t) => m.set(t, (m.get(t) ?? 0) + 1)))
  return [...m].map(([tag, count]) => ({ tag, count })).sort((a, b) => a.tag.localeCompare(b.tag))
}

export const exportNotes = () =>
  JSON.stringify({ app: 'tiny-knowledge-vault', version: 1, exportedAt: new Date().toISOString(), notes: getAllNotes() }, null, 2)

/** Validates the whole file first; existing notes are never overwritten (same-ID notes are skipped). */
export function importNotes(json: string): { added: number; skipped: number } {
  let data: unknown
  try { data = JSON.parse(json) } catch { throw new VaultError('json') }
  const list = Array.isArray(data) ? data : (data as { notes?: unknown } | null)?.notes
  if (!Array.isArray(list)) throw new VaultError('shape')
  const bad = list.findIndex((n) => !isNote(n))
  if (bad >= 0) throw new VaultError('entry', bad + 1)
  const current = getAllNotes()
  const seen = new Set(current.map((n) => n.id))
  const fresh: Note[] = []
  for (const n of list as Note[]) if (!seen.has(n.id)) { seen.add(n.id); fresh.push(n) }
  if (fresh.length) write([...fresh, ...current])
  return { added: fresh.length, skipped: list.length - fresh.length }
}
