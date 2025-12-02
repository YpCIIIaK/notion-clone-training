"use client"

import { create } from "zustand"
import { persist } from "zustand/middleware"
import type { Page, Block } from "./types"

interface NotionStore {
  pages: Page[]
  blocks: Record<string, Block[]>
  currentPageId: string | null
  sidebarCollapsed: boolean

  // Pages
  addPage: (page: Omit<Page, "id" | "createdAt" | "updatedAt">) => Page
  updatePage: (id: string, updates: Partial<Page>) => void
  deletePage: (id: string) => void
  setCurrentPage: (id: string | null) => void
  togglePageExpanded: (id: string) => void
  toggleFavorite: (id: string) => void

  // Blocks
  addBlock: (pageId: string, block: Omit<Block, "id" | "pageId">, afterBlockId?: string) => Block
  updateBlock: (pageId: string, blockId: string, updates: Partial<Block>) => void
  deleteBlock: (pageId: string, blockId: string) => void
  moveBlock: (pageId: string, blockId: string, newIndex: number) => void

  // UI
  toggleSidebar: () => void
}

const generateId = () => Math.random().toString(36).substring(2, 15)

const defaultPages: Page[] = [
  {
    id: "getting-started",
    title: "Начало работы",
    icon: "🚀",
    parentId: null,
    isExpanded: true,
    isFavorite: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: "project-tracker",
    title: "Трекер проектов",
    icon: "📊",
    parentId: null,
    isExpanded: false,
    isFavorite: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: "tasks",
    title: "Задачи",
    icon: "✅",
    parentId: null,
    isExpanded: false,
    isFavorite: false,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: "notes",
    title: "Заметки",
    icon: "📝",
    parentId: null,
    isExpanded: false,
    isFavorite: false,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: "meeting-notes",
    title: "Заметки встреч",
    icon: "📅",
    parentId: null,
    isExpanded: false,
    isFavorite: false,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
]

const defaultBlocks: Record<string, Block[]> = {
  "getting-started": [
    { id: "b1", type: "heading1", content: "Добро пожаловать в Notion Clone", pageId: "getting-started" },
    {
      id: "b2",
      type: "text",
      content: "Это полнофункциональный клон Notion со всеми любимыми функциями.",
      pageId: "getting-started",
    },
    { id: "b3", type: "heading2", content: "Возможности", pageId: "getting-started" },
    {
      id: "b4",
      type: "bulleted-list",
      content: "Блочный редактор с множеством типов блоков",
      pageId: "getting-started",
    },
    {
      id: "b5",
      type: "bulleted-list",
      content: "Вложенные страницы и иерархическая навигация",
      pageId: "getting-started",
    },
    {
      id: "b6",
      type: "bulleted-list",
      content: "Базы данных (Таблица, Доска, Список, Календарь, Галерея)",
      pageId: "getting-started",
    },
    { id: "b7", type: "bulleted-list", content: "Быстрый поиск (⌘+K)", pageId: "getting-started" },
    { id: "b8", type: "heading2", content: "Горячие клавиши", pageId: "getting-started" },
    { id: "b9", type: "bulleted-list", content: "⌘+K — Быстрый поиск", pageId: "getting-started" },
    { id: "b10", type: "bulleted-list", content: "/ — Команды блоков", pageId: "getting-started" },
    { id: "b11", type: "bulleted-list", content: "# + Пробел — Заголовок 1", pageId: "getting-started" },
    { id: "b12", type: "bulleted-list", content: "## + Пробел — Заголовок 2", pageId: "getting-started" },
    { id: "b13", type: "bulleted-list", content: "- + Пробел — Маркированный список", pageId: "getting-started" },
    { id: "b14", type: "bulleted-list", content: "[] + Пробел — Чекбокс", pageId: "getting-started" },
    { id: "b15", type: "divider", content: "", pageId: "getting-started" },
    {
      id: "b16",
      type: "callout",
      content: "Нажмите / чтобы увидеть все доступные типы блоков!",
      properties: { icon: "💡" },
      pageId: "getting-started",
    },
    {
      id: "b17",
      type: "todo",
      content: "Попробуйте создать новую страницу",
      properties: { checked: false },
      pageId: "getting-started",
    },
    {
      id: "b18",
      type: "todo",
      content: "Добавьте блоки с помощью команды /",
      properties: { checked: false },
      pageId: "getting-started",
    },
  ],
  "project-tracker": [
    { id: "pt1", type: "heading1", content: "Трекер проектов", pageId: "project-tracker" },
    {
      id: "pt2",
      type: "text",
      content: "Отслеживайте свои проекты и задачи с помощью этой базы данных.",
      pageId: "project-tracker",
    },
    { id: "pt3", type: "database", content: "", properties: { databaseId: "default-db" }, pageId: "project-tracker" },
  ],
  tasks: [
    { id: "t1", type: "heading1", content: "Мои задачи", pageId: "tasks" },
    {
      id: "t2",
      type: "todo",
      content: "Просмотреть предложение по проекту",
      properties: { checked: true },
      pageId: "tasks",
    },
    {
      id: "t3",
      type: "todo",
      content: "Запланировать командную встречу",
      properties: { checked: false },
      pageId: "tasks",
    },
    { id: "t4", type: "todo", content: "Обновить документацию", properties: { checked: false }, pageId: "tasks" },
    { id: "t5", type: "divider", content: "", pageId: "tasks" },
    { id: "t6", type: "heading2", content: "На завтра", pageId: "tasks" },
    {
      id: "t7",
      type: "todo",
      content: "Отправить еженедельный отчёт",
      properties: { checked: false },
      pageId: "tasks",
    },
    { id: "t8", type: "todo", content: "Провести код-ревью", properties: { checked: false }, pageId: "tasks" },
  ],
  notes: [
    { id: "n1", type: "heading1", content: "Быстрые заметки", pageId: "notes" },
    { id: "n2", type: "text", content: "Начните писать свои заметки здесь...", pageId: "notes" },
    {
      id: "n3",
      type: "quote",
      content: "Единственный способ делать великую работу — любить то, что делаешь.",
      pageId: "notes",
    },
    { id: "n4", type: "text", content: "", pageId: "notes" },
    { id: "n5", type: "heading2", content: "Идеи", pageId: "notes" },
    { id: "n6", type: "bulleted-list", content: "Изучить новые технологии", pageId: "notes" },
    { id: "n7", type: "bulleted-list", content: "Написать статью в блог", pageId: "notes" },
    { id: "n8", type: "bulleted-list", content: "Организовать рабочее пространство", pageId: "notes" },
  ],
  "meeting-notes": [
    { id: "m1", type: "heading1", content: "Заметки встреч", pageId: "meeting-notes" },
    { id: "m2", type: "heading2", content: "Еженедельный статус — 10 января", pageId: "meeting-notes" },
    { id: "m3", type: "bulleted-list", content: "Обсудили прогресс по проекту", pageId: "meeting-notes" },
    { id: "m4", type: "bulleted-list", content: "Назначили новые задачи", pageId: "meeting-notes" },
    { id: "m5", type: "bulleted-list", content: "Запланировали дедлайны", pageId: "meeting-notes" },
    { id: "m6", type: "divider", content: "", pageId: "meeting-notes" },
    {
      id: "m7",
      type: "callout",
      content: "Следующая встреча: Пятница, 14:00",
      properties: { icon: "📆" },
      pageId: "meeting-notes",
    },
  ],
}

export const useNotionStore = create<NotionStore>()(
  persist(
    (set, get) => ({
      pages: defaultPages,
      blocks: defaultBlocks,
      currentPageId: "getting-started",
      sidebarCollapsed: false,

      addPage: (pageData) => {
        const newPage: Page = {
          ...pageData,
          id: generateId(),
          createdAt: new Date(),
          updatedAt: new Date(),
        }
        set((state) => ({
          pages: [...state.pages, newPage],
          blocks: { ...state.blocks, [newPage.id]: [] },
        }))
        return newPage
      },

      updatePage: (id, updates) => {
        set((state) => ({
          pages: state.pages.map((p) => (p.id === id ? { ...p, ...updates, updatedAt: new Date() } : p)),
        }))
      },

      deletePage: (id) => {
        set((state) => {
          const newBlocks = { ...state.blocks }
          delete newBlocks[id]
          return {
            pages: state.pages.filter((p) => p.id !== id),
            blocks: newBlocks,
            currentPageId: state.currentPageId === id ? state.pages[0]?.id || null : state.currentPageId,
          }
        })
      },

      setCurrentPage: (id) => set({ currentPageId: id }),

      togglePageExpanded: (id) => {
        set((state) => ({
          pages: state.pages.map((p) => (p.id === id ? { ...p, isExpanded: !p.isExpanded } : p)),
        }))
      },

      toggleFavorite: (id) => {
        set((state) => ({
          pages: state.pages.map((p) => (p.id === id ? { ...p, isFavorite: !p.isFavorite } : p)),
        }))
      },

      addBlock: (pageId, blockData, afterBlockId) => {
        const newBlock: Block = {
          ...blockData,
          id: generateId(),
          pageId,
        }
        set((state) => {
          const pageBlocks = state.blocks[pageId] || []
          let newBlocks: Block[]

          if (afterBlockId) {
            const index = pageBlocks.findIndex((b) => b.id === afterBlockId)
            newBlocks = [...pageBlocks.slice(0, index + 1), newBlock, ...pageBlocks.slice(index + 1)]
          } else {
            newBlocks = [...pageBlocks, newBlock]
          }

          return {
            blocks: { ...state.blocks, [pageId]: newBlocks },
          }
        })
        return newBlock
      },

      updateBlock: (pageId, blockId, updates) => {
        set((state) => ({
          blocks: {
            ...state.blocks,
            [pageId]: (state.blocks[pageId] || []).map((b) => (b.id === blockId ? { ...b, ...updates } : b)),
          },
        }))
      },

      deleteBlock: (pageId, blockId) => {
        set((state) => ({
          blocks: {
            ...state.blocks,
            [pageId]: (state.blocks[pageId] || []).filter((b) => b.id !== blockId),
          },
        }))
      },

      moveBlock: (pageId, blockId, newIndex) => {
        set((state) => {
          const pageBlocks = [...(state.blocks[pageId] || [])]
          const currentIndex = pageBlocks.findIndex((b) => b.id === blockId)
          if (currentIndex === -1) return state

          const [block] = pageBlocks.splice(currentIndex, 1)
          pageBlocks.splice(newIndex, 0, block)

          return {
            blocks: { ...state.blocks, [pageId]: pageBlocks },
          }
        })
      },

      toggleSidebar: () => set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
    }),
    {
      name: "notion-store",
    },
  ),
)
