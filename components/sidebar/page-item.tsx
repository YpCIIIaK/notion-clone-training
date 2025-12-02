"use client"

import type React from "react"

import { useState } from "react"
import { useNotionStore } from "@/lib/store"
import type { Page } from "@/lib/types"
import { cn } from "@/lib/utils"
import { ChevronRight, MoreHorizontal, Plus, Trash2, Star, StarOff, Copy, Link } from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

interface PageItemProps {
  page: Page
  level: number
}

export function PageItem({ page, level }: PageItemProps) {
  const { pages, currentPageId, setCurrentPage, togglePageExpanded, addPage, deletePage, toggleFavorite } =
    useNotionStore()
  const [isHovered, setIsHovered] = useState(false)

  const childPages = pages.filter((p) => p.parentId === page.id)
  const hasChildren = childPages.length > 0
  const isActive = currentPageId === page.id

  const handleAddSubpage = (e: React.MouseEvent) => {
    e.stopPropagation()
    const newPage = addPage({
      title: "Untitled",
      icon: "📄",
      parentId: page.id,
      isExpanded: false,
      isFavorite: false,
    })
    setCurrentPage(newPage.id)
  }

  return (
    <div>
      <div
        className={cn(
          "group flex items-center gap-1 rounded px-1 py-1 cursor-pointer",
          isActive ? "bg-sidebar-active" : "hover:bg-sidebar-hover",
        )}
        style={{ paddingLeft: `${level * 12 + 4}px` }}
        onClick={() => setCurrentPage(page.id)}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <button
          onClick={(e) => {
            e.stopPropagation()
            togglePageExpanded(page.id)
          }}
          className={cn(
            "flex h-5 w-5 items-center justify-center rounded hover:bg-sidebar-hover shrink-0",
            !hasChildren && "invisible",
          )}
        >
          <ChevronRight className={cn("h-3 w-3 transition-transform", page.isExpanded && "rotate-90")} />
        </button>

        <span className="text-base shrink-0">{page.icon || "📄"}</span>
        <span className="flex-1 truncate text-sm">{page.title}</span>

        {isHovered && (
          <div className="flex items-center gap-0.5" onClick={(e) => e.stopPropagation()}>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="flex h-5 w-5 items-center justify-center rounded hover:bg-sidebar-hover">
                  <MoreHorizontal className="h-3.5 w-3.5" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-56">
                <DropdownMenuItem onClick={() => toggleFavorite(page.id)}>
                  {page.isFavorite ? (
                    <>
                      <StarOff className="mr-2 h-4 w-4" />
                      Remove from Favorites
                    </>
                  ) : (
                    <>
                      <Star className="mr-2 h-4 w-4" />
                      Add to Favorites
                    </>
                  )}
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Copy className="mr-2 h-4 w-4" />
                  Duplicate
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Link className="mr-2 h-4 w-4" />
                  Copy link
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => deletePage(page.id)} className="text-destructive">
                  <Trash2 className="mr-2 h-4 w-4" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <button
              onClick={handleAddSubpage}
              className="flex h-5 w-5 items-center justify-center rounded hover:bg-sidebar-hover"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>

      {page.isExpanded && hasChildren && (
        <div>
          {childPages.map((child) => (
            <PageItem key={child.id} page={child} level={level + 1} />
          ))}
        </div>
      )}
    </div>
  )
}
