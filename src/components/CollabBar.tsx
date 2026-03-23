import { useStore } from '../store/useStore'
import { USERS } from '../utils/seed'

export function CollabBar() {
  const collabUsers = useStore((s) => s.collabUsers)

  return (
    <div className="flex items-center gap-2 text-sm text-gray-500">
      <div className="flex -space-x-2">
        {collabUsers.map((cu) => {
          const user = USERS.find((u) => u.id === cu.user.id)
          if (!user) return null
          const initials = user.name.split(' ').map((n) => n[0]).join('').slice(0, 2)
          return (
            <span
              key={cu.user.id}
              className="w-7 h-7 rounded-full border-2 border-white flex items-center justify-center text-xs font-bold text-white transition-all duration-500"
              style={{ backgroundColor: user.color }}
              title={user.name}
            >
              {initials}
            </span>
          )
        })}
      </div>
      {collabUsers.length > 0 && (
        <span className="text-xs text-gray-400">
          {collabUsers.length} {collabUsers.length === 1 ? 'person' : 'people'} viewing this board
        </span>
      )}
    </div>
  )
}
