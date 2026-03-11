'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { api } from '@/lib/api'
import type { ApiSuccessResponse, ApiPaginatedResponse } from '@boardgames/shared'

interface Game {
  id: string
  title: string
  description: string | null
  imageUrl: string | null
  minPlayers: number
  maxPlayers: number
  playtime: number | null
  age: number | null
  year: number | null
  publisher: string | null
  rating: number | null
  isFavorite: boolean
  createdAt: string
  updatedAt: string
  mechanics: { id: string; name: string; description: string | null }[]
  themes: { id: string; name: string; description: string | null }[]
}

interface GamesResponse {
  success: boolean
  data: Game[]
  meta: { page: number; limit: number; total: number; totalPages: number }
}

interface GameResponse {
  success: boolean
  data: Game
}

export function useGames(filters: Record<string, string | undefined> = {}) {
  const params = new URLSearchParams()
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== '') params.append(key, value)
  })
  const query = params.toString()

  return useQuery<GamesResponse>({
    queryKey: ['games', query],
    queryFn: () => api.get(`/api/games${query ? `?${query}` : ''}`),
  })
}

export function useGame(id: string) {
  return useQuery<GameResponse>({
    queryKey: ['games', id],
    queryFn: () => api.get(`/api/games/${id}`),
    enabled: !!id,
  })
}

export function useCreateGame() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: unknown) => api.post<GameResponse>('/api/games', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['games'] })
      queryClient.invalidateQueries({ queryKey: ['stats'] })
      toast.success('Jogo criado com sucesso!')
    },
    onError: (error: Error) => {
      toast.error(error.message)
    },
  })
}

export function useUpdateGame(id: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: unknown) => api.put<GameResponse>(`/api/games/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['games'] })
      queryClient.invalidateQueries({ queryKey: ['stats'] })
      toast.success('Jogo atualizado!')
    },
    onError: (error: Error) => {
      toast.error(error.message)
    },
  })
}

export function useToggleFavorite() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => api.patch<GameResponse>(`/api/games/${id}/favorite`),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['games'] })
      queryClient.invalidateQueries({ queryKey: ['stats'] })
      const msg = data.data.isFavorite ? 'Adicionado aos favoritos!' : 'Removido dos favoritos'
      toast.success(msg)
    },
    onError: (error: Error) => {
      toast.error(error.message)
    },
  })
}

export function useDeleteGame() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => api.delete(`/api/games/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['games'] })
      queryClient.invalidateQueries({ queryKey: ['stats'] })
      toast.success('Jogo excluído')
    },
    onError: (error: Error) => {
      toast.error(error.message)
    },
  })
}
