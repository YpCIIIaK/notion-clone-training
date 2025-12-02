"use client"

import type React from "react"
import { useState, useEffect, useMemo } from "react"
import { useNotionStore } from "@/lib/store"
import { useDatabaseStore } from "@/lib/database-store"
import { cn } from "@/lib/utils"
import { Search, FileText, Plus, ArrowRight, Hash, Database } from "lucide-react"

interface QuickFindProps {
  isOpen: boolean
  onClose: () => void
}

type SearchResult = {
  type: "page" | "block" | "action" | "database"
  id: string
  title: string
  subtitle?: string
  icon?: React.ReactNode
  action?: () => void
}

export function QuickFind({ isOpen, onClose }: QuickFindProps) {
  const [query, setQuery] = useState("")
  const [selectedIndex, setSelectedIndex] = useState(0)
  const { pages, blocks, setCurrentPage, addPage, deletePage } = useNotionStore()
  const { databases } = useDatabaseStore()

  const results = useMemo<SearchResult[]>(() => {
    const items: SearchResult[] = []

    // Quick actions when empty
    if (query === "") {
      items.push({
        type: "action",
        id: "new-page",
        title: "Новая страница",
        subtitle: "Создать новую страницу",
        icon: <Plus className="h-4 w-4" />,
        action: () => {
          const newPage = addPage({
            title: "Без названия",
            icon: "📄",
            parentId: null,
            isExpanded: false,
            isFavorite: false,
          })
          setCurrentPage(newPage.id)
          onClose()
        },
      })

      // Recent pages
      const recentPages = pages.slice(0, 5)
      recentPages.forEach((page) => {
        items.push({
          type: "page",
          id: page.id,
          title: page.title,
          subtitle: page.isFavorite ? "Избранное" : "Недавнее",
          icon: <span className="text-lg">{page.icon || "📄"}</span>,
          action: () => {
            setCurrentPage(page.id)
            onClose()
          },
        })
      })

      return items
    }

    // Search pages
    const matchingPages = pages.filter((page) => page.title.toLowerCase().includes(query.toLowerCase()))

    matchingPages.forEach((page) => {
      items.push({
        type: "page",
        id: page.id,
        title: page.title,
        subtitle: page.isFavorite ? "Избранное" : undefined,
        icon: <span className="text-lg">{page.icon || "📄"}</span>,
        action: () => {
          setCurrentPage(page.id)
          onClose()
        },
      })
    })

    // Search databases
    const matchingDatabases = databases.filter((db) => db.name.toLowerCase().includes(query.toLowerCase()))

    matchingDatabases.forEach((db) => {
      items.push({
        type: "database",
        id: db.id,
        title: db.name,
        subtitle: `${db.rows.length} записей`,
        icon: <Database className="h-4 w-4" />,
        action: () => {
          // Find page with this database
          onClose()
        },
      })
    })

    // Search blocks
    if (query.length > 2) {
      Object.entries(blocks).forEach(([pageId, pageBlocks]) => {
        const page = pages.find((p) => p.id === pageId)
        pageBlocks.forEach((block) => {
          if (block.content.toLowerCase().includes(query.toLowerCase())) {
            items.push({
              type: "block",
              id: block.id,
              title: block.content.substring(0, 60) + (block.content.length > 60 ? "..." : ""),
              subtitle: `В "${page?.title || "Неизвестная страница"}"`,
              icon: <Hash className="h-4 w-4" />,
              action: () => {
                setCurrentPage(pageId)
                onClose()
              },
            })
          }
        })
      })
    }

    // Create page option if no exact match
    if (query && !matchingPages.some((p) => p.title.toLowerCase() === query.toLowerCase())) {
      items.push({
        type: "action",
        id: "create-page",
        title: `Создать "${query}"`,
        subtitle: "Новая страница",
        icon: <Plus className="h-4 w-4" />,
        action: () => {
          const newPage = addPage({
            title: query,
            icon: "📄",
            parentId: null,
            isExpanded: false,
            isFavorite: false,
          })
          setCurrentPage(newPage.id)
          onClose()
        },
      })
    }

    return items.slice(0, 15)
  }, [query, pages, blocks, databases, addPage, setCurrentPage, onClose])

  useEffect(() => {
    setSelectedIndex(0)
  }, [query])

  useEffect(() => {
    if (!isOpen) {
      setQuery("")
      return
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose()
      } else if (e.key === "ArrowDown") {
        e.preventDefault()
        setSelectedIndex((i) => Math.min(i + 1, results.length - 1))
      } else if (e.key === "ArrowUp") {
        e.preventDefault()
        setSelectedIndex((i) => Math.max(i - 1, 0))
      } else if (e.key === "Enter") {
        e.preventDefault()
        if (results[selectedIndex]?.action) {
          results[selectedIndex].action()
        }
      }
    }

    document.addEventListener("keydown", handleKeyDown)
    return () => document.removeEventListener("keydown", handleKeyDown)
  }, [isOpen, selectedIndex, results, onClose])

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-[10vh]">
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />

      <div className="relative w-full max-w-2xl bg-popover rounded-xl shadow-2xl border overflow-hidden animate-in fade-in-0 zoom-in-95 duration-200">
        <div className="flex items-center gap-3 px-4 py-3 border-b">
          <Search className="h-5 w-5 text-muted-foreground shrink-0" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Поиск страниц, блоков или введите команду..."
            className="flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground"
            autoFocus
          />
          <kbd className="text-xs bg-muted px-2 py-1 rounded font-mono">ESC</kbd>
        </div>

        <div className="max-h-[60vh] overflow-y-auto">
          {results.length > 0 ? (
            <div className="py-2">
              {query === "" && (
                <p className="px-4 py-1 text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Быстрые действия
                </p>
              )}
              {results.map((result, index) => (
                <button
                  key={`${result.type}-${result.id}`}
                  className={cn(
                    "w-full flex items-center gap-3 px-4 py-2.5 text-left transition-colors",
                    index === selectedIndex ? "bg-accent" : "hover:bg-accent/50",
                  )}
                  onClick={result.action}
                  onMouseEnter={() => setSelectedIndex(index)}
                >
                  <div className="flex h-8 w-8 items-center justify-center rounded bg-muted shrink-0">
                    {result.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{result.title}</p>
                    {result.subtitle && <p className="text-xs text-muted-foreground truncate">{result.subtitle}</p>}
                  </div>
                  {result.type === "page" && (
                    <ArrowRight className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100" />
                  )}
                </button>
              ))}
            </div>
          ) : query ? (
            <div className="py-12 text-center">
              <FileText className="h-10 w-10 mx-auto mb-3 text-muted-foreground/50" />
              <p className="text-sm text-muted-foreground">Ничего не найдено для "{query}"</p>
              <button
                onClick={() => {
                  const newPage = addPage({
                    title: query,
                    icon: "📄",
                    parentId: null,
                    isExpanded: false,
                    isFavorite: false,
                  })
                  setCurrentPage(newPage.id)
                  onClose()
                }}
                className="mt-3 text-sm text-primary hover:underline"
              >
                Создать страницу "{query}"
              </button>
            </div>
          ) : null}
        </div>

        <div className="flex items-center gap-4 px-4 py-2 border-t bg-muted/30 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <kbd className="bg-muted px-1.5 py-0.5 rounded font-mono">↑↓</kbd> Навигация
          </span>
          <span className="flex items-center gap-1">
            <kbd className="bg-muted px-1.5 py-0.5 rounded font-mono">↵</kbd> Открыть
          </span>
          <span className="flex items-center gap-1">
            <kbd className="bg-muted px-1.5 py-0.5 rounded font-mono">esc</kbd> Закрыть
          </span>
        </div>
      </div>
    </div>
  )
}
