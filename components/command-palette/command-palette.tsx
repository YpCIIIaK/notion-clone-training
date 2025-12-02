"use client"

import { useState, useEffect, useCallback } from "react"
import { useNotionStore } from "@/lib/store"
import { cn } from "@/lib/utils"
import { Search, Plus, Clock, Star } from "lucide-react"

export function CommandPalette() {
  const [isOpen, setIsOpen] = useState(false)
  const [query, setQuery] = useState("")
  const [selectedIndex, setSelectedIndex] = useState(0)
  const { pages, setCurrentPage, addPage } = useNotionStore()

  const filteredPages = pages.filter((page) => page.title.toLowerCase().includes(query.toLowerCase()))

  const handleOpen = useCallback(() => {
    setIsOpen(true)
    setQuery("")
    setSelectedIndex(0)
  }, [])

  const handleClose = useCallback(() => {
    setIsOpen(false)
  }, [])

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault()
        if (isOpen) {
          handleClose()
        } else {
          handleOpen()
        }
      }
    }

    document.addEventListener("keydown", handleKeyDown)
    return () => document.removeEventListener("keydown", handleKeyDown)
  }, [isOpen, handleOpen, handleClose])

  useEffect(() => {
    if (!isOpen) return

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        handleClose()
      } else if (e.key === "ArrowDown") {
        e.preventDefault()
        setSelectedIndex((i) => Math.min(i + 1, filteredPages.length))
      } else if (e.key === "ArrowUp") {
        e.preventDefault()
        setSelectedIndex((i) => Math.max(i - 1, 0))
      } else if (e.key === "Enter") {
        e.preventDefault()
        if (selectedIndex === 0 && query) {
          const newPage = addPage({
            title: query,
            icon: "📄",
            parentId: null,
            isExpanded: false,
            isFavorite: false,
          })
          setCurrentPage(newPage.id)
          handleClose()
        } else if (filteredPages[selectedIndex - 1]) {
          setCurrentPage(filteredPages[selectedIndex - 1].id)
          handleClose()
        }
      }
    }

    document.addEventListener("keydown", handleKeyDown)
    return () => document.removeEventListener("keydown", handleKeyDown)
  }, [isOpen, selectedIndex, filteredPages, query, addPage, setCurrentPage, handleClose])

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-[15vh]">
      <div className="fixed inset-0 bg-black/50" onClick={handleClose} />

      <div className="relative w-full max-w-xl bg-popover rounded-xl shadow-2xl border overflow-hidden">
        <div className="flex items-center gap-3 px-4 py-3 border-b">
          <Search className="h-5 w-5 text-muted-foreground shrink-0" />
          <input
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setSelectedIndex(0)
            }}
            placeholder="Search pages or create new..."
            className="flex-1 bg-transparent text-lg outline-none placeholder:text-muted-foreground"
            autoFocus
          />
          <kbd className="text-xs bg-muted px-2 py-1 rounded">ESC</kbd>
        </div>

        <div className="max-h-80 overflow-y-auto py-2">
          {query && (
            <button
              className={cn(
                "w-full flex items-center gap-3 px-4 py-2 text-left",
                selectedIndex === 0 && "bg-sidebar-active",
              )}
              onClick={() => {
                const newPage = addPage({
                  title: query,
                  icon: "📄",
                  parentId: null,
                  isExpanded: false,
                  isFavorite: false,
                })
                setCurrentPage(newPage.id)
                handleClose()
              }}
            >
              <Plus className="h-5 w-5 text-muted-foreground" />
              <span>Create "{query}"</span>
            </button>
          )}

          {filteredPages.length > 0 && (
            <div className="px-3 py-2">
              <p className="text-xs font-medium text-muted-foreground mb-1">Pages</p>
            </div>
          )}

          {filteredPages.map((page, index) => (
            <button
              key={page.id}
              className={cn(
                "w-full flex items-center gap-3 px-4 py-2 text-left",
                selectedIndex === index + 1 && "bg-sidebar-active",
              )}
              onClick={() => {
                setCurrentPage(page.id)
                handleClose()
              }}
            >
              <span className="text-lg">{page.icon || "📄"}</span>
              <span className="flex-1 truncate">{page.title}</span>
              {page.isFavorite && <Star className="h-4 w-4 text-yellow-400 fill-yellow-400" />}
            </button>
          ))}

          {filteredPages.length === 0 && !query && (
            <div className="px-4 py-8 text-center text-muted-foreground">
              <Clock className="h-8 w-8 mx-auto mb-2 opacity-50" />
              <p>No recent pages</p>
              <p className="text-sm">Start typing to search or create a page</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
