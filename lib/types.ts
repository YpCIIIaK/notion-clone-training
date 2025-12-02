export interface Page {
  id: string
  title: string
  icon?: string
  coverImage?: string
  parentId?: string | null
  isExpanded?: boolean
  isFavorite?: boolean
  createdAt: Date
  updatedAt: Date
}

export interface Block {
  id: string
  type: BlockType
  content: string
  properties?: Record<string, unknown>
  children?: Block[]
  pageId: string
}

export type BlockType =
  | "text"
  | "heading1"
  | "heading2"
  | "heading3"
  | "bulleted-list"
  | "numbered-list"
  | "todo"
  | "toggle"
  | "quote"
  | "divider"
  | "callout"
  | "code"
  | "image"
  | "table"
  | "database"

export interface Database {
  id: string
  title: string
  icon?: string
  properties: DatabaseProperty[]
  rows: DatabaseRow[]
}

export interface DatabaseProperty {
  id: string
  name: string
  type: "text" | "number" | "select" | "multi-select" | "date" | "checkbox" | "url" | "person" | "status"
  options?: { id: string; name: string; color: string }[]
}

export interface DatabaseRow {
  id: string
  properties: Record<string, unknown>
}

export type ViewType = "table" | "board" | "list" | "calendar" | "gallery"
