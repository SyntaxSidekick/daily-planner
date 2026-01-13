import { create } from 'zustand'
import { Task, Event } from '@/types'
import * as db from '@/lib/db'
import { formatDateForInput, generateRepeatedInstances } from '@/lib/utils'

interface PlannerState {
  tasks: Task[]
  events: Event[]
  selectedDate: string
  isLoading: boolean
  error: string | null
  
  // Actions
  setSelectedDate: (date: string) => void
  loadItems: (date: string) => Promise<void>
  loadItemsRange: (startDate: string, endDate: string) => Promise<void>
  addTask: (task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>
  updateTask: (task: Task) => Promise<void>
  deleteTask: (id: string) => Promise<void>
  toggleTaskComplete: (id: string) => Promise<void>
  addEvent: (event: Omit<Event, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>
  updateEvent: (event: Event) => Promise<void>
  deleteEvent: (id: string) => Promise<void>
  syncWithServer: () => Promise<void>
}

export const usePlannerStore = create<PlannerState>((set, get) => ({
  tasks: [],
  events: [],
  selectedDate: formatDateForInput(new Date()),
  isLoading: false,
  error: null,

  setSelectedDate: (date: string) => {
    set({ selectedDate: date })
    get().loadItems(date)
  },

  loadItems: async (date: string) => {
    set({ isLoading: true, error: null })
    try {
      const [dbTasks, dbEvents] = await Promise.all([
        db.getTasks(date),
        db.getEvents(date)
      ])
      
      // Generate repeated instances for the selected date
      const tasks = dbTasks.flatMap(task => generateRepeatedInstances(task, date, date))
      const events = dbEvents.flatMap(event => generateRepeatedInstances(event, date, date))
      
      set({ tasks, events, isLoading: false })
    } catch (error) {
      set({ error: 'Failed to load items', isLoading: false })
      console.error(error)
    }
  },

  loadItemsRange: async (startDate: string, endDate: string) => {
    set({ isLoading: true, error: null })
    try {
      const [dbTasks, dbEvents] = await Promise.all([
        db.getTasksByDateRange(startDate, endDate),
        db.getEventsByDateRange(startDate, endDate)
      ])
      
      // Generate repeated instances for the date range
      const tasks = dbTasks.flatMap(task => generateRepeatedInstances(task, startDate, endDate))
      const events = dbEvents.flatMap(event => generateRepeatedInstances(event, startDate, endDate))
      
      set({ tasks, events, isLoading: false })
    } catch (error) {
      set({ error: 'Failed to load items', isLoading: false })
      console.error(error)
    }
  },

  addTask: async (taskData) => {
    const now = new Date().toISOString()
    const task: Task = {
      ...taskData,
      id: `task-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      createdAt: now,
      updatedAt: now,
    }
    
    await db.addTask(task)
    set(state => ({ tasks: [...state.tasks, task].sort((a, b) => 
      a.startTime.localeCompare(b.startTime)
    )}))
  },

  updateTask: async (task) => {
    await db.updateTask(task)
    set(state => ({
      tasks: state.tasks.map(t => t.id === task.id ? task : t)
    }))
  },

  deleteTask: async (id) => {
    await db.deleteTask(id)
    set(state => ({
      tasks: state.tasks.filter(t => t.id !== id)
    }))
  },

  toggleTaskComplete: async (id) => {
    const task = get().tasks.find(t => t.id === id)
    if (task) {
      const updated = { ...task, completed: !task.completed }
      await get().updateTask(updated)
    }
  },

  addEvent: async (eventData) => {
    const now = new Date().toISOString()
    const event: Event = {
      ...eventData,
      id: `event-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      createdAt: now,
      updatedAt: now,
    }
    
    await db.addEvent(event)
    set(state => ({ events: [...state.events, event].sort((a, b) => 
      a.startTime.localeCompare(b.startTime)
    )}))
  },

  updateEvent: async (event) => {
    await db.updateEvent(event)
    set(state => ({
      events: state.events.map(e => e.id === event.id ? event : e)
    }))
  },

  deleteEvent: async (id) => {
    await db.deleteEvent(id)
    set(state => ({
      events: state.events.filter(e => e.id !== id)
    }))
  },

  syncWithServer: async () => {
    try {
      const [unsyncedTasks, unsyncedEvents] = await Promise.all([
        db.getUnsyncedTasks(),
        db.getUnsyncedEvents()
      ])

      if (unsyncedTasks.length === 0 && unsyncedEvents.length === 0) {
        return
      }

      const response = await fetch('/api/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tasks: unsyncedTasks,
          events: unsyncedEvents
        })
      })

      if (response.ok) {
        const now = new Date().toISOString()
        // Mark items as synced
        for (const task of unsyncedTasks) {
          task.syncedAt = now
          await db.updateTask(task)
        }
        for (const event of unsyncedEvents) {
          event.syncedAt = now
          await db.updateEvent(event)
        }
        await db.setSetting('lastSync', now)
      }
    } catch (error) {
      console.error('Sync failed:', error)
    }
  }
}))
