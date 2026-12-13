import { BookMarked, Menu, NotebookText, Star, Tag } from 'lucide-react'
import type { Note } from '../types'
import { useI18n } from '../i18n'
import { btn, fmt } from './ui'

interface Props { notes: Note[]; tagCount: number; onOpen: (id: string) => void; onMenu: () => void }

export default function Dashboard({ notes, tagCount, onOpen, onMenu }: Props) {
  const { t, lang } = useI18n()
  const stats = [
    { label: t('dash.notes'), value: notes.filter((n) => n.type === 'note').length, icon: NotebookText },
    { label: t('dash.bookmarks'), value: notes.filter((n) => n.type === 'bookmark').length, icon: BookMarked },
    { label: t('dash.tags'), value: tagCount, icon: Tag },
    { label: t('dash.favs'), value: notes.filter((n) => n.favorite).length, icon: Star },
  ]
  const recent = [...notes].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 5)
  return (
    <div className="min-w-0 flex-1 overflow-y-auto p-4 md:p-8">
      <div className="mb-6 flex items-center gap-2">
        <button aria-label={t('menu')} onClick={onMenu} className={btn + ' lg:hidden'}><Menu size={16} /></button>
        <h1 className="text-xl font-semibold">{t('dash.title')}</h1>
      </div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map(({ label, value, icon: Icon }) => (
          <div key={label} className="rounded-2xl border border-line bg-panel p-4">
            <Icon size={16} className="text-accent" />
            <div className="mt-3 text-3xl font-semibold">{value}</div>
            <div className="text-xs text-mute">{label}</div>
          </div>
        ))}
      </div>
      <h2 className="mb-2 mt-8 text-sm font-medium text-mute">{t('dash.recent')}</h2>
      {recent.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-line p-6 text-center text-mute">{t('dash.empty')}</p>
      ) : (
        <ul className="space-y-1.5">
          {recent.map((n) => (
            <li key={n.id}>
              <button onClick={() => onOpen(n.id)} className="flex w-full items-center gap-3 rounded-xl border border-line bg-panel px-4 py-3 text-left transition-colors hover:bg-hover">
                <span className="flex-1 truncate">{n.title || t('untitled')}</span>
                <span className="shrink-0 text-xs text-mute">{fmt(n.updatedAt, lang)}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
