'use client'

import { useState, useTransition } from 'react'
import { Trash2, Send } from 'lucide-react'
import { addNote, deleteNote } from '@/lib/actions/notes'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'
import { formatDate } from '@/lib/utils'
import type { TaskNote } from '@/lib/db/schema'

interface NotesListProps {
  taskId: number
  initialNotes: TaskNote[]
}

export function NotesList({ taskId, initialNotes }: NotesListProps) {
  const [notes, setNotes] = useState(initialNotes)
  const [content, setContent] = useState('')
  const [isPending, startTransition] = useTransition()

  function handleAdd() {
    if (!content.trim()) return
    startTransition(async () => {
      const result = await addNote(taskId, content.trim())
      if (result.success && result.note) {
        setNotes((prev) => [...prev, result.note!])
        setContent('')
      }
    })
  }

  function handleDelete(id: number) {
    startTransition(async () => {
      await deleteNote(id)
      setNotes((prev) => prev.filter((n) => n.id !== id))
    })
  }

  return (
    <div className="space-y-3">
      <ul className="space-y-2">
        {notes.length === 0 && (
          <li className="text-xs text-slate-500 italic">Nenhuma nota ainda.</li>
        )}
        {notes.map((note) => (
          <li
            key={note.id}
            className="group rounded-lg border border-slate-800 bg-slate-800/30 px-3 py-2"
          >
            <div className="flex items-start justify-between gap-2">
              <p className="text-sm text-slate-200 flex-1">{note.content}</p>
              <button
                onClick={() => handleDelete(note.id)}
                className="opacity-0 group-hover:opacity-100 shrink-0 text-slate-500 hover:text-red-400 transition-opacity"
              >
                <Trash2 className="size-3.5" />
              </button>
            </div>
            <p className="mt-1 text-xs text-slate-500">{formatDate(note.createdAt)}</p>
          </li>
        ))}
      </ul>

      <div className="space-y-2">
        <Textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Adicionar nota de progresso..."
          rows={2}
        />
        <Button
          size="sm"
          onClick={handleAdd}
          disabled={isPending || !content.trim()}
        >
          <Send className="size-3.5" />
          Adicionar Nota
        </Button>
      </div>
    </div>
  )
}
