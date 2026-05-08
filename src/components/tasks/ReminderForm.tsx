'use client'

import { useState, useTransition } from 'react'
import { Bell, Trash2 } from 'lucide-react'
import { createReminderRelative, createReminder, deleteReminder } from '@/lib/actions/reminders'
import { REMINDER_SUGGESTIONS } from '@/lib/constants'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { formatDate } from '@/lib/utils'
import type { Reminder } from '@/lib/db/schema'
import type { Priority } from '@/lib/utils'

interface ReminderFormProps {
  taskId: number
  priority: Priority
  initialReminders: Reminder[]
}

export function ReminderForm({ taskId, priority, initialReminders }: ReminderFormProps) {
  const [reminders, setReminders] = useState(initialReminders)
  const [customDate, setCustomDate] = useState('')
  const [isPending, startTransition] = useTransition()
  const suggestions = REMINDER_SUGGESTIONS[priority]

  function handleSuggestion(amount: number, unit: 'minutes' | 'hours' | 'days') {
    startTransition(async () => {
      const result = await createReminderRelative(taskId, amount, unit)
      if (result.success && result.reminder) {
        setReminders((prev) => [...prev, result.reminder!])
      }
    })
  }

  function handleCustom() {
    if (!customDate) return
    startTransition(async () => {
      const result = await createReminder(taskId, new Date(customDate).toISOString())
      if (result.success && result.reminder) {
        setReminders((prev) => [...prev, result.reminder!])
        setCustomDate('')
      }
    })
  }

  function handleDelete(id: number) {
    startTransition(async () => {
      await deleteReminder(id)
      setReminders((prev) => prev.filter((r) => r.id !== id))
    })
  }

  return (
    <div className="space-y-3">
      <div>
        <p className="mb-2 text-xs text-slate-400">Sugestões para prioridade {priority}:</p>
        <div className="flex flex-wrap gap-2">
          {suggestions.map((s) => (
            <Button
              key={s.label}
              size="sm"
              variant="outline"
              onClick={() => handleSuggestion(s.amount, s.unit)}
              disabled={isPending}
            >
              <Bell className="size-3.5" />
              {s.label}
            </Button>
          ))}
        </div>
      </div>

      <div>
        <Label htmlFor="customDate">Horário personalizado</Label>
        <div className="flex gap-2">
          <Input
            id="customDate"
            type="datetime-local"
            value={customDate}
            onChange={(e) => setCustomDate(e.target.value)}
            className="flex-1"
          />
          <Button variant="outline" onClick={handleCustom} disabled={isPending || !customDate}>
            Agendar
          </Button>
        </div>
      </div>

      {reminders.length > 0 && (
        <div>
          <p className="mb-2 text-xs text-slate-400">Lembretes agendados:</p>
          <ul className="space-y-1">
            {reminders.map((r) => (
              <li
                key={r.id}
                className="flex items-center justify-between rounded-lg bg-slate-800/50 px-3 py-2 text-sm"
              >
                <span className="text-slate-300">{formatDate(r.remindAt)}</span>
                <button
                  onClick={() => handleDelete(r.id)}
                  className="text-slate-500 hover:text-red-400"
                >
                  <Trash2 className="size-3.5" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
