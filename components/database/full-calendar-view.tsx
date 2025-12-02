"use client"

import { useState } from "react"
import { useDatabaseStore, type Database } from "@/lib/database-store"
import { cn } from "@/lib/utils"
import { ChevronLeft, ChevronRight, Plus } from "lucide-react"

interface FullCalendarViewProps {
  database: Database
  searchQuery: string
}

export function FullCalendarView({ database, searchQuery }: FullCalendarViewProps) {
  const { addRow, updateRow } = useDatabaseStore()
  const [currentDate, setCurrentDate] = useState(new Date())

  const dateColumn = database.columns.find((c) => c.type === "date")
  if (!dateColumn) {
    return <div className="p-8 text-center text-muted-foreground">Add a date column to use Calendar view</div>
  }

  const filteredRows = database.rows.filter((row) => {
    if (!searchQuery) return true
    return Object.values(row.cells).some((cell) => String(cell).toLowerCase().includes(searchQuery.toLowerCase()))
  })

  const year = currentDate.getFullYear()
  const month = currentDate.getMonth()

  const firstDayOfMonth = new Date(year, month, 1)
  const lastDayOfMonth = new Date(year, month + 1, 0)
  const startDay = firstDayOfMonth.getDay()
  const daysInMonth = lastDayOfMonth.getDate()

  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1))
  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1))
  const today = () => setCurrentDate(new Date())

  const monthNames = [
    "Январь",
    "Февраль",
    "Март",
    "Апрель",
    "Май",
    "Июнь",
    "Июль",
    "Август",
    "Сентябрь",
    "Октябрь",
    "Ноябрь",
    "Декабрь",
  ]
  const dayNames = ["Вс", "Пн", "Вт", "Ср", "Чт", "Пт", "Сб"]

  const days: (number | null)[] = []
  for (let i = 0; i < startDay; i++) {
    days.push(null)
  }
  for (let i = 1; i <= daysInMonth; i++) {
    days.push(i)
  }

  const getEventsForDay = (day: number) => {
    const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`
    return filteredRows.filter((row) => row.cells[dateColumn.id] === dateStr)
  }

  const handleAddEvent = (day: number) => {
    const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`
    const newRow = addRow(database.id)
    updateRow(database.id, newRow.id, { [dateColumn.id]: dateStr })
  }

  const todayDate = new Date()
  const isToday = (day: number) =>
    day === todayDate.getDate() && month === todayDate.getMonth() && year === todayDate.getFullYear()

  return (
    <div className="p-4">
      {/* Calendar Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <h3 className="text-lg font-semibold">
            {monthNames[month]} {year}
          </h3>
          <button onClick={today} className="px-2 py-1 text-xs rounded-md hover:bg-muted text-muted-foreground">
            Сегодня
          </button>
        </div>
        <div className="flex items-center gap-1">
          <button onClick={prevMonth} className="p-1.5 rounded-md hover:bg-muted">
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button onClick={nextMonth} className="p-1.5 rounded-md hover:bg-muted">
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="border rounded-lg overflow-hidden">
        {/* Day Headers */}
        <div className="grid grid-cols-7 bg-muted/30">
          {dayNames.map((day) => (
            <div key={day} className="px-2 py-2 text-center text-xs font-medium text-muted-foreground border-b">
              {day}
            </div>
          ))}
        </div>

        {/* Calendar Days */}
        <div className="grid grid-cols-7">
          {days.map((day, index) => {
            const events = day ? getEventsForDay(day) : []
            return (
              <div
                key={index}
                className={cn("min-h-[100px] border-b border-r p-1 last:border-r-0 group", !day && "bg-muted/20")}
              >
                {day && (
                  <>
                    <div className="flex items-center justify-between mb-1">
                      <span
                        className={cn(
                          "text-sm w-6 h-6 flex items-center justify-center rounded-full",
                          isToday(day) && "bg-primary text-primary-foreground font-medium",
                        )}
                      >
                        {day}
                      </span>
                      <button
                        onClick={() => handleAddEvent(day)}
                        className="p-0.5 rounded hover:bg-muted opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <Plus className="h-3 w-3 text-muted-foreground" />
                      </button>
                    </div>
                    <div className="space-y-0.5">
                      {events.slice(0, 3).map((event) => {
                        const statusCol = database.columns.find((c) => c.type === "status")
                        const status = statusCol?.options?.find((o) => o.id === event.cells[statusCol.id])
                        return (
                          <div
                            key={event.id}
                            className={cn(
                              "text-xs px-1.5 py-0.5 rounded truncate cursor-pointer hover:opacity-80",
                              status?.color || "bg-primary/10 text-primary",
                            )}
                          >
                            {(event.cells.title as string) || "Без названия"}
                          </div>
                        )
                      })}
                      {events.length > 3 && (
                        <div className="text-xs text-muted-foreground px-1.5">+{events.length - 3} ещё</div>
                      )}
                    </div>
                  </>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
