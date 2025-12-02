"use client"

import { useEffect, useRef } from "react"

const EMOJI_CATEGORIES = {
  Smileys: ["😀", "😃", "😄", "😁", "😅", "😂", "🤣", "😊", "😇", "🙂", "😉", "😌", "😍", "🥰", "😘"],
  Objects: ["📄", "📝", "📋", "📁", "📂", "🗂️", "📰", "🗞️", "📚", "📖", "📕", "📗", "📘", "📙", "📓"],
  Symbols: ["✅", "❌", "⭐", "🔥", "💡", "❤️", "🎯", "🚀", "💎", "🔑", "🔒", "🔓", "🔔", "📌", "🎨"],
  Nature: ["🌟", "☀️", "🌙", "⭐", "🌈", "🌸", "🌺", "🌻", "🌷", "🌹", "🍀", "🌲", "🌴", "🌊", "🔥"],
}

interface EmojiPickerProps {
  onSelect: (emoji: string) => void
  onClose: () => void
}

export function EmojiPicker({ onSelect, onClose }: EmojiPickerProps) {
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
      className="absolute z-50 mt-16 p-3 bg-popover border rounded-lg shadow-lg w-72 max-h-64 overflow-y-auto"
    >
      {Object.entries(EMOJI_CATEGORIES).map(([category, emojis]) => (
        <div key={category} className="mb-3">
          <h4 className="text-xs font-medium text-muted-foreground mb-2">{category}</h4>
          <div className="grid grid-cols-8 gap-1">
            {emojis.map((emoji) => (
              <button
                key={emoji}
                onClick={() => onSelect(emoji)}
                className="p-1.5 text-xl hover:bg-sidebar-hover rounded transition-colors"
              >
                {emoji}
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}
