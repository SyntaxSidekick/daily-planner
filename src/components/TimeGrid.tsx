import { useState } from 'react'
import { usePlannerStore } from '@/store/planner'
import { Plus, Check, X, Clock } from 'lucide-react'
import { format } from 'date-fns'
import { createTimeSlots, getColorClasses, COLORS, calculateDuration } from '@/lib/utils'
import { Task, Event, RepeatType } from '@/types'

interface TimeSlotProps {
  time: string
  tasks: Task[]
  events: Event[]
  onAddTask: (time: string) => void
  onAddEvent: (time: string) => void
  onTaskClick: (task: Task) => void
  onEventClick: (event: Event) => void
}

function TimeSlotRow({ time, tasks, events, onAddTask, onAddEvent, onTaskClick, onEventClick }: TimeSlotProps) {
  const [showMenu, setShowMenu] = useState(false)

  return (
    <div className="time-slot flex">
      <div className="w-16 flex-shrink-0 pr-2 text-xs text-gray-500 pt-1">
        {time.endsWith(':00') && time}
      </div>
      <div className="flex-1 relative">
        {/* Tasks */}
        {tasks.map(task => {
          const colors = getColorClasses(task.color)
          const startTime = task.startTime.slice(11, 16)
          const endTime = task.endTime.slice(11, 16)
          const duration = calculateDuration(startTime, endTime)
          const heightInRem = duration * 3.75 // 3.75rem per slot (60px)
          
          return (
            <div
              key={task.id}
              className={`task-card absolute left-0 right-0 ${colors.bg} ${colors.text} overflow-hidden`}
              style={{ height: `${heightInRem}rem` }}
              onClick={() => onTaskClick(task)}
            >
              <div className="flex items-start gap-2 h-full">
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    usePlannerStore.getState().toggleTaskComplete(task.id)
                  }}
                  className={`w-5 h-5 rounded border-2 flex-shrink-0 mt-0.5 ${
                    task.completed ? 'bg-green-500 border-green-500' : 'border-gray-400'
                  }`}
                >
                  {task.completed && <Check className="w-4 h-4 text-white" />}
                </button>
                <div className="flex-1 min-w-0">
                  <div className={`font-medium ${task.completed ? 'line-through' : ''}`}>
                    {task.title}
                  </div>
                  {task.description && (
                    <div className="text-xs opacity-75 mt-1">{task.description}</div>
                  )}
                  <div className="flex items-center gap-2 text-xs opacity-75 mt-1">
                    <Clock className="w-3 h-3" />
                    {format(new Date(task.startTime), 'h:mm a')} - 
                    {format(new Date(task.endTime), 'h:mm a')}
                  </div>
                </div>
              </div>
            </div>
          )
        })}

        {/* Events */}
        {events.map(event => {
          const colors = getColorClasses(event.color)
          const startTime = event.startTime.slice(11, 16)
          const endTime = event.endTime.slice(11, 16)
          const duration = calculateDuration(startTime, endTime)
          const heightInRem = duration * 3.75 // 3.75rem per slot (60px)
          
          return (
            <div
              key={event.id}
              className={`event-card absolute left-0 right-0 ${colors.bg} ${colors.border} ${colors.text} overflow-hidden`}
              style={{ height: `${heightInRem}rem` }}
              onClick={() => onEventClick(event)}
            >
              <div className="font-medium">{event.title}</div>
              {event.location && (
                <div className="text-xs opacity-75 mt-1">📍 {event.location}</div>
              )}
              <div className="flex items-center gap-2 text-xs opacity-75 mt-1">
                <Clock className="w-3 h-3" />
                {format(new Date(event.startTime), 'h:mm a')} - 
                {format(new Date(event.endTime), 'h:mm a')}
              </div>
            </div>
          )
        })}

        {/* Add button */}
        {tasks.length === 0 && events.length === 0 && (
          <div className="absolute inset-0 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
            <button
              onClick={() => setShowMenu(!showMenu)}
              className="p-1 bg-primary-100 rounded-full hover:bg-primary-200"
            >
              <Plus className="w-4 h-4 text-primary-600" />
            </button>
            {showMenu && (
              <div className="absolute top-0 left-1/2 -translate-x-1/2 bg-white shadow-lg rounded-lg p-2 z-20">
                <button
                  onClick={() => {
                    onAddTask(time)
                    setShowMenu(false)
                  }}
                  className="block w-full text-left px-3 py-2 hover:bg-gray-100 rounded text-sm"
                >
                  Add Task
                </button>
                <button
                  onClick={() => {
                    onAddEvent(time)
                    setShowMenu(false)
                  }}
                  className="block w-full text-left px-3 py-2 hover:bg-gray-100 rounded text-sm"
                >
                  Add Event
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default function TimeGrid({ date }: { date: string }) {
  const { tasks, events } = usePlannerStore()
  const [editingItem, setEditingItem] = useState<{ type: 'task' | 'event', item?: Task | Event, time?: string } | null>(null)
  const timeSlots = createTimeSlots()

  const getItemsForTimeSlot = (time: string) => {
    // Extract time portion (HH:mm) from ISO datetime string and compare
    const tasksAtTime = tasks.filter(t => {
      const taskTime = t.startTime.slice(11, 16) // Extract HH:mm from YYYY-MM-DDTHH:mm:ss
      return taskTime === time
    })
    const eventsAtTime = events.filter(e => {
      const eventTime = e.startTime.slice(11, 16) // Extract HH:mm from YYYY-MM-DDTHH:mm:ss
      return eventTime === time
    })
    return { tasks: tasksAtTime, events: eventsAtTime }
  }

  return (
    <div className="relative">
      {timeSlots.map(slot => {
        const { tasks: slotTasks, events: slotEvents } = getItemsForTimeSlot(slot.time)
        return (
          <TimeSlotRow
            key={slot.time}
            time={slot.time}
            tasks={slotTasks}
            events={slotEvents}
            onAddTask={(time) => setEditingItem({ type: 'task', time })}
            onAddEvent={(time) => setEditingItem({ type: 'event', time })}
            onTaskClick={(task) => setEditingItem({ type: 'task', item: task })}
            onEventClick={(event) => setEditingItem({ type: 'event', item: event })}
          />
        )
      })}

      {editingItem && (
        <EditModal
          type={editingItem.type}
          item={editingItem.item}
          defaultTime={editingItem.time}
          date={date}
          onClose={() => setEditingItem(null)}
        />
      )}
    </div>
  )
}

interface EditModalProps {
  type: 'task' | 'event'
  item?: Task | Event
  defaultTime?: string
  date: string
  onClose: () => void
}

function EditModal({ type, item, defaultTime, date, onClose }: EditModalProps) {
  const { addTask, updateTask, deleteTask, addEvent, updateEvent, deleteEvent } = usePlannerStore()
  
  const [title, setTitle] = useState(item?.title || '')
  const [description, setDescription] = useState(item?.description || '')
  const [startTime, setStartTime] = useState(item?.startTime.slice(11, 16) || defaultTime || '09:00')
  const [endTime, setEndTime] = useState(item?.endTime.slice(11, 16) || defaultTime || '10:00')
  const [location, setLocation] = useState((item as Event)?.location || '')
  const [color, setColor] = useState(item?.color || COLORS[0].value)
  const [category, setCategory] = useState(item?.category || '')
  const [repeatType, setRepeatType] = useState<RepeatType>(item?.repeatType || 'none')
  const [repeatUntil, setRepeatUntil] = useState(item?.repeatUntil || '')

  const handleSave = async () => {
    const baseData = {
      title,
      description,
      startTime: `${date}T${startTime}:00`,
      endTime: `${date}T${endTime}:00`,
      date,
      color,
      category,
      repeatType,
      repeatUntil: repeatType !== 'none' ? repeatUntil : undefined,
    }

    if (type === 'task') {
      if (item) {
        await updateTask({ ...(item as Task), ...baseData })
      } else {
        await addTask({ ...baseData, completed: false })
      }
    } else {
      if (item) {
        await updateEvent({ ...(item as Event), ...baseData, location })
      } else {
        await addEvent({ ...baseData, location })
      }
    }
    onClose()
  }

  const handleDelete = async () => {
    if (item) {
      if (type === 'task') {
        await deleteTask(item.id)
      } else {
        await deleteEvent(item.id)
      }
      onClose()
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-end sm:items-center justify-center">
      <div className="bg-white w-full sm:max-w-md sm:rounded-lg max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b p-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">
            {item ? 'Edit' : 'New'} {type === 'task' ? 'Task' : 'Event'}
          </h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="input-field"
              placeholder="Enter title"
              autoFocus
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="input-field"
              rows={3}
              placeholder="Add details..."
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Start Time</label>
              <input
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">End Time</label>
              <input
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="input-field"
              />
            </div>
          </div>

          {type === 'event' && (
            <div>
              <label className="block text-sm font-medium mb-1">Location</label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="input-field"
                placeholder="Add location"
              />
            </div>
          )}

          <div>
            <label className="block text-sm font-medium mb-1">Color</label>
            <div className="flex gap-2 flex-wrap">
              {COLORS.map(c => (
                <button
                  key={c.value}
                  onClick={() => setColor(c.value)}
                  className={`w-10 h-10 rounded-full border-2 ${
                    color === c.value ? 'border-gray-900' : 'border-gray-300'
                  }`}
                  style={{ backgroundColor: c.value }}
                  aria-label={c.name}
                />
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Category (optional)</label>
            <input
              type="text"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="input-field"
              placeholder="e.g., Work, Personal"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Repeat</label>
            <select
              value={repeatType}
              onChange={(e) => setRepeatType(e.target.value as RepeatType)}
              className="input-field"
            >
              <option value="none">Does not repeat</option>
              <option value="daily">Daily</option>
              <option value="weekly">Weekly</option>
              <option value="monthly">Monthly</option>
            </select>
          </div>

          {repeatType !== 'none' && (
            <div>
              <label className="block text-sm font-medium mb-1">Repeat Until</label>
              <input
                type="date"
                value={repeatUntil}
                onChange={(e) => setRepeatUntil(e.target.value)}
                className="input-field"
                min={date}
              />
            </div>
          )}
        </div>

        <div className="sticky bottom-0 bg-white border-t p-4 flex gap-2">
          {item && (
            <button onClick={handleDelete} className="btn-secondary flex-1">
              Delete
            </button>
          )}
          <button onClick={handleSave} className="btn-primary flex-1" disabled={!title}>
            {item ? 'Save' : 'Create'}
          </button>
        </div>
      </div>
    </div>
  )
}
