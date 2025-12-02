"use client"

import { useState, useEffect } from "react"
import { useNotionStore } from "@/lib/store"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/button"

export function PageHistory() {
  const { currentPageId, setCurrentPage, pages } = useNotionStore()
  const [history, setHistory] = useState<string[]>([])
  const [historyIndex, setHistoryIndex] = useState(-1)

  useEffect(() => {
    if (currentPageId && (history.length === 0 || history[historyIndex] !== currentPageId)) {
      const newHistory = [...history.slice(0, historyIndex + 1), currentPageId]
      setHistory(newHistory)
      setHistoryIndex(newHistory.length - 1)
    }
  }, [currentPageId])

  const canGoBack = historyIndex > 0
  const canGoForward = historyIndex < history.length - 1

  const goBack = () => {
    if (canGoBack) {
      const newIndex = historyIndex - 1
      setHistoryIndex(newIndex)
      setCurrentPage(history[newIndex])
    }
  }

  const goForward = () => {
    if (canGoForward) {
      const newIndex = historyIndex + 1
      setHistoryIndex(newIndex)
      setCurrentPage(history[newIndex])
    }
  }

  return (
    <div className="flex items-center gap-1">
      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={goBack} disabled={!canGoBack}>
        <ChevronLeft className="h-4 w-4" />
      </Button>
      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={goForward} disabled={!canGoForward}>
        <ChevronRight className="h-4 w-4" />
      </Button>
    </div>
  )
}
