'use server'

import { revalidatePath } from 'next/cache'
import { getServerSession } from 'next-auth'
import bcrypt from 'bcryptjs'
import { db } from '@/lib/db'
import { users } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'
import { authOptions } from '@/lib/auth'
import { z } from 'zod'

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  name: z.string().min(2),
})

export async function registerUser(formData: {
  email: string
  password: string
  name: string
}) {
  const parsed = registerSchema.safeParse(formData)
  if (!parsed.success) return { error: 'Dados inválidos' }

  const { email, password, name } = parsed.data

  const existing = await db.query.users.findFirst({
    where: eq(users.email, email.toLowerCase()),
  })
  if (existing) return { error: 'Email já cadastrado' }

  const passwordHash = await bcrypt.hash(password, 12)
  const id = crypto.randomUUID()

  await db.insert(users).values({ id, email: email.toLowerCase(), passwordHash, name })
  return { success: true }
}

export async function updateSettings(formData: {
  name?: string
  timezone?: string
  dailySummaryTime?: string
}) {
  const session = await getServerSession(authOptions)
  if (!session) return { error: 'Não autorizado' }

  await db
    .update(users)
    .set({
      ...(formData.name && { name: formData.name }),
      ...(formData.timezone && { timezone: formData.timezone }),
      ...(formData.dailySummaryTime && { dailySummaryTime: formData.dailySummaryTime }),
    })
    .where(eq(users.id, session.user.id))

  revalidatePath('/settings')
  return { success: true }
}

export async function getSettings() {
  const session = await getServerSession(authOptions)
  if (!session) return null

  return db.query.users.findFirst({
    where: eq(users.id, session.user.id),
    columns: { passwordHash: false },
  })
}
