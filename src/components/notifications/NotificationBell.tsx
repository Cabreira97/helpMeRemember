'use client'

import { useState, useEffect, useTransition } from 'react'
import { Bell } from 'lucide-react'
import { formatRelative } from '@/lib/utils'
import { markNotificationRead, markAllNotificationsRead, getNotifications } from '@/lib/actions/notifications'
import type { Notification } from '@/lib/db/schema'

const TYPE_ICONS: Record<string, string> = {
  reminder: '🔔',
  daily_summary: '📋',
  dependency_unblocked: '🔓',
  weekly_report: '📊',
}

export function NotificationBell({ unreadCount }: { unreadCount: number }) {
  const [open, setOpen] = useState(false)
  const [items, setItems] = useState<Notification[]>([])
  const [count, setCount] = useState(unreadCount)
  const [isPending, startTransition] = useTransition()

  useEffect(() => {
    if (open && items.length === 0) {
      getNotifications(20).then(setItems)
    }
  }, [open])

  function handleMarkRead(id: number) {
    startTransition(async () => {
      await markNotificationRead(id)
      setItems((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)))
      setCount((c) => Math.max(0, c - 1))
    })
  }

  function handleMarkAll() {
    startTransition(async () => {
      await markAllNotificationsRead()
      setItems((prev) => prev.map((n) => ({ ...n, read: true })))
      setCount(0)
    })
  }

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className="relative rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-slate-100 transition-colors"
      >
        <Bell className="size-5" />
        {count > 0 && (
          <span className="absolute right-1 top-1 flex size-4 items-center justify-center rounded-full bg-violet-600 text-[10px] font-bold text-white">
            {count > 9 ? '9+' : count}
          </span>
        )}
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-12 z-20 w-80 rounded-xl border border-slate-800 bg-slate-900 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-800 px-4 py-3">
              <span className="text-sm font-semibold text-slate-100">Notificações</span>
              {count > 0 && (
                <button
                  onClick={handleMarkAll}
                  className="text-xs text-violet-400 hover:text-violet-300"
                >
                  Marcar todas como lidas
                </button>
              )}
            </div>

            <div className="max-h-96 overflow-y-auto">
              {items.length === 0 ? (
                <p className="px-4 py-8 text-center text-sm text-slate-500">
                  Nenhuma notificação
                </p>
              ) : (
                items.map((item) => (
                  <div
                    key={item.id}
                    className={`flex items-start gap-3 border-b border-slate-800/50 px-4 py-3 last:border-0 ${
                      !item.read ? 'bg-violet-500/5' : ''
                    }`}
                  >
                    <span className="mt-0.5 text-base">
                      {TYPE_ICONS[item.type] ?? '🔔'}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-slate-200 break-words">{item.message}</p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {formatRelative(item.createdAt)}
                      </p>
                    </div>
                    {!item.read && (
                      <button
                        onClick={() => handleMarkRead(item.id)}
                        className="mt-0.5 size-2 shrink-0 rounded-full bg-violet-500"
                        title="Marcar como lida"
                      />
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </>
      )}
    </div>
  )
}
