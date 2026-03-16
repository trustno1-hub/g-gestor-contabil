'use client'

export type Urgency = 'critical' | 'high' | 'medium' | 'low'

export interface TaskItemProps {
  id: string
  title: string
  clientName: string
  dueDate: string // ISO date string
  urgency: Urgency
  completed?: boolean
  onToggle?: (id: string, completed: boolean) => void
  onTitleClick?: () => void
  /** Cor do cliente (hex) para detalhe visual na lista */
  clientColor?: string
}

export function getDueDateLabel(dueDate: string): string {
  const due = new Date(dueDate)
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  due.setHours(0, 0, 0, 0)
  const diffMs = due.getTime() - today.getTime()
  const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24))
  if (diffDays < 0) return `Atrasada há ${Math.abs(diffDays)} dia${Math.abs(diffDays) !== 1 ? 's' : ''}`
  if (diffDays === 0) return 'Vence hoje'
  return `Faltam ${diffDays} dia${diffDays !== 1 ? 's' : ''}`
}

const urgencyBorderColors: Record<Urgency, string> = {
  critical: 'border-l-red-500',
  high: 'border-l-orange-500',
  medium: 'border-l-amber-400',
  low: 'border-l-gray-400',
}

function isOverdue(dateStr: string): boolean {
  const due = new Date(dateStr)
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  due.setHours(0, 0, 0, 0)
  return due < today
}

export function TaskItem({
  id,
  title,
  clientName,
  dueDate,
  urgency,
  completed = false,
  onToggle,
  onTitleClick,
  clientColor,
}: TaskItemProps) {
  const borderColor = urgencyBorderColors[urgency]
  const overdue = isOverdue(dueDate)
  const dueLabel = getDueDateLabel(dueDate)

  return (
    <div
      className={`
        flex items-start gap-3 rounded-lg border-l-4 bg-white px-4 py-3 shadow-sm
        ${borderColor}
      `}
    >
      <button
        type="button"
        onClick={() => onToggle?.(id, !completed)}
        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition-colors focus:outline-none focus:ring-2 focus:ring-gray-300 focus:ring-offset-1 ${
          completed
            ? 'border-gray-400 bg-gray-400'
            : 'border-gray-300 hover:border-gray-400'
        }`}
        aria-label={completed ? 'Marcar como não concluída' : 'Marcar como concluída'}
      >
        {completed && (
          <svg className="h-3 w-3 text-white" fill="currentColor" viewBox="0 0 12 12" aria-hidden>
            <path d="M10.28 2.28L3.989 8.575 1.695 6.28A1 1 0 00.28 7.695l3 3a1 1 0 001.414 0l7-7A1 1 0 0010.28 2.28z" />
          </svg>
        )}
      </button>

      <div className="min-w-0 flex-1">
        {onTitleClick ? (
          <button
            type="button"
            onClick={onTitleClick}
            className={`w-full text-left text-sm font-medium text-slate-800 hover:underline focus:outline-none focus:underline ${
              completed ? 'line-through text-slate-500' : ''
            }`}
          >
            {title}
          </button>
        ) : (
          <p
            className={`text-sm font-medium text-slate-800 ${
              completed ? 'line-through text-slate-500' : ''
            }`}
          >
            {title}
          </p>
        )}
        <span
          className={`mt-1 inline-flex items-center gap-1.5 rounded px-2 py-0.5 text-xs ${!clientColor ? 'bg-gray-100 text-slate-700' : ''}`}
          style={
            clientColor
              ? { backgroundColor: `${clientColor}18` }
              : undefined
          }
        >
          {clientColor && (
            <span
              className="h-1.5 w-1.5 shrink-0 rounded-full"
              style={{ backgroundColor: clientColor }}
              aria-hidden
            />
          )}
          <span className={clientColor ? 'font-medium text-slate-800' : ''}>
            {clientName}
          </span>
        </span>
        <p
          className={`mt-1 text-xs font-medium ${
            overdue ? 'text-red-600' : 'text-slate-700'
          }`}
        >
          {dueLabel}
        </p>
      </div>
    </div>
  )
}
