import { format, isBefore, parseISO, startOfDay } from 'date-fns'
import type { Task } from './types'

/**
 * Formats an ISO date string (YYYY-MM-DD or timestamp) into a concise display label.
 */
export function formatTaskDate(dateValue: string): string {
  try {
    return format(parseISO(dateValue), 'MMM d, yyyy')
  } catch {
    return dateValue
  }
}

export function getTaskDueDate(task: Pick<Task, 'dueDate' | 'status'>) {
  return {
    label: formatTaskDate(task.dueDate),
    overdue: isTaskOverdue(task),
  }
}

/**
 * Returns true when an incomplete task's due date is strictly before today.
 */
export function isTaskOverdue(task: Pick<Task, 'dueDate' | 'status'>): boolean {
  if (task.status === 'done') return false
  try {
    return isBefore(startOfDay(parseISO(task.dueDate)), startOfDay(new Date()))
  } catch {
    return false
  }
}
