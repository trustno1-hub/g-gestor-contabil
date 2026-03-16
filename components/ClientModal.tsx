'use client'

import { useState, useEffect } from 'react'
import { createClientAction, updateClientAction } from '@/app/actions/clients'
import type { ClientWithCounts } from '@/components/Sidebar'

const DEFAULT_COLOR = '#6366f1'

interface ClientModalProps {
  open: boolean
  onClose: () => void
  editingClient?: Pick<ClientWithCounts, 'id' | 'nome' | 'cor'>
  onSuccess?: () => void
}

export function ClientModal({ open, onClose, editingClient, onSuccess }: ClientModalProps) {
  const [nome, setNome] = useState('')
  const [cor, setCor] = useState(DEFAULT_COLOR)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const isEditing = Boolean(editingClient?.id)

  useEffect(() => {
    if (open) {
      setNome(editingClient?.nome ?? '')
      setCor(editingClient?.cor ?? DEFAULT_COLOR)
      setError(null)
    }
  }, [open, editingClient?.id, editingClient?.nome, editingClient?.cor])

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    setLoading(true)

    if (isEditing && editingClient?.id) {
      const result = await updateClientAction(editingClient.id, { nome: nome.trim(), cor })
      setLoading(false)
      if (result.error) {
        setError(result.error)
        return
      }
      onSuccess?.()
    } else {
      const result = await createClientAction({ nome: nome.trim(), cor })
      setLoading(false)
      if (result.error) {
        setError(result.error)
        return
      }
      onSuccess?.()
    }

    onClose()
  }

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="client-modal-title"
    >
      <div
        className="w-full max-w-md rounded-xl bg-white p-6 shadow-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id="client-modal-title" className="text-lg font-semibold text-slate-900">
          {isEditing ? 'Editar cliente' : 'Novo cliente'}
        </h2>
        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label htmlFor="client-nome" className="block text-sm font-medium text-slate-800">
              Nome
            </label>
            <input
              id="client-nome"
              type="text"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              required
              className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-slate-800 focus:border-gray-500 focus:outline-none focus:ring-1 focus:ring-gray-500"
            />
          </div>
          <div>
            <label htmlFor="client-cor" className="block text-sm font-medium text-slate-800">
              Cor
            </label>
            <div className="mt-1 flex items-center gap-3">
              <input
                id="client-cor"
                type="color"
                value={cor}
                onChange={(e) => setCor(e.target.value)}
                className="h-10 w-14 cursor-pointer rounded border border-gray-300 bg-transparent p-0"
              />
              <span className="text-sm text-slate-700">{cor}</span>
            </div>
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-md px-4 py-2 text-sm font-medium text-slate-700 hover:bg-gray-100"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="rounded-md bg-gray-800 px-4 py-2 text-sm font-medium text-white hover:bg-gray-700 disabled:opacity-50"
            >
              {loading ? 'A guardar…' : isEditing ? 'Guardar' : 'Criar cliente'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
