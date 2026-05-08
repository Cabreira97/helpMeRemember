import Link from 'next/link'
import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { NotificationBell } from '@/components/notifications/NotificationBell'
import { getUnreadCount } from '@/lib/actions/notifications'

interface HeaderProps {
  title: string
  action?: { label: string; href: string }
}

export async function Header({ title, action }: HeaderProps) {
  const unreadCount = await getUnreadCount()

  return (
    <header className="flex h-16 items-center justify-between border-b border-slate-800 bg-slate-950 px-6">
      <h1 className="text-lg font-semibold text-slate-100">{title}</h1>
      <div className="flex items-center gap-3">
        <NotificationBell unreadCount={unreadCount} />
        {action && (
          <Link href={action.href}>
            <Button size="sm">
              <Plus className="size-4" />
              {action.label}
            </Button>
          </Link>
        )}
      </div>
    </header>
  )
}
