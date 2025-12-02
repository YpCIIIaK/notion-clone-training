"use client"

import { useNotionStore } from "@/lib/store"
import { PageItem } from "./page-item"
import { Star } from "lucide-react"

export function SidebarFavorites() {
  const { pages } = useNotionStore()
  const favorites = pages.filter((p) => p.isFavorite)

  if (favorites.length === 0) return null

  return (
    <div className="mb-4">
      <div className="flex items-center gap-1 px-2 py-1 text-xs font-medium text-muted-foreground">
        <Star className="h-3 w-3" />
        Favorites
      </div>
      <div className="space-y-0.5">
        {favorites.map((page) => (
          <PageItem key={page.id} page={page} level={0} />
        ))}
      </div>
    </div>
  )
}
