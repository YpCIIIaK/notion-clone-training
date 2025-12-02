"use client"

import { useRef } from "react"
import { useNotionStore } from "@/lib/store"
import { Block } from "./block"
import { Plus } from "lucide-react"

interface BlockListProps {
  pageId: string
}

export function BlockList({ pageId }: BlockListProps) {
  const { blocks, addBlock } = useNotionStore()
  const pageBlocks = blocks[pageId] || []
  const emptyInputRef = useRef<HTMLDivElement>(null)

  const handleAddBlock = (afterBlockId?: string) => {
    const newBlock = addBlock(pageId, { type: "text", content: "" }, afterBlockId)
    setTimeout(() => {
      const newBlockElement = document.querySelector(`[data-block-id="${newBlock.id}"]`)
      if (newBlockElement) {
        const editable = newBlockElement.querySelector('[contenteditable="true"]') as HTMLElement
        if (editable) {
          editable.focus()
        }
      }
    }, 50)
  }

  const handleAddFirstBlock = () => {
    const newBlock = addBlock(pageId, { type: "text", content: "" })
    setTimeout(() => {
      const newBlockElement = document.querySelector(`[data-block-id="${newBlock.id}"]`)
      if (newBlockElement) {
        const editable = newBlockElement.querySelector('[contenteditable="true"]') as HTMLElement
        if (editable) {
          editable.focus()
        }
      }
    }, 50)
  }

  const handleEmptyAreaClick = () => {
    if (pageBlocks.length === 0) {
      handleAddFirstBlock()
    } else {
      // Add block at the end
      const lastBlockId = pageBlocks[pageBlocks.length - 1]?.id
      handleAddBlock(lastBlockId)
    }
  }

  return (
    <div className="min-h-[200px]">
      {pageBlocks.length === 0 ? (
        <div className="py-4 cursor-text" onClick={handleAddFirstBlock}>
          <div className="flex items-center gap-2 text-muted-foreground group">
            <Plus className="h-4 w-4 opacity-0 group-hover:opacity-100 transition-opacity" />
            <p className="text-base">
              Нажмите, чтобы начать писать, или используйте{" "}
              <kbd className="px-1.5 py-0.5 text-xs bg-muted rounded">/</kbd> для команд
            </p>
          </div>
        </div>
      ) : (
        <div className="space-y-0.5">
          {pageBlocks.map((block) => (
            <Block key={block.id} block={block} pageId={pageId} onAddBlock={() => handleAddBlock(block.id)} />
          ))}

          <div
            className="py-2 px-8 cursor-text group"
            onClick={() => handleAddBlock(pageBlocks[pageBlocks.length - 1]?.id)}
          >
            <div className="flex items-center gap-2 text-muted-foreground/50 hover:text-muted-foreground transition-colors">
              <Plus className="h-4 w-4 opacity-0 group-hover:opacity-100 transition-opacity" />
              <span className="text-sm opacity-0 group-hover:opacity-100 transition-opacity">Добавить блок</span>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
