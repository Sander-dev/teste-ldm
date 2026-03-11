import { z } from 'zod'
import { mechanicSchema } from './mechanic'
import { themeSchema } from './theme'

export const createGameSchema = z
  .object({
    title: z.string().min(1, 'Título é obrigatório').max(200),
    description: z.string().max(2000).optional(),
    imageUrl: z.string().url('URL inválida').optional().or(z.literal('')),
    minPlayers: z.number().int().min(1, 'Mínimo 1 jogador').max(99),
    maxPlayers: z.number().int().min(1).max(99),
    playtime: z.number().int().positive().optional(),
    age: z.number().int().min(0).max(99).optional(),
    year: z.number().int().min(1900).max(2030).optional(),
    publisher: z.string().max(200).optional(),
    rating: z.number().min(0).max(10).optional(),
    mechanicIds: z.array(z.string().cuid()).optional().default([]),
    themeIds: z.array(z.string().cuid()).optional().default([]),
  })
  .refine((data) => data.maxPlayers >= data.minPlayers, {
    message: 'Máximo de jogadores deve ser maior ou igual ao mínimo',
    path: ['maxPlayers'],
  })

export const updateGameSchema = z
  .object({
    title: z.string().min(1).max(200).optional(),
    description: z.string().max(2000).optional(),
    imageUrl: z.string().url().optional().or(z.literal('')),
    minPlayers: z.number().int().min(1).max(99).optional(),
    maxPlayers: z.number().int().min(1).max(99).optional(),
    playtime: z.number().int().positive().optional(),
    age: z.number().int().min(0).max(99).optional(),
    year: z.number().int().min(1900).max(2030).optional(),
    publisher: z.string().max(200).optional(),
    rating: z.number().min(0).max(10).optional(),
    mechanicIds: z.array(z.string().cuid()).optional(),
    themeIds: z.array(z.string().cuid()).optional(),
  })
  .refine(
    (data) => {
      if (data.minPlayers !== undefined && data.maxPlayers !== undefined) {
        return data.maxPlayers >= data.minPlayers
      }
      return true
    },
    {
      message: 'Máximo de jogadores deve ser maior ou igual ao mínimo',
      path: ['maxPlayers'],
    },
  )

export const gameFiltersSchema = z.object({
  search: z.string().optional(),
  minPlayers: z.coerce.number().int().positive().optional(),
  maxPlayers: z.coerce.number().int().positive().optional(),
  mechanicIds: z
    .union([z.string(), z.array(z.string())])
    .transform((v) => (Array.isArray(v) ? v : [v]))
    .optional(),
  themeIds: z
    .union([z.string(), z.array(z.string())])
    .transform((v) => (Array.isArray(v) ? v : [v]))
    .optional(),
  isFavorite: z
    .union([z.boolean(), z.string()])
    .transform((v) => v === true || v === 'true')
    .optional(),
  sortBy: z.enum(['title', 'rating', 'year', 'createdAt']).default('createdAt'),
  order: z.enum(['asc', 'desc']).default('desc'),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
})

export const gameSchema = z.object({
  id: z.string().cuid(),
  title: z.string(),
  description: z.string().nullable(),
  imageUrl: z.string().nullable(),
  minPlayers: z.number(),
  maxPlayers: z.number(),
  playtime: z.number().nullable(),
  age: z.number().nullable(),
  year: z.number().nullable(),
  publisher: z.string().nullable(),
  rating: z.number().nullable(),
  isFavorite: z.boolean(),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
  mechanics: z.array(mechanicSchema).optional(),
  themes: z.array(themeSchema).optional(),
})

export const paginatedResponseSchema = z.object({
  data: z.array(gameSchema),
  meta: z.object({
    page: z.number(),
    limit: z.number(),
    total: z.number(),
    totalPages: z.number(),
  }),
})

export type CreateGameInput = z.infer<typeof createGameSchema>
export type UpdateGameInput = z.infer<typeof updateGameSchema>
export type GameFilters = z.infer<typeof gameFiltersSchema>
export type Game = z.infer<typeof gameSchema>
export type PaginatedResponse = z.infer<typeof paginatedResponseSchema>
