import type { FastifyInstance } from 'fastify'
import type { Prisma } from '@prisma/client'
import { prisma } from '../../lib/prisma'
import { createGameSchema, updateGameSchema, gameFiltersSchema } from '@boardgames/shared'

const gameInclude = {
  mechanics: { include: { mechanic: true } },
  themes: { include: { theme: true } },
} satisfies Prisma.GameInclude

function formatGame(game: Prisma.GameGetPayload<{ include: typeof gameInclude }>) {
  return {
    ...game,
    mechanics: game.mechanics.map((gm) => gm.mechanic),
    themes: game.themes.map((gt) => gt.theme),
  }
}

export async function gameRoutes(app: FastifyInstance) {
  app.get('/api/games', async (request, reply) => {
    const filters = gameFiltersSchema.parse(request.query)
    const { search, minPlayers, maxPlayers, mechanicIds, themeIds, isFavorite, sortBy, order, page, limit } = filters

    const where: Prisma.GameWhereInput = {}

    if (search) {
      where.title = { contains: search, mode: 'insensitive' }
    }

    if (minPlayers !== undefined) {
      where.maxPlayers = { gte: minPlayers }
    }

    if (maxPlayers !== undefined) {
      where.minPlayers = { lte: maxPlayers }
    }

    if (isFavorite !== undefined) {
      where.isFavorite = isFavorite
    }

    if (mechanicIds?.length) {
      where.mechanics = {
        some: { mechanicId: { in: mechanicIds } },
      }
    }

    if (themeIds?.length) {
      where.themes = {
        some: { themeId: { in: themeIds } },
      }
    }

    const [games, total] = await Promise.all([
      prisma.game.findMany({
        where,
        include: gameInclude,
        orderBy: { [sortBy]: order },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.game.count({ where }),
    ])

    return reply.send({
      success: true,
      data: games.map(formatGame),
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    })
  })

  app.get<{ Params: { id: string } }>('/api/games/:id', async (request, reply) => {
    const { id } = request.params

    const game = await prisma.game.findUnique({
      where: { id },
      include: gameInclude,
    })

    if (!game) {
      return reply.status(404).send({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Jogo não encontrado' },
      })
    }

    return reply.send({ success: true, data: formatGame(game) })
  })

  app.post('/api/games', async (request, reply) => {
    const body = createGameSchema.parse(request.body)
    const { mechanicIds, themeIds, ...gameData } = body

    const game = await prisma.game.create({
      data: {
        ...gameData,
        imageUrl: gameData.imageUrl || null,
        mechanics: {
          create: mechanicIds.map((mechanicId) => ({ mechanicId })),
        },
        themes: {
          create: themeIds.map((themeId) => ({ themeId })),
        },
      },
      include: gameInclude,
    })

    return reply.status(201).send({ success: true, data: formatGame(game) })
  })

  app.put<{ Params: { id: string } }>('/api/games/:id', async (request, reply) => {
    const { id } = request.params
    const body = updateGameSchema.parse(request.body)
    const { mechanicIds, themeIds, ...gameData } = body

    const exists = await prisma.game.findUnique({ where: { id } })
    if (!exists) {
      return reply.status(404).send({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Jogo não encontrado' },
      })
    }

    const updateData: Prisma.GameUpdateInput = {
      ...gameData,
      imageUrl: gameData.imageUrl === '' ? null : gameData.imageUrl,
    }

    if (mechanicIds !== undefined) {
      updateData.mechanics = {
        deleteMany: {},
        create: mechanicIds.map((mechanicId) => ({ mechanicId })),
      }
    }

    if (themeIds !== undefined) {
      updateData.themes = {
        deleteMany: {},
        create: themeIds.map((themeId) => ({ themeId })),
      }
    }

    const game = await prisma.game.update({
      where: { id },
      data: updateData,
      include: gameInclude,
    })

    return reply.send({ success: true, data: formatGame(game) })
  })

  app.patch<{ Params: { id: string } }>('/api/games/:id/favorite', async (request, reply) => {
    const { id } = request.params

    const game = await prisma.game.findUnique({ where: { id } })
    if (!game) {
      return reply.status(404).send({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Jogo não encontrado' },
      })
    }

    const updated = await prisma.game.update({
      where: { id },
      data: { isFavorite: !game.isFavorite },
      include: gameInclude,
    })

    return reply.send({ success: true, data: formatGame(updated) })
  })

  app.delete<{ Params: { id: string } }>('/api/games/:id', async (request, reply) => {
    const { id } = request.params

    const exists = await prisma.game.findUnique({ where: { id } })
    if (!exists) {
      return reply.status(404).send({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Jogo não encontrado' },
      })
    }

    await prisma.game.delete({ where: { id } })

    return reply.status(204).send()
  })
}
