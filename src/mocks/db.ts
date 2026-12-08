import { z } from 'zod'
import {
  taskPrioritySchema,
  taskSchema,
  taskStatusSchema,
  userSchema,
  type Task,
  type TaskFormValues,
  type TaskPriority,
  type TaskStatus,
  type User,
} from '@/features/tasks/schemas'

const DB_STORAGE_KEY = 'task-dashboard-mock-db-v2'

const SEED_USERS: User[] = [
  {
    id: 'user-1',
    name: 'Aarav Shrestha',
    email: 'aarav.shrestha@taskdash.dev',
  },
  {
    id: 'user-2',
    name: 'Sita Gurung',
    email: 'sita.gurung@taskdash.dev',
  },
  {
    id: 'user-3',
    name: 'Bikash Tamang',
    email: 'bikash.tamang@taskdash.dev',
  },
  {
    id: 'user-4',
    name: 'Pratiksha Adhikari',
    email: 'pratiksha.adhikari@taskdash.dev',
  },
  {
    id: 'user-5',
    name: 'Rohan Maharjan',
    email: 'rohan.maharjan@taskdash.dev',
  },
  {
    id: 'user-6',
    name: 'John Doe',
    email: 'john.doe@taskdash.dev',
  },
]

interface SeedTemplate {
  title: string
  description: string
  status: TaskStatus
  priority: TaskPriority
  dueDate: string
  assignedUserId: string
}

