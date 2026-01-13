import { useState, useEffect } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { format, startOfWeek, endOfWeek, addWeeks, subWeeks, addDays } from 'date-fns'
import { usePlannerStore } from '@/store/planner'
import { formatDateForInput, getColorClasses } from '@/lib/utils'
import { Task, Event } from '@/types'

export default function WeeklyView() {
  const [currentWeek, setCurrentWeek] = useState(new Date())
  const { tasks, events, loadItemsRange } = usePlannerStore()

  const weekStart = startOfWeek(currentWeek, { weekStartsOn: 0 })
  const weekEnd = endOfWeek(currentWeek, { weekStartsOn: 0 })

  useEffect(() => {
    loadItemsRange(formatDateForInput(weekStart), formatDateForInput(weekEnd))
  }, [currentWeek, loadItemsRange])

  const goToPrevWeek = () => setCurrentWeek(subWeeks(currentWeek, 1))
  const goToNextWeek = () => setCurrentWeek(addWeeks(currentWeek, 1))
  const goToThisWeek = () => setCurrentWeek(new Date())

  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i))

  const getItemsForDate = (date: Date) => {
    const dateStr = formatDateForInput(date)
    return {
      tasks: tasks.filter(t => t.date === dateStr),
      events: events.filter(e => e.date === dateStr)
    }
  }

  return (
    <div className="h-full flex flex-col">
      {/* Week Navigation */}
      <div className="bg-white border-b p-4 sticky top-0 z-10">
        <div className="flex items-center justify-between mb-2">
          <button
            onClick={goToPrevWeek}
            className="p-2 hover:bg-gray-100 rounded-lg"
            aria-label="Previous week"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          
          <div className="text-center">
            <h2 className="text-lg font-semibold">
              {format(weekStart, 'MMM d')} - {format(weekEnd, 'MMM d, yyyy')}
            </h2>
          </div>
          
          <button
            onClick={goToNextWeek}
            className="p-2 hover:bg-gray-100 rounded-lg"
            aria-label="Next week"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
        
        <button
          onClick={goToThisWeek}
          className="w-full btn-secondary text-sm py-2"
        >
          This Week
        </button>
      </div>

      {/* Week Grid */}
      <div className="flex-1 overflow-auto p-4">
        <div className="space-y-2">
          {weekDays.map(day => {
            const { tasks: dayTasks, events: dayEvents } = getItemsForDate(day)
            const isToday = formatDateForInput(day) === formatDateForInput(new Date())
            
            return (
              <div
                key={day.toISOString()}
                className={`border rounded-lg p-3 ${
                  isToday ? 'border-primary-500 bg-primary-50' : 'border-gray-200'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <div className="font-semibold">{format(day, 'EEEE')}</div>
                    <div className="text-sm text-gray-600">{format(day, 'MMM d')}</div>
                  </div>
                  <div className="text-sm text-gray-500">
                    {dayTasks.length + dayEvents.length} items
                  </div>
                </div>

                <div className="space-y-1">
                  {dayEvents.map(event => {
                    const colors = getColorClasses(event.color)
                    return (
                      <div
                        key={event.id}
                        className={`text-sm p-2 rounded ${colors.bg} ${colors.text}`}
                      >
                        <div className="font-medium">{event.title}</div>
                        <div className="text-xs opacity-75">
                          {format(new Date(event.startTime), 'h:mm a')}
                        </div>
                      </div>
                    )
                  })}
                  
                  {dayTasks.map(task => {
                    const colors = getColorClasses(task.color)
                    return (
                      <div
                        key={task.id}
                        className={`text-sm p-2 rounded ${colors.bg} ${colors.text}`}
                      >
                        <div className="font-medium">{task.title}</div>
                        <div className="text-xs opacity-75">
                          {format(new Date(task.startTime), 'h:mm a')}
                        </div>
                      </div>
                    )
                  })}
                </div>

                {dayTasks.length === 0 && dayEvents.length === 0 && (
                  <div className="text-sm text-gray-400 text-center py-4">
                    No items scheduled
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
