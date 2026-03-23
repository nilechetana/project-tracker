import { useState, useRef, useCallback, useEffect } from 'react'
import { useStore, useFilteredTasks } from '../store/useStore'
import { PriorityBadge } from './PriorityBadge'
import { Avatar } from './Avatar'
import { formatDueDate, isOverdue, daysDiff } from '../utils/date'
import { USERS } from '../utils/seed'
import type { Task, Priority, Status } from '../types'

type SortKey = 'title' | 'priority' | 'dueDate'
type SortDir = 'asc' | 'desc'

const PRIORITY_ORDER: Record<Priority, number> = { critical: 0, high: 1, medium: 2, low: 3 }
const STATUS_OPTIONS: { value: Status; label: string }[] = [
  { value: 'todo', label: 'To Do' },
  { value: 'inprogress', label: 'In Progress' },
  { value: 'inreview', label: 'In Review' },
  { value: 'done', label: 'Done' },
]

const ROW_HEIGHT = 48
const BUFFER = 5

function sortTasks(tasks: Task[], key: SortKey, dir: SortDir): Task[] {
  return [...tasks].sort((a, b) => {
    let cmp = 0
    if (key === 'title') cmp = a.title.localeCompare(b.title)
    else if (key === 'priority') cmp = PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority]
    else if (key === 'dueDate') cmp = a.dueDate.localeCompare(b.dueDate)
    return dir === 'asc' ? cmp : -cmp
  })
}

export function ListView() {
  const tasks = useFilteredTasks()
  const updateTaskStatus = useStore((s) => s.updateTaskStatus)

  const [sortKey, setSortKey] = useState<SortKey>('dueDate')
  const [sortDir, setSortDir] = useState<SortDir>('asc')
  const [scrollTop, setScrollTop] = useState(0)
  const containerRef = useRef<HTMLDivElement>(null)
  const [containerHeight, setContainerHeight] = useState(600)

  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const ro = new ResizeObserver(() => setContainerHeight(el.clientHeight))
    ro.observe(el)
    setContainerHeight(el.clientHeight)
    return () => ro.disconnect()
  }, [])

  const sorted = sortTasks(tasks, sortKey, sortDir)
  const totalHeight = sorted.length * ROW_HEIGHT

  const startIndex = Math.max(0, Math.floor(scrollTop / ROW_HEIGHT) - BUFFER)
  const visibleCount = Math.ceil(containerHeight / ROW_HEIGHT) + BUFFER * 2
  const endIndex = Math.min(sorted.length, startIndex + visibleCount)
  const visibleTasks = sorted.slice(startIndex, endIndex)

  const onScroll = useCallback((e: React.UIEvent<HTMLDivElement>) => {
    setScrollTop(e.currentTarget.scrollTop)
  }, [])

  function toggleSort(key: SortKey) {
    if (sortKey === key) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
    else { setSortKey(key); setSortDir('asc') }
  }

  function SortIcon({ k }: { k: SortKey }) {
    if (sortKey !== k) return <span className="text-gray-300 ml-1">↕</span>
    return <span className="text-indigo-600 ml-1">{sortDir === 'asc' ? '↑' : '↓'}</span>
  }

  if (sorted.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-3 text-gray-400">
        <span className="text-4xl">🔍</span>
        <p className="text-sm font-medium">No tasks match your filters</p>
        <button
          onClick={() => useStore.getState().clearFilters()}
          className="text-xs text-indigo-600 underline hover:text-indigo-800"
        >
          Clear filters
        </button>
      </div>
    )
  }

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="grid grid-cols-[2fr_1fr_1fr_1fr_1fr] gap-2 px-4 py-2 bg-gray-50 border-b border-gray-200 text-xs font-semibold text-gray-500 uppercase tracking-wide">
        <button className="text-left flex items-center" onClick={() => toggleSort('title')}>
          Title <SortIcon k="title" />
        </button>
        <button className="text-left flex items-center" onClick={() => toggleSort('priority')}>
          Priority <SortIcon k="priority" />
        </button>
        <button className="text-left flex items-center" onClick={() => toggleSort('dueDate')}>
          Due Date <SortIcon k="dueDate" />
        </button>
        <span>Assignee</span>
        <span>Status</span>
      </div>

      {/* Virtual scroll container */}
      <div
        ref={containerRef}
        className="flex-1 overflow-y-auto relative"
        onScroll={onScroll}
      >
        {/* Total height spacer */}
        <div style={{ height: totalHeight, position: 'relative' }}>
          {/* Visible rows absolutely positioned */}
          {visibleTasks.map((task, i) => {
            const absoluteIndex = startIndex + i
            const overdue = isOverdue(task.dueDate)
            const diff = daysDiff(task.dueDate)
            return (
              <div
                key={task.id}
                className={`grid grid-cols-[2fr_1fr_1fr_1fr_1fr] gap-2 px-4 items-center border-b border-gray-100 hover:bg-gray-50 transition-colors ${
                  absoluteIndex % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'
                }`}
                style={{
                  position: 'absolute',
                  top: absoluteIndex * ROW_HEIGHT,
                  left: 0,
                  right: 0,
                  height: ROW_HEIGHT,
                }}
              >
                <span className="text-sm text-gray-800 truncate">{task.title}</span>
                <PriorityBadge priority={task.priority} />
                <span
                  className={`text-xs font-medium ${
                    diff === 0 ? 'text-blue-600' : overdue ? 'text-red-500' : 'text-gray-500'
                  }`}
                >
                  {formatDueDate(task.dueDate)}
                </span>
                <div className="flex items-center gap-1">
                  <Avatar userId={task.assigneeId} size="sm" />
                  <span className="text-xs text-gray-500 truncate">
                    {USERS.find((u) => u.id === task.assigneeId)?.name.split(' ')[0]}
                  </span>
                </div>
                <select
                  value={task.status}
                  onChange={(e) => updateTaskStatus(task.id, e.target.value as Status)}
                  className="text-xs border border-gray-300 rounded px-1 py-0.5 bg-white focus:outline-none focus:border-indigo-400"
                >
                  {STATUS_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </select>
              </div>
            )
          })}
        </div>
      </div>

      <div className="px-4 py-1.5 text-xs text-gray-400 border-t border-gray-100 bg-white">
        {sorted.length} tasks
      </div>
    </div>
  )
}
