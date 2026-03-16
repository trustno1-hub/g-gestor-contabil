'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase-server'

export interface CreateClientInput {
  nome: string
  cor: string // hex, e.g. #3b82f6
}

export interface UpdateClientInput {
  nome?: string
  cor?: string
}

export async function createClientAction(input: CreateClientInput) {
  const supabase = await createClient()

  const { error } = await supabase.from('clientes').insert({
    nome: input.nome.trim(),
    cor: input.cor,
  })

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/')
  revalidatePath('/client')
  return { error: null }
}

export async function updateClientAction(id: string, input: UpdateClientInput) {
  const supabase = await createClient()

  const payload: Record<string, unknown> = {}
  if (input.nome !== undefined) payload.nome = input.nome.trim()
  if (input.cor !== undefined) payload.cor = input.cor

  if (Object.keys(payload).length === 0) {
    return { error: null }
  }

  const { error } = await supabase
    .from('clientes')
    .update(payload)
    .eq('id', id)

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/')
  revalidatePath('/client')
  return { error: null }
}
