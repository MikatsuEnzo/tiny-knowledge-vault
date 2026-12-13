import { useEffect, useMemo, useRef, useState } from 'react'
import { Loader2, NotebookText } from 'lucide-react'
import Dashboard from './components/Dashboard'
import NoteEditor from './components/NoteEditor'
import NoteList from './components/NoteList'
import Sidebar, { NAV, type Nav } from './components/Sidebar'
import { ConfirmDialog, Toasts, type ToastItem } from './components/ui'
import { useI18n, type Key } from './i18n'
import { VaultError, createNote, deleteNote, exportNotes, getAllNotes, getTagCounts, importNotes, searchNotes, takeLoadWarning, updateNote } from './storage'
import { mirrorToNative } from './nativeBackup'
import { exitApp, isNative, onNativeBack, shareFile } from './platform'
import type { Note, NotePatch, NoteType, Sort } from './types'

export default function App() {
  const { t } = useI18n()
  const [notes, setNotes] = useState<Note[]>(getAllNotes)
  const [nav, setNav] = useState<Nav>('all')
  const [query, setQuery] = useState('')
  const [tag, setTag] = useState<string | null>(null)
  const [typeFilter, setTypeFilter] = useState<NoteType | 'all'>('all')
  const [sort, setSort] = useState<Sort>('newest')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [toasts, setToasts] = useState<ToastItem[]>([])
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [navOpen, setNavOpen] = useState(false)
  const [importing, setImporting] = useState(false)

  // Android back button: close the topmost layer first, exit only from the main list.
  const backRef = useRef<() => void>(() => {})
  backRef.current = () => {
    if (confirmDelete) setConfirmDelete(false)
    else if (navOpen) setNavOpen(false)
    else if (selectedId) setSelectedId(null)
    else if (nav !== 'all' || tag || query || typeFilter !== 'all') { setNav('all'); setTag(null); setQuery(''); setTypeFilter('all') }
    else void exitApp()
  }
  useEffect(() => onNativeBack(() => backRef.current()), [])

  // On touch devices the on-screen keyboard resizes the viewport: keep the focused single-line field in view.
  useEffect(() => {
    if (!window.matchMedia('(pointer: coarse)').matches) return
    const nudge = () => {
      const el = document.activeElement
      if (el instanceof HTMLInputElement) setTimeout(() => el.scrollIntoView({ block: 'center' }), 60)
    }
    window.addEventListener('resize', nudge)
    return () => window.removeEventListener('resize', nudge)
  }, [])

  const toast = (kind: ToastItem['kind'], text: string) => {
    const id = Date.now() + Math.random()
    setToasts((t) => [...t, { id, kind, text }])
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4000)
  }
  const errText = (e: unknown, fallback: Key = 'toast.generic') => {
    if (!(e instanceof VaultError)) return t(fallback)
    return e.code === 'entry' ? t('err.entry', { n: e.n ?? 0 }) : t(`err.${e.code}`)
  }
  useEffect(() => {
    const w = takeLoadWarning()
    if (w) toast('error', w.code === 'skipped' ? t('warn.skipped', { n: w.n ?? 0 }) : t('warn.unreadable'))
  }, [])

  /** Runs a storage action, re-reads the notes, and reports errors as toasts. */
  const run = (fn: () => void, success?: string) => {
    try { fn(); setNotes(getAllNotes()); if (success) toast('success', success) }
    catch (e) { toast('error', errText(e)) }
  }

  useEffect(() => { mirrorToNative() }, [notes])

  const visible = useMemo(
    () => searchNotes(notes, { query, tag, sort, type: nav === 'bookmarks' ? 'bookmark' : typeFilter, favOnly: nav === 'favorites' }),
    [notes, query, tag, sort, typeFilter, nav])
  const tags = useMemo(() => getTagCounts(notes), [notes])
  const selected = notes.find((n) => n.id === selectedId) ?? null

  const goNav = (n: Nav) => { setNav(n); setTag(null); setSelectedId(null); setNavOpen(false) }
  const pickTag = (t: string) => { setTag(tag === t ? null : t); if (nav === 'dashboard') setNav('all'); setSelectedId(null); setNavOpen(false) }
  const openNote = (id: string) => { setNav('all'); setTag(null); setQuery(''); setTypeFilter('all'); setSelectedId(id) }

  const add = () => run(() => {
    const type: NoteType = nav === 'bookmarks' || typeFilter === 'bookmark' ? 'bookmark' : 'note'
    const n = createNote({ type })
    setQuery(''); setTag(null)
    if (nav === 'favorites') setNav('all')
    setSelectedId(n.id)
  }, t('toast.created'))
  const change = (patch: NotePatch) => { if (selected) run(() => { updateNote(selected.id, patch) }) }
  const remove = () => {
    const id = selectedId
    setConfirmDelete(false)
    if (id) run(() => { deleteNote(id); setSelectedId(null) }, t('toast.deleted'))
  }

  const exportData = async () => {
    try {
      const json = exportNotes()
      const name = `tiny-knowledge-vault-${new Date().toISOString().slice(0, 10)}.json`
      if (isNative()) {
        if (!(await shareFile(name, json))) return // share sheet dismissed
      } else {
        const url = URL.createObjectURL(new Blob([json], { type: 'application/json' }))
        const a = document.createElement('a')
        a.href = url
        a.download = name
        a.click()
        URL.revokeObjectURL(url)
      }
      toast('success', t('toast.exported', { n: notes.length }))
    } catch { toast('error', t('toast.exportFail')) }
  }
  const importData = async (file: File) => {
    setImporting(true)
    try {
      const r = importNotes(await file.text())
      setNotes(getAllNotes())
      toast('success', t('toast.imported', { added: r.added, skipped: r.skipped }))
    } catch (e) { toast('error', errText(e, 'toast.importFail')) }
    finally { setImporting(false) }
  }

  return (
    <div className="flex h-dvh overflow-hidden bg-base text-sm">
      <div className={`fixed inset-y-0 left-0 z-40 transition-transform lg:static lg:translate-x-0 ${navOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <Sidebar nav={nav} tag={tag} tags={tags} onNav={goNav} onTag={pickTag} onExport={() => { setNavOpen(false); void exportData() }} onImport={(f) => { setNavOpen(false); void importData(f) }} />
      </div>
      {navOpen && <div className="fixed inset-0 z-30 bg-black/50 lg:hidden" onClick={() => setNavOpen(false)} />}
      <main className="flex min-w-0 flex-1">
        {nav === 'dashboard' ? (
          <Dashboard notes={notes} tagCount={tags.length} onOpen={openNote} onMenu={() => setNavOpen(true)} />
        ) : (
          <>
            <div className={`${selected ? 'hidden md:flex' : 'flex'} w-full shrink-0 flex-col border-r border-line md:w-80 lg:w-96`}>
              <NoteList title={t(NAV.find((n) => n.id === nav)?.label ?? 'nav.all')} notes={visible} total={notes.length} selectedId={selectedId}
                query={query} sort={sort} type={typeFilter} showType={nav !== 'bookmarks'} tag={tag}
                onSelect={setSelectedId} onNew={add} onQuery={setQuery} onSort={setSort} onType={setTypeFilter}
                onClearTag={() => setTag(null)} onMenu={() => setNavOpen(true)} />
            </div>
            <section className={`${selected ? 'flex' : 'hidden md:flex'} min-w-0 flex-1 flex-col`}>
              {selected ? (
                <NoteEditor key={selected.id} note={selected} onChange={change} onDelete={() => setConfirmDelete(true)} onBack={() => setSelectedId(null)} />
              ) : (
                <div className="grid h-full place-items-center text-center text-mute">
                  <div><NotebookText size={32} className="mx-auto mb-3 opacity-50" /><p className="font-medium text-white">{t('select.title')}</p><p className="mt-1 text-xs">{t('select.hint')}</p></div>
                </div>
              )}
            </section>
          </>
        )}
      </main>
      {importing && <div className="pop fixed left-1/2 top-4 z-50 flex -translate-x-1/2 items-center gap-2 rounded-xl border border-line bg-panel px-4 py-2 shadow-xl"><Loader2 size={14} className="animate-spin" />{t('importing')}</div>}
      {confirmDelete && <ConfirmDialog title={t('confirm.title')} body={t('confirm.body')} confirmLabel={t('confirm.delete')} onConfirm={remove} onCancel={() => setConfirmDelete(false)} />}
      <Toasts items={toasts} onClose={(id) => setToasts((t) => t.filter((x) => x.id !== id))} />
    </div>
  )
}
