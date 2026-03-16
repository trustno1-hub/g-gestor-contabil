'use client'

import { TaskItem, type Urgency } from '@/components/TaskItem'
import { NewTaskModal } from '@/components/NewTaskModal'
import { Sidebar, type ClientWithCounts } from '@/components/Sidebar'
import { toggleTaskAction } from '@/app/actions/tasks'

export interface TaskRow {
  id: string
  title: string
  client_name: string
  due_date: string
  urgency: Urgency
  completed: boolean | null
}

interface DashboardContentProps {
  tasks: TaskRow[]
  clients: ClientWithCounts[]
  clientColorByNome: Record<string, string>
}

export function DashboardContent({
  tasks,
  clients,
  clientColorByNome,
}: DashboardContentProps) {
  async function handleToggle(id: string) {
    await toggleTaskAction(id)
  }

  return (
    <div className="flex min-h-screen bg-[#f5f5f5]">
      <Sidebar clients={clients} />

      <main className="flex-1 overflow-y-auto p-6">
        <div className="mx-auto max-w-2xl">
          <header className="mb-6">
            <h2 className="text-xl font-semibold text-gray-900">Tarefas</h2>
            <p className="mt-1 text-sm text-gray-500">
              Suas tarefas contábeis em andamento
            </p>
          </header>

          <div className="mb-4">
            <NewTaskModal />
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
                  clientColor={clientColorByNome[task.client_name ?? '']}
                />
              </li>
            ))}
          </ul>
        </div>
      </main>
    </div>
  )
}
