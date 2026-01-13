import { openDB, DBSchema, IDBPDatabase } from 'idb'
import { Task, Event } from '@/types'

interface PlannerDB extends DBSchema {
  tasks: {
    key: string
    value: Task
    indexes: { 'by-date': string; 'by-sync': string }
  }
  events: {
    key: string
    value: Event
    indexes: { 'by-date': string; 'by-sync': string }
  }
  settings: {
    key: string
    value: any
  }
}

const DB_NAME = 'daily-planner-db'
const DB_VERSION = 1

let dbPromise: Promise<IDBPDatabase<PlannerDB>> | null = null

export async function getDB(): Promise<IDBPDatabase<PlannerDB>> {
  if (!dbPromise) {
    dbPromise = openDB<PlannerDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        // Tasks store
        if (!db.objectStoreNames.contains('tasks')) {
          const taskStore = db.createObjectStore('tasks', { keyPath: 'id' })
          taskStore.createIndex('by-date', 'date')
          taskStore.createIndex('by-sync', 'syncedAt')
        }

        // Events store
        if (!db.objectStoreNames.contains('events')) {
          const eventStore = db.createObjectStore('events', { keyPath: 'id' })
          eventStore.createIndex('by-date', 'date')
          eventStore.createIndex('by-sync', 'syncedAt')
        }

        // Settings store
        if (!db.objectStoreNames.contains('settings')) {
          db.createObjectStore('settings', { keyPath: 'key' })
        }
      },
    })
  }
  return dbPromise
}

// Tasks CRUD
export async function getTasks(date?: string): Promise<Task[]> {
  const db = await getDB()
  if (date) {
    return db.getAllFromIndex('tasks', 'by-date', date)
  }
  return db.getAll('tasks')
}

export async function getTask(id: string): Promise<Task | undefined> {
  const db = await getDB()
  return db.get('tasks', id)
}

export async function addTask(task: Task): Promise<void> {
  const db = await getDB()
  await db.put('tasks', task)
}

export async function updateTask(task: Task): Promise<void> {
  const db = await getDB()
  task.updatedAt = new Date().toISOString()
  await db.put('tasks', task)
}

export async function deleteTask(id: string): Promise<void> {
  const db = await getDB()
  await db.delete('tasks', id)
}

// Events CRUD
export async function getEvents(date?: string): Promise<Event[]> {
  const db = await getDB()
  if (date) {
    return db.getAllFromIndex('events', 'by-date', date)
  }
  return db.getAll('events')
}

export async function getEvent(id: string): Promise<Event | undefined> {
  const db = await getDB()
  return db.get('events', id)
}

export async function addEvent(event: Event): Promise<void> {
  const db = await getDB()
  await db.put('events', event)
}

export async function updateEvent(event: Event): Promise<void> {
  const db = await getDB()
  event.updatedAt = new Date().toISOString()
  await db.put('events', event)
}

export async function deleteEvent(id: string): Promise<void> {
  const db = await getDB()
  await db.delete('events', id)
}

// Settings
export async function getSetting(key: string): Promise<any> {
  const db = await getDB()
  const setting = await db.get('settings', key)
  return setting?.value
}

export async function setSetting(key: string, value: any): Promise<void> {
  const db = await getDB()
  await db.put('settings', { key, value })
}

// Get items by date range
export async function getTasksByDateRange(startDate: string, endDate: string): Promise<Task[]> {
  const db = await getDB()
  const allTasks = await db.getAll('tasks')
  return allTasks.filter(task => task.date >= startDate && task.date <= endDate)
}

export async function getEventsByDateRange(startDate: string, endDate: string): Promise<Event[]> {
  const db = await getDB()
  const allEvents = await db.getAll('events')
  return allEvents.filter(event => event.date >= startDate && event.date <= endDate)
}

// Get unsynced items
export async function getUnsyncedTasks(): Promise<Task[]> {
  const db = await getDB()
  const allTasks = await db.getAll('tasks')
  return allTasks.filter(task => !task.syncedAt || task.updatedAt > task.syncedAt)
}

export async function getUnsyncedEvents(): Promise<Event[]> {
  const db = await getDB()
  const allEvents = await db.getAll('events')
  return allEvents.filter(event => !event.syncedAt || event.updatedAt > event.syncedAt)
}
