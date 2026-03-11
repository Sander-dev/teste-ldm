'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { api } from '@/lib/api'

interface Mechanic {
  id: string
  name: string
  description: string | null
  createdAt: string
  updatedAt: string
}

interface MechanicsResponse {
  success: boolean
  data: Mechanic[]
}

interface MechanicResponse {
  success: boolean
  data: Mechanic
}

export function useMechanics() {
  return useQuery<MechanicsResponse>({
    queryKey: ['mechanics'],
    queryFn: () => api.get('/api/mechanics'),
  })
}

export function useCreateMechanic() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: { name: string; description?: string }) =>
      api.post<MechanicResponse>('/api/mechanics', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['mechanics'] })
      queryClient.invalidateQueries({ queryKey: ['stats'] })
      toast.success('Mecânica criada!')
    },
    onError: (error: Error) => {
      toast.error(error.message)
    },
  })
}

export function useUpdateMechanic(id: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: { name?: string; description?: string }) =>
      api.put<MechanicResponse>(`/api/mechanics/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['mechanics'] })
      toast.success('Mecânica atualizada!')
    },
    onError: (error: Error) => {
      toast.error(error.message)
    },
  })
}

export function useDeleteMechanic() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => api.delete(`/api/mechanics/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['mechanics'] })
      queryClient.invalidateQueries({ queryKey: ['stats'] })
      toast.success('Mecânica excluída')
    },
    onError: (error: Error) => {
      toast.error(error.message)
    },
  })
}
