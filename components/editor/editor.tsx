"use client"

import { useNotionStore } from "@/lib/store"
import { EditorHeader } from "./editor-header"
import { BlockList } from "./block-list"
import { EmptyState } from "./empty-state"

export function Editor() {
  const { currentPageId, pages } = useNotionStore()
  const currentPage = pages.find((p) => p.id === currentPageId)

  if (!currentPage) {
    return <EmptyState />
  }

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden bg-editor-bg">
      <EditorHeader page={currentPage} />
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-3xl mx-auto px-16 py-8">
          <BlockList pageId={currentPage.id} />
        </div>
      </div>
    </div>
  )
}
