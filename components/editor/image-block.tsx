"use client"

import type React from "react"

import { useState, useRef } from "react"
import { useNotionStore } from "@/lib/store"
import type { Block } from "@/lib/types"
import { ImageIcon, Upload, Link, X } from "lucide-react"
import { Button } from "@/components/ui/button"

interface ImageBlockProps {
  block: Block
  pageId: string
}

export function ImageBlock({ block, pageId }: ImageBlockProps) {
  const { updateBlock } = useNotionStore()
  const [showUpload, setShowUpload] = useState(!block.properties?.src)
  const [urlInput, setUrlInput] = useState("")
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleUrlSubmit = () => {
    if (urlInput) {
      updateBlock(pageId, block.id, {
        properties: { ...block.properties, src: urlInput, alt: "Image" },
      })
      setShowUpload(false)
    }
  }

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (event) => {
        updateBlock(pageId, block.id, {
          properties: { ...block.properties, src: event.target?.result as string, alt: file.name },
        })
        setShowUpload(false)
      }
      reader.readAsDataURL(file)
    }
  }

  if (showUpload || !block.properties?.src) {
    return (
      <div className="border-2 border-dashed rounded-lg p-8 text-center bg-muted/20">
        <ImageIcon className="h-10 w-10 mx-auto mb-4 text-muted-foreground" />
        <p className="text-sm text-muted-foreground mb-4">Add an image</p>

        <div className="flex flex-col items-center gap-3">
          <Button variant="outline" size="sm" onClick={() => fileInputRef.current?.click()} className="gap-2">
            <Upload className="h-4 w-4" />
            Upload image
          </Button>

          <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />

          <div className="flex items-center gap-2 w-full max-w-sm">
            <div className="h-px flex-1 bg-border" />
            <span className="text-xs text-muted-foreground">or</span>
            <div className="h-px flex-1 bg-border" />
          </div>

          <div className="flex items-center gap-2 w-full max-w-sm">
            <input
              type="url"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder="Paste image URL..."
              className="flex-1 px-3 py-1.5 text-sm border rounded-md bg-background"
            />
            <Button size="sm" onClick={handleUrlSubmit}>
              <Link className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="relative group">
      <img
        src={(block.properties.src as string) || "/placeholder.svg"}
        alt={(block.properties.alt as string) || "Image"}
        className="max-w-full rounded-lg"
      />
      <button
        onClick={() => setShowUpload(true)}
        className="absolute top-2 right-2 p-1.5 bg-background/80 rounded-md opacity-0 group-hover:opacity-100 transition-opacity"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  )
}
