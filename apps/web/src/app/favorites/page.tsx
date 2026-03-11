'use client'

import { useState } from 'react'
import { Heart } from 'lucide-react'
import { Header } from '@/components/layout/header'
import { GameCard } from '@/components/game-card'
import { Pagination } from '@/components/pagination'
import { Skeleton } from '@/components/ui/skeleton'
import { useGames, useToggleFavorite } from '@/hooks/use-games'

export default function FavoritesPage() {
  const [page, setPage] = useState(1)
  const { data, isLoading } = useGames({ isFavorite: 'true', page: String(page), limit: '12' })
  const toggleFavorite = useToggleFavorite()

  return (
    <div className="min-h-screen">
      <Header title="Favoritos" description="Seus jogos favoritos" />

      <div className="p-8">
        {isLoading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="space-y-3 rounded-xl border p-4">
                <Skeleton className="h-40 w-full rounded-lg" />
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-3 w-1/2" />
              </div>
            ))}
          </div>
        ) : data?.data.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed py-20">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-500/10">
              <Heart className="h-8 w-8 text-rose-500" />
            </div>
            <h3 className="mt-4 font-semibold">Sem favoritos ainda</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Clique no coração nos cards dos jogos para favoritar.
            </p>
          </div>
        ) : (
          <>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {data?.data.map((game) => (
                <GameCard key={game.id} game={game} onToggleFavorite={(id) => toggleFavorite.mutate(id)} />
              ))}
            </div>
            {data && (
              <div className="mt-8">
                <Pagination page={page} totalPages={data.meta.totalPages} onPageChange={setPage} />
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
