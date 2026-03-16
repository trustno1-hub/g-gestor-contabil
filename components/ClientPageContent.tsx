'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { TaskItem, type Urgency } from '@/components/TaskItem'
import { NewTaskModal, type ClientOption, type UserOption } from '@/components/NewTaskModal'
import { TaskEditModal } from '@/components/TaskEditModal'
import { ClientModal } from '@/components/ClientModal'
import { toggleTaskAction } from '@/app/actions/tasks'

export interface TaskRow {
  id: string
  title: string
  client_name: string
  due_date: string
  urgency: Urgency
  completed: boolean | null
  description: string | null
  configuracao_recorrencia: string | null
}

interface ClientPageContentProps {
  client: { id: string; nome: string; cor: string }
  tasks: TaskRow[]
  clients?: ClientOption[]
  users?: UserOption[]
}

export function ClientPageContent({ client, tasks, clients = [], users = [] }: ClientPageContentProps) {
  const router = useRouter()
  const [editModalTaskId, setEditModalTaskId] = useState<string | null>(null)
  const [clientModalOpen, setClientModalOpen] = useState(false)

  const editTask = editModalTaskId ? tasks.find((t) => t.id === editModalTaskId) : null

  async function handleToggle(id: string) {
    await toggleTaskAction(id)
    router.refresh()
  }

  return (
    <div className="mx-auto max-w-2xl">
      <header className="mb-6 flex items-center gap-3">
        <h1 className="text-xl font-semibold text-slate-900">{client.nome}</h1>
        <button
          type="button"
          onClick={() => setClientModalOpen(true)}
          className="rounded p-1.5 text-slate-600 transition-colors hover:bg-gray-200 hover:text-slate-900"
          title="Editar cliente (cor e nome)"
          aria-label="Editar cliente"
        >
          <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        </button>
      </header>

      <div className="mb-4">
        <NewTaskModal
          defaultClientName={client.nome}
          clients={clients}
          users={users}
        />
      </div>

      <ul className="space-y-3">
        {tasks.map((task) => (
          <li key={task.id}>
            <TaskItem
              id={task.id}
              title={task.title}
              clientName={task.client_name}
              dueDate={task.due_date}
              urgency={task.urgency}
              completed={task.completed ?? false}
              onToggle={() => handleToggle(task.id)}
              onTitleClick={() => setEditModalTaskId(task.id)}
              clientColor={client.cor}
            />
          </li>
        ))}
      </ul>

      {editTask && (
        <TaskEditModal
          task={editTask}
          clientColor={client.cor}
          onClose={() => setEditModalTaskId(null)}
        />
      )}

      <ClientModal
        open={clientModalOpen}
        onClose={() => setClientModalOpen(false)}
        editingClient={{ id: client.id, nome: client.nome, cor: client.cor }}
        onSuccess={() => router.refresh()}
      />
    </div>
  )
}
