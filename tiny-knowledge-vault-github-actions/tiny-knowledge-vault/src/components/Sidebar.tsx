import { useRef } from 'react'
import { BookMarked, Download, Globe, LayoutDashboard, NotebookText, Star, Tag, Upload, Vault, type LucideIcon } from 'lucide-react'
import { useI18n, type Key, type Lang } from '../i18n'
import { isNative } from '../platform'
import { btn } from './ui'

export type Nav = 'all' | 'favorites' | 'bookmarks' | 'dashboard'
export const NAV: { id: Nav; label: Key; icon: LucideIcon }[] = [
  { id: 'all', label: 'nav.all', icon: NotebookText },
  { id: 'favorites', label: 'nav.favorites', icon: Star },
  { id: 'bookmarks', label: 'nav.bookmarks', icon: BookMarked },
  { id: 'dashboard', label: 'nav.dashboard', icon: LayoutDashboard },
]

interface Props {
  nav: Nav; tag: string | null; tags: { tag: string; count: number }[]
  onNav: (n: Nav) => void; onTag: (t: string) => void; onExport: () => void; onImport: (f: File) => void
}

export default function Sidebar({ nav, tag, tags, onNav, onTag, onExport, onImport }: Props) {
  const file = useRef<HTMLInputElement>(null)
  const { t, lang, setLang } = useI18n()
  const row = (on: boolean) => `flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-sm transition-colors pointer-coarse:py-3 ${on ? 'bg-hover text-white' : 'text-mute hover:bg-hover hover:text-white'}`
  return (
    <aside className="flex h-full w-60 flex-col border-r border-line bg-panel p-3">
      <div className="mb-4 flex items-center gap-2 px-2 font-semibold"><Vault size={18} className="text-accent" />{t('appName')}</div>
      <nav className="space-y-0.5">
        {NAV.map(({ id, label, icon: Icon }) => (
          <button key={id} onClick={() => onNav(id)} className={row(nav === id && !tag)}><Icon size={16} />{t(label)}</button>
        ))}
      </nav>
      <div className="mt-5 flex min-h-0 flex-1 flex-col">
        <div className="mb-1 flex items-center gap-1.5 px-2.5 text-xs font-medium text-mute"><Tag size={12} />{t('tags')}</div>
        <div className="min-h-0 flex-1 space-y-0.5 overflow-y-auto">
          {tags.length === 0 && <p className="px-2.5 text-xs text-mute">{t('tags.empty')}</p>}
          {tags.map((t) => (
            <button key={t.tag} onClick={() => onTag(t.tag)} className={row(tag === t.tag)}>
              <span className="flex-1 truncate text-left">#{t.tag}</span><span className="text-xs">{t.count}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="mt-3 space-y-2 border-t border-line pt-3">
        <div role="group" aria-label={t('language')} className="flex items-center gap-1 px-1 text-xs text-mute">
          <Globe size={14} className="mr-1" />
          {(['en', 'vi'] as Lang[]).map((l) => (
            <button key={l} onClick={() => setLang(l)} aria-pressed={lang === l} aria-label={l === 'en' ? 'English' : 'Tiếng Việt'} title={l === 'en' ? 'English' : 'Tiếng Việt'}
              className={`rounded-md px-2 py-0.5 font-medium transition-colors pointer-coarse:min-h-11 pointer-coarse:min-w-11 ${lang === l ? 'bg-hover text-white' : 'hover:text-white'}`}>{l.toUpperCase()}</button>
          ))}
        </div>
        <div className="flex gap-2">
        <button onClick={onExport} className={btn + ' flex flex-1 items-center justify-center gap-1.5'}><Download size={14} />{t('export')}</button>
        <button onClick={() => file.current?.click()} className={btn + ' flex flex-1 items-center justify-center gap-1.5'}><Upload size={14} />{t('import')}</button>
        <input ref={file} type="file" accept={isNative() ? undefined : 'application/json,.json'} hidden
          onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) onImport(f) }} />
        </div>
      </div>
    </aside>
  )
}
