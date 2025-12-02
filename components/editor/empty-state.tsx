"use client"

import { useNotionStore } from "@/lib/store"
import { FileText, Plus, Clock, Star } from "lucide-react"
import { Button } from "@/components/ui/button"

export function EmptyState() {
  const { addPage, setCurrentPage, pages } = useNotionStore()

  const handleCreatePage = () => {
    const newPage = addPage({
      title: "Без названия",
      icon: "📄",
      parentId: null,
      isExpanded: false,
      isFavorite: false,
    })
    setCurrentPage(newPage.id)
  }

  const recentPages = pages.slice(0, 5)

  return (
    <div className="flex-1 flex items-center justify-center bg-editor-bg">
      <div className="text-center max-w-md">
        <div className="flex justify-center mb-6">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-primary/20 to-primary/5">
            <FileText className="h-10 w-10 text-primary/60" />
          </div>
        </div>
        <h2 className="text-2xl font-semibold mb-2">Страница не выбрана</h2>
        <p className="text-muted-foreground mb-6">Выберите страницу из боковой панели или создайте новую</p>
        <Button onClick={handleCreatePage} size="lg">
          <Plus className="mr-2 h-4 w-4" />
          Создать страницу
        </Button>

        {recentPages.length > 0 && (
          <div className="mt-8 text-left">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-3 flex items-center gap-2">
              <Clock className="h-3 w-3" />
              Недавние страницы
            </p>
            <div className="space-y-1">
              {recentPages.map((page) => (
                <button
                  key={page.id}
                  onClick={() => setCurrentPage(page.id)}
                  className="flex items-center gap-3 w-full px-3 py-2 rounded-lg hover:bg-sidebar-hover transition-colors text-left"
                >
                  <span className="text-lg">{page.icon || "📄"}</span>
                  <span className="text-sm font-medium truncate flex-1">{page.title}</span>
                  {page.isFavorite && <Star className="h-3 w-3 text-yellow-400 fill-yellow-400" />}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
