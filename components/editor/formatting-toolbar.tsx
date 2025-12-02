"use client"

import { useEffect, useRef } from "react"
import { Bold, Italic, Underline, Strikethrough, Code, Link, Highlighter } from "lucide-react"

interface FormattingToolbarProps {
  position: { x: number; y: number }
  onFormat: (format: string) => void
  onClose: () => void
}

const FORMATS = [
  { id: "bold", icon: Bold, label: "Bold", shortcut: "⌘B" },
  { id: "italic", icon: Italic, label: "Italic", shortcut: "⌘I" },
  { id: "underline", icon: Underline, label: "Underline", shortcut: "⌘U" },
  { id: "strikethrough", icon: Strikethrough, label: "Strikethrough", shortcut: "⌘⇧S" },
  { id: "code", icon: Code, label: "Code", shortcut: "⌘E" },
  { id: "link", icon: Link, label: "Link", shortcut: "⌘K" },
  { id: "highlight", icon: Highlighter, label: "Highlight", shortcut: "⌘⇧H" },
]

export function FormattingToolbar({ position, onFormat, onClose }: FormattingToolbarProps) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        onClose()
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [onClose])

  return (
    <div
      ref={ref}
      className="fixed z-50 flex items-center gap-0.5 px-1 py-1 bg-popover border rounded-lg shadow-lg"
      style={{ left: position.x, top: position.y }}
    >
      {FORMATS.map((format) => (
        <button
          key={format.id}
          onClick={() => onFormat(format.id)}
          className="p-1.5 rounded hover:bg-muted transition-colors"
          title={`${format.label} (${format.shortcut})`}
        >
          <format.icon className="h-4 w-4" />
        </button>
      ))}
    </div>
  )
}
