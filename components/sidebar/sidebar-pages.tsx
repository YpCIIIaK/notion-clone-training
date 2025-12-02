"use client"

import { useNotionStore } from "@/lib/store"
import { PageItem } from "./page-item"
import { Plus } from "lucide-react"

export function SidebarPages() {
  const { pages, addPage, setCurrentPage } = useNotionStore()
  const rootPages = pages.filter((p) => !p.parentId)

  const handleAddPage = () => {
    const newPage = addPage({
      title: "Untitled",
      icon: "📄",
      parentId: null,
      isExpanded: false,
      isFavorite: false,
    })
    setCurrentPage(newPage.id)
  }

  return (
    <div>
      <div className="flex items-center justify-between px-2 py-1">
        <span className="text-xs font-medium text-muted-foreground">Private</span>
        <button onClick={handleAddPage} className="p-0.5 rounded hover:bg-sidebar-hover">
          <Plus className="h-3.5 w-3.5 text-muted-foreground" />
        </button>
      </div>
      <div className="space-y-0.5">
        {rootPages.map((page) => (
          <PageItem key={page.id} page={page} level={0} />
        ))}
      </div>

      <button
        onClick={handleAddPage}
        className="flex w-full items-center gap-2 px-2 py-1.5 mt-1 text-sm text-muted-foreground hover:bg-sidebar-hover rounded"
      >
        <Plus className="h-4 w-4" />
        <span>Add a page</span>
      </button>
    </div>
  )
}
