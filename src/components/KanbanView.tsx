import { useRef, useState, useCallback } from 'react'
import { useStore, useFilteredTasks } from '../store/useStore'
import { PriorityBadge } from './PriorityBadge'
import { Avatar } from './Avatar'
import { CardCollabIndicators } from './CardCollabIndicators'
import { formatDueDate, isOverdue, daysDiff } from '../utils/date'
import type { Status, Task } from '../types'

const COLUMNS: { id: Status; label: string }[] = [
  { id: 'todo', label: 'To Do' },
  { id: 'inprogress', label: 'In Progress' },
  { id: 'inreview', label: 'In Review' },
  { id: 'done', label: 'Done' },
]

interface DragState {
  taskId: string
  sourceStatus: Status
  x: number
  y: number
  offsetX: number
  offsetY: number
  width: number
  height: number
  // Origin rect captured at drag-start for snap-back (card is replaced by placeholder during drag)
  originX: number
  originY: number
  snapBack?: boolean
}

export function KanbanView() {
  const tasks = useFilteredTasks()
  const moveTask = useStore((s) => s.moveTask)

  const [drag, setDrag] = useState<DragState | null>(null)
  const dragRef = useRef<DragState | null>(null)
  const [overColumn, setOverColumn] = useState<Status | null>(null)
  const columnRefs = useRef<Record<string, HTMLDivElement | null>>({})

  // Keep ref in sync so event handlers always read current drag without stale closure
  function updateDrag(next: DragState | null) {
    dragRef.current = next
    setDrag(next)
  }

  const tasksByStatus = useCallback(
    (status: Status) => tasks.filter((t) => t.status === status),
    [tasks]
  )

  function onPointerDown(e: React.PointerEvent, task: Task) {
    const el = e.currentTarget as HTMLElement
    const rect = el.getBoundingClientRect()
    el.setPointerCapture(e.pointerId)
    updateDrag({
      taskId: task.id,
      sourceStatus: task.status,
      x: e.clientX,
      y: e.clientY,
      offsetX: e.clientX - rect.left,
      offsetY: e.clientY - rect.top,
      width: rect.width,
      height: rect.height,
      originX: rect.left,
      originY: rect.top,
    })
  }

  function onPointerMove(e: React.PointerEvent) {
    const d = dragRef.current
    if (!d) return
    updateDrag({ ...d, x: e.clientX, y: e.clientY })

    let found: Status | null = null
    for (const col of COLUMNS) {
      const el = columnRefs.current[col.id]
      if (!el) continue
      const rect = el.getBoundingClientRect()
      if (
        e.clientX >= rect.left && e.clientX <= rect.right &&
        e.clientY >= rect.top && e.clientY <= rect.bottom
      ) {
        found = col.id
        break
      }
    }
    setOverColumn(found)
  }

  function onPointerUp() {
    const d = dragRef.current
    if (!d) return
    const col = overColumn
    if (col && col !== d.sourceStatus) {
      moveTask(d.taskId, col)
      updateDrag(null)
    } else if (!col) {
      // Snap back to origin rect captured at drag-start
      updateDrag({ ...d, snapBack: true })
      setTimeout(() => updateDrag(null), 280)
      setOverColumn(null)
      return
    } else {
      updateDrag(null)
    }
    setOverColumn(null)
  }

  const draggingTask = drag ? tasks.find((t) => t.id === drag.taskId) : null

  return (
    <div
      className="flex gap-4 p-4 h-full overflow-x-auto select-none"
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
    >
      {COLUMNS.map((col) => {
        const colTasks = tasksByStatus(col.id)
        const isOver = overColumn === col.id
        return (
          <div
            key={col.id}
            ref={(el) => { columnRefs.current[col.id] = el }}
            className={`flex flex-col w-72 flex-shrink-0 rounded-xl border transition-colors duration-150 ${
              isOver ? 'border-indigo-400 bg-indigo-50' : 'border-gray-200 bg-gray-50'
            }`}
          >
            {/* Column header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200">
              <span className="font-semibold text-gray-700 text-sm">{col.label}</span>
              <span className="text-xs bg-gray-200 text-gray-600 rounded-full px-2 py-0.5 font-medium">
                {colTasks.length}
              </span>
            </div>

            {/* Cards */}
            <div className="flex-1 overflow-y-auto p-2 flex flex-col gap-2 min-h-[120px]">
              {colTasks.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-24 text-gray-400 text-sm gap-1">
                  <span className="text-2xl">📭</span>
                  <span>No tasks here</span>
                </div>
              ) : (
                colTasks.map((task) => {
                  const isDragging = drag?.taskId === task.id
                  return (
                    <div key={task.id} style={{ minHeight: isDragging ? drag?.height : undefined }}>
                      {isDragging ? (
                        // Placeholder with same height
                        <div
                          className="rounded-lg border-2 border-dashed border-indigo-300 bg-indigo-50"
                          style={{ height: drag?.height }}
                        />
                      ) : (
                        <TaskCard task={task} onPointerDown={onPointerDown} ghost={false} />
                      )}
                    </div>
                  )
                })
              )}
            </div>
          </div>
        )
      })}

      {/* Ghost card following cursor */}
      {drag && draggingTask && (
        <div
          className="fixed pointer-events-none z-50 rounded-lg shadow-2xl opacity-80"
          style={{
            left: drag.snapBack ? drag.originX : drag.x - drag.offsetX,
            top: drag.snapBack ? drag.originY : drag.y - drag.offsetY,
            width: drag.width,
            transition: drag.snapBack ? 'left 0.25s ease, top 0.25s ease' : undefined,
          }}
        >
          <TaskCard task={draggingTask} onPointerDown={() => {}} ghost />
        </div>
      )}
    </div>
  )
}

function TaskCard({
  task,
  onPointerDown,
  ghost = false,
}: {
  task: Task
  onPointerDown: (e: React.PointerEvent, task: Task) => void
  ghost?: boolean
}) {
  const overdue = isOverdue(task.dueDate)
  const diff = daysDiff(task.dueDate)
  const dueDateLabel = formatDueDate(task.dueDate)

  return (
    <div
      onPointerDown={(e) => !ghost && onPointerDown(e, task)}
      className={`bg-white rounded-lg border border-gray-200 p-3 flex flex-col gap-2 cursor-grab active:cursor-grabbing shadow-sm hover:shadow-md transition-shadow ${
        ghost ? 'shadow-2xl' : ''
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <span className="text-sm font-medium text-gray-800 leading-snug">{task.title}</span>
        <CardCollabIndicators taskId={task.id} />
      </div>
      <div className="flex items-center justify-between">
        <PriorityBadge priority={task.priority} />
        <Avatar userId={task.assigneeId} size="sm" />
      </div>
      <div
        className={`text-xs font-medium ${
          diff === 0
            ? 'text-blue-600'
            : overdue
            ? 'text-red-500'
            : 'text-gray-400'
        }`}
      >
        {dueDateLabel}
      </div>
    </div>
  )
}
