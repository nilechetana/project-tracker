import { useStore, useHasActiveFilters } from '../store/useStore'
import { USERS } from '../utils/seed'
import type { Priority, Status } from '../types'

const STATUSES: { value: Status; label: string }[] = [
  { value: 'todo', label: 'To Do' },
  { value: 'inprogress', label: 'In Progress' },
  { value: 'inreview', label: 'In Review' },
  { value: 'done', label: 'Done' },
]

const PRIORITIES: { value: Priority; label: string }[] = [
  { value: 'critical', label: 'Critical' },
  { value: 'high', label: 'High' },
  { value: 'medium', label: 'Medium' },
  { value: 'low', label: 'Low' },
]

function MultiSelect<T extends string>({
  label,
  options,
  selected,
  onChange,
}: {
  label: string
  options: { value: T; label: string }[]
  selected: T[]
  onChange: (vals: T[]) => void
}) {
  function toggle(val: T) {
    onChange(selected.includes(val) ? selected.filter((v) => v !== val) : [...selected, val])
  }
  return (
    <div className="flex flex-col gap-1">
      <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">{label}</span>
      <div className="flex flex-wrap gap-1">
        {options.map((o) => (
          <button
            key={o.value}
            onClick={() => toggle(o.value)}
            className={`px-2 py-1 rounded text-xs border transition-colors ${
              selected.includes(o.value)
                ? 'bg-indigo-600 text-white border-indigo-600'
                : 'bg-white text-gray-600 border-gray-300 hover:border-indigo-400'
            }`}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  )
}

export function FilterBar() {
  const filters = useStore((s) => s.filters)
  const setFilters = useStore((s) => s.setFilters)
  const clearFilters = useStore((s) => s.clearFilters)
  const hasActive = useHasActiveFilters()

  return (
    <div className="bg-white border-b border-gray-200 px-6 py-3 flex flex-wrap gap-4 items-end">
      <MultiSelect
        label="Status"
        options={STATUSES}
        selected={filters.statuses}
        onChange={(statuses) => setFilters({ statuses })}
      />
      <MultiSelect
        label="Priority"
        options={PRIORITIES}
        selected={filters.priorities}
        onChange={(priorities) => setFilters({ priorities })}
      />
      <MultiSelect
        label="Assignee"
        options={USERS.map((u) => ({ value: u.id, label: u.name.split(' ')[0] }))}
        selected={filters.assignees}
        onChange={(assignees) => setFilters({ assignees })}
      />
      <div className="flex flex-col gap-1">
        <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Due Date</span>
        <div className="flex gap-2 items-center">
          <input
            type="date"
            value={filters.dueDateFrom}
            onChange={(e) => setFilters({ dueDateFrom: e.target.value })}
            className="border border-gray-300 rounded px-2 py-1 text-xs"
          />
          <span className="text-gray-400 text-xs">to</span>
          <input
            type="date"
            value={filters.dueDateTo}
            onChange={(e) => setFilters({ dueDateTo: e.target.value })}
            className="border border-gray-300 rounded px-2 py-1 text-xs"
          />
        </div>
      </div>
      {hasActive && (
        <button
          onClick={clearFilters}
          className="ml-auto px-3 py-1.5 text-xs font-semibold text-red-600 border border-red-300 rounded hover:bg-red-50 transition-colors"
        >
          Clear all filters
        </button>
      )}
    </div>
  )
}
