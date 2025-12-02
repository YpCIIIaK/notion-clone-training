"use client"

import { useEffect, useState } from "react"
import { Sidebar } from "@/components/sidebar/sidebar"
import { Editor } from "@/components/editor/editor"
import { QuickFind } from "@/components/navigation/quick-find"

export default function Home() {
  const [showQuickFind, setShowQuickFind] = useState(false)

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault()
        setShowQuickFind((prev) => !prev)
      }
    }

    document.addEventListener("keydown", handleKeyDown)
    return () => document.removeEventListener("keydown", handleKeyDown)
  }, [])

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <Sidebar />
      <Editor />
      <QuickFind isOpen={showQuickFind} onClose={() => setShowQuickFind(false)} />
    </div>
  )
}
