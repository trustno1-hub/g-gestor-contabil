'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  duplicateTaskAction,
  deleteTaskAction,
  updateTaskAction,
} from '@/app/actions/tasks'
import { getDueDateLabel } from '@/components/TaskItem'
import type { TaskRow } from '@/components/ClientPageContent'

interface TaskEditModalProps {
  task: TaskRow
  clientColor?: string
  onClose: () => void
}

export function TaskEditModal({ task, clientColor, onClose }: TaskEditModalProps) {
  const router = useRouter()
  const [description, setDescription] = useState(task.description ?? '')
  const [saving, setSaving] = useState(false)
  const [deleteConfirm, setDeleteConfirm] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [duplicating, setDuplicating] = useState(false)

  async function handleSaveDescription() {
    if (description === (task.description ?? '')) return
    setSaving(true)
    await updateTaskAction(task.id, { description: description.slice(0, 500) })
    setSaving(false)
  }

  async function handleDuplicate() {
    setDuplicating(true)
    await duplicateTaskAction(task.id)
    setDuplicating(false)
    router.refresh()
    onClose()
  }

  async function handleDelete() {
    if (!deleteConfirm) {
      setDeleteConfirm(true)
      return
    }
    setDeleting(true)
    await deleteTaskAction(task.id)
    setDeleting(false)
    router.refresh()
    onClose()
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-edit-title"
    >
      <div
        className="w-full max-w-lg rounded-xl bg-white p-6 shadow-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-2">
          <h2 id="task-edit-title" className="text-lg font-semibold text-slate-900">
            {task.title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded p-1 text-slate-500 hover:bg-gray-100 hover:text-slate-800"
            aria-label="Fechar"
          >
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {clientColor && (
          <span
            className="mt-2 inline-flex items-center gap-1.5 rounded px-2 py-0.5 text-xs font-medium"
            style={{ backgroundColor: `${clientColor}18`, color: 'inherit' }}
          >
            <span
              className="h-1.5 w-1.5 rounded-full"
              style={{ backgroundColor: clientColor }}
              aria-hidden
            />
            {task.client_name}
          </span>
        )}

        <p className="mt-2 text-sm font-medium text-slate-800">
          {getDueDateLabel(task.due_date)}
        </p>

        <div className="mt-4">
          <label htmlFor="task-desc" className="block text-sm font-medium text-slate-800">
            Descrição
          </label>
          <textarea
            id="task-desc"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            onBlur={handleSaveDescription}
            maxLength={500}
            rows={4}
            className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-slate-800 focus:border-gray-500 focus:outline-none focus:ring-1 focus:ring-gray-500"
            placeholder="Adicione uma descrição..."
          />
          <p className="mt-0.5 text-right text-xs text-slate-600">
            {description.length}/500
          </p>
          {saving && <p className="text-xs text-slate-500">A guardar…</p>}
        </div>

        <footer className="mt-6 flex items-center justify-end gap-3 border-t border-gray-200 pt-4">
          <button
            type="button"
            onClick={handleDuplicate}
            disabled={duplicating}
            className="text-sm font-medium text-slate-700 hover:text-slate-900 disabled:opacity-50"
          >
            {duplicating ? 'A duplicar…' : 'Duplicar Tarefa'}
          </button>
          <button
            type="button"
            onClick={handleDelete}
            disabled={deleting}
            className={`text-sm font-medium disabled:opacity-50 ${
              deleteConfirm ? 'text-red-600 hover:text-red-700' : 'text-slate-700 hover:text-slate-900'
            }`}
          >
            {deleteConfirm ? (deleting ? 'A excluir…' : 'Sim, excluir') : 'Excluir Tarefa'}
          </button>
        </footer>
      </div>
    </div>
  )
}
