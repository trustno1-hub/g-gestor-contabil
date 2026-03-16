'use client'

import { Sidebar, type ClientWithCounts } from '@/components/Sidebar'

interface DashboardLayoutProps {
  clients: ClientWithCounts[]
  currentClientId?: string | null
  stats?: {
    totalTasks: number
    overdueCount: number
    completedTodayCount: number
  }
  children?: React.ReactNode
}

export function DashboardLayout({
  clients,
  currentClientId,
  stats,
  children,
}: DashboardLayoutProps) {
  return (
    <div className="flex min-h-screen bg-[#f5f5f5]">
      <Sidebar clients={clients} currentClientId={currentClientId} />
      <main className="flex-1 overflow-y-auto p-6">
        {stats !== undefined ? (
          <div className="mx-auto max-w-4xl">
            <h1 className="text-xl font-semibold text-slate-900">Dashboard</h1>
            <p className="mt-1 text-sm text-slate-700">
              Visão geral das tarefas contábeis
            </p>
            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              <div className="rounded-xl bg-white p-5 shadow-sm">
                <p className="text-sm font-medium text-slate-600">Total de tarefas</p>
                <p className="mt-1 text-2xl font-semibold text-slate-900">{stats.totalTasks}</p>
              </div>
              <div className="rounded-xl bg-white p-5 shadow-sm">
                <p className="text-sm font-medium text-slate-600">Atrasadas</p>
                <p className="mt-1 text-2xl font-semibold text-red-600">{stats.overdueCount}</p>
              </div>
              <div className="rounded-xl bg-white p-5 shadow-sm">
                <p className="text-sm font-medium text-slate-600">Concluídas hoje</p>
                <p className="mt-1 text-2xl font-semibold text-slate-900">{stats.completedTodayCount}</p>
              </div>
            </div>
          </div>
        ) : (
          children
        )}
      </main>
    </div>
  )
}
