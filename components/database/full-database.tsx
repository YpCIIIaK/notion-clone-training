"use client"

import { useState } from "react"
import { useDatabaseStore } from "@/lib/database-store"
import { cn } from "@/lib/utils"
import {
  Table,
  LayoutGrid,
  List,
  Calendar,
  Kanban,
  Plus,
  Filter,
  ArrowUpDown,
  Search,
  SlidersHorizontal,
} from "lucide-react"
import { FullTableView } from "./full-table-view"
import { FullBoardView } from "./full-board-view"
import { FullListView } from "./full-list-view"
import { FullCalendarView } from "./full-calendar-view"
import { FullGalleryView } from "./full-gallery-view"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu"

const VIEW_ICONS = {
  table: Table,
  board: Kanban,
  list: List,
  calendar: Calendar,
  gallery: LayoutGrid,
}

interface FullDatabaseProps {
  databaseId?: string
}

export function FullDatabase({ databaseId }: FullDatabaseProps) {
  const { databases, activeDatabase, activeView, setActiveView, updateDatabase } = useDatabaseStore()
  const [searchQuery, setSearchQuery] = useState("")
  const [isEditingName, setIsEditingName] = useState(false)

  const db = databases.find((d) => d.id === (databaseId || activeDatabase))
  if (!db) return null

  const currentView = db.views.find((v) => v.id === activeView) || db.views[0]

  const addNewView = (type: "table" | "board" | "list" | "calendar" | "gallery") => {
    const viewNames = {
      table: "Таблица",
      board: "Доска",
      list: "Список",
      calendar: "Календарь",
      gallery: "Галерея",
    }
    const newView = {
      id: Math.random().toString(36).substring(2, 15),
      name: `${viewNames[type]} ${db.views.filter((v) => v.type === type).length + 1}`,
      type,
      groupBy: type === "board" ? "status" : undefined,
    }
    updateDatabase(db.id, { views: [...db.views, newView] })
    setActiveView(newView.id)
  }

  return (
    <div className="border rounded-lg overflow-hidden bg-card">
      {/* Database header */}
      <div className="flex items-center justify-between px-4 py-3 border-b bg-muted/20">
        <div className="flex items-center gap-2">
          <span className="text-xl">{db.icon}</span>
          {isEditingName ? (
            <input
              autoFocus
              defaultValue={db.name}
              onBlur={(e) => {
                updateDatabase(db.id, { name: e.target.value })
                setIsEditingName(false)
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  updateDatabase(db.id, { name: e.currentTarget.value })
                  setIsEditingName(false)
                }
              }}
              className="font-semibold bg-transparent border-b border-primary outline-none"
            />
          ) : (
            <h2
              className="font-semibold cursor-pointer hover:bg-muted px-1 rounded"
              onClick={() => setIsEditingName(true)}
            >
              {db.name}
            </h2>
          )}
        </div>

        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Поиск..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-8 pr-3 py-1.5 text-sm border rounded-md bg-background w-48 focus:outline-none focus:ring-1 focus:ring-ring"
            />
          </div>

          <Button variant="outline" size="sm" className="gap-1 bg-transparent">
            <Filter className="h-4 w-4" />
            Фильтр
          </Button>

          <Button variant="outline" size="sm" className="gap-1 bg-transparent">
            <ArrowUpDown className="h-4 w-4" />
            Сортировка
          </Button>

          <Button variant="outline" size="sm" className="gap-1 bg-transparent">
            <SlidersHorizontal className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* View tabs */}
      <div className="flex items-center gap-1 px-3 py-2 border-b bg-muted/10 overflow-x-auto">
        {db.views.map((view) => {
          const Icon = VIEW_ICONS[view.type]
          return (
            <button
              key={view.id}
              onClick={() => setActiveView(view.id)}
              className={cn(
                "flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm whitespace-nowrap transition-colors",
                currentView?.id === view.id
                  ? "bg-background shadow-sm font-medium"
                  : "text-muted-foreground hover:text-foreground hover:bg-background/50",
              )}
            >
              <Icon className="h-4 w-4" />
              {view.name}
            </button>
          )
        })}

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="flex items-center gap-1 px-2 py-1.5 text-sm text-muted-foreground hover:text-foreground rounded-md hover:bg-background/50">
              <Plus className="h-4 w-4" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem onClick={() => addNewView("table")}>
              <Table className="mr-2 h-4 w-4" />
              Таблица
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => addNewView("board")}>
              <Kanban className="mr-2 h-4 w-4" />
              Доска
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => addNewView("list")}>
              <List className="mr-2 h-4 w-4" />
              Список
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => addNewView("calendar")}>
              <Calendar className="mr-2 h-4 w-4" />
              Календарь
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => addNewView("gallery")}>
              <LayoutGrid className="mr-2 h-4 w-4" />
              Галерея
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* View content */}
      <div className="min-h-[400px]">
        {currentView?.type === "table" && <FullTableView database={db} searchQuery={searchQuery} />}
        {currentView?.type === "board" && (
          <FullBoardView database={db} searchQuery={searchQuery} groupBy={currentView.groupBy || "status"} />
        )}
        {currentView?.type === "list" && <FullListView database={db} searchQuery={searchQuery} />}
        {currentView?.type === "calendar" && <FullCalendarView database={db} searchQuery={searchQuery} />}
        {currentView?.type === "gallery" && <FullGalleryView database={db} searchQuery={searchQuery} />}
      </div>
    </div>
  )
}
