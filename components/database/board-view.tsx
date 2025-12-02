"use client"

import { useState } from "react"
import { Plus, MoreHorizontal } from "lucide-react"

const COLUMNS = [
  { id: "todo", title: "To Do", color: "bg-gray-400" },
  { id: "in-progress", title: "In Progress", color: "bg-blue-400" },
  { id: "done", title: "Done", color: "bg-green-400" },
]

const CARDS = [
  { id: "1", title: "Research competitors", column: "todo", priority: "Medium" },
  { id: "2", title: "Design new landing page", column: "in-progress", priority: "High" },
  { id: "3", title: "Write blog post", column: "todo", priority: "Low" },
  { id: "4", title: "Update documentation", column: "done", priority: "Medium" },
  { id: "5", title: "Fix authentication bug", column: "in-progress", priority: "High" },
]

export function BoardView() {
  const [cards, setCards] = useState(CARDS)

  return (
    <div className="flex gap-4 p-4 overflow-x-auto">
      {COLUMNS.map((column) => (
        <div key={column.id} className="flex-shrink-0 w-72">
          <div className="flex items-center gap-2 mb-3">
            <div className={`h-2 w-2 rounded-full ${column.color}`} />
            <h3 className="font-medium text-sm">{column.title}</h3>
            <span className="text-xs text-muted-foreground">{cards.filter((c) => c.column === column.id).length}</span>
          </div>

          <div className="space-y-2">
            {cards
              .filter((card) => card.column === column.id)
              .map((card) => (
                <div
                  key={card.id}
                  className="bg-background border rounded-lg p-3 shadow-sm hover:shadow-md transition-shadow cursor-pointer group"
                >
                  <div className="flex items-start justify-between">
                    <p className="text-sm">{card.title}</p>
                    <button className="p-0.5 rounded hover:bg-muted opacity-0 group-hover:opacity-100">
                      <MoreHorizontal className="h-4 w-4 text-muted-foreground" />
                    </button>
                  </div>
                  <div className="mt-2">
                    <span
                      className={`text-xs px-1.5 py-0.5 rounded ${
                        card.priority === "High"
                          ? "bg-red-100 text-red-700"
                          : card.priority === "Medium"
                            ? "bg-yellow-100 text-yellow-700"
                            : "bg-gray-100 text-gray-600"
                      }`}
                    >
                      {card.priority}
                    </span>
                  </div>
                </div>
              ))}

            <button className="flex items-center gap-2 w-full px-2 py-1.5 text-sm text-muted-foreground hover:bg-muted rounded">
              <Plus className="h-4 w-4" />
              Add card
            </button>
          </div>
        </div>
      ))}
    </div>
  )
}
