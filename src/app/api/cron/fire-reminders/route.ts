import { NextResponse } from 'next/server'
import { fireDueReminders } from '@/lib/actions/reminders'

export async function POST(req: Request) {
  const secret = req.headers.get('x-cron-secret')
  if (secret !== process.env.CRON_SECRET) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const result = await fireDueReminders()
  return NextResponse.json({ success: true, ...result })
}
