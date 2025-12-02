"use client"

import { useState } from "react"
import { cn } from "@/lib/utils"
import { Table, LayoutGrid, List, Calendar, Kanban } from "lucide-react"
import { TableView } from "./table-view"
import { BoardView } from "./board-view"
import { ListView } from "./list-view"
import type { ViewType } from "@/lib/types"

const VIEWS = [
  { type: "table" as ViewType, label: "Table", icon: Table },
  { type: "board" as ViewType, label: "Board", icon: Kanban },
  { type: "list" as ViewType, label: "List", icon: List },
  { type: "calendar" as ViewType, label: "Calendar", icon: Calendar },
  { type: "gallery" as ViewType, label: "Gallery", icon: LayoutGrid },
]

interface DatabaseViewProps {
  databaseId?: string
}

export function DatabaseView({ databaseId }: DatabaseViewProps) {
  const [currentView, setCurrentView] = useState<ViewType>("table")

  return (
    <div className="border rounded-lg overflow-hidden bg-card">
      <div className="flex items-center gap-1 px-3 py-2 border-b bg-muted/30">
        {VIEWS.map((view) => (
          <button
            key={view.type}
            onClick={() => setCurrentView(view.type)}
            className={cn(
              "flex items-center gap-1.5 px-2.5 py-1.5 rounded text-sm",
              currentView === view.type
                ? "bg-background shadow-sm"
                : "text-muted-foreground hover:text-foreground hover:bg-background/50",
            )}
          >
            <view.icon className="h-4 w-4" />
            {view.label}
          </button>
        ))}
      </div>

      <div className="min-h-[300px]">
        {currentView === "table" && <TableView />}
        {currentView === "board" && <BoardView />}
        {currentView === "list" && <ListView />}
      </div>
    </div>
  )
}
