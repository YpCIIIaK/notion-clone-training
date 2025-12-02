"use client"

import { useDatabaseStore, type Database } from "@/lib/database-store"
import { Circle, CheckCircle2, Plus, ChevronRight, MoreHorizontal, Trash2 } from "lucide-react"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"

interface FullListViewProps {
  database: Database
  searchQuery: string
}

export function FullListView({ database, searchQuery }: FullListViewProps) {
  const { addRow, updateRow, deleteRow } = useDatabaseStore()

  const filteredRows = database.rows.filter((row) => {
    if (!searchQuery) return true
    return Object.values(row.cells).some((cell) => String(cell).toLowerCase().includes(searchQuery.toLowerCase()))
  })

  const statusColumn = database.columns.find((c) => c.type === "status")

  return (
    <div className="divide-y">
      {filteredRows.map((row) => {
        const isDone = statusColumn?.options?.find((o) => o.id === row.cells[statusColumn.id])?.name === "Done"

        return (
          <div key={row.id} className="flex items-center gap-3 px-4 py-3 hover:bg-muted/20 group cursor-pointer">
            <button
              onClick={() => {
                if (statusColumn) {
                  const doneOption = statusColumn.options?.find((o) => o.name === "Done")
                  const todoOption = statusColumn.options?.find((o) => o.name === "To Do")
                  updateRow(database.id, row.id, {
                    [statusColumn.id]: isDone ? todoOption?.id : doneOption?.id,
                  })
                }
              }}
              className="shrink-0"
            >
              {isDone ? (
                <CheckCircle2 className="h-5 w-5 text-green-500" />
              ) : (
                <Circle className="h-5 w-5 text-muted-foreground hover:text-foreground" />
              )}
            </button>

            <div className="flex-1 min-w-0">
              <p className={`text-sm ${isDone ? "line-through text-muted-foreground" : ""}`}>
                {(row.cells.title as string) || "Untitled"}
              </p>
            </div>

            {/* Additional properties */}
            <div className="flex items-center gap-2">
              {database.columns
                .filter((c) => c.id !== "title" && c.id !== statusColumn?.id && row.cells[c.id])
                .slice(0, 3)
                .map((col) => {
                  if ((col.type === "select" || col.type === "status") && col.options) {
                    const option = col.options.find((o) => o.id === row.cells[col.id])
                    if (option) {
                      return (
                        <span key={col.id} className={`text-xs px-1.5 py-0.5 rounded ${option.color}`}>
                          {option.name}
                        </span>
                      )
                    }
                  }
                  if (col.type === "person" && row.cells[col.id]) {
                    return (
                      <div
                        key={col.id}
                        className="h-6 w-6 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-[10px] text-white font-medium"
                      >
                        {String(row.cells[col.id])[0]}
                      </div>
                    )
                  }
                  if (col.type === "date" && row.cells[col.id]) {
                    return (
                      <span key={col.id} className="text-xs text-muted-foreground">
                        {row.cells[col.id] as string}
                      </span>
                    )
                  }
                  return null
                })}
            </div>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="p-1 rounded hover:bg-muted opacity-0 group-hover:opacity-100">
                  <MoreHorizontal className="h-4 w-4 text-muted-foreground" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => deleteRow(database.id, row.id)} className="text-destructive">
                  <Trash2 className="mr-2 h-4 w-4" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <ChevronRight className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100" />
          </div>
        )
      })}

      <button
        onClick={() => addRow(database.id)}
        className="flex items-center gap-3 w-full px-4 py-3 text-sm text-muted-foreground hover:bg-muted/20"
      >
        <Plus className="h-5 w-5" />
        Add item
      </button>
    </div>
  )
}
