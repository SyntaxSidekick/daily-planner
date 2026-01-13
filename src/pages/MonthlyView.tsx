import { useState, useEffect } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { 
  format, 
  startOfMonth, 
  endOfMonth, 
  eachDayOfInterval,
  addMonths,
  subMonths,
  isSameMonth,
  isToday,
  startOfWeek,
  endOfWeek
} from 'date-fns'
import { usePlannerStore } from '@/store/planner'
import { formatDateForInput } from '@/lib/utils'

export default function MonthlyView() {
  const [currentMonth, setCurrentMonth] = useState(new Date())
  const { tasks, events, loadItemsRange } = usePlannerStore()

  const monthStart = startOfMonth(currentMonth)
  const monthEnd = endOfMonth(currentMonth)
  const calendarStart = startOfWeek(monthStart, { weekStartsOn: 0 })
  const calendarEnd = endOfWeek(monthEnd, { weekStartsOn: 0 })

  useEffect(() => {
    loadItemsRange(formatDateForInput(calendarStart), formatDateForInput(calendarEnd))
  }, [currentMonth, loadItemsRange])

  const goToPrevMonth = () => setCurrentMonth(subMonths(currentMonth, 1))
  const goToNextMonth = () => setCurrentMonth(addMonths(currentMonth, 1))
  const goToThisMonth = () => setCurrentMonth(new Date())

  const calendarDays = eachDayOfInterval({ start: calendarStart, end: calendarEnd })

  const getItemCountForDate = (date: Date) => {
    const dateStr = formatDateForInput(date)
    const taskCount = tasks.filter(t => t.date === dateStr).length
    const eventCount = events.filter(e => e.date === dateStr).length
    return taskCount + eventCount
  }

  return (
    <div className="h-full flex flex-col">
      {/* Month Navigation */}
      <div className="bg-white border-b p-4 sticky top-0 z-10">
        <div className="flex items-center justify-between mb-2">
          <button
            onClick={goToPrevMonth}
            className="p-2 hover:bg-gray-100 rounded-lg"
            aria-label="Previous month"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          
          <h2 className="text-lg font-semibold">
            {format(currentMonth, 'MMMM yyyy')}
          </h2>
          
          <button
            onClick={goToNextMonth}
            className="p-2 hover:bg-gray-100 rounded-lg"
            aria-label="Next month"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
        
        <button
          onClick={goToThisMonth}
          className="w-full btn-secondary text-sm py-2"
        >
          This Month
        </button>
      </div>

      {/* Calendar Grid */}
      <div className="flex-1 overflow-auto p-4">
        {/* Weekday headers */}
        <div className="grid grid-cols-7 gap-1 mb-2">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
            <div key={day} className="text-center text-xs font-semibold text-gray-600 py-2">
              {day}
            </div>
          ))}
        </div>

        {/* Calendar days */}
        <div className="grid grid-cols-7 gap-1">
          {calendarDays.map(day => {
            const itemCount = getItemCountForDate(day)
            const isCurrentMonth = isSameMonth(day, currentMonth)
            const today = isToday(day)
            
            return (
              <div
                key={day.toISOString()}
                className={`
                  aspect-square border rounded-lg p-1 text-sm
                  ${isCurrentMonth ? 'bg-white' : 'bg-gray-50'}
                  ${today ? 'border-primary-500 bg-primary-50' : 'border-gray-200'}
                `}
              >
                <div className={`
                  text-center font-medium
                  ${!isCurrentMonth && 'text-gray-400'}
                  ${today && 'text-primary-600'}
                `}>
                  {format(day, 'd')}
                </div>
                
                {itemCount > 0 && (
                  <div className="flex justify-center mt-1">
                    <div className="bg-primary-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                      {itemCount}
                    </div>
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
