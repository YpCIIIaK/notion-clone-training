"use client"

import { useState } from "react"
import { useNotionStore } from "@/lib/store"
import type { Block } from "@/lib/types"
import { ChevronRight } from "lucide-react"
import { cn } from "@/lib/utils"

interface ToggleBlockProps {
  block: Block
  pageId: string
}

export function ToggleBlock({ block, pageId }: ToggleBlockProps) {
  const { updateBlock } = useNotionStore()
  const [isOpen, setIsOpen] = useState((block.properties?.isOpen as boolean) || false)
  const [content, setContent] = useState(block.content)
  const [childContent, setChildContent] = useState((block.properties?.childContent as string) || "")

  const handleToggle = () => {
    const newState = !isOpen
    setIsOpen(newState)
    updateBlock(pageId, block.id, { properties: { ...block.properties, isOpen: newState } })
  }

  return (
    <div>
      <div className="flex items-start gap-1">
        <button onClick={handleToggle} className="p-0.5 mt-1 rounded hover:bg-sidebar-hover">
          <ChevronRight className={cn("h-4 w-4 transition-transform", isOpen && "rotate-90")} />
        </button>

        <div
          contentEditable
          suppressContentEditableWarning
          onBlur={(e) => {
            const newContent = e.currentTarget.textContent || ""
            if (newContent !== block.content) {
              updateBlock(pageId, block.id, { content: newContent })
            }
          }}
          className="flex-1 outline-none"
          data-placeholder="Toggle heading"
        >
          {content}
        </div>
      </div>

      {isOpen && (
        <div className="ml-6 mt-1 pl-4 border-l-2 border-muted">
          <div
            contentEditable
            suppressContentEditableWarning
            onBlur={(e) => {
              const newContent = e.currentTarget.textContent || ""
              updateBlock(pageId, block.id, {
                properties: { ...block.properties, childContent: newContent },
              })
            }}
            className="outline-none text-muted-foreground"
            data-placeholder="Empty toggle. Click to add content."
          >
            {childContent}
          </div>
        </div>
      )}
    </div>
  )
}
