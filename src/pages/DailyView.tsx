import { useState, useEffect } from 'react'
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react'
import { format, addDays, subDays } from 'date-fns'
import { usePlannerStore } from '@/store/planner'
import { formatDateForInput } from '@/lib/utils'
import TimeGrid from '@/components/TimeGrid'

export default function DailyView() {
  const { selectedDate, setSelectedDate, loadItems } = usePlannerStore()
  const [currentDate, setCurrentDate] = useState(new Date(selectedDate))

  useEffect(() => {
    const dateStr = formatDateForInput(currentDate)
    setSelectedDate(dateStr)
  }, [currentDate, setSelectedDate])

  const goToPrevDay = () => setCurrentDate(subDays(currentDate, 1))
  const goToNextDay = () => setCurrentDate(addDays(currentDate, 1))
  const goToToday = () => setCurrentDate(new Date())

  return (
    <div className="h-full flex flex-col">
      {/* Date Navigation */}
      <div className="bg-white border-b p-4 sticky top-0 z-10">
        <div className="flex items-center justify-between mb-2">
          <button
            onClick={goToPrevDay}
            className="p-2 hover:bg-gray-100 rounded-lg"
            aria-label="Previous day"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          
          <div className="text-center">
            <h2 className="text-lg font-semibold">
              {format(currentDate, 'EEEE')}
            </h2>
            <p className="text-sm text-gray-600">
              {format(currentDate, 'MMMM d, yyyy')}
            </p>
          </div>
          
          <button
            onClick={goToNextDay}
            className="p-2 hover:bg-gray-100 rounded-lg"
            aria-label="Next day"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
        
        <button
          onClick={goToToday}
          className="w-full btn-secondary text-sm py-2"
        >
          Today
        </button>
      </div>

      {/* Time Grid */}
      <div className="flex-1 overflow-y-auto p-4">
        <TimeGrid date={selectedDate} />
      </div>
    </div>
  )
}
