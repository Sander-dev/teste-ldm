import { z } from 'zod'

export const createThemeSchema = z.object({
  name: z.string().min(1, 'Nome é obrigatório').max(100),
  description: z.string().max(500).optional(),
})

export const updateThemeSchema = createThemeSchema.partial()

export const themeSchema = z.object({
  id: z.string().cuid(),
  name: z.string(),
  description: z.string().nullable(),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
})

export type CreateThemeInput = z.infer<typeof createThemeSchema>
export type UpdateThemeInput = z.infer<typeof updateThemeSchema>
export type Theme = z.infer<typeof themeSchema>
