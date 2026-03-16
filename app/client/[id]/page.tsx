import { createClient } from '@/lib/supabase-server'
import { notFound } from 'next/navigation'
import { DashboardLayout } from '@/components/DashboardLayout'
import { ClientPageContent } from '@/components/ClientPageContent'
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

export default async function ClientPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = await createClient()

  const clientResult = await supabase.from('clientes').select('id, nome, cor').eq('id', id).single()
  const client = clientResult.data

  if (clientResult.error || !client) {
    notFound()
  }

  const clientName = client.nome ?? ''

  const [tarefasDoClienteResult, todasTarefasResult, clientesResult, usuariosResult] = await Promise.all([
    supabase
      .from('tarefas')
      .select('id, title, client_name, due_date, urgency, completed, description, configuracao_recorrencia')
      .eq('client_name', clientName)
      .order('due_date', { ascending: true }),
    supabase.from('tarefas').select('id, client_name, due_date, completed'),
    supabase.from('clientes').select('id, nome, cor'),
    supabase.from('usuarios').select('id, nome').order('nome'),
  ])

  const clientesRows = clientesResult.error ? [] : (clientesResult.data ?? [])
  const users = usuariosResult.error ? [] : (usuariosResult.data ?? []).map((u) => ({ id: u.id, nome: String(u.nome ?? u.id) }))
  const clientOptions = clientesRows.map((c) => ({ id: c.id, nome: String(c.nome ?? '') }))
  const tarefas = tarefasDoClienteResult.data ?? []
  const todasTarefas = todasTarefasResult.data ?? []
  const pendingTasks = todasTarefas.filter((t) => !t.completed)

  const tasks = tarefas.map((t) => ({
      id: t.id,
      title: t.title,
      client_name: t.client_name,
      due_date: t.due_date,
      urgency: (t.urgency ?? 'low') as Urgency,
      completed: t.completed,
      description: t.description ?? null,
      configuracao_recorrencia: t.configuracao_recorrencia ?? null,
    }))

  const clients: ClientWithCounts[] = clientesRows.map((c) => {
    const nome = c.nome ?? ''
    const overdueCount = pendingTasks.filter(
      (t) => t.client_name === nome && isOverdue(t.due_date)
    ).length
    const dueSoonCount = pendingTasks.filter(
      (t) => t.client_name === nome && isDueInNext7Days(t.due_date)
    ).length
    return {
      id: c.id,
      nome,
      cor: c.cor ?? '#9ca3af',
      overdueCount,
      dueSoonCount,
    }
  })

  return (
    <DashboardLayout clients={clients} currentClientId={id}>
      <ClientPageContent
        client={{ id: client.id, nome: clientName, cor: client.cor ?? '#9ca3af' }}
        tasks={tasks}
        clients={clientOptions}
        users={users}
      />
    </DashboardLayout>
  )
}
