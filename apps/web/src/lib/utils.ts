import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatPlayerCount(min: number, max: number) {
  if (min === max) return `${min} jogador${min > 1 ? 'es' : ''}`
  return `${min}–${max} jogadores`
}

export function formatPlaytime(minutes: number | null) {
  if (!minutes) return null
  if (minutes < 60) return `${minutes}min`
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return m > 0 ? `${h}h${m}min` : `${h}h`
}
