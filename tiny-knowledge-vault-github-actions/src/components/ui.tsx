import { useEffect } from 'react'
import { AlertCircle, CheckCircle2, X } from 'lucide-react'
import { locale, useI18n, type Lang } from '../i18n'

export interface ToastItem { id: number; kind: 'success' | 'error'; text: string }

export const btn = 'rounded-lg border border-line px-3 py-1.5 text-sm transition-colors hover:bg-hover pointer-coarse:min-h-11 pointer-coarse:min-w-11'
export const field = 'w-full rounded-lg border border-line bg-base px-3 py-2 outline-none transition-colors focus:border-accent placeholder:text-mute/70 pointer-coarse:py-3 pointer-coarse:text-[16px]'
export const sel = 'rounded-lg border border-line bg-base px-2 py-1 text-xs outline-none focus:border-accent pointer-coarse:min-h-10 pointer-coarse:px-3 pointer-coarse:text-sm'
export const fmt = (iso: string, lang: Lang) => new Date(iso).toLocaleString(locale(lang), { dateStyle: 'medium', timeStyle: 'short' })

export function Toasts({ items, onClose }: { items: ToastItem[]; onClose: (id: number) => void }) {
  const { t: tr } = useI18n()
  return (
    <div className="fixed inset-x-4 bottom-4 z-50 flex flex-col items-end gap-2 sm:left-auto">
      {items.map((t) => (
        <div key={t.id} role="status" className="pop flex max-w-sm items-center gap-2 rounded-xl border border-line bg-panel px-4 py-3 text-sm shadow-xl">
          {t.kind === 'success' ? <CheckCircle2 size={16} className="shrink-0 text-emerald-400" /> : <AlertCircle size={16} className="shrink-0 text-rose-400" />}
          <span>{t.text}</span>
          <button aria-label={tr('dismiss')} onClick={() => onClose(t.id)} className="ml-1 text-mute hover:text-white pointer-coarse:-m-2 pointer-coarse:ml-1 pointer-coarse:p-2"><X size={14} /></button>
        </div>
      ))}
    </div>
  )
}

export function ConfirmDialog({ title, body, confirmLabel, onConfirm, onCancel }: { title: string; body: string; confirmLabel: string; onConfirm: () => void; onCancel: () => void }) {
  const { t } = useI18n()
  useEffect(() => {
    const h = (e: KeyboardEvent) => { if (e.key === 'Escape') onCancel() }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [onCancel])
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4" onClick={onCancel}>
      <div role="dialog" aria-modal="true" aria-label={title} className="pop w-full max-w-sm rounded-2xl border border-line bg-panel p-5" onClick={(e) => e.stopPropagation()}>
        <h2 className="font-semibold">{title}</h2>
        <p className="mt-1 text-sm text-mute">{body}</p>
        <div className="mt-5 flex justify-end gap-2">
          <button autoFocus onClick={onCancel} className={btn}>{t('confirm.cancel')}</button>
          <button onClick={onConfirm} className="rounded-lg bg-rose-500/90 px-3 py-1.5 text-sm font-medium text-white hover:bg-rose-500 pointer-coarse:min-h-11">{confirmLabel}</button>
        </div>
      </div>
    </div>
  )
}
