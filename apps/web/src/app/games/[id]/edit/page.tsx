'use client'

import { use } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { Header } from '@/components/layout/header'
import { GameForm } from '@/components/game-form'
import { Skeleton } from '@/components/ui/skeleton'
import { useGame, useUpdateGame } from '@/hooks/use-games'

export default function EditGamePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()
  const { data, isLoading } = useGame(id)
  const updateGame = useUpdateGame(id)

  const game = data?.data

  if (isLoading) {
    return (
      <div className="min-h-screen">
        <Header title="Carregando..." />
        <div className="mx-auto max-w-2xl space-y-4 p-8">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-10 w-full" />
        </div>
      </div>
    )
  }

  if (!game) {
    return (
      <div className="min-h-screen">
        <Header title="Jogo não encontrado" />
      </div>
    )
  }

  return (
    <div className="min-h-screen">
      <Header title={`Editar: ${game.title}`} />
      <div className="mx-auto max-w-2xl p-8">
        <Link href={`/games/${id}`} className="mb-6 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4" />
          Voltar para detalhes
        </Link>

        <GameForm
          submitLabel="Salvar Alterações"
          loading={updateGame.isPending}
          defaultValues={{
            title: game.title,
            description: game.description ?? '',
            imageUrl: game.imageUrl ?? '',
            minPlayers: game.minPlayers,
            maxPlayers: game.maxPlayers,
            playtime: game.playtime ?? undefined,
            age: game.age ?? undefined,
            year: game.year ?? undefined,
            publisher: game.publisher ?? '',
            rating: game.rating ?? undefined,
            mechanicIds: game.mechanics?.map((m) => m.id) ?? [],
            themeIds: game.themes?.map((t) => t.id) ?? [],
          }}
          onSubmit={(data) => {
            updateGame.mutate(data, {
              onSuccess: () => router.push(`/games/${id}`),
            })
          }}
        />
      </div>
    </div>
  )
}
