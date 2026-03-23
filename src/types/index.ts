export type Priority = 'critical' | 'high' | 'medium' | 'low'
export type Status = 'todo' | 'inprogress' | 'inreview' | 'done'
export type ViewMode = 'kanban' | 'list' | 'timeline'

export interface User {
  id: string
  name: string
  color: string
}

export interface Task {
  id: string
  title: string
  assigneeId: string
  priority: Priority
  status: Status
  startDate: string | null  // ISO date string or null
  dueDate: string           // ISO date string
}

export interface FilterState {
  statuses: Status[]
  priorities: Priority[]
  assignees: string[]
  dueDateFrom: string
  dueDateTo: string
}

export interface CollabUser {
  user: User
  taskId: string | null
}
