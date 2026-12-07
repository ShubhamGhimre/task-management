import { format, isBefore, parseISO, startOfDay } from 'date-fns'
import type { Task } from './types'

const DATE_ONLY_PATTERN = /^\d{4}-\d{2}-\d{2}$/
const UTC_MIDNIGHT_ISO_PATTERN = /^\d{4}-\d{2}-\d{2}T00:00:00(?:\.000)?Z$/

function parseCalendarDate(dateValue: string): Date {
  const trimmed = dateValue.trim()
  if (UTC_MIDNIGHT_ISO_PATTERN.test(trimmed)) {
    return parseISO(trimmed.slice(0, 10))
  }
  return parseISO(trimmed)
}

/**
 * Converts a stored ISO date or yyyy-MM-dd string into yyyy-MM-dd for `<input type="date">`.
 */
export function toDateInputValue(dateValue: string): string {
  const trimmed = dateValue.trim()
  if (!trimmed) return ''
  if (DATE_ONLY_PATTERN.test(trimmed)) return trimmed
  if (UTC_MIDNIGHT_ISO_PATTERN.test(trimmed)) return trimmed.slice(0, 10)
  try {
    return format(parseISO(trimmed), 'yyyy-MM-dd')
  } catch {
    return ''
  }
}

/**
 * Converts a `<input type="date">` yyyy-MM-dd value into an ISO 8601 timestamp for submission.
 */
export function toIsoDueDate(dateInput: string): string {
  const trimmed = dateInput.trim()
  if (!trimmed) return ''
  if (DATE_ONLY_PATTERN.test(trimmed)) {
    return new Date(`${trimmed}T00:00:00.000Z`).toISOString()
  }
  const timestamp = Date.parse(trimmed)
  return Number.isNaN(timestamp) ? trimmed : new Date(timestamp).toISOString()
}

/**
 * Formats an ISO date string (YYYY-MM-DD or timestamp) into a concise display label.
 */
export function formatTaskDate(dateValue: string): string {
  try {
    return format(parseCalendarDate(dateValue), 'MMM d, yyyy')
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
    return isBefore(startOfDay(parseCalendarDate(task.dueDate)), startOfDay(new Date()))
  } catch {
    return false
  }
}
