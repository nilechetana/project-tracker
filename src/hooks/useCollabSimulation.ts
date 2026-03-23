import { useEffect } from 'react'
import { useStore } from '../store/useStore'

export function useCollabSimulation() {
  const tasksLength = useStore((s) => s.tasks.length)

  useEffect(() => {
    if (tasksLength === 0) return

    function pickRandomTask() {
      const { tasks } = useStore.getState()
      return tasks[Math.floor(Math.random() * Math.min(tasks.length, 50))].id
    }

    // Initial placement
    const { collabUsers, setCollabUsers } = useStore.getState()
    setCollabUsers(collabUsers.map((cu) => ({ ...cu, taskId: pickRandomTask() })))

    const interval = setInterval(() => {
      const { collabUsers: current, setCollabUsers: set } = useStore.getState()
      // Move one random user at a time for more realistic feel
      const idx = Math.floor(Math.random() * current.length)
      set(
        current.map((cu, i) =>
          i === idx ? { ...cu, taskId: pickRandomTask() } : cu
        )
      )
    }, 3500)

    return () => clearInterval(interval)
  }, [tasksLength])
}
