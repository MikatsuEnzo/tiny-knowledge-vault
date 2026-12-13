import { BookMarked, Menu, NotebookText, Plus, Search, Star, X } from 'lucide-react'
import type { Note, NoteType, Sort } from '../types'
import { locale, useI18n } from '../i18n'
import { btn, field, sel } from './ui'

interface Props {
  title: string; notes: Note[]; total: number; selectedId: string | null
  query: string; sort: Sort; type: NoteType | 'all'; showType: boolean; tag: string | null
  onSelect: (id: string) => void; onNew: () => void; onQuery: (q: string) => void
  onSort: (s: Sort) => void; onType: (t: NoteType | 'all') => void; onClearTag: () => void; onMenu: () => void
}

const preview = (n: Note) => n.content.replace(/[#*`>_[\]]/g, '').trim().slice(0, 160)

export default function NoteList(p: Props) {
  const { t, lang } = useI18n()
  return (
    <>
      <header className="space-y-3 border-b border-line p-3">
        <div className="flex items-center gap-2">
          <button aria-label={t('menu')} onClick={p.onMenu} className={btn + ' lg:hidden'}><Menu size={16} /></button>
          <h1 className="flex-1 truncate text-[1rem] font-semibold">{p.title}</h1>
          <button onClick={p.onNew} className="flex items-center gap-1 rounded-lg bg-accent px-3 py-1.5 text-sm font-medium text-white hover:opacity-90 pointer-coarse:min-h-11"><Plus size={14} />{t('new')}</button>
        </div>
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-mute" />
          <input aria-label={t('search')} value={p.query} onChange={(e) => p.onQuery(e.target.value)} placeholder={t('search.ph')} className={field + ' pl-9'} />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {p.showType && (
            <select aria-label={t('filter.type')} value={p.type} onChange={(e) => p.onType(e.target.value as NoteType | 'all')} className={sel}>
              <option value="all">{t('type.all')}</option><option value="note">{t('type.notes')}</option><option value="bookmark">{t('type.bookmarks')}</option>
            </select>
          )}
          <select aria-label={t('sort')} value={p.sort} onChange={(e) => p.onSort(e.target.value as Sort)} className={sel}>
            <option value="newest">{t('sort.newest')}</option><option value="oldest">{t('sort.oldest')}</option><option value="alpha">{t('sort.alpha')}</option>
          </select>
          {p.tag && (
            <button onClick={p.onClearTag} aria-label={t('tag.clear', { tag: p.tag })} className="flex items-center gap-1 rounded-md bg-accent/20 px-2 py-1 text-xs text-accent pointer-coarse:py-2">#{p.tag}<X size={11} /></button>
          )}
        </div>
      </header>
      <div className="min-h-0 flex-1 overflow-y-auto p-2">
        {p.notes.length === 0 ? (
          <div className="grid h-full place-items-center p-6 text-center text-mute">
            <div>
              <NotebookText size={28} className="mx-auto mb-3 opacity-60" />
              <p className="font-medium text-white">{p.total === 0 ? t('empty.title') : t('nomatch.title')}</p>
              <p className="mt-1 text-xs">{p.total === 0 ? t('empty.hint') : t('nomatch.hint')}</p>
              {p.total === 0 && <button onClick={p.onNew} className={btn + ' mt-4'}>{t('empty.create')}</button>}
            </div>
          </div>
        ) : (
          <ul className="space-y-1.5">
            {p.notes.map((n) => (
              <li key={n.id}>
                <button onClick={() => p.onSelect(n.id)} className={`w-full rounded-xl border p-3 text-left transition-colors ${n.id === p.selectedId ? 'border-accent/60 bg-hover' : 'border-line hover:bg-hover'}`}>
                  <div className="flex items-center gap-1.5">
                    {n.type === 'bookmark' && <BookMarked size={13} className="shrink-0 text-accent" />}
                    <span className="flex-1 truncate font-medium">{n.title || t('untitled')}</span>
                    {n.favorite && <Star size={13} className="shrink-0 fill-amber-400 text-amber-400" />}
                  </div>
                  <p className="mt-1 line-clamp-2 text-xs text-mute">{preview(n) || t('no.content')}</p>
                  <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[11px] text-mute">
                    <span>{new Date(n.updatedAt).toLocaleDateString(locale(lang), { month: 'short', day: 'numeric' })}</span>
                    {n.tags.slice(0, 3).map((t) => <span key={t} className="max-w-full truncate rounded bg-base px-1.5 py-0.5">#{t}</span>)}
                  </div>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  )
}
