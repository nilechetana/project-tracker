export function toISO(date: Date): string {
  return date.toISOString().split('T')[0]
}

export function today(): string {
  return toISO(new Date())
}

export function daysDiff(isoDate: string): number {
  const now = new Date()
  now.setHours(0, 0, 0, 0)
  const d = new Date(isoDate)
  return Math.floor((now.getTime() - d.getTime()) / 86400000)
}

export function formatDueDate(isoDate: string): string {
  const diff = daysDiff(isoDate)
  if (diff === 0) return 'Due Today'
  if (diff > 7) return `${diff}d overdue`
  const d = new Date(isoDate)
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })
}

export function isOverdue(isoDate: string): boolean {
  return daysDiff(isoDate) > 0
}

export function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate()
}
