"use client"

import { useState } from "react"
import { ChevronRight, Circle, CheckCircle2, Plus } from "lucide-react"

const ITEMS = [
  { id: "1", title: "Weekly team standup", completed: false, date: "Today" },
  { id: "2", title: "Review Q4 reports", completed: true, date: "Yesterday" },
  { id: "3", title: "Client presentation prep", completed: false, date: "Tomorrow" },
  { id: "4", title: "Update project roadmap", completed: false, date: "Next week" },
  { id: "5", title: "Send newsletter", completed: true, date: "Last week" },
]

export function ListView() {
  const [items, setItems] = useState(ITEMS)

  const toggleItem = (id: string) => {
    setItems(items.map((item) => (item.id === id ? { ...item, completed: !item.completed } : item)))
  }

  return (
    <div className="divide-y">
      {items.map((item) => (
        <div key={item.id} className="flex items-center gap-3 px-4 py-3 hover:bg-muted/20 group cursor-pointer">
          <button onClick={() => toggleItem(item.id)} className="shrink-0">
            {item.completed ? (
              <CheckCircle2 className="h-5 w-5 text-green-500" />
            ) : (
              <Circle className="h-5 w-5 text-muted-foreground" />
            )}
          </button>

          <div className="flex-1 min-w-0">
            <p className={`text-sm ${item.completed ? "line-through text-muted-foreground" : ""}`}>{item.title}</p>
          </div>

          <span className="text-xs text-muted-foreground">{item.date}</span>

          <ChevronRight className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100" />
        </div>
      ))}

      <button className="flex items-center gap-3 w-full px-4 py-3 text-sm text-muted-foreground hover:bg-muted/20">
        <Plus className="h-5 w-5" />
        Add item
      </button>
    </div>
  )
}
