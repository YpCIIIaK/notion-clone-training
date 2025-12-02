"use client"

import { create } from "zustand"
import { persist } from "zustand/middleware"

export interface DatabaseColumn {
  id: string
  name: string
  type: "text" | "number" | "select" | "multi-select" | "date" | "checkbox" | "url" | "person" | "status"
  options?: { id: string; name: string; color: string }[]
  width?: number
}

export interface DatabaseRow {
  id: string
  cells: Record<string, unknown>
  createdAt: Date
}

export interface Database {
  id: string
  name: string
  icon: string
  columns: DatabaseColumn[]
  rows: DatabaseRow[]
  views: DatabaseView[]
}

export interface DatabaseView {
  id: string
  name: string
  type: "table" | "board" | "list" | "calendar" | "gallery"
  filter?: DatabaseFilter
  sort?: DatabaseSort
  groupBy?: string
}

export interface DatabaseFilter {
  columnId: string
  operator: "equals" | "contains" | "isEmpty" | "isNotEmpty"
  value?: string
}

export interface DatabaseSort {
  columnId: string
  direction: "asc" | "desc"
}

interface DatabaseStore {
  databases: Database[]
  activeDatabase: string | null
  activeView: string | null

  createDatabase: (name: string) => Database
  updateDatabase: (id: string, updates: Partial<Database>) => void
  deleteDatabase: (id: string) => void

  addColumn: (dbId: string, column: Omit<DatabaseColumn, "id">) => void
  updateColumn: (dbId: string, columnId: string, updates: Partial<DatabaseColumn>) => void
  deleteColumn: (dbId: string, columnId: string) => void

  addRow: (dbId: string) => DatabaseRow
  updateRow: (dbId: string, rowId: string, cells: Record<string, unknown>) => void
  deleteRow: (dbId: string, rowId: string) => void

  setActiveDatabase: (id: string | null) => void
  setActiveView: (id: string | null) => void
}

const generateId = () => Math.random().toString(36).substring(2, 15)

const STATUS_OPTIONS = [
  { id: "todo", name: "К выполнению", color: "bg-gray-100 text-gray-700" },
  { id: "in-progress", name: "В работе", color: "bg-blue-100 text-blue-700" },
  { id: "done", name: "Готово", color: "bg-green-100 text-green-700" },
]

const PRIORITY_OPTIONS = [
  { id: "low", name: "Низкий", color: "bg-gray-100 text-gray-600" },
  { id: "medium", name: "Средний", color: "bg-yellow-100 text-yellow-700" },
  { id: "high", name: "Высокий", color: "bg-red-100 text-red-700" },
]

const defaultDatabase: Database = {
  id: "default-db",
  name: "База задач",
  icon: "📋",
  columns: [
    { id: "title", name: "Название", type: "text", width: 300 },
    { id: "status", name: "Статус", type: "status", options: STATUS_OPTIONS },
    { id: "priority", name: "Приоритет", type: "select", options: PRIORITY_OPTIONS },
    { id: "assignee", name: "Исполнитель", type: "person" },
    { id: "due-date", name: "Дедлайн", type: "date" },
  ],
  rows: [
    {
      id: "row-1",
      cells: {
        title: "Дизайн новой страницы",
        status: "in-progress",
        priority: "high",
        assignee: "Анна",
        "due-date": "2025-01-15",
      },
      createdAt: new Date(),
    },
    {
      id: "row-2",
      cells: {
        title: "Написать документацию",
        status: "todo",
        priority: "medium",
        assignee: "Сергей",
        "due-date": "2025-01-20",
      },
      createdAt: new Date(),
    },
    {
      id: "row-3",
      cells: {
        title: "Исправить баг авторизации",
        status: "done",
        priority: "high",
        assignee: "Михаил",
        "due-date": "2025-01-10",
      },
      createdAt: new Date(),
    },
    {
      id: "row-4",
      cells: {
        title: "Ревью pull requests",
        status: "in-progress",
        priority: "low",
        assignee: "Елена",
        "due-date": "2025-01-12",
      },
      createdAt: new Date(),
    },
    {
      id: "row-5",
      cells: {
        title: "Обновить зависимости",
        status: "todo",
        priority: "medium",
        assignee: "Анна",
        "due-date": "2025-01-25",
      },
      createdAt: new Date(),
    },
    {
      id: "row-6",
      cells: {
        title: "Настроить CI/CD",
        status: "todo",
        priority: "high",
        assignee: "Михаил",
        "due-date": "2025-01-18",
      },
      createdAt: new Date(),
    },
  ],
  views: [
    { id: "table-view", name: "Все задачи", type: "table" },
    { id: "board-view", name: "Доска", type: "board", groupBy: "status" },
    { id: "list-view", name: "Список", type: "list" },
    { id: "calendar-view", name: "Календарь", type: "calendar" },
    { id: "gallery-view", name: "Галерея", type: "gallery" },
  ],
}

