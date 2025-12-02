"use client"

import type React from "react"

import { useState, useRef, useEffect, type KeyboardEvent } from "react"
import { useNotionStore } from "@/lib/store"
import type { Block as BlockType, BlockType as BlockTypeEnum } from "@/lib/types"
import { cn } from "@/lib/utils"
import { GripVertical, Plus, ChevronRight } from "lucide-react"
import { SlashMenu } from "./slash-menu"
import { DatabaseBlock } from "./database-block"

interface BlockProps {
  block: BlockType
  pageId: string
  onAddBlock: () => void
}

export function Block({ block, pageId, onAddBlock }: BlockProps) {
  const { updateBlock, deleteBlock, blocks, addBlock } = useNotionStore()
  const [content, setContent] = useState(block.content)
  const [showSlashMenu, setShowSlashMenu] = useState(false)
  const [slashMenuPosition, setSlashMenuPosition] = useState({ x: 0, y: 0 })
  const [isHovered, setIsHovered] = useState(false)
  const [isToggleOpen, setIsToggleOpen] = useState(true)
  const contentRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setContent(block.content)
  }, [block.content])

  const handleInput = () => {
    if (contentRef.current) {
      const newContent = contentRef.current.textContent || ""
      setContent(newContent)

      if (newContent.endsWith("/")) {
        const selection = window.getSelection()
        if (selection && selection.rangeCount > 0) {
          const range = selection.getRangeAt(0)
          const rect = range.getBoundingClientRect()
          setSlashMenuPosition({ x: rect.left, y: rect.bottom + 8 })
          setShowSlashMenu(true)
        }
      } else if (showSlashMenu && !newContent.includes("/")) {
        setShowSlashMenu(false)
      }
    }
  }

  const handleBlur = () => {
    if (content !== block.content) {
      updateBlock(pageId, block.id, { content })
    }
    // Don't close slash menu on blur - let it handle its own close
  }

  const handleKeyDown = (e: KeyboardEvent) => {
    const pageBlocks = blocks[pageId] || []
    const currentIndex = pageBlocks.findIndex((b) => b.id === block.id)

    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      if (content !== block.content) {
        updateBlock(pageId, block.id, { content })
      }
      onAddBlock()
    }

    if (e.key === "Backspace" && content === "" && block.type !== "text") {
      e.preventDefault()
      updateBlock(pageId, block.id, { type: "text" })
    }

    if (e.key === "Backspace" && content === "" && block.type === "text") {
      e.preventDefault()

      if (currentIndex > 0) {
        // Focus previous block
        const prevBlock = pageBlocks[currentIndex - 1]
        deleteBlock(pageId, block.id)

        setTimeout(() => {
          const prevElement = document.querySelector(`[data-block-id="${prevBlock.id}"]`)
          if (prevElement) {
            const editable = prevElement.querySelector('[contenteditable="true"]') as HTMLElement
            if (editable) {
              editable.focus()
              // Move cursor to end
              const range = document.createRange()
              const sel = window.getSelection()
              range.selectNodeContents(editable)
              range.collapse(false)
              sel?.removeAllRanges()
              sel?.addRange(range)
            }
          }
        }, 10)
      } else if (pageBlocks.length > 1) {
        // Delete current block, focus next
        const nextBlock = pageBlocks[currentIndex + 1]
        deleteBlock(pageId, block.id)

        setTimeout(() => {
          const nextElement = document.querySelector(`[data-block-id="${nextBlock.id}"]`)
          if (nextElement) {
            const editable = nextElement.querySelector('[contenteditable="true"]') as HTMLElement
            if (editable) {
              editable.focus()
            }
          }
        }, 10)
      } else {
        // Last block - just delete it, empty state will show
        deleteBlock(pageId, block.id)
      }
    }

    if (e.key === "ArrowUp" && currentIndex > 0) {
      const selection = window.getSelection()
      if (selection && selection.rangeCount > 0) {
        const range = selection.getRangeAt(0)
        // Check if cursor is at the start
        if (range.startOffset === 0 && range.collapsed) {
          e.preventDefault()
          const prevBlock = pageBlocks[currentIndex - 1]
          const prevElement = document.querySelector(`[data-block-id="${prevBlock.id}"]`)
          if (prevElement) {
            const editable = prevElement.querySelector('[contenteditable="true"]') as HTMLElement
            if (editable) {
              editable.focus()
              const newRange = document.createRange()
              const sel = window.getSelection()
              newRange.selectNodeContents(editable)
              newRange.collapse(false)
              sel?.removeAllRanges()
              sel?.addRange(newRange)
            }
          }
        }
      }
    }

    if (e.key === "ArrowDown" && currentIndex < pageBlocks.length - 1) {
      const selection = window.getSelection()
      if (selection && selection.rangeCount > 0) {
        const range = selection.getRangeAt(0)
        const textLength = contentRef.current?.textContent?.length || 0
        // Check if cursor is at the end
        if (range.endOffset === textLength && range.collapsed) {
          e.preventDefault()
          const nextBlock = pageBlocks[currentIndex + 1]
          const nextElement = document.querySelector(`[data-block-id="${nextBlock.id}"]`)
          if (nextElement) {
            const editable = nextElement.querySelector('[contenteditable="true"]') as HTMLElement
            if (editable) {
              editable.focus()
              const newRange = document.createRange()
              const sel = window.getSelection()
              if (editable.firstChild) {
                newRange.setStart(editable.firstChild, 0)
              } else {
                newRange.setStart(editable, 0)
              }
              newRange.collapse(true)
              sel?.removeAllRanges()
              sel?.addRange(newRange)
            }
          }
        }
      }
    }

    if (e.key === "Escape") {
      setShowSlashMenu(false)
    }

    if (e.key === " " && !e.shiftKey) {
      const text = content.trim()
      if (text === "#") {
        e.preventDefault()
        updateBlock(pageId, block.id, { type: "heading1", content: "" })
        setTimeout(() => contentRef.current?.focus(), 0)
      } else if (text === "##") {
        e.preventDefault()
        updateBlock(pageId, block.id, { type: "heading2", content: "" })
        setTimeout(() => contentRef.current?.focus(), 0)
      } else if (text === "###") {
        e.preventDefault()
        updateBlock(pageId, block.id, { type: "heading3", content: "" })
        setTimeout(() => contentRef.current?.focus(), 0)
      } else if (text === "-" || text === "*") {
        e.preventDefault()
        updateBlock(pageId, block.id, { type: "bulleted-list", content: "" })
        setTimeout(() => contentRef.current?.focus(), 0)
      } else if (text === "1." || text === "1)") {
        e.preventDefault()
        updateBlock(pageId, block.id, { type: "numbered-list", content: "" })
        setTimeout(() => contentRef.current?.focus(), 0)
      } else if (text === "[]" || text === "[ ]") {
        e.preventDefault()
        updateBlock(pageId, block.id, { type: "todo", content: "", properties: { checked: false } })
        setTimeout(() => contentRef.current?.focus(), 0)
      } else if (text === ">") {
        e.preventDefault()
        updateBlock(pageId, block.id, { type: "quote", content: "" })
        setTimeout(() => contentRef.current?.focus(), 0)
      } else if (text === "---") {
        e.preventDefault()
        updateBlock(pageId, block.id, { type: "divider", content: "" })
      } else if (text === "```") {
        e.preventDefault()
        updateBlock(pageId, block.id, { type: "code", content: "" })
        setTimeout(() => contentRef.current?.focus(), 0)
      } else if (text === ">" && content.startsWith(">")) {
        e.preventDefault()
        updateBlock(pageId, block.id, { type: "toggle", content: "" })
        setTimeout(() => contentRef.current?.focus(), 0)
      }
    }
  }

  const handleBlockTypeChange = (type: BlockTypeEnum) => {
    const newContent = content.replace(/\/$/, "")
    updateBlock(pageId, block.id, { type, content: newContent })
    setContent(newContent)
    setShowSlashMenu(false)

    setTimeout(() => {
      contentRef.current?.focus()
    }, 0)
  }

  const handleCheckboxToggle = () => {
    if (block.type === "todo") {
      updateBlock(pageId, block.id, {
        properties: {
          ...block.properties,
          checked: !block.properties?.checked,
        },
      })
    }
  }

  const handlePlusClick = (e: React.MouseEvent) => {
    e.stopPropagation()
    const rect = e.currentTarget.getBoundingClientRect()
    setSlashMenuPosition({ x: rect.right + 8, y: rect.top })
    setShowSlashMenu(true)
  }

  const getPlaceholder = () => {
    switch (block.type) {
      case "heading1":
        return "Заголовок 1"
      case "heading2":
        return "Заголовок 2"
      case "heading3":
        return "Заголовок 3"
      case "bulleted-list":
        return "Элемент списка"
      case "numbered-list":
        return "Элемент списка"
      case "todo":
        return "Задача"
      case "quote":
        return "Цитата"
      case "callout":
        return "Выноска"
      case "code":
        return "Код"
      case "toggle":
        return "Переключатель"
      case "database":
        return "База данных"
      case "image":
        return "Изображение"
      default:
        return "Введите '/' для команд"
    }
  }

  const blockStyles: Record<string, string> = {
    heading1: "text-3xl font-bold",
    heading2: "text-2xl font-semibold",
    heading3: "text-xl font-medium",
    "bulleted-list": "text-base",
    "numbered-list": "text-base",
    todo: "text-base",
    quote: "text-base italic border-l-4 border-muted-foreground/30 pl-4",
    callout: "text-base bg-secondary/50 rounded-md p-3",
    code: "font-mono text-sm bg-secondary rounded-md p-3 whitespace-pre-wrap",
    divider: "",
    toggle: "text-base",
    database: "",
    image: "",
    text: "text-base",
  }

  const getNumberedListIndex = () => {
    const pageBlocks = blocks[pageId] || []
    const currentIndex = pageBlocks.findIndex((b) => b.id === block.id)
    let count = 1
    for (let i = currentIndex - 1; i >= 0; i--) {
      if (pageBlocks[i].type === "numbered-list") {
        count++
      } else {
        break
      }
    }
    return count
  }

  // Database block
  if (block.type === "database") {
    return (
      <div
        data-block-id={block.id}
        className="block-wrapper group py-2"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <div className="flex items-start gap-1">
          <div
            className={cn(
              "drag-handle flex items-center gap-0.5 pt-2 shrink-0 opacity-0 transition-opacity",
              isHovered && "opacity-100",
            )}
          >
            <button onClick={handlePlusClick} className="p-0.5 rounded hover:bg-sidebar-hover">
              <Plus className="h-4 w-4 text-muted-foreground" />
            </button>
            <button className="p-0.5 rounded hover:bg-sidebar-hover cursor-grab">
              <GripVertical className="h-4 w-4 text-muted-foreground" />
            </button>
          </div>
          <div className="flex-1">
            <DatabaseBlock databaseId={block.properties?.databaseId as string} />
          </div>
        </div>
        {showSlashMenu && (
          <SlashMenu
            position={slashMenuPosition}
            onSelect={handleBlockTypeChange}
            onClose={() => setShowSlashMenu(false)}
          />
        )}
      </div>
    )
  }

  // Image block
  if (block.type === "image") {
    return (
      <div
        data-block-id={block.id}
        className="block-wrapper group py-2"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <div className="flex items-start gap-1">
          <div
            className={cn(
              "drag-handle flex items-center gap-0.5 pt-2 shrink-0 opacity-0 transition-opacity",
              isHovered && "opacity-100",
            )}
          >
            <button onClick={handlePlusClick} className="p-0.5 rounded hover:bg-sidebar-hover">
              <Plus className="h-4 w-4 text-muted-foreground" />
            </button>
            <button className="p-0.5 rounded hover:bg-sidebar-hover cursor-grab">
              <GripVertical className="h-4 w-4 text-muted-foreground" />
            </button>
          </div>
          <div className="flex-1">
            {block.properties?.url ? (
              <img
                src={(block.properties.url as string) || "/placeholder.svg"}
                alt={block.content || "Image"}
                className="max-w-full rounded-lg"
              />
            ) : (
              <div className="border-2 border-dashed rounded-lg p-8 text-center text-muted-foreground hover:border-primary/50 cursor-pointer transition-colors">
                <p className="text-sm">Нажмите, чтобы добавить изображение</p>
              </div>
            )}
          </div>
        </div>
        {showSlashMenu && (
          <SlashMenu
            position={slashMenuPosition}
            onSelect={handleBlockTypeChange}
            onClose={() => setShowSlashMenu(false)}
          />
        )}
      </div>
    )
  }

  // Divider block
  if (block.type === "divider") {
    return (
      <div
        data-block-id={block.id}
        className="block-wrapper group py-2"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <div className="flex items-center gap-1">
          <div
            className={cn(
              "drag-handle flex items-center gap-0.5 shrink-0 opacity-0 transition-opacity",
              isHovered && "opacity-100",
            )}
          >
            <button onClick={handlePlusClick} className="p-0.5 rounded hover:bg-sidebar-hover">
              <Plus className="h-4 w-4 text-muted-foreground" />
            </button>
            <button className="p-0.5 rounded hover:bg-sidebar-hover cursor-grab">
              <GripVertical className="h-4 w-4 text-muted-foreground" />
            </button>
          </div>
          <div className="flex-1">
            <hr className="border-border" />
          </div>
        </div>
        {showSlashMenu && (
          <SlashMenu
            position={slashMenuPosition}
            onSelect={handleBlockTypeChange}
            onClose={() => setShowSlashMenu(false)}
          />
        )}
      </div>
    )
  }

  // Toggle block
  if (block.type === "toggle") {
    return (
      <div
        data-block-id={block.id}
        className="block-wrapper group py-0.5"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <div className="flex items-start gap-1">
          <div
            className={cn(
              "drag-handle flex items-center gap-0.5 pt-1 shrink-0 opacity-0 transition-opacity",
              isHovered && "opacity-100",
            )}
          >
            <button onClick={handlePlusClick} className="p-0.5 rounded hover:bg-sidebar-hover">
              <Plus className="h-4 w-4 text-muted-foreground" />
            </button>
            <button className="p-0.5 rounded hover:bg-sidebar-hover cursor-grab">
              <GripVertical className="h-4 w-4 text-muted-foreground" />
            </button>
          </div>
          <div className="flex-1">
            <div className="flex items-start gap-1">
              <button
                onClick={() => setIsToggleOpen(!isToggleOpen)}
                className="p-0.5 rounded hover:bg-sidebar-hover mt-0.5"
              >
                <ChevronRight
                  className={cn("h-4 w-4 text-muted-foreground transition-transform", isToggleOpen && "rotate-90")}
                />
              </button>
              <div
                ref={contentRef}
                contentEditable
                suppressContentEditableWarning
                onInput={handleInput}
                onBlur={handleBlur}
                onKeyDown={handleKeyDown}
                data-placeholder={getPlaceholder()}
                className={cn(
                  "flex-1 outline-none",
                  blockStyles[block.type],
                  "empty:before:content-[attr(data-placeholder)] empty:before:text-muted-foreground/50",
                )}
              >
                {content}
              </div>
            </div>
            {isToggleOpen && (
              <div className="ml-6 mt-1 pl-4 border-l border-border/50">
                <div className="text-sm text-muted-foreground">Содержимое переключателя</div>
              </div>
            )}
          </div>
        </div>
        {showSlashMenu && (
          <SlashMenu
            position={slashMenuPosition}
            onSelect={handleBlockTypeChange}
            onClose={() => setShowSlashMenu(false)}
          />
        )}
      </div>
    )
  }

  return (
    <div
      data-block-id={block.id}
      className="block-wrapper group py-0.5"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="flex items-start gap-1">
        <div
          className={cn(
            "drag-handle flex items-center gap-0.5 pt-1 shrink-0 opacity-0 transition-opacity",
            isHovered && "opacity-100",
          )}
        >
          <button onClick={handlePlusClick} className="p-0.5 rounded hover:bg-sidebar-hover">
            <Plus className="h-4 w-4 text-muted-foreground" />
          </button>
          <button className="p-0.5 rounded hover:bg-sidebar-hover cursor-grab">
            <GripVertical className="h-4 w-4 text-muted-foreground" />
          </button>
        </div>

        {block.type === "bulleted-list" && (
          <div className="pt-1.5 pr-1">
            <div className="h-1.5 w-1.5 rounded-full bg-foreground" />
          </div>
        )}

        {block.type === "numbered-list" && (
          <div className="pt-0.5 pr-1 text-base min-w-[1.5rem] text-right">{getNumberedListIndex()}.</div>
        )}

        {block.type === "todo" && (
          <button onClick={handleCheckboxToggle} className="pt-0.5 pr-1">
            <div
              className={cn(
                "h-4 w-4 rounded border-2 flex items-center justify-center transition-colors",
                block.properties?.checked
                  ? "bg-primary border-primary text-primary-foreground"
                  : "border-muted-foreground/50 hover:border-primary",
              )}
            >
              {block.properties?.checked && (
                <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              )}
            </div>
          </button>
        )}

        {block.type === "callout" && <div className="pt-0.5 pr-2 text-lg">{block.properties?.icon || "💡"}</div>}

        <div
          ref={contentRef}
          contentEditable
          suppressContentEditableWarning
          onInput={handleInput}
          onBlur={handleBlur}
          onKeyDown={handleKeyDown}
          data-placeholder={getPlaceholder()}
          className={cn(
            "flex-1 outline-none min-h-[1.5em]",
            blockStyles[block.type] || blockStyles.text,
            "empty:before:content-[attr(data-placeholder)] empty:before:text-muted-foreground/50",
            block.type === "todo" && block.properties?.checked && "line-through text-muted-foreground",
          )}
        >
          {content}
        </div>
      </div>

      {showSlashMenu && (
        <SlashMenu
          position={slashMenuPosition}
          onSelect={handleBlockTypeChange}
          onClose={() => setShowSlashMenu(false)}
        />
      )}
    </div>
  )
}
