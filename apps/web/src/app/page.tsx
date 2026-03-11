'use client'

import { useQuery } from '@tanstack/react-query'
import { Dice5, Gamepad2, Heart, Puzzle, Star, Tags, TrendingUp } from 'lucide-react'
import { Header } from '@/components/layout/header'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { Badge } from '@/components/ui/badge'
import { api } from '@/lib/api'

interface StatsData {
  success: boolean
  data: {
    overview: {
      totalGames: number
      totalFavorites: number
      totalMechanics: number
      totalThemes: number
      averageRating: number
      playerRange: { min: number; max: number }
    }
    recentGames: { id: string; title: string; isFavorite: boolean; createdAt: string }[]
    gamesPerMechanic: { id: string; name: string; count: number }[]
    gamesPerTheme: { id: string; name: string; count: number }[]
  }
}

const statCards = [
  { key: 'totalGames', label: 'Total de Jogos', icon: Gamepad2, color: 'from-purple-500 to-violet-600' },
  { key: 'totalFavorites', label: 'Favoritos', icon: Heart, color: 'from-rose-500 to-pink-600' },
  { key: 'totalMechanics', label: 'Mecânicas', icon: Puzzle, color: 'from-blue-500 to-cyan-600' },
  { key: 'totalThemes', label: 'Temas', icon: Tags, color: 'from-amber-500 to-orange-600' },
] as const

export default function DashboardPage() {
  const { data, isLoading } = useQuery<StatsData>({
    queryKey: ['stats'],
    queryFn: () => api.get('/api/stats'),
  })

  const stats = data?.data

  return (
    <div className="min-h-screen">
      <Header title="Dashboard" description="Visão geral da sua coleção" />

      <div className="space-y-8 p-8">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {statCards.map((card) => (
            <Card key={card.key} className="overflow-hidden">
              <CardContent className="p-6">
                {isLoading ? (
                  <div className="space-y-3">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-8 w-16" />
                  </div>
                ) : (
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">{card.label}</p>
                      <p className="mt-1 text-3xl font-bold">
                        {stats?.overview[card.key] ?? 0}
                      </p>
                    </div>
                    <div className={`rounded-lg bg-gradient-to-br ${card.color} p-2.5 shadow-lg`}>
                      <card.icon className="h-5 w-5 text-white" />
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>

        {stats && (
          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader className="flex flex-row items-center gap-2">
                <TrendingUp className="h-5 w-5 text-primary" />
                <CardTitle>Jogos por Mecânica</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {stats.gamesPerMechanic.map((m) => {
                    const max = Math.max(...stats.gamesPerMechanic.map((x) => x.count), 1)
                    return (
                      <div key={m.id} className="space-y-1.5">
                        <div className="flex items-center justify-between text-sm">
                          <span>{m.name}</span>
                          <span className="font-medium text-muted-foreground">{m.count}</span>
                        </div>
                        <div className="h-2 overflow-hidden rounded-full bg-muted">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-purple-500 to-violet-500 transition-all duration-500"
                            style={{ width: `${(m.count / max) * 100}%` }}
                          />
                        </div>
                      </div>
                    )
                  })}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center gap-2">
                <Tags className="h-5 w-5 text-primary" />
                <CardTitle>Jogos por Tema</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {stats.gamesPerTheme.map((t) => {
                    const max = Math.max(...stats.gamesPerTheme.map((x) => x.count), 1)
                    return (
                      <div key={t.id} className="space-y-1.5">
                        <div className="flex items-center justify-between text-sm">
                          <span>{t.name}</span>
                          <span className="font-medium text-muted-foreground">{t.count}</span>
                        </div>
                        <div className="h-2 overflow-hidden rounded-full bg-muted">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-amber-500 to-orange-500 transition-all duration-500"
                            style={{ width: `${(t.count / max) * 100}%` }}
                          />
                        </div>
                      </div>
                    )
                  })}
                </div>
              </CardContent>
            </Card>

            <Card className="lg:col-span-2">
              <CardHeader className="flex flex-row items-center gap-2">
                <Dice5 className="h-5 w-5 text-primary" />
                <CardTitle>Adicionados Recentemente</CardTitle>
              </CardHeader>
              <CardContent>
                {stats.recentGames.length === 0 ? (
                  <p className="py-8 text-center text-sm text-muted-foreground">
                    Nenhum jogo cadastrado ainda.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {stats.recentGames.map((game) => (
                      <div
                        key={game.id}
                        className="flex items-center justify-between rounded-lg border p-3 transition-colors hover:bg-accent/50"
                      >
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-purple-500/10 to-violet-500/10">
                            <Gamepad2 className="h-5 w-5 text-primary" />
                          </div>
                          <span className="font-medium">{game.title}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          {game.isFavorite && (
                            <Heart className="h-4 w-4 fill-rose-500 text-rose-500" />
                          )}
                          <Badge variant="secondary">
                            {new Date(game.createdAt).toLocaleDateString('pt-BR')}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {stats.overview.averageRating > 0 && (
              <Card className="lg:col-span-2">
                <CardContent className="flex items-center gap-4 p-6">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 shadow-lg shadow-amber-500/25">
                    <Star className="h-7 w-7 text-white" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Avaliação Média da Coleção</p>
                    <p className="text-3xl font-bold">{stats.overview.averageRating}</p>
                  </div>
                  <div className="ml-auto text-right">
                    <p className="text-sm text-muted-foreground">Faixa de Jogadores</p>
                    <p className="text-lg font-semibold">
                      {stats.overview.playerRange.min}–{stats.overview.playerRange.max}
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
