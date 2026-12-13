import { createContext, createElement, useContext, useEffect, useState, type ReactNode } from 'react'

export type Lang = 'en' | 'vi'
type Params = Record<string, string | number>
const LANG_KEY = 'tiny-knowledge-vault:lang'

const en = {
  appName: 'Tiny Knowledge Vault',
  'nav.all': 'All Notes', 'nav.favorites': 'Favorites', 'nav.bookmarks': 'Bookmarks', 'nav.dashboard': 'Dashboard',
  tags: 'Tags', 'tags.empty': 'Tags you add to notes show up here.',
  export: 'Export', import: 'Import', language: 'Language', menu: 'Open menu',
  new: 'New', search: 'Search notes', 'search.ph': 'Search title and content…',
  'filter.type': 'Filter by type', 'type.all': 'All types', 'type.notes': 'Notes', 'type.bookmarks': 'Bookmarks',
  sort: 'Sort', 'sort.newest': 'Newest', 'sort.oldest': 'Oldest', 'sort.alpha': 'A–Z',
  'tag.clear': 'Clear tag filter {tag}', 'tag.add': 'Add tag', 'tag.ph': 'Add tag, press Enter', 'tag.remove': 'Remove tag {tag}',
  'empty.title': 'Your vault is empty', 'empty.hint': 'Create your first note or bookmark.', 'empty.create': 'Create a note',
  'nomatch.title': 'Nothing matches', 'nomatch.hint': 'Try another search or clear the filters.',
  untitled: 'Untitled', 'no.content': 'No content',
  'select.title': 'Select an item to read or edit', 'select.hint': 'Or press New to start writing.',
  back: 'Back to list', edit: 'Edit', preview: 'Preview',
  'fav.add': 'Add to favorites', 'fav.remove': 'Remove from favorites', 'delete.note': 'Delete note',
  title: 'Title', type: 'Type', 'type.note': 'Note', 'type.bookmark': 'Bookmark', url: 'URL', 'url.open': 'Open URL',
  content: 'Content', 'content.ph': 'Write in Markdown…', 'preview.empty': 'Nothing to preview yet. Switch to Edit and write some Markdown.',
  created: 'Created {date}', updated: 'Updated {date}', autosave: 'Changes save automatically',
  'dash.title': 'Dashboard', 'dash.notes': 'Total notes', 'dash.bookmarks': 'Total bookmarks', 'dash.tags': 'Total tags', 'dash.favs': 'Favorite notes',
  'dash.recent': 'Recently updated', 'dash.empty': 'Nothing here yet. Create a note from All Notes.',
  'confirm.title': 'Delete this note?', 'confirm.body': "This permanently removes it from your vault. This can't be undone.", 'confirm.delete': 'Delete', 'confirm.cancel': 'Cancel',
  dismiss: 'Dismiss', importing: 'Importing…',
  'toast.created': 'Note created', 'toast.deleted': 'Note deleted', 'toast.exported': 'Exported {n} item(s)',
  'toast.imported': 'Imported {added} item(s). {skipped} already existed and were left unchanged.',
  'toast.generic': 'Something went wrong.', 'toast.exportFail': 'Export failed. Please try again.', 'toast.importFail': 'Import failed.',
  'err.save': 'Could not save to browser storage (it may be full or disabled).',
  'err.json': 'This file is not valid JSON. Nothing was imported.',
  'err.shape': 'No notes found. Choose a file exported from Tiny Knowledge Vault.',
  'err.entry': 'Entry #{n} has missing or invalid fields. Nothing was imported.',
  'warn.skipped': '{n} unreadable note(s) were skipped. A backup copy was kept.',
  'warn.unreadable': 'Saved data could not be read, so the vault opened empty. A backup copy was kept.',
}
export type Key = keyof typeof en

