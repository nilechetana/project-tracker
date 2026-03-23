import { useStore } from '../store/useStore'
import { USERS } from '../utils/seed'

export function CardCollabIndicators({ taskId }: { taskId: string }) {
  const collabUsers = useStore((s) => s.collabUsers)
  const viewers = collabUsers.filter((cu) => cu.taskId === taskId)
  if (viewers.length === 0) return null

  const visible = viewers.slice(0, 2)
  const overflow = viewers.length - visible.length

  return (
    <div className="flex -space-x-1 items-center">
      {visible.map((cu) => {
        const user = USERS.find((u) => u.id === cu.user.id)
        if (!user) return null
        const initials = user.name.split(' ').map((n) => n[0]).join('').slice(0, 2)
        return (
          <span
            key={cu.user.id}
            className="w-5 h-5 rounded-full border border-white flex items-center justify-center text-[10px] font-bold text-white transition-all duration-500 animate-pulse"
            style={{ backgroundColor: user.color }}
            title={`${user.name} is viewing`}
          >
            {initials}
          </span>
        )
      })}
      {overflow > 0 && (
        <span className="w-5 h-5 rounded-full bg-gray-400 border border-white flex items-center justify-center text-[10px] font-bold text-white">
          +{overflow}
        </span>
      )}
    </div>
  )
}
