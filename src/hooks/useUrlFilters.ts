import { useEffect, useRef } from 'react'
import { useStore } from '../store/useStore'
import type { FilterState, Priority, Status } from '../types'

export function useUrlFilters() {
  const setFilters = useStore((s) => s.setFilters)
  const filters = useStore((s) => s.filters)
  const isFirstMount = useRef(true)

  // On mount: read URL and hydrate filters
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const partial: Partial<FilterState> = {}
    const statuses = params.get('statuses')
    const priorities = params.get('priorities')
    const assignees = params.get('assignees')
    const from = params.get('dueDateFrom')
    const to = params.get('dueDateTo')
    if (statuses) partial.statuses = statuses.split(',') as Status[]
    if (priorities) partial.priorities = priorities.split(',') as Priority[]
    if (assignees) partial.assignees = assignees.split(',')
    if (from) partial.dueDateFrom = from
    if (to) partial.dueDateTo = to
    if (Object.keys(partial).length) setFilters(partial)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // On filter change: push to URL (skip first render to avoid double-push on mount)
  useEffect(() => {
    if (isFirstMount.current) {
      isFirstMount.current = false
      return
    }
    const params = new URLSearchParams()
    if (filters.statuses.length) params.set('statuses', filters.statuses.join(','))
    if (filters.priorities.length) params.set('priorities', filters.priorities.join(','))
    if (filters.assignees.length) params.set('assignees', filters.assignees.join(','))
    if (filters.dueDateFrom) params.set('dueDateFrom', filters.dueDateFrom)
    if (filters.dueDateTo) params.set('dueDateTo', filters.dueDateTo)
    const search = params.toString()
    const newUrl = search ? `${window.location.pathname}?${search}` : window.location.pathname
    window.history.pushState(null, '', newUrl)
  }, [filters])

  // Restore filters on popstate (back/forward navigation)
  useEffect(() => {
    function onPop() {
      const params = new URLSearchParams(window.location.search)
      const partial: Partial<FilterState> = {
        statuses: [],
        priorities: [],
        assignees: [],
        dueDateFrom: '',
        dueDateTo: '',
      }
      const statuses = params.get('statuses')
      const priorities = params.get('priorities')
      const assignees = params.get('assignees')
      const from = params.get('dueDateFrom')
      const to = params.get('dueDateTo')
      if (statuses) partial.statuses = statuses.split(',') as Status[]
      if (priorities) partial.priorities = priorities.split(',') as Priority[]
      if (assignees) partial.assignees = assignees.split(',')
      if (from) partial.dueDateFrom = from
      if (to) partial.dueDateTo = to
      setFilters(partial)
    }
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [setFilters])
}