const vi: Record<Key, string> = {
  appName: 'Tiny Knowledge Vault',
  'nav.all': 'Tất cả ghi chú', 'nav.favorites': 'Yêu thích', 'nav.bookmarks': 'Dấu trang', 'nav.dashboard': 'Tổng quan',
  tags: 'Thẻ', 'tags.empty': 'Các thẻ bạn thêm vào ghi chú sẽ hiện ở đây.',
  export: 'Xuất', import: 'Nhập', language: 'Ngôn ngữ', menu: 'Mở menu',
  new: 'Mới', search: 'Tìm ghi chú', 'search.ph': 'Tìm theo tiêu đề và nội dung…',
  'filter.type': 'Lọc theo loại', 'type.all': 'Mọi loại', 'type.notes': 'Ghi chú', 'type.bookmarks': 'Dấu trang',
  sort: 'Sắp xếp', 'sort.newest': 'Mới nhất', 'sort.oldest': 'Cũ nhất', 'sort.alpha': 'A–Z',
  'tag.clear': 'Bỏ lọc thẻ {tag}', 'tag.add': 'Thêm thẻ', 'tag.ph': 'Thêm thẻ, nhấn Enter', 'tag.remove': 'Xóa thẻ {tag}',
  'empty.title': 'Kho của bạn đang trống', 'empty.hint': 'Hãy tạo ghi chú hoặc dấu trang đầu tiên.', 'empty.create': 'Tạo ghi chú',
  'nomatch.title': 'Không có kết quả', 'nomatch.hint': 'Thử từ khóa khác hoặc bỏ bớt bộ lọc.',
  untitled: 'Chưa đặt tên', 'no.content': 'Chưa có nội dung',
  'select.title': 'Chọn một mục để xem hoặc sửa', 'select.hint': 'Hoặc bấm Mới để bắt đầu viết.',
  back: 'Quay lại danh sách', edit: 'Sửa', preview: 'Xem trước',
  'fav.add': 'Thêm vào yêu thích', 'fav.remove': 'Bỏ yêu thích', 'delete.note': 'Xóa ghi chú',
  title: 'Tiêu đề', type: 'Loại', 'type.note': 'Ghi chú', 'type.bookmark': 'Dấu trang', url: 'URL', 'url.open': 'Mở URL',
  content: 'Nội dung', 'content.ph': 'Viết bằng Markdown…', 'preview.empty': 'Chưa có gì để xem trước. Chuyển sang Sửa và viết vài dòng Markdown.',
  created: 'Tạo lúc {date}', updated: 'Cập nhật {date}', autosave: 'Thay đổi được lưu tự động',
  'dash.title': 'Tổng quan', 'dash.notes': 'Tổng số ghi chú', 'dash.bookmarks': 'Tổng số dấu trang', 'dash.tags': 'Tổng số thẻ', 'dash.favs': 'Ghi chú yêu thích',
  'dash.recent': 'Cập nhật gần đây', 'dash.empty': 'Chưa có gì. Hãy tạo ghi chú từ mục Tất cả ghi chú.',
  'confirm.title': 'Xóa ghi chú này?', 'confirm.body': 'Ghi chú sẽ bị xóa vĩnh viễn khỏi kho của bạn và không thể hoàn tác.', 'confirm.delete': 'Xóa', 'confirm.cancel': 'Hủy',
  dismiss: 'Đóng', importing: 'Đang nhập…',
  'toast.created': 'Đã tạo ghi chú', 'toast.deleted': 'Đã xóa ghi chú', 'toast.exported': 'Đã xuất {n} mục',
  'toast.imported': 'Đã nhập {added} mục. {skipped} mục đã có sẵn nên được giữ nguyên.',
  'toast.generic': 'Đã xảy ra lỗi.', 'toast.exportFail': 'Xuất thất bại. Vui lòng thử lại.', 'toast.importFail': 'Nhập thất bại.',
  'err.save': 'Không thể lưu vào bộ nhớ trình duyệt (có thể đã đầy hoặc bị tắt).',
  'err.json': 'Tệp này không phải JSON hợp lệ. Chưa có gì được nhập.',
  'err.shape': 'Không tìm thấy ghi chú nào. Hãy chọn tệp đã xuất từ Tiny Knowledge Vault.',
  'err.entry': 'Mục số {n} thiếu hoặc sai trường dữ liệu. Chưa có gì được nhập.',
  'warn.skipped': '{n} ghi chú không đọc được đã bị bỏ qua. Bản sao lưu đã được giữ lại.',
  'warn.unreadable': 'Không đọc được dữ liệu đã lưu nên kho mở ra trống. Bản sao lưu đã được giữ lại.',
}

const dict: Record<Lang, Record<Key, string>> = { en, vi }
const format = (s: string, p?: Params) => (p ? s.replace(/\{(\w+)\}/g, (_, k: string) => String(p[k] ?? `{${k}}`)) : s)
export const locale = (l: Lang) => (l === 'vi' ? 'vi-VN' : 'en-US')

interface Ctx { lang: Lang; setLang: (l: Lang) => void; t: (k: Key, p?: Params) => string }
const I18n = createContext<Ctx>({ lang: 'en', setLang: () => {}, t: (k, p) => format(en[k], p) })

function initialLang(): Lang {
  try { const s = localStorage.getItem(LANG_KEY); if (s === 'en' || s === 'vi') return s } catch { /* ignore */ }
  return navigator.language?.toLowerCase().startsWith('vi') ? 'vi' : 'en'
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(initialLang)
  useEffect(() => { document.documentElement.lang = lang }, [lang])
  const setLang = (l: Lang) => { setLangState(l); try { localStorage.setItem(LANG_KEY, l) } catch { /* ignore */ } }
  const t = (k: Key, p?: Params) => format(dict[lang][k], p)
  return createElement(I18n.Provider, { value: { lang, setLang, t } }, children)
}

export const useI18n = () => useContext(I18n)
