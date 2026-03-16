import { createClient } from '@/lib/supabase-server'
import { DashboardLayout } from '@/components/DashboardLayout'
import type { Urgency } from '@/components/TaskItem'
import type { ClientWithCounts } from '@/components/Sidebar'

function isOverdue(dueDate: string): boolean {
  const due = new Date(dueDate)
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  due.setHours(0, 0, 0, 0)
  return due < today
}

function isDueInNext7Days(dueDate: string): boolean {
  const due = new Date(dueDate)
  const today = new Date()
  const in7Days = new Date(today)
  in7Days.setDate(in7Days.getDate() + 7)
  today.setHours(0, 0, 0, 0)
  due.setHours(0, 0, 0, 0)
  in7Days.setHours(23, 59, 59, 999)
  return due >= today && due <= in7Days
}

function isCompletedToday(updatedAt: string | null, completed: boolean): boolean {
  if (!completed || !updatedAt) return false
  const d = new Date(updatedAt)
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  d.setHours(0, 0, 0, 0)
  return d.getTime() === today.getTime()
}

export default async function Dashboard() {
  const supabase = await createClient()

  const [tarefasResult, clientesResult] = await Promise.all([
    supabase
      .from('tarefas')
      .select('id, title, client_name, due_date, urgency, completed, updated_at')
      .order('due_date', { ascending: true }),
    supabase.from('clientes').select('id, nome, cor'),
  ])

  const tarefas = tarefasResult.data ?? []
  const clientesRows = clientesResult.error ? [] : (clientesResult.data ?? [])

  if (tarefasResult.error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f5f5f5]">
        <p className="text-slate-800">Erro ao carregar: {tarefasResult.error.message}</p>
      </div>
    )
  }

  const pendingTasks = tarefas.filter((t) => !t.completed)
  const totalTasks = tarefas.length
  const overdueCount = pendingTasks.filter((t) => isOverdue(t.due_date)).length
  const completedTodayCount = tarefas.filter((t) =>
    t.completed && isCompletedToday((t as { updated_at?: string }).updated_at ?? null, t.completed)
  ).length

  const clients: ClientWithCounts[] = clientesRows.map((c) => {
    const nome = c.nome ?? ''
    const overdueCountC = pendingTasks.filter(
      (t) => t.client_name === nome && isOverdue(t.due_date)
    ).length
    const dueSoonCount = pendingTasks.filter(
      (t) => t.client_name === nome && isDueInNext7Days(t.due_date)
    ).length
    return {
      id: c.id,
      nome,
      cor: c.cor ?? '#9ca3af',
      overdueCount: overdueCountC,
      dueSoonCount,
    }
  })

  return (
    <DashboardLayout
      clients={clients}
      currentClientId={null}
      stats={{
        totalTasks,
        overdueCount,
        completedTodayCount,
      }}
    />
  )
}
