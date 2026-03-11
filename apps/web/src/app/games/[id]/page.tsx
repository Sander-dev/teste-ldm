'use client'

import { use, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowLeft, Calendar, Clock, Edit, Gamepad2, Heart, Star, Trash2, Users } from 'lucide-react'
import { Header } from '@/components/layout/header'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { ConfirmDialog } from '@/components/confirm-dialog'
import { useGame, useToggleFavorite, useDeleteGame } from '@/hooks/use-games'
import { cn, formatPlayerCount, formatPlaytime } from '@/lib/utils'

export default function GameDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()
  const { data, isLoading } = useGame(id)
  const toggleFavorite = useToggleFavorite()
  const deleteGame = useDeleteGame()
  const [showDelete, setShowDelete] = useState(false)

  const game = data?.data

  if (isLoading) {
    return (
      <div className="min-h-screen">
        <Header title="Carregando..." />
        <div className="mx-auto max-w-3xl space-y-6 p-8">
          <Skeleton className="h-64 w-full rounded-xl" />
          <Skeleton className="h-8 w-1/2" />
          <Skeleton className="h-4 w-full" />
        </div>
      </div>
    )
  }

  if (!game) {
    return (
      <div className="min-h-screen">
        <Header title="Jogo não encontrado" />
        <div className="flex flex-col items-center py-20">
          <p className="text-muted-foreground">Este jogo não existe ou foi removido.</p>
          <Link href="/games" className="mt-4">
            <Button variant="outline">Voltar</Button>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen">
      <Header
        title={game.title}
        actions={
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" onClick={() => toggleFavorite.mutate(game.id)}>
              <Heart className={cn('h-5 w-5', game.isFavorite ? 'fill-rose-500 text-rose-500' : '')} />
            </Button>
            <Link href={`/games/${game.id}/edit`}>
              <Button variant="outline" size="sm">
                <Edit className="h-4 w-4" />
                Editar
              </Button>
            </Link>
            <Button variant="destructive" size="sm" onClick={() => setShowDelete(true)}>
              <Trash2 className="h-4 w-4" />
              Excluir
            </Button>
          </div>
        }
      />

      <div className="mx-auto max-w-3xl p-8">
        <Link href="/games" className="mb-6 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4" />
          Voltar para jogos
        </Link>

        <div className="space-y-6">
          {game.imageUrl && (
            <div className="overflow-hidden rounded-xl">
              <img src={game.imageUrl} alt={game.title} className="h-72 w-full object-cover" />
            </div>
          )}

          {!game.imageUrl && (
            <div className="flex h-48 items-center justify-center rounded-xl bg-gradient-to-br from-purple-500/10 to-violet-600/10">
              <Gamepad2 className="h-16 w-16 text-muted-foreground/30" />
            </div>
          )}

          <div className="flex flex-wrap items-center gap-4">
            {game.rating !== null && game.rating > 0 && (
              <div className="flex items-center gap-1.5 text-lg font-semibold">
                <Star className="h-5 w-5 fill-amber-400 text-amber-400" />
                {game.rating.toFixed(1)}
              </div>
            )}
            <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <Users className="h-4 w-4" />
              {formatPlayerCount(game.minPlayers, game.maxPlayers)}
            </div>
            {game.playtime && (
              <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                <Clock className="h-4 w-4" />
                {formatPlaytime(game.playtime)}
              </div>
            )}
            {game.year && (
              <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                <Calendar className="h-4 w-4" />
                {game.year}
              </div>
            )}
          </div>

          {game.publisher && (
            <p className="text-sm text-muted-foreground">Editora: <span className="font-medium text-foreground">{game.publisher}</span></p>
          )}

          {game.description && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Descrição</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm leading-relaxed text-muted-foreground">{game.description}</p>
              </CardContent>
            </Card>
          )}

          {game.mechanics && game.mechanics.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Mecânicas</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {game.mechanics.map((m) => (
                    <Badge key={m.id} variant="secondary">{m.name}</Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {game.themes && game.themes.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Temas</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {game.themes.map((t) => (
                    <Badge key={t.id} variant="outline">{t.name}</Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={showDelete}
        onOpenChange={setShowDelete}
        title="Excluir jogo"
        description={`Tem certeza que deseja excluir "${game.title}"? Esta ação não pode ser desfeita.`}
        loading={deleteGame.isPending}
        onConfirm={() => {
          deleteGame.mutate(game.id, {
            onSuccess: () => router.push('/games'),
          })
        }}
      />
    </div>
  )
}
