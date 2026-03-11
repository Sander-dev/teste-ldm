import type { FastifyInstance } from 'fastify'
import { prisma } from '../../lib/prisma'
import { createThemeSchema, updateThemeSchema } from '@boardgames/shared'

export async function themeRoutes(app: FastifyInstance) {
  app.get('/api/themes', async (_request, reply) => {
    const themes = await prisma.theme.findMany({
      orderBy: { name: 'asc' },
    })

    return reply.send({ success: true, data: themes })
  })

  app.get<{ Params: { id: string } }>('/api/themes/:id', async (request, reply) => {
    const { id } = request.params

    const theme = await prisma.theme.findUnique({
      where: { id },
      include: {
        games: {
          include: { game: true },
        },
      },
    })

    if (!theme) {
      return reply.status(404).send({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Tema não encontrado' },
      })
    }

    const result = {
      ...theme,
      games: theme.games.map((g) => g.game),
    }

    return reply.send({ success: true, data: result })
  })

  app.post('/api/themes', async (request, reply) => {
    const body = createThemeSchema.parse(request.body)

    const theme = await prisma.theme.create({ data: body })

    return reply.status(201).send({ success: true, data: theme })
  })

  app.put<{ Params: { id: string } }>('/api/themes/:id', async (request, reply) => {
    const { id } = request.params
    const body = updateThemeSchema.parse(request.body)

    const exists = await prisma.theme.findUnique({ where: { id } })
    if (!exists) {
      return reply.status(404).send({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Tema não encontrado' },
      })
    }

    const theme = await prisma.theme.update({ where: { id }, data: body })

    return reply.send({ success: true, data: theme })
  })

  app.delete<{ Params: { id: string } }>('/api/themes/:id', async (request, reply) => {
    const { id } = request.params

    const exists = await prisma.theme.findUnique({ where: { id } })
    if (!exists) {
      return reply.status(404).send({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Tema não encontrado' },
      })
    }

    await prisma.theme.delete({ where: { id } })

    return reply.status(204).send()
  })
}