export const useDatabaseStore = create<DatabaseStore>()(
  persist(
    (set, get) => ({
      databases: [defaultDatabase],
      activeDatabase: "default-db",
      activeView: "table-view",

      createDatabase: (name) => {
        const newDb: Database = {
          id: generateId(),
          name,
          icon: "📊",
          columns: [{ id: "title", name: "Название", type: "text", width: 300 }],
          rows: [],
          views: [{ id: "default-view", name: "Таблица", type: "table" }],
        }
        set((state) => ({ databases: [...state.databases, newDb] }))
        return newDb
      },

      updateDatabase: (id, updates) => {
        set((state) => ({
          databases: state.databases.map((db) => (db.id === id ? { ...db, ...updates } : db)),
        }))
      },

      deleteDatabase: (id) => {
        set((state) => ({
          databases: state.databases.filter((db) => db.id !== id),
          activeDatabase: state.activeDatabase === id ? null : state.activeDatabase,
        }))
      },

      addColumn: (dbId, column) => {
        const newColumn: DatabaseColumn = { ...column, id: generateId() }
        set((state) => ({
          databases: state.databases.map((db) =>
            db.id === dbId ? { ...db, columns: [...db.columns, newColumn] } : db,
          ),
        }))
      },

      updateColumn: (dbId, columnId, updates) => {
        set((state) => ({
          databases: state.databases.map((db) =>
            db.id === dbId
              ? {
                  ...db,
                  columns: db.columns.map((col) => (col.id === columnId ? { ...col, ...updates } : col)),
                }
              : db,
          ),
        }))
      },

      deleteColumn: (dbId, columnId) => {
        set((state) => ({
          databases: state.databases.map((db) =>
            db.id === dbId ? { ...db, columns: db.columns.filter((col) => col.id !== columnId) } : db,
          ),
        }))
      },

      addRow: (dbId) => {
        const newRow: DatabaseRow = {
          id: generateId(),
          cells: {},
          createdAt: new Date(),
        }
        set((state) => ({
          databases: state.databases.map((db) => (db.id === dbId ? { ...db, rows: [...db.rows, newRow] } : db)),
        }))
        return newRow
      },

      updateRow: (dbId, rowId, cells) => {
        set((state) => ({
          databases: state.databases.map((db) =>
            db.id === dbId
              ? {
                  ...db,
                  rows: db.rows.map((row) => (row.id === rowId ? { ...row, cells: { ...row.cells, ...cells } } : row)),
                }
              : db,
          ),
        }))
      },

      deleteRow: (dbId, rowId) => {
        set((state) => ({
          databases: state.databases.map((db) =>
            db.id === dbId ? { ...db, rows: db.rows.filter((row) => row.id !== rowId) } : db,
          ),
        }))
      },

      setActiveDatabase: (id) => set({ activeDatabase: id }),
      setActiveView: (id) => set({ activeView: id }),
    }),
    { name: "database-store" },
  ),
)
