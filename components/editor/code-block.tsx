"use client"

import { useState, useRef, useEffect } from "react"
import { useNotionStore } from "@/lib/store"
import type { Block } from "@/lib/types"
import { Copy, Check, ChevronDown } from "lucide-react"

const LANGUAGES = [
  "javascript",
  "typescript",
  "python",
  "html",
  "css",
  "json",
  "sql",
  "bash",
  "markdown",
  "java",
  "rust",
  "go",
  "php",
]

interface CodeBlockProps {
  block: Block
  pageId: string
}

export function CodeBlock({ block, pageId }: CodeBlockProps) {
  const { updateBlock } = useNotionStore()
  const [code, setCode] = useState(block.content)
  const [language, setLanguage] = useState((block.properties?.language as string) || "javascript")
  const [copied, setCopied] = useState(false)
  const [showLanguages, setShowLanguages] = useState(false)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    setCode(block.content)
  }, [block.content])

  const handleCopy = () => {
    navigator.clipboard.writeText(code)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleBlur = () => {
    if (code !== block.content) {
      updateBlock(pageId, block.id, { content: code })
    }
  }

  const handleLanguageChange = (lang: string) => {
    setLanguage(lang)
    updateBlock(pageId, block.id, { properties: { ...block.properties, language: lang } })
    setShowLanguages(false)
  }

  return (
    <div className="relative rounded-lg overflow-hidden border bg-[#1e1e1e] text-[#d4d4d4]">
      <div className="flex items-center justify-between px-4 py-2 bg-[#252526] border-b border-[#3c3c3c]">
        <div className="relative">
          <button
            onClick={() => setShowLanguages(!showLanguages)}
            className="flex items-center gap-1 text-xs text-[#858585] hover:text-[#d4d4d4]"
          >
            {language}
            <ChevronDown className="h-3 w-3" />
          </button>

          {showLanguages && (
            <div className="absolute top-full left-0 mt-1 py-1 bg-[#252526] border border-[#3c3c3c] rounded-md shadow-lg z-10 min-w-[120px]">
              {LANGUAGES.map((lang) => (
                <button
                  key={lang}
                  onClick={() => handleLanguageChange(lang)}
                  className="w-full px-3 py-1 text-left text-xs hover:bg-[#3c3c3c]"
                >
                  {lang}
                </button>
              ))}
            </div>
          )}
        </div>

        <button onClick={handleCopy} className="flex items-center gap-1 text-xs text-[#858585] hover:text-[#d4d4d4]">
          {copied ? (
            <>
              <Check className="h-3 w-3" />
              Copied
            </>
          ) : (
            <>
              <Copy className="h-3 w-3" />
              Copy
            </>
          )}
        </button>
      </div>

      <textarea
        ref={textareaRef}
        value={code}
        onChange={(e) => setCode(e.target.value)}
        onBlur={handleBlur}
        className="w-full min-h-[100px] p-4 font-mono text-sm bg-transparent resize-none outline-none"
        placeholder="// Write your code here..."
        spellCheck={false}
      />
    </div>
  )
}
