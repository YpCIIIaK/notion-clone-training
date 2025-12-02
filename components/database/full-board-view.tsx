"use client"

import { useDatabaseStore, type Database } from "@/lib/database-store"
import { Plus, MoreHorizontal } from "lucide-react"

interface FullBoardViewProps {
  database: Database
  searchQuery: string
  groupBy: string
}

export function FullBoardView({ database, searchQuery, groupBy }: FullBoardViewProps) {
  const { addRow, updateRow, deleteRow } = useDatabaseStore()

  const groupColumn = database.columns.find((c) => c.id === groupBy)
  if (!groupColumn?.options) {
    return <div className="p-4 text-muted-foreground">Select a column to group by</div>
  }

  const filteredRows = database.rows.filter((row) => {
    if (!searchQuery) return true
    return Object.values(row.cells).some((cell) => String(cell).toLowerCase().includes(searchQuery.toLowerCase()))
  })

  const groups = groupColumn.options.map((option) => ({
    ...option,
    rows: filteredRows.filter((row) => row.cells[groupBy] === option.id),
  }))

  const handleDrop = (rowId: string, newStatus: string) => {
    updateRow(database.id, rowId, { [groupBy]: newStatus })
  }

  return (
    <div className="flex gap-4 p-4 overflow-x-auto min-h-[400px]">
      {groups.map((group) => (
        <div
          key={group.id}
          className="flex-shrink-0 w-72"
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            const rowId = e.dataTransfer.getData("rowId")
            if (rowId) handleDrop(rowId, group.id)
          }}
        >
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <span className={`px-2 py-0.5 rounded text-xs font-medium ${group.color}`}>{group.name}</span>
              <span className="text-xs text-muted-foreground">{group.rows.length}</span>
            </div>
            <button className="p-1 rounded hover:bg-muted">
              <MoreHorizontal className="h-4 w-4 text-muted-foreground" />
            </button>
          </div>

          <div className="space-y-2">
            {group.rows.map((row) => (
              <div
                key={row.id}
                draggable
                onDragStart={(e) => e.dataTransfer.setData("rowId", row.id)}
                className="bg-background border rounded-lg p-3 shadow-sm hover:shadow-md transition-shadow cursor-grab active:cursor-grabbing group"
              >
                <div className="flex items-start justify-between">
                  <p className="text-sm font-medium">{(row.cells.title as string) || "Untitled"}</p>
                  <button className="p-0.5 rounded hover:bg-muted opacity-0 group-hover:opacity-100">
                    <MoreHorizontal className="h-4 w-4 text-muted-foreground" />
                  </button>
                </div>

                {/* Show other properties */}
                <div className="mt-2 flex flex-wrap gap-1">
                  {database.columns
                    .filter((c) => c.id !== "title" && c.id !== groupBy && row.cells[c.id])
                    .slice(0, 2)
                    .map((col) => {
                      if (col.type === "select" && col.options) {
                        const option = col.options.find((o) => o.id === row.cells[col.id])
                        if (option) {
                          return (
                            <span key={col.id} className={`text-xs px-1.5 py-0.5 rounded ${option.color}`}>
                              {option.name}
                            </span>
                          )
                        }
                      }
                      if (col.type === "person") {
                        return (
                          <div key={col.id} className="flex items-center gap-1">
                            <div className="h-5 w-5 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-[8px] text-white">
                              {String(row.cells[col.id])[0]}
                            </div>
                          </div>
                        )
                      }
                      if (col.type === "date") {
                        return (
                          <span key={col.id} className="text-xs text-muted-foreground">
                            {row.cells[col.id] as string}
                          </span>
                        )
                      }
                      return null
                    })}
                </div>
              </div>
            ))}

            <button
              onClick={() => {
                const newRow = addRow(database.id)
                updateRow(database.id, newRow.id, { [groupBy]: group.id })
              }}
              className="flex items-center gap-2 w-full px-2 py-1.5 text-sm text-muted-foreground hover:bg-muted rounded"
            >
              <Plus className="h-4 w-4" />
              Add card
            </button>
          </div>
        </div>
      ))}
    </div>
  )
}
