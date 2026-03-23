import { USERS } from '../utils/seed'

export function Avatar({ userId, size = 'sm' }: { userId: string; size?: 'sm' | 'md' }) {
  const user = USERS.find((u) => u.id === userId)
  if (!user) return null
  const initials = user.name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()
  const dim = size === 'sm' ? 'w-6 h-6 text-xs' : 'w-8 h-8 text-sm'
  return (
    <span
      className={`inline-flex items-center justify-center rounded-full font-bold text-white flex-shrink-0 ${dim}`}
      style={{ backgroundColor: user.color }}
      title={user.name}
    >
      {initials}
    </span>
  )
}
