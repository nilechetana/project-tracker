import { useStore } from './store/useStore'
import { FilterBar } from './components/FilterBar'
import { CollabBar } from './components/CollabBar'
import { KanbanView } from './components/KanbanView'
import { ListView } from './components/ListView'
import { TimelineView } from './components/TimelineView'
import { useUrlFilters } from './hooks/useUrlFilters'
import { useCollabSimulation } from './hooks/useCollabSimulation'
import type { ViewMode } from './types'

const VIEWS: { id: ViewMode; label: string; icon: string }[] = [
  { id: 'kanban', label: 'Kanban', icon: '⬛' },
  { id: 'list', label: 'List', icon: '☰' },
  { id: 'timeline', label: 'Timeline', icon: '📅' },
]

export default function App() {
  useUrlFilters()
  useCollabSimulation()

  const view = useStore((s) => s.view)
  const setView = useStore((s) => s.setView)

  return (
    <div className="flex flex-col h-screen bg-gray-100 overflow-hidden">
      {/* Top bar */}
      <header className="bg-white border-b border-gray-200 px-6 py-3 flex items-center justify-between flex-shrink-0">
        <div className="flex items-center gap-4">
          <h1 className="text-lg font-bold text-gray-900 tracking-tight">Project Tracker</h1>
          <div className="flex gap-1 bg-gray-100 rounded-lg p-1">
            {VIEWS.map((v) => (
              <button
                key={v.id}
                onClick={() => setView(v.id)}
                className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                  view === v.id
                    ? 'bg-white text-indigo-600 shadow-sm'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                {v.icon} {v.label}
              </button>
            ))}
          </div>
        </div>
        <CollabBar />
      </header>

      {/* Filter bar */}
      <FilterBar />

      {/* View content */}
      <main className="flex-1 overflow-hidden">
        {view === 'kanban' && <KanbanView />}
        {view === 'list' && <ListView />}
        {view === 'timeline' && <TimelineView />}
      </main>
    </div>
  )
}
