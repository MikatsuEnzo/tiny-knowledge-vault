export type NoteType = 'note' | 'bookmark'
export type Sort = 'newest' | 'oldest' | 'alpha'

export interface Note {
  id: string
  title: string
  content: string // Markdown, stored as plain text
  tags: string[]
  type: NoteType
  url?: string
  createdAt: string // ISO date
  updatedAt: string // ISO date
  favorite: boolean
}

export type NotePatch = Partial<Omit<Note, 'id' | 'createdAt' | 'updatedAt'>>

export interface Filters {
  query: string
  tag: string | null
  type: NoteType | 'all'
  favOnly: boolean
  sort: Sort
}
