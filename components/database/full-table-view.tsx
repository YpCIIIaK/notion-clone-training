"use client"

import { useState } from "react"
import { useDatabaseStore, type Database, type DatabaseColumn } from "@/lib/database-store"
import { cn } from "@/lib/utils"
import { Plus, MoreHorizontal, ChevronDown, Trash2 } from "lucide-react"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"

interface FullTableViewProps {
  database: Database
  searchQuery: string
}

export function FullTableView({ database, searchQuery }: FullTableViewProps) {
  const { addRow, updateRow, deleteRow, addColumn } = useDatabaseStore()
  const [editingCell, setEditingCell] = useState<{ rowId: string; columnId: string } | null>(null)

  const filteredRows = database.rows.filter((row) => {
    if (!searchQuery) return true
    return Object.values(row.cells).some((cell) => String(cell).toLowerCase().includes(searchQuery.toLowerCase()))
  })

  const handleCellEdit = (rowId: string, columnId: string, value: unknown) => {
    updateRow(database.id, rowId, { [columnId]: value })
    setEditingCell(null)
  }

  const renderCell = (row: (typeof database.rows)[0], column: DatabaseColumn) => {
    const value = row.cells[column.id]
    const isEditing = editingCell?.rowId === row.id && editingCell?.columnId === column.id

    if (column.type === "status" || column.type === "select") {
      const option = column.options?.find((o) => o.id === value)
      return (
        <DropdownMenu>
          <DropdownMenuTrigger className="w-full text-left">
            {option ? (
              <span className={cn("inline-flex px-2 py-0.5 rounded text-xs font-medium", option.color)}>
                {option.name}
              </span>
            ) : (
              <span className="text-muted-foreground text-sm">Select...</span>
            )}
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            {column.options?.map((opt) => (
              <DropdownMenuItem key={opt.id} onClick={() => handleCellEdit(row.id, column.id, opt.id)}>
                <span className={cn("px-2 py-0.5 rounded text-xs", opt.color)}>{opt.name}</span>
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      )
    }

    if (column.type === "checkbox") {
      return (
        <input
          type="checkbox"
          checked={(value as boolean) || false}
          onChange={(e) => handleCellEdit(row.id, column.id, e.target.checked)}
          className="h-4 w-4 rounded border-muted-foreground/50"
        />
      )
    }

    if (column.type === "date") {
      return (
        <input
          type="date"
          value={(value as string) || ""}
          onChange={(e) => handleCellEdit(row.id, column.id, e.target.value)}
          className="text-sm bg-transparent border-none outline-none w-full"
        />
      )
    }

    if (column.type === "person") {
      return (
        <div className="flex items-center gap-2">
          {value && (
            <>
              <div className="h-6 w-6 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-[10px] text-white font-medium">
                {String(value)[0]}
              </div>
              <span className="text-sm">{value as string}</span>
            </>
          )}
        </div>
      )
    }

    // Default text/number
    if (isEditing) {
      return (
        <input
          autoFocus
          type={column.type === "number" ? "number" : "text"}
          defaultValue={(value as string) || ""}
          onBlur={(e) => handleCellEdit(row.id, column.id, e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              handleCellEdit(row.id, column.id, e.currentTarget.value)
            } else if (e.key === "Escape") {
              setEditingCell(null)
            }
          }}
          className="w-full text-sm bg-transparent border-none outline-none"
        />
      )
    }

    return (
      <span
        onClick={() => setEditingCell({ rowId: row.id, columnId: column.id })}
        className="text-sm cursor-text block min-h-[1.5em]"
      >
        {(value as string) || ""}
      </span>
    )
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b bg-muted/30">
            {database.columns.map((column) => (
              <th
                key={column.id}
                className="text-left px-4 py-2 text-sm font-medium text-muted-foreground"
                style={{ width: column.width || "auto", minWidth: 120 }}
              >
                <div className="flex items-center gap-1 group">
                  <span>{column.name}</span>
                  <ChevronDown className="h-3 w-3 opacity-0 group-hover:opacity-100" />
                </div>
              </th>
            ))}
            <th className="w-10">
              <button
                onClick={() => addColumn(database.id, { name: "New Column", type: "text" })}
                className="p-1 rounded hover:bg-muted"
              >
                <Plus className="h-4 w-4 text-muted-foreground" />
              </button>
            </th>
          </tr>
        </thead>
        <tbody>
          {filteredRows.map((row) => (
            <tr key={row.id} className="border-b hover:bg-muted/20 group">
              {database.columns.map((column) => (
                <td key={column.id} className="px-4 py-2">
                  {renderCell(row, column)}
                </td>
              ))}
              <td className="px-2">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button className="p-1 rounded hover:bg-muted opacity-0 group-hover:opacity-100">
                      <MoreHorizontal className="h-4 w-4 text-muted-foreground" />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => deleteRow(database.id, row.id)} className="text-destructive">
                      <Trash2 className="mr-2 h-4 w-4" />
                      Delete row
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <button
        onClick={() => addRow(database.id)}
        className="flex items-center gap-2 w-full px-4 py-2 text-sm text-muted-foreground hover:bg-muted/20"
      >
        <Plus className="h-4 w-4" />
        New row
      </button>
    </div>
  )
}
