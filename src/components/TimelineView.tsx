import { useFilteredTasks } from '../store/useStore'
import { getDaysInMonth } from '../utils/date'

const PRIORITY_COLORS: Record<string, string> = {
  critical: '#ef4444',
  high: '#f97316',
  medium: '#eab308',
  low: '#22c55e',
}

const DAY_WIDTH = 36
const ROW_HEIGHT = 40

export function TimelineView() {
  const tasks = useFilteredTasks()

  const now = new Date()
  const year = now.getFullYear()
  const month = now.getMonth()
  const daysInMonth = getDaysInMonth(year, month)
  const todayDay = now.getDate() // 1-based
  const monthStart = new Date(year, month, 1)

  function dayOffset(isoDate: string): number {
    const d = new Date(isoDate)
    return Math.floor((d.getTime() - monthStart.getTime()) / 86400000)
  }

  const totalWidth = daysInMonth * DAY_WIDTH

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div className="overflow-x-auto overflow-y-auto flex-1">
        <div style={{ minWidth: totalWidth + 200 }}>
          {/* Day headers */}
          <div className="flex sticky top-0 z-10 bg-white border-b border-gray-200">
            <div className="w-48 flex-shrink-0 px-3 py-2 text-xs font-semibold text-gray-500 border-r border-gray-200">
              Task
            </div>
            <div className="flex">
              {Array.from({ length: daysInMonth }, (_, i) => {
                const d = i + 1
                const isToday = d === todayDay
                return (
                  <div
                    key={d}
                    style={{ width: DAY_WIDTH }}
                    className={`flex-shrink-0 text-center py-2 text-xs border-r border-gray-100 ${
                      isToday ? 'bg-indigo-50 font-bold text-indigo-600' : 'text-gray-400'
                    }`}
                  >
                    {d}
                  </div>
                )
              })}
            </div>
          </div>

          {/* Rows */}
          <div className="relative">
            {/* Today vertical line */}
            <div
              className="absolute top-0 bottom-0 w-0.5 bg-indigo-500 z-10 pointer-events-none"
              style={{ left: 192 + (todayDay - 1) * DAY_WIDTH + DAY_WIDTH / 2 }}
            />

            {tasks.length === 0 ? (
              <div className="flex items-center justify-center h-32 text-gray-400 text-sm">
                No tasks to display
              </div>
            ) : (
              tasks.map((task, i) => {
                const startOffset = task.startDate ? dayOffset(task.startDate) : dayOffset(task.dueDate)
                const endOffset = dayOffset(task.dueDate)
                const clampedStart = Math.max(0, Math.min(startOffset, daysInMonth - 1))
                const clampedEnd = Math.max(clampedStart, Math.min(endOffset, daysInMonth - 1))
                const barLeft = clampedStart * DAY_WIDTH
                const barWidth = Math.max(DAY_WIDTH, (clampedEnd - clampedStart + 1) * DAY_WIDTH)
                const isSingleDay = !task.startDate

                return (
                  <div
                    key={task.id}
                    className={`flex items-center border-b border-gray-100 ${
                      i % 2 === 0 ? 'bg-white' : 'bg-gray-50/40'
                    }`}
                    style={{ height: ROW_HEIGHT }}
                  >
                    <div className="w-48 flex-shrink-0 px-3 text-xs text-gray-700 truncate border-r border-gray-200">
                      {task.title}
                    </div>
                    <div className="relative flex-1" style={{ height: ROW_HEIGHT }}>
                      <div
                        className={`absolute top-1/2 -translate-y-1/2 rounded flex items-center px-2 text-white text-xs font-medium truncate ${
                          isSingleDay ? 'rounded-full' : 'rounded'
                        }`}
                        style={{
                          left: barLeft,
                          width: isSingleDay ? DAY_WIDTH : barWidth,
                          height: 24,
                          backgroundColor: PRIORITY_COLORS[task.priority],
                          opacity: 0.85,
                        }}
                        title={task.title}
                      >
                        {!isSingleDay && <span className="truncate">{task.title}</span>}
                      </div>
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
