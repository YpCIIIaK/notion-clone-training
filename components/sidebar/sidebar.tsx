"use client"

import { useState } from "react"
import { useNotionStore } from "@/lib/store"
import { cn } from "@/lib/utils"
import { SidebarHeader } from "./sidebar-header"
import { SidebarSearch } from "./sidebar-search"
import { SidebarPages } from "./sidebar-pages"
import { SidebarFavorites } from "./sidebar-favorites"
import { ChevronLeft, ChevronRight, Plus, Settings, Trash2 } from "lucide-react"

export function Sidebar() {
  const { sidebarCollapsed, toggleSidebar, addPage, setCurrentPage } = useNotionStore()
  const [isHovered, setIsHovered] = useState(false)

  const handleNewPage = () => {
    const newPage = addPage({
      title: "Без названия",
      icon: "📄",
      parentId: null,
      isExpanded: false,
      isFavorite: false,
    })
    setCurrentPage(newPage.id)
  }

  return (
    <>
      <aside
        className={cn(
          "relative flex flex-col h-full bg-sidebar-bg border-r border-border transition-all duration-300 ease-in-out",
          sidebarCollapsed ? "w-0 overflow-hidden" : "w-60",
        )}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <SidebarHeader />
        <SidebarSearch />

        <div className="flex-1 overflow-y-auto px-2 py-2">
          <SidebarFavorites />
          <SidebarPages />
        </div>

        <div className="border-t border-border p-2 space-y-0.5">
          <button
            onClick={handleNewPage}
            className="flex items-center gap-2 w-full px-2 py-1.5 text-sm text-muted-foreground hover:text-foreground hover:bg-sidebar-hover rounded transition-colors"
          >
            <Plus className="h-4 w-4" />
            Новая страница
          </button>
          <button className="flex items-center gap-2 w-full px-2 py-1.5 text-sm text-muted-foreground hover:text-foreground hover:bg-sidebar-hover rounded transition-colors">
            <Settings className="h-4 w-4" />
            Настройки
          </button>
          <button className="flex items-center gap-2 w-full px-2 py-1.5 text-sm text-muted-foreground hover:text-foreground hover:bg-sidebar-hover rounded transition-colors">
            <Trash2 className="h-4 w-4" />
            Корзина
          </button>
        </div>

        <button
          onClick={toggleSidebar}
          className={cn(
            "absolute -right-3 top-6 z-50 flex h-6 w-6 items-center justify-center rounded-full border bg-background shadow-sm transition-opacity",
            isHovered || sidebarCollapsed ? "opacity-100" : "opacity-0",
          )}
        >
          {sidebarCollapsed ? <ChevronRight className="h-3 w-3" /> : <ChevronLeft className="h-3 w-3" />}
        </button>
      </aside>

      {sidebarCollapsed && (
        <button
          onClick={toggleSidebar}
          className="fixed left-2 top-3 z-50 flex h-8 w-8 items-center justify-center rounded hover:bg-sidebar-hover"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      )}
    </>
  )
}
