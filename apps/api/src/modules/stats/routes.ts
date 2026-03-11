import type { FastifyInstance } from 'fastify'
import { prisma } from '../../lib/prisma'

export async function statsRoutes(app: FastifyInstance) {
  app.get('/api/stats', async (_request, reply) => {
    const [totalGames, totalFavorites, totalMechanics, totalThemes, recentGames, mechanicCounts, themeCounts] =
      await Promise.all([
        prisma.game.count(),
        prisma.game.count({ where: { isFavorite: true } }),
        prisma.mechanic.count(),
        prisma.theme.count(),
        prisma.game.findMany({
          orderBy: { createdAt: 'desc' },
          take: 5,
          select: { id: true, title: true, imageUrl: true, isFavorite: true, createdAt: true },
        }),
        prisma.mechanic.findMany({
          select: {
            id: true,
            name: true,
            _count: { select: { games: true } },
          },
          orderBy: { games: { _count: 'desc' } },
        }),
        prisma.theme.findMany({
          select: {
            id: true,
            name: true,
            _count: { select: { games: true } },
          },
          orderBy: { games: { _count: 'desc' } },
        }),
      ])

    const avgRating = await prisma.game.aggregate({
      _avg: { rating: true },
      where: { rating: { not: null } },
    })

    const playerRange = await prisma.game.aggregate({
      _min: { minPlayers: true },
      _max: { maxPlayers: true },
    })

    return reply.send({
      success: true,
      data: {
        overview: {
          totalGames,
          totalFavorites,
          totalMechanics,
          totalThemes,
          averageRating: avgRating._avg.rating ? Number(avgRating._avg.rating.toFixed(1)) : 0,
          playerRange: {
            min: playerRange._min.minPlayers ?? 1,
            max: playerRange._max.maxPlayers ?? 1,
          },
        },
        recentGames,
        gamesPerMechanic: mechanicCounts.map((m) => ({
          id: m.id,
          name: m.name,
          count: m._count.games,
        })),
        gamesPerTheme: themeCounts.map((t) => ({
          id: t.id,
          name: t.name,
          count: t._count.games,
        })),
      },
    })
  })
}
