"use client"

import { useState } from "react"
import { Search, Clock, Settings, Sparkles, Inbox } from "lucide-react"
import { QuickFind } from "@/components/navigation/quick-find"

export function SidebarSearch() {
  const [showQuickFind, setShowQuickFind] = useState(false)

  return (
    <>
      <div className="px-2 py-2 space-y-0.5">
        <button
          onClick={() => setShowQuickFind(true)}
          className="flex w-full items-center gap-2 rounded px-2 py-1 text-sm text-muted-foreground hover:bg-sidebar-hover"
        >
          <Search className="h-4 w-4" />
          <span>Search</span>
          <kbd className="ml-auto text-xs bg-muted px-1.5 py-0.5 rounded">⌘K</kbd>
        </button>
        <button className="flex w-full items-center gap-2 rounded px-2 py-1 text-sm text-muted-foreground hover:bg-sidebar-hover">
          <Sparkles className="h-4 w-4" />
          <span>Notion AI</span>
        </button>
        <button className="flex w-full items-center gap-2 rounded px-2 py-1 text-sm text-muted-foreground hover:bg-sidebar-hover">
          <Clock className="h-4 w-4" />
          <span>Recents</span>
        </button>
        <button className="flex w-full items-center gap-2 rounded px-2 py-1 text-sm text-muted-foreground hover:bg-sidebar-hover">
          <Inbox className="h-4 w-4" />
          <span>Inbox</span>
        </button>
        <button className="flex w-full items-center gap-2 rounded px-2 py-1 text-sm text-muted-foreground hover:bg-sidebar-hover">
          <Settings className="h-4 w-4" />
          <span>Settings</span>
        </button>
      </div>

      <QuickFind isOpen={showQuickFind} onClose={() => setShowQuickFind(false)} />
    </>
  )
}
