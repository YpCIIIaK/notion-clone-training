"use client"

import type React from "react"

import { useState } from "react"
import { useNotionStore } from "@/lib/store"
import { Plus } from "lucide-react"
import { SlashMenu } from "./slash-menu"
import type { BlockType } from "@/lib/types"

interface AddBlockButtonProps {
  pageId: string
  afterBlockId?: string
}

export function AddBlockButton({ pageId, afterBlockId }: AddBlockButtonProps) {
  const { addBlock } = useNotionStore()
  const [showMenu, setShowMenu] = useState(false)
  const [buttonPosition, setButtonPosition] = useState({ x: 0, y: 0 })

  const handleClick = (e: React.MouseEvent) => {
    const rect = e.currentTarget.getBoundingClientRect()
    setButtonPosition({ x: rect.left, y: rect.bottom + 8 })
    setShowMenu(true)
  }

  const handleSelect = (type: BlockType) => {
    addBlock(pageId, { type, content: "" }, afterBlockId)
    setShowMenu(false)
  }

  return (
    <>
      <button
        onClick={handleClick}
        className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground hover:bg-sidebar-hover rounded px-2 py-1"
      >
        <Plus className="h-4 w-4" />
        Add a block
      </button>

      {showMenu && <SlashMenu position={buttonPosition} onSelect={handleSelect} onClose={() => setShowMenu(false)} />}
    </>
  )
}
