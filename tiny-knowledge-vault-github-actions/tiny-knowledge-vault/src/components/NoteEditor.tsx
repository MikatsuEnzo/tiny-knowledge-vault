import { useState } from 'react'
import ReactMarkdown from 'react-markdown'
import { ArrowLeft, ExternalLink, Eye, Pencil, Star, Trash2, X } from 'lucide-react'
import type { Note, NotePatch, NoteType } from '../types'
import { useI18n } from '../i18n'
import { btn, field, fmt, sel } from './ui'

interface Props { note: Note; onChange: (p: NotePatch) => void; onDelete: () => void; onBack: () => void }

export default function NoteEditor({ note, onChange, onDelete, onBack }: Props) {
  const { t: tr, lang } = useI18n()
  const [preview, setPreview] = useState(false)
  const [tagText, setTagText] = useState('')
  const safeUrl = /^https?:\/\//i.test(note.url ?? '')

  const addTag = () => {
    const t = tagText.trim().replace(/^#+/, '').toLowerCase()
    setTagText('')
    if (t && !note.tags.includes(t)) onChange({ tags: [...note.tags, t] })
  }
  const tab = (on: boolean) => `flex items-center gap-1 rounded-md px-2.5 py-1 pointer-coarse:min-h-11 pointer-coarse:px-3 ${on ? 'bg-hover text-white' : 'text-mute hover:text-white'}`

  return (
    <>
      <header className="flex items-center gap-2 border-b border-line p-3">
        <button aria-label={tr('back')} onClick={onBack} className={btn + ' md:hidden'}><ArrowLeft size={16} /></button>
        <div className="flex-1" />
        <div className="flex rounded-lg border border-line p-0.5 text-xs">
          <button onClick={() => setPreview(false)} aria-pressed={!preview} className={tab(!preview)}><Pencil size={12} className="hidden min-[360px]:block" />{tr('edit')}</button>
          <button onClick={() => setPreview(true)} aria-pressed={preview} className={tab(preview)}><Eye size={12} className="hidden min-[360px]:block" />{tr('preview')}</button>
        </div>
        <button aria-label={note.favorite ? tr('fav.remove') : tr('fav.add')} aria-pressed={note.favorite} onClick={() => onChange({ favorite: !note.favorite })} className={btn}>
          <Star size={16} className={note.favorite ? 'fill-amber-400 text-amber-400' : ''} />
        </button>
        <button aria-label={tr('delete.note')} onClick={onDelete} className={btn + ' hover:text-rose-400'}><Trash2 size={16} /></button>
      </header>
      <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-4 md:p-6">
        <input aria-label={tr('title')} value={note.title} onChange={(e) => onChange({ title: e.target.value })} placeholder={tr('untitled')} className="w-full bg-transparent text-2xl font-bold outline-none placeholder:text-mute/60" />
        <div className="flex flex-wrap items-center gap-2">
          <select aria-label={tr('type')} value={note.type} onChange={(e) => onChange({ type: e.target.value as NoteType })} className={sel}>
            <option value="note">{tr('type.note')}</option><option value="bookmark">{tr('type.bookmark')}</option>
          </select>
          {note.type === 'bookmark' && (
            <div className="flex min-w-48 flex-1 items-center gap-2">
              <input aria-label={tr('url')} type="url" value={note.url ?? ''} onChange={(e) => onChange({ url: e.target.value })} placeholder="https://…" className={field + ' py-1'} />
              {safeUrl && <a href={note.url} target="_blank" rel="noopener noreferrer" aria-label={tr('url.open')} className={btn}><ExternalLink size={14} /></a>}
            </div>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-1.5 rounded-lg border border-line px-2 py-1.5 focus-within:border-accent">
          {note.tags.map((t) => (
            <span key={t} className="flex max-w-full items-center gap-1 break-all rounded-md bg-hover px-2 py-0.5 text-xs">
              #{t}<button aria-label={tr('tag.remove', { tag: t })} onClick={() => onChange({ tags: note.tags.filter((x) => x !== t) })} className="-m-1 p-1 text-mute hover:text-white pointer-coarse:-m-3 pointer-coarse:p-3"><X size={11} /></button>
            </span>
          ))}
          <input aria-label={tr('tag.add')} value={tagText} onChange={(e) => setTagText(e.target.value)} onBlur={addTag} placeholder={tr('tag.ph')}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); addTag() }
              else if (e.key === 'Backspace' && !tagText && note.tags.length) onChange({ tags: note.tags.slice(0, -1) })
            }}
            className="min-w-32 flex-1 bg-transparent py-0.5 text-xs outline-none placeholder:text-mute/70 pointer-coarse:text-[16px]" />
        </div>
        {preview ? (
          <div className="md min-h-64">
            {note.content.trim()
              ? <ReactMarkdown components={{ a: (props) => <a href={props.href} target="_blank" rel="noopener noreferrer">{props.children}</a> }}>{note.content}</ReactMarkdown>
              : <p className="text-mute">{tr('preview.empty')}</p>}
          </div>
        ) : (
          <textarea aria-label={tr('content')} value={note.content} onChange={(e) => onChange({ content: e.target.value })} placeholder={tr('content.ph')} className={field + ' min-h-[50vh] resize-y pointer-coarse:resize-none font-mono text-sm leading-relaxed'} />
        )}
      </div>
      <footer className="flex flex-wrap gap-x-4 border-t border-line px-4 py-2 text-xs text-mute">
        <span>{tr('created', { date: fmt(note.createdAt, lang) })}</span><span>{tr('updated', { date: fmt(note.updatedAt, lang) })}</span><span className="ml-auto">{tr('autosave')}</span>
      </footer>
    </>
  )
}
