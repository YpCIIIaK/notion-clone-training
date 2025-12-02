"use client"

import type React from "react"
import { useState, useRef, useEffect } from "react"
import { useNotionStore } from "@/lib/store"
import type { Page } from "@/lib/types"
import { MessageSquare, Clock, Star, MoreHorizontal, Share2, ImageIcon, Trash2, Copy, Link } from "lucide-react"
import { Button } from "@/components/ui/button"
import { EmojiPicker } from "./emoji-picker"
import { Breadcrumbs } from "@/components/navigation/breadcrumbs"
import { PageHistory } from "@/components/navigation/page-history"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

interface EditorHeaderProps {
  page: Page
}

export function EditorHeader({ page }: EditorHeaderProps) {
  const { updatePage, toggleFavorite, deletePage, setCurrentPage, pages, addPage, blocks } = useNotionStore()
  const [isEditingTitle, setIsEditingTitle] = useState(false)
  const [title, setTitle] = useState(page.title)
  const [showEmojiPicker, setShowEmojiPicker] = useState(false)
  const [showCover, setShowCover] = useState(!!page.coverImage)
  const titleRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    setTitle(page.title)
    setShowCover(!!page.coverImage)
  }, [page.title, page.coverImage])

  useEffect(() => {
    if (isEditingTitle && titleRef.current) {
      titleRef.current.focus()
      titleRef.current.select()
    }
  }, [isEditingTitle])

  const handleTitleBlur = () => {
    setIsEditingTitle(false)
    if (title.trim() !== page.title) {
      updatePage(page.id, { title: title.trim() || "Без названия" })
    }
  }

  const handleTitleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleTitleBlur()
    }
  }

  const handleEmojiSelect = (emoji: string) => {
    updatePage(page.id, { icon: emoji })
    setShowEmojiPicker(false)
  }

  const coverOptions = [
    "linear-gradient(to right, #667eea 0%, #764ba2 100%)",
    "linear-gradient(to right, #f093fb 0%, #f5576c 100%)",
    "linear-gradient(to right, #4facfe 0%, #00f2fe 100%)",
    "linear-gradient(to right, #43e97b 0%, #38f9d7 100%)",
    "linear-gradient(to right, #fa709a 0%, #fee140 100%)",
    "linear-gradient(to right, #a8edea 0%, #fed6e3 100%)",
  ]

  const handleAddCover = () => {
    const randomCover = coverOptions[Math.floor(Math.random() * coverOptions.length)]
    updatePage(page.id, { coverImage: randomCover })
    setShowCover(true)
  }

  const handleDeletePage = () => {
    const remainingPages = pages.filter((p) => p.id !== page.id)
    deletePage(page.id)
    if (remainingPages.length > 0) {
      setCurrentPage(remainingPages[0].id)
    }
  }

  const handleDuplicatePage = () => {
    const newPage = addPage({
      title: `${page.title} (копия)`,
      icon: page.icon,
      coverImage: page.coverImage,
      parentId: page.parentId,
      isExpanded: false,
      isFavorite: false,
    })
    setCurrentPage(newPage.id)
  }

  return (
    <div className="border-b border-border">
      {/* Top navigation bar */}
      <div className="flex items-center justify-between px-4 py-2">
        <div className="flex items-center gap-2">
          <PageHistory />
          <Breadcrumbs />
        </div>

        <div className="flex items-center gap-1">
          <Button variant="ghost" size="sm" className="h-7 text-xs gap-1">
            <Share2 className="h-3.5 w-3.5" />
            Поделиться
          </Button>
          <Button variant="ghost" size="icon" className="h-7 w-7">
            <MessageSquare className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" className="h-7 w-7">
            <Clock className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => toggleFavorite(page.id)}>
            {page.isFavorite ? (
              <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
            ) : (
              <Star className="h-4 w-4" />
            )}
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-7 w-7">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuItem onClick={handleAddCover}>
                <ImageIcon className="mr-2 h-4 w-4" />
                Добавить обложку
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleDuplicatePage}>
                <Copy className="mr-2 h-4 w-4" />
                Дублировать
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Link className="mr-2 h-4 w-4" />
                Копировать ссылку
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleDeletePage} className="text-destructive focus:text-destructive">
                <Trash2 className="mr-2 h-4 w-4" />
                Удалить страницу
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Cover image */}
      {showCover && page.coverImage && (
        <div
          className="h-[180px] w-full relative group"
          style={{
            background: page.coverImage.startsWith("linear") ? page.coverImage : `url(${page.coverImage}) center/cover`,
          }}
        >
          <div className="absolute bottom-2 right-2 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              onClick={() => {
                const randomCover = coverOptions[Math.floor(Math.random() * coverOptions.length)]
                updatePage(page.id, { coverImage: randomCover })
              }}
              className="px-2 py-1 text-xs bg-black/50 text-white rounded hover:bg-black/70"
            >
              Изменить
            </button>
            <button
              onClick={() => {
                updatePage(page.id, { coverImage: undefined })
                setShowCover(false)
              }}
              className="px-2 py-1 text-xs bg-black/50 text-white rounded hover:bg-black/70"
            >
              Удалить
            </button>
          </div>
        </div>
      )}

      {/* Page title area */}
      <div className="px-16 pb-4">
        <div className="max-w-3xl mx-auto">
          <div className="flex items-start gap-4 group relative">
            <button
              onClick={() => setShowEmojiPicker(true)}
              className="text-6xl hover:bg-sidebar-hover rounded p-1 transition-colors mt-6"
            >
              {page.icon || "📄"}
            </button>

            {showEmojiPicker && <EmojiPicker onSelect={handleEmojiSelect} onClose={() => setShowEmojiPicker(false)} />}

            {!showCover && (
              <button
                onClick={handleAddCover}
                className="absolute left-0 top-2 text-xs text-muted-foreground hover:text-foreground opacity-0 group-hover:opacity-100 transition-opacity"
              >
                Добавить обложку
              </button>
            )}
          </div>

          {isEditingTitle ? (
            <input
              ref={titleRef}
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onBlur={handleTitleBlur}
              onKeyDown={handleTitleKeyDown}
              className="w-full text-4xl font-bold bg-transparent border-none outline-none mt-2 placeholder:text-muted-foreground"
              placeholder="Без названия"
            />
          ) : (
            <h1
              onClick={() => setIsEditingTitle(true)}
              className="text-4xl font-bold mt-2 cursor-text hover:bg-sidebar-hover/50 -ml-1 px-1 rounded"
            >
              {page.title || "Без названия"}
            </h1>
          )}
        </div>
      </div>
    </div>
  )
}
