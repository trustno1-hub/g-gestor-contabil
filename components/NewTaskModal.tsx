'use client'

import { useState, useEffect } from 'react'
import {
  createTaskAction,
  type Recurrence,
  type Urgency,
} from '@/app/actions/tasks'

const URGENCIES: { value: Urgency; label: string }[] = [
  { value: 'critical', label: 'Crítica' },
  { value: 'high', label: 'Alta' },
  { value: 'medium', label: 'Média' },
  { value: 'low', label: 'Baixa' },
]

const RECURRENCES: { value: Recurrence; label: string }[] = [
  { value: 'none', label: 'Sem recorrência' },
  { value: 'daily', label: 'Todo dia' },
  { value: 'weekly', label: 'Toda semana (dia da semana)' },
  { value: 'monthly', label: 'Todo dia X do mês' },
  { value: 'yearly', label: 'Todos os anos em (dia/mês)' },
]

const WEEKDAYS = [
  { value: 'Toda segunda', label: 'Seg' },
  { value: 'Toda terça', label: 'Ter' },
  { value: 'Toda quarta', label: 'Qua' },
  { value: 'Toda quinta', label: 'Qui' },
  { value: 'Toda sexta', label: 'Sex' },
] as const

export interface ClientOption {
  id: string
  nome: string
}

export interface UserOption {
  id: string
  nome: string
}

interface NewTaskModalProps {
  /** Quando definido, o campo cliente fica fixo e oculto (página do cliente) */
  defaultClientName?: string
  /** Lista de clientes para seleção (quando não está na página de um cliente) */
  clients?: ClientOption[]
  /** Lista de usuários para atribuição à tarefa */
  users?: UserOption[]
}

