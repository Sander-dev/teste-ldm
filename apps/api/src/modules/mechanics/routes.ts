import type { FastifyInstance } from 'fastify'
import { prisma } from '../../lib/prisma'
import { createMechanicSchema, updateMechanicSchema } from '@boardgames/shared'

export async function mechanicRoutes(app: FastifyInstance) {
  app.get('/api/mechanics', async (_request, reply) => {
    const mechanics = await prisma.mechanic.findMany({
      orderBy: { name: 'asc' },
    })

    return reply.send({ success: true, data: mechanics })
  })

  app.get<{ Params: { id: string } }>('/api/mechanics/:id', async (request, reply) => {
    const { id } = request.params

    const mechanic = await prisma.mechanic.findUnique({
      where: { id },
      include: {
        games: {
          include: { game: true },
        },
      },
    })

    if (!mechanic) {
      return reply.status(404).send({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Mecânica não encontrada' },
      })
    }

    const result = {
      ...mechanic,
      games: mechanic.games.map((g) => g.game),
    }

    return reply.send({ success: true, data: result })
  })

  app.post('/api/mechanics', async (request, reply) => {
    const body = createMechanicSchema.parse(request.body)

    const mechanic = await prisma.mechanic.create({ data: body })

    return reply.status(201).send({ success: true, data: mechanic })
  })

  app.put<{ Params: { id: string } }>('/api/mechanics/:id', async (request, reply) => {
    const { id } = request.params
    const body = updateMechanicSchema.parse(request.body)

    const exists = await prisma.mechanic.findUnique({ where: { id } })
    if (!exists) {
      return reply.status(404).send({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Mecânica não encontrada' },
      })
    }

    const mechanic = await prisma.mechanic.update({ where: { id }, data: body })

    return reply.send({ success: true, data: mechanic })
  })

  app.delete<{ Params: { id: string } }>('/api/mechanics/:id', async (request, reply) => {
    const { id } = request.params

    const exists = await prisma.mechanic.findUnique({ where: { id } })
    if (!exists) {
      return reply.status(404).send({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Mecânica não encontrada' },
      })
    }

    await prisma.mechanic.delete({ where: { id } })

    return reply.status(204).send()
  })
}
