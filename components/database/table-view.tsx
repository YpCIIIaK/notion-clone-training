"use client"

import { useState } from "react"
import { Plus, MoreHorizontal, ChevronDown } from "lucide-react"

const SAMPLE_DATA = [
  { id: "1", title: "Project Alpha", status: "In Progress", priority: "High", assignee: "John" },
  { id: "2", title: "Marketing Campaign", status: "Done", priority: "Medium", assignee: "Sarah" },
  { id: "3", title: "Bug Fixes", status: "Todo", priority: "Low", assignee: "Mike" },
  { id: "4", title: "Documentation", status: "In Progress", priority: "Medium", assignee: "Emma" },
]

const STATUS_COLORS: Record<string, string> = {
  Todo: "bg-gray-100 text-gray-700",
  "In Progress": "bg-blue-100 text-blue-700",
  Done: "bg-green-100 text-green-700",
}

const PRIORITY_COLORS: Record<string, string> = {
  Low: "bg-gray-100 text-gray-600",
  Medium: "bg-yellow-100 text-yellow-700",
  High: "bg-red-100 text-red-700",
}

export function TableView() {
  const [data, setData] = useState(SAMPLE_DATA)

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b bg-muted/30">
            <th className="text-left px-4 py-2 text-sm font-medium text-muted-foreground w-[300px]">
              <div className="flex items-center gap-1">
                Title
                <ChevronDown className="h-3 w-3" />
              </div>
            </th>
            <th className="text-left px-4 py-2 text-sm font-medium text-muted-foreground">Status</th>
            <th className="text-left px-4 py-2 text-sm font-medium text-muted-foreground">Priority</th>
            <th className="text-left px-4 py-2 text-sm font-medium text-muted-foreground">Assignee</th>
            <th className="w-10" />
          </tr>
        </thead>
        <tbody>
          {data.map((row) => (
            <tr key={row.id} className="border-b hover:bg-muted/20 group">
              <td className="px-4 py-2">
                <span className="text-sm">{row.title}</span>
              </td>
              <td className="px-4 py-2">
                <span className={`inline-flex px-2 py-0.5 rounded text-xs font-medium ${STATUS_COLORS[row.status]}`}>
                  {row.status}
                </span>
              </td>
              <td className="px-4 py-2">
                <span
                  className={`inline-flex px-2 py-0.5 rounded text-xs font-medium ${PRIORITY_COLORS[row.priority]}`}
                >
                  {row.priority}
                </span>
              </td>
              <td className="px-4 py-2">
                <div className="flex items-center gap-2">
                  <div className="h-6 w-6 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-[10px] text-white font-medium">
                    {row.assignee[0]}
                  </div>
                  <span className="text-sm">{row.assignee}</span>
                </div>
              </td>
              <td className="px-2">
                <button className="p-1 rounded hover:bg-muted opacity-0 group-hover:opacity-100">
                  <MoreHorizontal className="h-4 w-4 text-muted-foreground" />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <button className="flex items-center gap-2 w-full px-4 py-2 text-sm text-muted-foreground hover:bg-muted/20">
        <Plus className="h-4 w-4" />
        New row
      </button>
    </div>
  )
}