const SEED_TEMPLATES: SeedTemplate[] = [
  {
    title: 'Buy groceries for the week',
    description: 'Pick up rice, lentils, vegetables, milk, and cooking oil.',
    status: 'in_progress',
    priority: 'high',
    dueDate: '2026-12-09',
    assignedUserId: 'user-1',
  },
  {
    title: 'Book dentist appointment',
    description: 'Schedule a routine check-up for a weekday morning.',
    status: 'todo',
    priority: 'medium',
    dueDate: '2026-12-11',
    assignedUserId: 'user-2',
  },
  {
    title: 'Pay electricity bill',
    description: 'Clear the monthly bill before the late fee applies.',
    status: 'todo',
    priority: 'high',
    dueDate: '2026-12-10',
    assignedUserId: 'user-3',
  },
  {
    title: 'Return library books',
    description: 'Drop off the three borrowed novels at the front desk.',
    status: 'done',
    priority: 'low',
    dueDate: '2026-12-01',
    assignedUserId: 'user-4',
  },
  {
    title: 'Fix the leaking kitchen tap',
    description: 'Call a plumber or replace the washer under the handle.',
    status: 'in_progress',
    priority: 'high',
    dueDate: '2026-11-30',
    assignedUserId: 'user-5',
  },
  {
    title: 'Water the balcony plants',
    description: 'Water the pots and remove any dry leaves.',
    status: 'todo',
    priority: 'low',
    dueDate: '2026-12-18',
    assignedUserId: 'user-6',
  },
  {
    title: 'Renew gym membership',
    description: 'Compare the quarterly and yearly plans before paying.',
    status: 'done',
    priority: 'medium',
    dueDate: '2026-12-06',
    assignedUserId: 'user-1',
  },
  {
    title: 'Plan weekend hike',
    description: 'Choose a trail, check the weather, and confirm who is coming.',
    status: 'in_progress',
    priority: 'medium',
    dueDate: '2026-12-14',
    assignedUserId: 'user-2',
  },
  {
    title: 'Sort old photographs',
    description: 'Group family photos by year and put the best ones in an album.',
    status: 'todo',
    priority: 'low',
    dueDate: '2026-12-22',
    assignedUserId: 'user-3',
  },
  {
    title: 'Submit house rent',
    description: 'Transfer the rent and keep the receipt.',
    status: 'in_progress',
    priority: 'high',
    dueDate: '2026-12-08',
    assignedUserId: 'user-4',
  },
  {
    title: 'Clean out the wardrobe',
    description: 'Set aside unused clothes for donation.',
    status: 'done',
    priority: 'low',
    dueDate: '2026-11-29',
    assignedUserId: 'user-5',
  },
  {
    title: 'Order birthday cake',
    description: 'Pick a chocolate cake and confirm the delivery time.',
    status: 'todo',
    priority: 'medium',
    dueDate: '2026-12-16',
    assignedUserId: 'user-6',
  },
  {
    title: 'Service the motorbike',
    description: 'Change the engine oil and check the brakes and tyres.',
    status: 'in_progress',
    priority: 'high',
    dueDate: '2026-12-12',
    assignedUserId: 'user-1',
  },
  {
    title: 'Try a new momo recipe',
    description: 'Make the filling and tomato chutney from scratch.',
    status: 'todo',
    priority: 'medium',
    dueDate: '2026-12-19',
    assignedUserId: 'user-2',
  },
  {
    title: 'Send thank-you cards',
    description: 'Write short notes to everyone who helped at the family event.',
    status: 'done',
    priority: 'low',
    dueDate: '2026-12-04',
    assignedUserId: 'user-3',
  },
  {
    title: 'Book bus tickets to Pokhara',
    description: 'Reserve window seats on a morning bus.',
    status: 'todo',
    priority: 'high',
    dueDate: '2026-12-12',
    assignedUserId: 'user-4',
  },
  {
    title: 'Repaint the bedroom wall',
    description: 'Choose a colour, buy paint, and cover the furniture first.',
    status: 'in_progress',
    priority: 'medium',
    dueDate: '2026-12-20',
    assignedUserId: 'user-5',
  },
  {
    title: 'Donate winter clothes',
    description: 'Pack warm jackets and blankets for the local collection drive.',
    status: 'todo',
    priority: 'medium',
    dueDate: '2026-12-15',
    assignedUserId: 'user-6',
  },
  {
    title: 'Get annual health check-up',
    description: 'Visit the clinic and collect the reports afterwards.',
    status: 'done',
    priority: 'high',
    dueDate: '2026-12-03',
    assignedUserId: 'user-1',
  },
  {
    title: 'Read one chapter before bed',
    description: 'Continue the current book and keep the phone away.',
    status: 'todo',
    priority: 'low',
    dueDate: '2026-12-23',
    assignedUserId: 'user-2',
  },
  {
    title: 'Organize the study desk',
    description: 'Clear loose papers, label folders, and tidy the drawers.',
    status: 'in_progress',
    priority: 'medium',
    dueDate: '2026-12-13',
    assignedUserId: 'user-3',
  },
  {
    title: 'Refill the gas cylinder',
    description: 'Call the dealer and arrange delivery before it runs out.',
    status: 'todo',
    priority: 'high',
    dueDate: '2026-12-09',
    assignedUserId: 'user-4',
  },
  {
    title: 'Wash the curtains',
    description: 'Take down the living room curtains and dry them in the sun.',
    status: 'done',
    priority: 'low',
    dueDate: '2026-11-28',
    assignedUserId: 'user-5',
  },
  {
    title: 'Practice guitar',
    description: 'Work on chord changes and learn one new strumming pattern.',
    status: 'in_progress',
    priority: 'medium',
    dueDate: '2026-12-17',
    assignedUserId: 'user-6',
  },
  {
    title: 'Renew vehicle registration',
    description: 'Carry the blue book and insurance papers to the office.',
    status: 'todo',
    priority: 'high',
    dueDate: '2026-12-11',
    assignedUserId: 'user-1',
  },
  {
    title: 'Buy new running shoes',
    description: 'Try on a few pairs and check the exchange policy.',
    status: 'done',
    priority: 'medium',
    dueDate: '2026-12-05',
    assignedUserId: 'user-2',
  },
  {
    title: 'Make a holiday movie list',
    description: 'Collect suggestions from friends for the year-end break.',
    status: 'todo',
    priority: 'low',
    dueDate: '2026-12-24',
    assignedUserId: 'user-3',
  },
  {
    title: 'Decorate the living room',
    description: 'Hang string lights and rearrange the cushions.',
    status: 'in_progress',
    priority: 'low',
    dueDate: '2026-12-20',
    assignedUserId: 'user-4',
  },
  {
    title: 'Collect passport from the office',
    description: 'Bring the receipt and citizenship card.',
    status: 'todo',
    priority: 'high',
    dueDate: '2026-12-10',
    assignedUserId: 'user-5',
  },
  {
    title: 'Frame the family portrait',
    description: 'Drop it at the framing shop and choose a wooden border.',
    status: 'done',
    priority: 'medium',
    dueDate: '2026-12-06',
    assignedUserId: 'user-6',
  },
  {
    title: 'Start a morning walk routine',
    description: 'Walk for thirty minutes at least four days a week.',
    status: 'todo',
    priority: 'low',
    dueDate: '2026-12-26',
    assignedUserId: 'user-1',
  },
  {
    title: 'Plan the year-end dinner',
    description: 'Pick a restaurant, confirm the guest count, and set a budget.',
    status: 'in_progress',
    priority: 'medium',
    dueDate: '2026-12-21',
    assignedUserId: 'user-2',
  },
  {
    title: 'Take the dog to the vet',
    description: 'Get the vaccination booster and ask about diet.',
    status: 'todo',
    priority: 'high',
    dueDate: '2026-12-14',
    assignedUserId: 'user-3',
  },
  {
    title: 'Repair the torn school bag',
    description: 'Take it to the tailor to fix the zip and strap.',
    status: 'done',
    priority: 'medium',
    dueDate: '2026-12-01',
    assignedUserId: 'user-4',
  },
  {
    title: 'Shop for New Year gifts',
    description: 'Make a list of names and buy small presents for each.',
    status: 'todo',
    priority: 'medium',
    dueDate: '2026-12-25',
    assignedUserId: 'user-5',
  },
  {
    title: 'File important documents',
    description: 'Put bills, certificates, and receipts into labelled folders.',
    status: 'in_progress',
    priority: 'high',
    dueDate: '2026-12-18',
    assignedUserId: 'user-6',
  },
  {
    title: 'Clean the water tank',
    description: 'Drain, scrub, and refill the rooftop tank.',
    status: 'done',
    priority: 'low',
    dueDate: '2026-11-27',
    assignedUserId: 'user-1',
  },
  {
    title: 'Call grandparents',
    description: 'Catch up and ask when they would like a visit.',
    status: 'todo',
    priority: 'medium',
    dueDate: '2026-12-13',
    assignedUserId: 'user-2',
  },
  {
    title: 'Replace the hallway light bulb',
    description: 'Buy an LED bulb of the same size and fit it.',
    status: 'done',
    priority: 'low',
    dueDate: '2026-12-02',
    assignedUserId: 'user-3',
  },
  {
    title: 'Prepare the monthly budget',
    description: 'List expected expenses and decide how much to save.',
    status: 'todo',
    priority: 'high',
    dueDate: '2026-12-28',
    assignedUserId: 'user-4',
  },
]

