'use server'

import { addDays, addMonths, addYears, format, parseISO, setDate } from 'date-fns'
import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase-server'

export type Recurrence = 'none' | 'daily' | 'weekly' | 'monthly' | 'yearly'

export type Urgency = 'critical' | 'high' | 'medium' | 'low'

const WEEKDAY_LABELS: Record<number, string> = {
  1: 'Toda segunda',
  2: 'Toda terça',
  3: 'Toda quarta',
  4: 'Toda quinta',
  5: 'Toda sexta',
}

export interface CreateTaskInput {
  title: string
  clientName: string
  urgency: Urgency
  dueDate: string
  recurrence: Recurrence
  configuracaoRecorrencia?: string | null
  description?: string | null
  assigned_user_ids?: string[] | null
}

/**
 * Calcula a próxima data com base em configuracao_recorrencia.
 * - "Todo dia N" (N 1-31) → dia N do próximo mês
 * - "Toda segunda", "Toda terça", ... → próxima ocorrência desse dia da semana
 * - "Todos os anos em DD/MM" → mesma data no próximo ano
 */
function getNextDueDateFromConfig(
  configuracaoRecorrencia: string | null,
  currentDueDate: string
): string | null {
  if (!configuracaoRecorrencia?.trim()) return null

  const config = configuracaoRecorrencia.trim()
  const date = parseISO(currentDueDate)

  const monthlyMatch = config.match(/^Todo dia (\d{1,2})$/)
  if (monthlyMatch) {
    const day = Math.min(31, Math.max(1, parseInt(monthlyMatch[1], 10)))
    const nextMonth = addMonths(date, 1)
    const next = setDate(nextMonth, day)
    return format(next, 'yyyy-MM-dd')
  }

  const yearlyMatch = config.match(/^Todos os anos em (\d{1,2})\/(\d{1,2})$/)
  if (yearlyMatch) {
    const day = Math.min(31, Math.max(1, parseInt(yearlyMatch[1], 10)))
    const month = Math.min(12, Math.max(1, parseInt(yearlyMatch[2], 10))) - 1
    const nextYear = addYears(date, 1)
    const next = new Date(nextYear.getFullYear(), month, day)
    return format(next, 'yyyy-MM-dd')
  }

  const weekdays = config.split(',').map((s) => s.trim())
  const dayNumbers: number[] = []
  for (const w of weekdays) {
    const n = Object.entries(WEEKDAY_LABELS).find(([, label]) => label === w)?.[0]
    if (n) dayNumbers.push(parseInt(n, 10))
  }
  if (dayNumbers.length > 0) {
    let candidate = addDays(date, 1)
    for (let i = 0; i < 8; i++) {
      const d = candidate.getDay()
      const isoDay = d === 0 ? 7 : d
      if (dayNumbers.includes(isoDay)) {
        return format(candidate, 'yyyy-MM-dd')
      }
      candidate = addDays(candidate, 1)
    }
  }

  return null
}

export async function toggleTaskAction(taskId: string) {
  const supabase = await createClient()

  const { data: task, error: fetchError } = await supabase
    .from('tarefas')
    .select('id, due_date, configuracao_recorrencia, recurrence, completed')
    .eq('id', taskId)
    .single()

  if (fetchError || !task) {
    return { error: fetchError?.message ?? 'Tarefa não encontrada.' }
  }

  let nextDueDate: string | null = getNextDueDateFromConfig(
    task.configuracao_recorrencia,
    task.due_date
  )

  if (nextDueDate === null && task.recurrence === 'daily') {
    nextDueDate = format(addDays(parseISO(task.due_date), 1), 'yyyy-MM-dd')
  }

  if (nextDueDate !== null) {
    const { error: updateError } = await supabase
      .from('tarefas')
      .update({ due_date: nextDueDate })
      .eq('id', taskId)

    if (updateError) {
      return { error: updateError.message }
    }
  } else {
    const { error: updateError } = await supabase
      .from('tarefas')
      .update({ completed: true })
      .eq('id', taskId)

    if (updateError) {
      return { error: updateError.message }
    }
  }

  revalidatePath('/')
  return { error: null }
}

export async function duplicateTaskAction(taskId: string) {
  const supabase = await createClient()

  const { data: task, error: fetchError } = await supabase
    .from('tarefas')
    .select('*')
    .eq('id', taskId)
    .single()

  if (fetchError || !task) {
    return { error: fetchError?.message ?? 'Tarefa não encontrada.' }
  }

  const { id, created_at, updated_at, completed, status, ...rest } = task as Record<
    string,
    unknown
  >

  const { error: insertError } = await supabase.from('tarefas').insert({
    ...rest,
    completed: false,
  })

  if (insertError) {
    return { error: insertError.message }
  }

  revalidatePath('/')
  revalidatePath('/client')
  return { error: null }
}

export async function updateTaskAction(
  taskId: string,
  updates: { title?: string; description?: string; due_date?: string; urgency?: Urgency }
) {
  const supabase = await createClient()
  const payload: Record<string, unknown> = {}
  if (updates.title !== undefined) payload.title = updates.title
  if (updates.description !== undefined) payload.description = updates.description
  if (updates.due_date !== undefined) payload.due_date = updates.due_date
  if (updates.urgency !== undefined) payload.urgency = updates.urgency
  if (Object.keys(payload).length === 0) return { error: null }

  const { error } = await supabase
    .from('tarefas')
    .update(payload)
    .eq('id', taskId)

  if (error) return { error: error.message }
  revalidatePath('/')
  revalidatePath('/client')
  return { error: null }
}

export async function deleteTaskAction(taskId: string) {
  const supabase = await createClient()
  const { error } = await supabase.from('tarefas').delete().eq('id', taskId)
  if (error) return { error: error.message }
  revalidatePath('/')
  revalidatePath('/client')
  return { error: null }
}

export async function createTaskAction(input: CreateTaskInput) {
  const supabase = await createClient()

  const row: Record<string, unknown> = {
    title: input.title,
    client_name: input.clientName,
    urgency: input.urgency,
    due_date: input.dueDate,
    recurrence: input.recurrence,
    completed: false,
  }
  if (input.configuracaoRecorrencia != null) {
    row.configuracao_recorrencia = input.configuracaoRecorrencia
  }
  if (input.description != null) {
    row.description = input.description.slice(0, 500)
  }
  if (input.assigned_user_ids != null && input.assigned_user_ids.length > 0) {
    row.assigned_user_ids = input.assigned_user_ids
  }

  const { error } = await supabase.from('tarefas').insert(row)

  if (error) return { error: error.message }
  revalidatePath('/')
  revalidatePath('/client')
  return { error: null }
}
