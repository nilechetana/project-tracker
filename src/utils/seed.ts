import type { Task, User, Priority, Status } from '../types'

export const USERS: User[] = [
  { id: 'u1', name: 'Alice Morgan', color: '#6366f1' },
  { id: 'u2', name: 'Bob Chen', color: '#f59e0b' },
  { id: 'u3', name: 'Carol Davis', color: '#10b981' },
  { id: 'u4', name: 'Dan Smith', color: '#ef4444' },
  { id: 'u5', name: 'Eva Brown', color: '#8b5cf6' },
  { id: 'u6', name: 'Frank Lee', color: '#06b6d4' },
]

const PRIORITIES: Priority[] = ['critical', 'high', 'medium', 'low']
const STATUSES: Status[] = ['todo', 'inprogress', 'inreview', 'done']

const TITLE_PREFIXES = [
  'Implement', 'Fix', 'Refactor', 'Design', 'Review', 'Update',
  'Create', 'Migrate', 'Optimize', 'Test', 'Deploy', 'Document',
  'Integrate', 'Build', 'Analyse', 'Configure', 'Debug', 'Audit',
]
const TITLE_SUBJECTS = [
  'authentication flow', 'dashboard layout', 'API endpoints', 'database schema',
  'user onboarding', 'payment gateway', 'notification system', 'search feature',
  'export functionality', 'admin panel', 'mobile responsiveness', 'CI/CD pipeline',
  'error handling', 'caching layer', 'email templates', 'analytics module',
  'file upload service', 'role permissions', 'dark mode', 'accessibility audit',
  'performance profiling', 'unit tests', 'integration tests', 'staging environment',
  'logging system', 'rate limiting', 'OAuth integration', 'data migration script',
]

function randomItem<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]
}

function addDays(date: Date, days: number): Date {
  const d = new Date(date)
  d.setDate(d.getDate() + days)
  return d
}

function toISO(date: Date): string {
  return date.toISOString().split('T')[0]
}

export function generateTasks(count = 520): Task[] {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const tasks: Task[] = []

  for (let i = 0; i < count; i++) {
    const priority = randomItem(PRIORITIES)
    const status = randomItem(STATUSES)
    const assigneeId = randomItem(USERS).id
    const title = `${randomItem(TITLE_PREFIXES)} ${randomItem(TITLE_SUBJECTS)}`

    // Vary due dates: some overdue (>7 days), some today, some future
    let dueOffset: number
    const r = Math.random()
    if (r < 0.1) dueOffset = 0                          // due today
    else if (r < 0.2) dueOffset = -(Math.floor(Math.random() * 20) + 8)  // overdue >7 days
    else if (r < 0.3) dueOffset = -(Math.floor(Math.random() * 7) + 1)   // overdue <=7 days
    else dueOffset = Math.floor(Math.random() * 30) + 1  // future

    const dueDate = toISO(addDays(today, dueOffset))

    // Some tasks have no start date (edge case)
    let startDate: string | null = null
    if (Math.random() > 0.2) {
      const startOffset = dueOffset - Math.floor(Math.random() * 14) - 1
      startDate = toISO(addDays(today, startOffset))
    }

    tasks.push({
      id: `task-${i + 1}`,
      title,
      assigneeId,
      priority,
      status,
      startDate,
      dueDate,
    })
  }

  return tasks
}
