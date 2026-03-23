import { create } from 'zustand'
import { useMemo } from 'react'
import type { Task, FilterState, ViewMode, Status, CollabUser } from '../types'
import { generateTasks, USERS } from '../utils/seed'

interface AppState {
  tasks: Task[]
  view: ViewMode
  filters: FilterState
  collabUsers: CollabUser[]
  setView: (v: ViewMode) => void
  setFilters: (f: Partial<FilterState>) => void
  clearFilters: () => void
  updateTaskStatus: (taskId: string, status: Status) => void
  moveTask: (taskId: string, status: Status) => void
  setCollabUsers: (users: CollabUser[]) => void
}

const EMPTY_FILTERS: FilterState = {
  statuses: [],
  priorities: [],
  assignees: [],
  dueDateFrom: '',
  dueDateTo: '',
}

export const useStore = create<AppState>((set) => ({
  tasks: generateTasks(520),
  view: 'kanban',
  filters: { ...EMPTY_FILTERS },
  collabUsers: USERS.slice(1, 4).map((u) => ({ user: u, taskId: null })),

  setView: (view) => set({ view }),

  setFilters: (partial) =>
    set((s) => ({ filters: { ...s.filters, ...partial } })),

  clearFilters: () => set({ filters: { ...EMPTY_FILTERS } }),

  updateTaskStatus: (taskId, status) =>
    set((s) => ({
      tasks: s.tasks.map((t) => (t.id === taskId ? { ...t, status } : t)),
    })),

  moveTask: (taskId, status) =>
    set((s) => ({
      tasks: s.tasks.map((t) => (t.id === taskId ? { ...t, status } : t)),
    })),

  setCollabUsers: (collabUsers) => set({ collabUsers }),
}))

export function useFilteredTasks() {
  const tasks = useStore((s) => s.tasks)
  const filters = useStore((s) => s.filters)
  return useMemo(() => {
    return tasks.filter((t) => {
      if (filters.statuses.length && !filters.statuses.includes(t.status)) return false
      if (filters.priorities.length && !filters.priorities.includes(t.priority)) return false
      if (filters.assignees.length && !filters.assignees.includes(t.assigneeId)) return false
      if (filters.dueDateFrom && t.dueDate < filters.dueDateFrom) return false
      if (filters.dueDateTo && t.dueDate > filters.dueDateTo) return false
      return true
    })
  }, [tasks, filters])
}

export function useHasActiveFilters() {
  return useStore((s) => {
    const f = s.filters
    return (
      f.statuses.length > 0 ||
      f.priorities.length > 0 ||
      f.assignees.length > 0 ||
      !!f.dueDateFrom ||
      !!f.dueDateTo
    )
  })
}
