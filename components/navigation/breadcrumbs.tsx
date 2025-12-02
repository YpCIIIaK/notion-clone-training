"use client"

import { useNotionStore } from "@/lib/store"
import { ChevronRight, Home } from "lucide-react"
import { cn } from "@/lib/utils"

export function Breadcrumbs() {
  const { pages, currentPageId, setCurrentPage } = useNotionStore()

  if (!currentPageId) return null

  const currentPage = pages.find((p) => p.id === currentPageId)
  if (!currentPage) return null

  // Build breadcrumb trail
  const trail: typeof pages = []
  let page = currentPage
  while (page) {
    trail.unshift(page)
    page = pages.find((p) => p.id === page?.parentId) as typeof page
  }

  return (
    <nav className="flex items-center gap-1 text-sm text-muted-foreground">
      <button onClick={() => setCurrentPage(null)} className="p-1 rounded hover:bg-sidebar-hover">
        <Home className="h-4 w-4" />
      </button>

      {trail.map((item, index) => (
        <div key={item.id} className="flex items-center gap-1">
          <ChevronRight className="h-3 w-3" />
          <button
            onClick={() => setCurrentPage(item.id)}
            className={cn(
              "px-1 py-0.5 rounded hover:bg-sidebar-hover flex items-center gap-1",
              index === trail.length - 1 && "text-foreground",
            )}
          >
            <span>{item.icon || "📄"}</span>
            <span className="max-w-[150px] truncate">{item.title}</span>
          </button>
        </div>
      ))}
    </nav>
  )
}
