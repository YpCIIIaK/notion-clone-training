"use client"

import { useDatabaseStore, type Database } from "@/lib/database-store"
import { Plus, MoreHorizontal, Trash2, ImageIcon } from "lucide-react"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"

interface FullGalleryViewProps {
  database: Database
  searchQuery: string
}

export function FullGalleryView({ database, searchQuery }: FullGalleryViewProps) {
  const { addRow, deleteRow } = useDatabaseStore()

  const filteredRows = database.rows.filter((row) => {
    if (!searchQuery) return true
    return Object.values(row.cells).some((cell) => String(cell).toLowerCase().includes(searchQuery.toLowerCase()))
  })

  return (
    <div className="p-4">
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {filteredRows.map((row) => {
          const statusCol = database.columns.find((c) => c.type === "status")
          const status = statusCol?.options?.find((o) => o.id === row.cells[statusCol.id])
          const priorityCol = database.columns.find((c) => c.type === "select" && c.id === "priority")
          const priority = priorityCol?.options?.find((o) => o.id === row.cells[priorityCol?.id || ""])

          return (
            <div
              key={row.id}
              className="group border rounded-lg overflow-hidden bg-card hover:shadow-md transition-shadow"
            >
              {/* Cover Image Placeholder */}
              <div className="h-32 bg-gradient-to-br from-muted to-muted/50 flex items-center justify-center">
                <ImageIcon className="h-8 w-8 text-muted-foreground/30" />
              </div>

              {/* Content */}
              <div className="p-3">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-medium text-sm line-clamp-2">{(row.cells.title as string) || "Без названия"}</h3>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button className="p-1 rounded hover:bg-muted opacity-0 group-hover:opacity-100 shrink-0">
                        <MoreHorizontal className="h-4 w-4 text-muted-foreground" />
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => deleteRow(database.id, row.id)} className="text-destructive">
                        <Trash2 className="mr-2 h-4 w-4" />
                        Удалить
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>

                {/* Properties */}
                <div className="mt-2 flex flex-wrap gap-1">
                  {status && <span className={`text-xs px-1.5 py-0.5 rounded ${status.color}`}>{status.name}</span>}
                  {priority && (
                    <span className={`text-xs px-1.5 py-0.5 rounded ${priority.color}`}>{priority.name}</span>
                  )}
                </div>

                {/* Person */}
                {row.cells.assignee && (
                  <div className="mt-2 flex items-center gap-1.5">
                    <div className="h-5 w-5 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-[8px] text-white font-medium">
                      {String(row.cells.assignee)[0]}
                    </div>
                    <span className="text-xs text-muted-foreground">{row.cells.assignee as string}</span>
                  </div>
                )}
              </div>
            </div>
          )
        })}

        {/* Add New Card */}
        <button
          onClick={() => addRow(database.id)}
          className="h-48 border-2 border-dashed rounded-lg flex flex-col items-center justify-center gap-2 text-muted-foreground hover:border-primary hover:text-primary transition-colors"
        >
          <Plus className="h-6 w-6" />
          <span className="text-sm">Добавить</span>
        </button>
      </div>
    </div>
  )
}
