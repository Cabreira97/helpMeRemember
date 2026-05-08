import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { format, formatDistanceToNow, parseISO } from 'date-fns'
import { ptBR } from 'date-fns/locale'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(date: string | Date) {
  const d = typeof date === 'string' ? parseISO(date) : date
  return format(d, "dd/MM/yyyy 'às' HH:mm", { locale: ptBR })
}

export function formatDateShort(date: string | Date) {
  const d = typeof date === 'string' ? parseISO(date) : date
  return format(d, 'dd/MM/yyyy', { locale: ptBR })
}

export function formatRelative(date: string | Date) {
  const d = typeof date === 'string' ? parseISO(date) : date
  return formatDistanceToNow(d, { addSuffix: true, locale: ptBR })
}

export const PRIORITY_CONFIG = {
  urgente: { label: 'Urgente', emoji: '🔴', color: 'text-red-400', bg: 'bg-red-500/10 border-red-500/30' },
  alta: { label: 'Alta', emoji: '🟠', color: 'text-orange-400', bg: 'bg-orange-500/10 border-orange-500/30' },
  media: { label: 'Média', emoji: '🟡', color: 'text-yellow-400', bg: 'bg-yellow-500/10 border-yellow-500/30' },
  baixa: { label: 'Baixa', emoji: '🟢', color: 'text-green-400', bg: 'bg-green-500/10 border-green-500/30' },
} as const

export const STATUS_CONFIG = {
  pendente: { label: 'Pendente', emoji: '⏳', color: 'text-slate-400', bg: 'bg-slate-500/10 border-slate-500/30' },
  em_andamento: { label: 'Em Andamento', emoji: '🔄', color: 'text-blue-400', bg: 'bg-blue-500/10 border-blue-500/30' },
  aguardando: { label: 'Aguardando', emoji: '⏸️', color: 'text-purple-400', bg: 'bg-purple-500/10 border-purple-500/30' },
  concluida: { label: 'Concluída', emoji: '✅', color: 'text-green-400', bg: 'bg-green-500/10 border-green-500/30' },
  cancelada: { label: 'Cancelada', emoji: '❌', color: 'text-red-400', bg: 'bg-red-500/10 border-red-500/30' },
} as const

export type Priority = keyof typeof PRIORITY_CONFIG
export type Status = keyof typeof STATUS_CONFIG

export function parseTags(tags: string): string[] {
  try {
    return JSON.parse(tags)
  } catch {
    return []
  }
}

export function stringifyTags(tags: string[]): string {
  return JSON.stringify(tags)
}
