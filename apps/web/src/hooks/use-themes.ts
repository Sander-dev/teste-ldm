'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { api } from '@/lib/api'

interface Theme {
  id: string
  name: string
  description: string | null
  createdAt: string
  updatedAt: string
}

interface ThemesResponse {
  success: boolean
  data: Theme[]
}

interface ThemeResponse {
  success: boolean
  data: Theme
}

export function useThemes() {
  return useQuery<ThemesResponse>({
    queryKey: ['themes'],
    queryFn: () => api.get('/api/themes'),
  })
}

export function useCreateTheme() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: { name: string; description?: string }) =>
      api.post<ThemeResponse>('/api/themes', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['themes'] })
      queryClient.invalidateQueries({ queryKey: ['stats'] })
      toast.success('Tema criado!')
    },
    onError: (error: Error) => {
      toast.error(error.message)
    },
  })
}

export function useUpdateTheme(id: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: { name?: string; description?: string }) =>
      api.put<ThemeResponse>(`/api/themes/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['themes'] })
      toast.success('Tema atualizado!')
    },
    onError: (error: Error) => {
      toast.error(error.message)
    },
  })
}

export function useDeleteTheme() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => api.delete(`/api/themes/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['themes'] })
      queryClient.invalidateQueries({ queryKey: ['stats'] })
      toast.success('Tema excluído')
    },
    onError: (error: Error) => {
      toast.error(error.message)
    },
  })
}