export function NewTaskModal({ defaultClientName, clients = [], users = [] }: NewTaskModalProps) {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [recurrence, setRecurrence] = useState<Recurrence>('none')
  const [monthDay, setMonthDay] = useState(10)
  const [yearDay, setYearDay] = useState(15)
  const [yearMonth, setYearMonth] = useState(3)
  const [weeklyDays, setWeeklyDays] = useState<string[]>([])
  const [assignedUserIds, setAssignedUserIds] = useState<string[]>([])
  const [descriptionLength, setDescriptionLength] = useState(0)

  useEffect(() => {
    if (!open) return
    setRecurrence('none')
    setMonthDay(10)
    setYearDay(15)
    setYearMonth(3)
    setWeeklyDays([])
    setAssignedUserIds([])
    setDescriptionLength(0)
  }, [open])

  function toggleWeekday(label: string) {
    setWeeklyDays((prev) =>
      prev.includes(label) ? prev.filter((x) => x !== label) : [...prev, label]
    )
  }

  function buildConfiguracaoRecorrencia(): string | null {
    if (recurrence === 'monthly') return `Todo dia ${monthDay}`
    if (recurrence === 'weekly' && weeklyDays.length > 0) return weeklyDays.join(',')
    if (recurrence === 'yearly') return `Todos os anos em ${yearDay}/${yearMonth}`
    return null
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    setLoading(true)
    const form = e.currentTarget
    const formData = new FormData(form)
    const clientName = defaultClientName ?? (formData.get('clientName') as string)
    const configRec = buildConfiguracaoRecorrencia()
    const result = await createTaskAction({
      title: formData.get('title') as string,
      clientName,
      urgency: formData.get('urgency') as Urgency,
      dueDate: formData.get('dueDate') as string,
      recurrence: formData.get('recurrence') as Recurrence,
      configuracaoRecorrencia: configRec,
      description: (formData.get('description') as string)?.slice(0, 500) || null,
      assigned_user_ids: assignedUserIds.length > 0 ? assignedUserIds : null,
    })
    setLoading(false)
    if (result.error) {
      setError(result.error)
      return
    }
    setOpen(false)
    form.reset()
    setRecurrence('none')
    setMonthDay(10)
    setYearDay(15)
    setYearMonth(3)
    setWeeklyDays([])
    setAssignedUserIds([])
  }

  function toggleAssignedUser(id: string) {
    setAssignedUserIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    )
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="rounded-lg bg-gray-800 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-gray-700"
      >
        Nova tarefa
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-title"
        >
          <div
            className="w-full max-w-md rounded-xl bg-white p-6 shadow-lg"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 id="modal-title" className="text-lg font-semibold text-slate-900">
              Nova tarefa
            </h2>
            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <div>
                <label htmlFor="title" className="block text-sm font-medium text-slate-800">
                  Título
                </label>
                <input
                  id="title"
                  name="title"
                  required
                  className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-slate-800 focus:border-gray-500 focus:outline-none focus:ring-1 focus:ring-gray-500"
                />
              </div>
              {defaultClientName ? (
                <input type="hidden" name="clientName" value={defaultClientName} />
              ) : clients.length > 0 ? (
                <div>
                  <label htmlFor="clientName" className="block text-sm font-medium text-slate-800">
                    Cliente
                  </label>
                  <select
                    id="clientName"
                    name="clientName"
                    required
                    className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-slate-800 focus:border-gray-500 focus:outline-none focus:ring-1 focus:ring-gray-500"
                  >
                    <option value="">Selecione o cliente</option>
                    {clients.map((c) => (
                      <option key={c.id} value={c.nome}>
                        {c.nome}
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <div>
                  <label htmlFor="clientName" className="block text-sm font-medium text-slate-800">
                    Cliente
                  </label>
                  <input
                    id="clientName"
                    name="clientName"
                    required
                    className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-slate-800 focus:border-gray-500 focus:outline-none focus:ring-1 focus:ring-gray-500"
                  />
                </div>
              )}
              <div>
                <label htmlFor="urgency" className="block text-sm font-medium text-slate-800">
                  Prioridade
                </label>
                <select
                  id="urgency"
                  name="urgency"
                  className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-slate-800 focus:border-gray-500 focus:outline-none focus:ring-1 focus:ring-gray-500"
                >
                  {URGENCIES.map((u) => (
                    <option key={u.value} value={u.value}>
                      {u.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="dueDate" className="block text-sm font-medium text-slate-800">
                  Prazo
                </label>
                <input
                  id="dueDate"
                  name="dueDate"
                  type="date"
                  required
                  className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-slate-800 focus:border-gray-500 focus:outline-none focus:ring-1 focus:ring-gray-500"
                />
              </div>
              <div>
                <label htmlFor="recurrence" className="block text-sm font-medium text-slate-800">
                  Recorrência
                </label>
                <select
                  id="recurrence"
                  name="recurrence"
                  value={recurrence}
                  onChange={(e) => setRecurrence(e.target.value as Recurrence)}
                  className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-slate-800 focus:border-gray-500 focus:outline-none focus:ring-1 focus:ring-gray-500"
                >
                  {RECURRENCES.map((r) => (
                    <option key={r.value} value={r.value}>
                      {r.label}
                    </option>
                  ))}
                </select>
              </div>
              {recurrence === 'monthly' && (
                <div>
                  <label htmlFor="monthDay" className="block text-sm font-medium text-slate-800">
                    Dia do mês (1-31)
                  </label>
                  <input
                    id="monthDay"
                    type="number"
                    min={1}
                    max={31}
                    value={monthDay}
                    onChange={(e) => setMonthDay(Math.min(31, Math.max(1, parseInt(e.target.value, 10) || 1)))}
                    className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-slate-800 focus:border-gray-500 focus:outline-none focus:ring-1 focus:ring-gray-500"
                  />
                </div>
              )}
              {recurrence === 'weekly' && (
                <div>
                  <span className="block text-sm font-medium text-slate-800">Dias da semana</span>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {WEEKDAYS.map((w) => (
                      <label
                        key={w.value}
                        className="flex cursor-pointer items-center gap-1.5 rounded-md border border-gray-300 px-3 py-2 text-sm text-slate-800 has-[:checked]:border-gray-500 has-[:checked]:bg-gray-100"
                      >
                        <input
                          type="checkbox"
                          checked={weeklyDays.includes(w.value)}
                          onChange={() => toggleWeekday(w.value)}
                          className="rounded border-gray-300"
                        />
                        {w.label}
                      </label>
                    ))}
                  </div>
                </div>
              )}
              {recurrence === 'yearly' && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="yearDay" className="block text-sm font-medium text-slate-800">
                      Dia (1-31)
                    </label>
                    <input
                      id="yearDay"
                      type="number"
                      min={1}
                      max={31}
                      value={yearDay}
                      onChange={(e) => setYearDay(Math.min(31, Math.max(1, parseInt(e.target.value, 10) || 1)))}
                      className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-slate-800 focus:border-gray-500 focus:outline-none focus:ring-1 focus:ring-gray-500"
                    />
                  </div>
                  <div>
                    <label htmlFor="yearMonth" className="block text-sm font-medium text-slate-800">
                      Mês (1-12)
                    </label>
                    <input
                      id="yearMonth"
                      type="number"
                      min={1}
                      max={12}
                      value={yearMonth}
                      onChange={(e) => setYearMonth(Math.min(12, Math.max(1, parseInt(e.target.value, 10) || 1)))}
                      className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-slate-800 focus:border-gray-500 focus:outline-none focus:ring-1 focus:ring-gray-500"
                    />
                  </div>
                </div>
              )}
              {users.length > 0 && (
                <div>
                  <label className="block text-sm font-medium text-slate-800">
                    Usuários atribuídos (opcional)
                  </label>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {users.map((u) => (
                      <label
                        key={u.id}
                        className="flex cursor-pointer items-center gap-1.5 rounded-md border border-gray-300 px-3 py-2 text-sm text-slate-800 has-[:checked]:border-gray-500 has-[:checked]:bg-gray-100"
                      >
                        <input
                          type="checkbox"
                          checked={assignedUserIds.includes(u.id)}
                          onChange={() => toggleAssignedUser(u.id)}
                          className="rounded border-gray-300"
                        />
                        {u.nome}
                      </label>
                    ))}
                  </div>
                </div>
              )}
              <div>
                <label htmlFor="description" className="block text-sm font-medium text-slate-800">
                  Descrição da tarefa (máx. 500 caracteres)
                </label>
                <textarea
                  id="description"
                  name="description"
                  maxLength={500}
                  rows={3}
                  onChange={(e) => setDescriptionLength(e.target.value.length)}
                  className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-slate-800 focus:border-gray-500 focus:outline-none focus:ring-1 focus:ring-gray-500"
                  placeholder="Opcional"
                />
                <p className="mt-0.5 text-right text-xs text-slate-600">{descriptionLength}/500</p>
              </div>
              {error && (
                <p className="text-sm text-red-600">{error}</p>
              )}
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="rounded-md px-4 py-2 text-sm font-medium text-slate-700 hover:bg-gray-100"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="rounded-md bg-gray-800 px-4 py-2 text-sm font-medium text-white hover:bg-gray-700 disabled:opacity-50"
                >
                  {loading ? 'A guardar…' : 'Criar tarefa'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  )
}
