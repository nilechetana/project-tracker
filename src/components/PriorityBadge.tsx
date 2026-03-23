import type { Priority } from '../types'

const MAP: Record<Priority, { label: string; cls: string }> = {
  critical: { label: 'Critical', cls: 'bg-red-100 text-red-700 border border-red-300' },
  high:     { label: 'High',     cls: 'bg-orange-100 text-orange-700 border border-orange-300' },
  medium:   { label: 'Medium',   cls: 'bg-yellow-100 text-yellow-700 border border-yellow-300' },
  low:      { label: 'Low',      cls: 'bg-green-100 text-green-700 border border-green-300' },
}

export function PriorityBadge({ priority }: { priority: Priority }) {
  const { label, cls } = MAP[priority]
  return (
    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${cls}`}>
      {label}
    </span>
  )
}
