import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { format, parseISO, addDays, addWeeks, addMonths, isBefore, isAfter, startOfDay } from 'date-fns'
import { Task, Event } from '@/types'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
}

export function formatTime(time: string): string {
  return time
}

export function formatDate(date: string): string {
  return format(parseISO(date), 'MMM dd, yyyy')
}

export function formatDateForInput(date: Date): string {
  return format(date, 'yyyy-MM-dd')
}

export function formatTimeForInput(date: Date): string {
  return format(date, 'HH:mm')
}

export function createTimeSlots(): { time: string; hour: number; minute: number }[] {
  const slots = []
  for (let hour = 0; hour < 24; hour++) {
    for (let minute = 0; minute < 60; minute += 5) {
      const timeStr = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`
      slots.push({ time: timeStr, hour, minute })
    }
  }
  return slots
}

export function getTimeSlotIndex(time: string): number {
  const [hour, minute] = time.split(':').map(Number)
  return (hour * 12) + (minute / 5)
}

export function calculateDuration(startTime: string, endTime: string): number {
  const startIndex = getTimeSlotIndex(startTime)
  const endIndex = getTimeSlotIndex(endTime)
  return endIndex - startIndex
}

export const COLORS = [
  { name: 'Blue', value: '#3B82F6' },
  { name: 'Purple', value: '#8B5CF6' },
  { name: 'Pink', value: '#EC4899' },
  { name: 'Red', value: '#EF4444' },
  { name: 'Orange', value: '#F97316' },
  { name: 'Yellow', value: '#EAB308' },
  { name: 'Green', value: '#10B981' },
  { name: 'Teal', value: '#14B8A6' },
  { name: 'Indigo', value: '#6366F1' },
]

export function getColorClasses(color?: string) {
  const colorMap: Record<string, { bg: string; border: string; text: string }> = {
    '#3B82F6': { bg: 'bg-blue-100', border: 'border-blue-500', text: 'text-blue-900' },
    '#8B5CF6': { bg: 'bg-purple-100', border: 'border-purple-500', text: 'text-purple-900' },
    '#EC4899': { bg: 'bg-pink-100', border: 'border-pink-500', text: 'text-pink-900' },
    '#EF4444': { bg: 'bg-red-100', border: 'border-red-500', text: 'text-red-900' },
    '#F97316': { bg: 'bg-orange-100', border: 'border-orange-500', text: 'text-orange-900' },
    '#EAB308': { bg: 'bg-yellow-100', border: 'border-yellow-500', text: 'text-yellow-900' },
    '#10B981': { bg: 'bg-green-100', border: 'border-green-500', text: 'text-green-900' },
    '#14B8A6': { bg: 'bg-teal-100', border: 'border-teal-500', text: 'text-teal-900' },
    '#6366F1': { bg: 'bg-indigo-100', border: 'border-indigo-500', text: 'text-indigo-900' },
  }
  return colorMap[color || '#3B82F6'] || colorMap['#3B82F6']
}

// Generate repeated instances of a task or event
export function generateRepeatedInstances<T extends Task | Event>(
  item: T,
  startDate: string,
  endDate: string
): T[] {
  // If item doesn't repeat, return just the original if it's in range
  if (!item.repeatType || item.repeatType === 'none') {
    const itemDate = startOfDay(parseISO(item.date))
    const rangeStart = startOfDay(parseISO(startDate))
    const rangeEnd = startOfDay(parseISO(endDate))
    
    if (!isBefore(itemDate, rangeStart) && !isAfter(itemDate, rangeEnd)) {
      return [item]
    }
    return []
  }

  const instances: T[] = []
  const itemDate = startOfDay(parseISO(item.date))
  const rangeStart = startOfDay(parseISO(startDate))
  const rangeEnd = startOfDay(parseISO(endDate))
  const repeatUntilDate = item.repeatUntil ? startOfDay(parseISO(item.repeatUntil)) : null

  let currentDate = itemDate

  // Generate instances up to the repeat end date or range end date
  while (!isAfter(currentDate, rangeEnd)) {
    // Check if we've passed the repeat end date
    if (repeatUntilDate && isAfter(currentDate, repeatUntilDate)) {
      break
    }

    // If this date is within the requested range, create an instance
    if (!isBefore(currentDate, rangeStart)) {
      const instanceDate = format(currentDate, 'yyyy-MM-dd')
      
      // Create a new instance with the updated date
      const instance = {
        ...item,
        id: currentDate.getTime() === itemDate.getTime() ? item.id : `${item.id}-${instanceDate}`,
        date: instanceDate,
        parentId: currentDate.getTime() === itemDate.getTime() ? undefined : item.id,
      } as T

      instances.push(instance)
    }

    // Move to next occurrence based on repeat type
    switch (item.repeatType) {
      case 'daily':
        currentDate = addDays(currentDate, 1)
        break
      case 'weekly':
        currentDate = addWeeks(currentDate, 1)
        break
      case 'monthly':
        currentDate = addMonths(currentDate, 1)
        break
      default:
        // Should not happen, but break the loop
        break
    }
  }

  return instances
}