function createSeedTasks(): Task[] {
  const today = new Date()
  const baseTimestamp =
    Date.UTC(
      today.getUTCFullYear(),
      today.getUTCMonth(),
      today.getUTCDate(),
      8,
    ) - 23 * 24 * 60 * 60 * 1000
  const referenceDay = Date.parse('2026-12-08T00:00:00.000Z')

  return SEED_TEMPLATES.map((template, index) => {
    const createdAt = new Date(
      baseTimestamp + index * 6 * 60 * 60 * 1000,
    ).toISOString()
    const updatedAt = new Date(
      baseTimestamp + (index * 6 + 2) * 60 * 60 * 1000,
    ).toISOString()
    const offsetDays = Math.round(
      (Date.parse(`${template.dueDate}T00:00:00.000Z`) - referenceDay) /
        86_400_000,
    )
    const dueDate = new Date(
      Date.UTC(
        today.getUTCFullYear(),
        today.getUTCMonth(),
        today.getUTCDate() + offsetDays,
      ),
    )
      .toISOString()
      .slice(0, 10)

    return {
      id: `task-${index + 1}`,
      title: template.title,
      description: template.description,
      status: taskStatusSchema.parse(template.status),
      priority: taskPrioritySchema.parse(template.priority),
      dueDate,
      assignedUserId: template.assignedUserId,
      createdAt,
      updatedAt,
    }
  })
}

