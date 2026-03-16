'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ClientModal } from '@/components/ClientModal'

export interface ClientWithCounts {
  id: string
  nome: string
  cor: string
  overdueCount: number
  dueSoonCount: number
}

interface SidebarProps {
  clients: ClientWithCounts[]
  currentClientId?: string | null
}

export function Sidebar({ clients, currentClientId }: SidebarProps) {
  const pathname = usePathname()
  const [modalOpen, setModalOpen] = useState(false)
  const [editingClientId, setEditingClientId] = useState<string | null>(null)

  const isOnDashboard = pathname === '/'

  function openNewClient(e: React.MouseEvent) {
    e.preventDefault()
    setEditingClientId(null)
    setModalOpen(true)
  }

  function closeModal() {
    setModalOpen(false)
    setEditingClientId(null)
  }

  const editingClient = editingClientId
    ? clients.find((c) => c.id === editingClientId)
    : null

  return (
    <aside className="flex w-56 shrink-0 flex-col border-r border-gray-200 bg-white">
      <div className="border-b border-gray-200 px-4 py-5">
        <Link href="/" className="text-lg font-semibold text-slate-900 hover:underline">
          G Gestor
        </Link>
      </div>
      <nav className="flex flex-1 flex-col overflow-y-auto p-3">
        <div className="mb-2 flex items-center justify-between px-2">
          <span className="text-xs font-medium uppercase tracking-wider text-slate-600">
            Clientes
          </span>
          <button
            type="button"
            onClick={openNewClient}
            className="rounded p-1 text-slate-600 transition-colors hover:bg-gray-100 hover:text-slate-900"
            title="Novo cliente"
            aria-label="Novo cliente"
          >
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
          </button>
        </div>
        <ul className="space-y-0.5">
          {clients.map((client) => {
            const href = `/client/${client.id}`
            const isActive = currentClientId === client.id
            return (
              <li key={client.id}>
                <Link
                  href={href}
                  className={`flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm transition-colors hover:bg-gray-100 ${
                    isActive
                      ? 'bg-gray-100 font-semibold text-slate-900'
                      : 'font-semibold text-slate-900'
                  }`}
                >
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: client.cor || '#9ca3af' }}
                    aria-hidden
                  />
                  <span className="min-w-0 flex-1 truncate">{client.nome}</span>
                  <span className="flex shrink-0 items-center gap-1">
                    {client.overdueCount > 0 && (
                      <span
                        className="flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-red-100 px-1.5 text-xs font-medium text-red-700"
                        title={`${client.overdueCount} vencida(s)`}
                      >
                        {client.overdueCount}
                      </span>
                    )}
                    {client.dueSoonCount > 0 && (
                      <span
                        className="flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-amber-100 px-1.5 text-xs font-medium text-amber-800"
                        title={`${client.dueSoonCount} vence(m) em 7 dias`}
                      >
                        {client.dueSoonCount}
                      </span>
                    )}
                  </span>
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>

      <ClientModal
        open={modalOpen}
        onClose={closeModal}
        editingClient={editingClient ?? undefined}
      />
    </aside>
  )
}
