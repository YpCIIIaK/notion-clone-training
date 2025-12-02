"use client"

import { FullDatabase } from "@/components/database/full-database"

interface DatabaseBlockProps {
  databaseId?: string
}

export function DatabaseBlock({ databaseId }: DatabaseBlockProps) {
  return (
    <div className="my-4">
      <FullDatabase databaseId={databaseId} />
    </div>
  )
}
