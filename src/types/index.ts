export type RepeatType = 'none' | 'daily' | 'weekly' | 'monthly'

export interface Task {
  id: string
  title: string
  description?: string
  startTime: string // ISO 8601 format
  endTime: string // ISO 8601 format
  date: string // YYYY-MM-DD
  completed: boolean
  color?: string
  category?: string
  repeatType?: RepeatType
  repeatUntil?: string // YYYY-MM-DD - when to stop repeating
  parentId?: string // If this is a repeated instance, reference to the original
  createdAt: string
  updatedAt: string
  syncedAt?: string
}

export interface Event {
  id: string
  title: string
  description?: string
  startTime: string
  endTime: string
  date: string
  location?: string
  color?: string
  category?: string
  repeatType?: RepeatType
  repeatUntil?: string // YYYY-MM-DD - when to stop repeating
  parentId?: string // If this is a repeated instance, reference to the original
  createdAt: string
  updatedAt: string
  syncedAt?: string
}

export type PlannerItem = Task | Event

export interface TimeSlot {
  time: string // HH:mm
  hour: number
  minute: number
}

export interface AIRequest {
  prompt: string
  date: string
  existingItems?: PlannerItem[]
}

export interface AIResponse {
  tasks: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>[]
  events: Omit<Event, 'id' | 'createdAt' | 'updatedAt'>[]
  message?: string
}

export interface SyncStatus {
  lastSync: string | null
  pendingChanges: number
  isOnline: boolean
}
