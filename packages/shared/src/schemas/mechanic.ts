import { z } from 'zod'

export const createMechanicSchema = z.object({
  name: z.string().min(1, 'Nome é obrigatório').max(100),
  description: z.string().max(500).optional(),
})

export const updateMechanicSchema = createMechanicSchema.partial()

export const mechanicSchema = z.object({
  id: z.string().cuid(),
  name: z.string(),
  description: z.string().nullable(),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
})

export type CreateMechanicInput = z.infer<typeof createMechanicSchema>
export type UpdateMechanicInput = z.infer<typeof updateMechanicSchema>
export type Mechanic = z.infer<typeof mechanicSchema>