const persistedDbSchema = z.object({
  tasks: z.array(taskSchema),
  users: z.array(userSchema),
  nextId: z.number().int().min(1),
})

type DbState = z.infer<typeof persistedDbSchema>

function createInitialState(): DbState {
  const tasks = createSeedTasks()
  return {
    tasks,
    users: [...SEED_USERS],
    nextId: tasks.length + 1,
  }
}

function hydrateState(): DbState {
  try {
    const raw = window.localStorage.getItem(DB_STORAGE_KEY)
    if (!raw) return createInitialState()
    const parsed = persistedDbSchema.safeParse(JSON.parse(raw))
    if (parsed.success && parsed.data.users.length > 0) {
      return parsed.data
    }
  } catch {
    // Ignore invalid/unavailable storage and fall back to deterministic seed.
  }
  return createInitialState()
}

function persistState(state: DbState): void {
  try {
    window.localStorage.setItem(DB_STORAGE_KEY, JSON.stringify(state))
  } catch {
    // Ignore storage write errors (e.g., quota exceeded or restricted mode).
  }
}

const dbState: DbState = hydrateState()

function titleExists(title: string, excludeId?: string): boolean {
  const normalized = title.trim().toLowerCase()
  return dbState.tasks.some(
    (task) =>
      task.id !== excludeId && task.title.trim().toLowerCase() === normalized,
  )
}

function duplicateTitleError(): Error {
  return Object.assign(new Error('Validation failed'), {
    code: 'API_ERROR',
    status: 422,
    fieldErrors: { title: 'A task with this title already exists' },
  })
}

export const mockDb = {
  getUsers(): User[] {
    return [...dbState.users]
  },

  getTasks(): Task[] {
    return [...dbState.tasks]
  },

  getTaskById(id: string): Task | undefined {
    return dbState.tasks.find((task) => task.id === id)
  },

  hasDuplicateTitle(title: string, excludeId?: string): boolean {
    return titleExists(title, excludeId)
  },

  createTask(values: TaskFormValues): Task {
    if (titleExists(values.title)) throw duplicateTitleError()
    const now = new Date().toISOString()
    const newTask: Task = {
      id: `task-${dbState.nextId}`,
      title: values.title,
      description: values.description,
      status: values.status,
      priority: values.priority,
      dueDate: values.dueDate,
      assignedUserId: values.assignedUserId,
      createdAt: now,
      updatedAt: now,
    }
    dbState.nextId += 1
    dbState.tasks.unshift(newTask)
    persistState(dbState)
    return newTask
  },

  updateTask(id: string, values: TaskFormValues): Task | undefined {
    const index = dbState.tasks.findIndex((task) => task.id === id)
    if (index === -1) return undefined
    if (titleExists(values.title, id)) throw duplicateTitleError()

    const existing = dbState.tasks[index]
    if (!existing) return undefined
    const updated: Task = {
      ...existing,
      title: values.title,
      description: values.description,
      status: values.status,
      priority: values.priority,
      dueDate: values.dueDate,
      assignedUserId: values.assignedUserId,
      updatedAt: new Date().toISOString(),
    }
    dbState.tasks[index] = updated
    persistState(dbState)
    return updated
  },

  deleteTask(id: string): boolean {
    const index = dbState.tasks.findIndex((task) => task.id === id)
    if (index === -1) return false

    dbState.tasks.splice(index, 1)
    persistState(dbState)
    return true
  },
}