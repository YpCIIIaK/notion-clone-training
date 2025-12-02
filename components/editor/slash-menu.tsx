"use client"

import { useState, useEffect, useRef } from "react"
import type { BlockType } from "@/lib/types"
import { cn } from "@/lib/utils"
import {
  Type,
  Heading1,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  CheckSquare,
  Quote,
  Code,
  Minus,
  AlertCircle,
  ImageIcon,
  Table,
  ChevronRight,
} from "lucide-react"

interface SlashMenuProps {
  position: { x: number; y: number }
  onSelect: (type: BlockType) => void
  onClose: () => void
}

const BLOCK_TYPES = [
  {
    type: "text" as BlockType,
    label: "Текст",
    description: "Обычный текстовый блок",
    icon: Type,
    category: "Основные",
  },
  {
    type: "heading1" as BlockType,
    label: "Заголовок 1",
    description: "Большой заголовок",
    icon: Heading1,
    category: "Основные",
  },
  {
    type: "heading2" as BlockType,
    label: "Заголовок 2",
    description: "Средний заголовок",
    icon: Heading2,
    category: "Основные",
  },
  {
    type: "heading3" as BlockType,
    label: "Заголовок 3",
    description: "Маленький заголовок",
    icon: Heading3,
    category: "Основные",
  },
  {
    type: "bulleted-list" as BlockType,
    label: "Маркированный список",
    description: "Список с маркерами",
    icon: List,
    category: "Списки",
  },
  {
    type: "numbered-list" as BlockType,
    label: "Нумерованный список",
    description: "Список с номерами",
    icon: ListOrdered,
    category: "Списки",
  },
  {
    type: "todo" as BlockType,
    label: "Задача",
    description: "Отслеживайте задачи с чекбоксами",
    icon: CheckSquare,
    category: "Списки",
  },
  {
    type: "toggle" as BlockType,
    label: "Переключатель",
    description: "Сворачиваемый контент",
    icon: ChevronRight,
    category: "Дополнительно",
  },
  { type: "quote" as BlockType, label: "Цитата", description: "Захватите цитату", icon: Quote, category: "Основные" },
  {
    type: "code" as BlockType,
    label: "Код",
    description: "Блок кода с подсветкой",
    icon: Code,
    category: "Дополнительно",
  },
  {
    type: "divider" as BlockType,
    label: "Разделитель",
    description: "Визуальный разделитель",
    icon: Minus,
    category: "Основные",
  },
  {
    type: "callout" as BlockType,
    label: "Выноска",
    description: "Выделите важную информацию",
    icon: AlertCircle,
    category: "Дополнительно",
  },
  {
    type: "image" as BlockType,
    label: "Изображение",
    description: "Загрузите или вставьте изображение",
    icon: ImageIcon,
    category: "Медиа",
  },
  {
    type: "table" as BlockType,
    label: "Таблица",
    description: "Добавить таблицу",
    icon: Table,
    category: "Дополнительно",
  },
]

export function SlashMenu({ position, onSelect, onClose }: SlashMenuProps) {
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [filter, setFilter] = useState("")
  const ref = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const filteredTypes = BLOCK_TYPES.filter(
    (block) =>
      block.label.toLowerCase().includes(filter.toLowerCase()) ||
      block.description.toLowerCase().includes(filter.toLowerCase()),
  )

  const groupedTypes = filteredTypes.reduce(
    (acc, block) => {
      if (!acc[block.category]) {
        acc[block.category] = []
      }
      acc[block.category].push(block)
      return acc
    },
    {} as Record<string, typeof BLOCK_TYPES>,
  )

  useEffect(() => {
    setTimeout(() => {
      inputRef.current?.focus()
    }, 0)
  }, [])

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowDown") {
        e.preventDefault()
        e.stopPropagation()
        setSelectedIndex((i) => (i + 1) % filteredTypes.length)
      } else if (e.key === "ArrowUp") {
        e.preventDefault()
        e.stopPropagation()
        setSelectedIndex((i) => (i - 1 + filteredTypes.length) % filteredTypes.length)
      } else if (e.key === "Enter") {
        e.preventDefault()
        e.stopPropagation()
        if (filteredTypes[selectedIndex]) {
          onSelect(filteredTypes[selectedIndex].type)
        }
      } else if (e.key === "Escape") {
        e.preventDefault()
        onClose()
      }
    }

    document.addEventListener("keydown", handleKeyDown, true)
    return () => document.removeEventListener("keydown", handleKeyDown, true)
  }, [selectedIndex, filteredTypes, onSelect, onClose])

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        onClose()
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [onClose])

  const adjustedPosition = {
    x: Math.min(Math.max(position.x, 10), window.innerWidth - 310),
    y: Math.min(Math.max(position.y, 10), window.innerHeight - 400),
  }

  return (
    <div
      ref={ref}
      className="fixed z-50 w-72 bg-popover border rounded-lg shadow-xl overflow-hidden"
      style={{ left: adjustedPosition.x, top: adjustedPosition.y }}
    >
      <div className="p-2 border-b">
        <input
          ref={inputRef}
          type="text"
          placeholder="Фильтр блоков..."
          value={filter}
          onChange={(e) => {
            setFilter(e.target.value)
            setSelectedIndex(0)
          }}
          className="w-full px-2 py-1.5 text-sm bg-transparent outline-none placeholder:text-muted-foreground/60"
        />
      </div>
      <div className="max-h-72 overflow-y-auto p-1">
        {Object.entries(groupedTypes).map(([category, blocks]) => (
          <div key={category}>
            <p className="px-2 py-1 text-xs font-medium text-muted-foreground uppercase tracking-wider">{category}</p>
            {blocks.map((block) => {
              const globalIndex = filteredTypes.findIndex((b) => b.type === block.type)
              const Icon = block.icon
              return (
                <button
                  key={block.type}
                  onClick={() => onSelect(block.type)}
                  className={cn(
                    "w-full flex items-center gap-3 px-2 py-2 rounded text-left transition-colors",
                    globalIndex === selectedIndex ? "bg-accent" : "hover:bg-accent/50",
                  )}
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded border bg-background shrink-0">
                    <Icon className="h-5 w-5 text-muted-foreground" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">{block.label}</p>
                    <p className="text-xs text-muted-foreground truncate">{block.description}</p>
                  </div>
                </button>
              )
            })}
          </div>
        ))}
        {filteredTypes.length === 0 && (
          <p className="px-2 py-4 text-sm text-muted-foreground text-center">Блоки не найдены</p>
        )}
      </div>
    </div>
  )
}
