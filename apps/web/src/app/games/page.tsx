'use client'

import { useState, useDeferredValue } from 'react'
import Link from 'next/link'
import { Plus, Search, SlidersHorizontal, X } from 'lucide-react'
import { Header } from '@/components/layout/header'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { GameCard } from '@/components/game-card'
import { Pagination } from '@/components/pagination'
import { useGames, useToggleFavorite } from '@/hooks/use-games'
import { useMechanics } from '@/hooks/use-mechanics'
import { useThemes } from '@/hooks/use-themes'

export default function GamesPage() {
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [sortBy, setSortBy] = useState('createdAt')
  const [order, setOrder] = useState('desc')
  const [selectedMechanics, setSelectedMechanics] = useState<string[]>([])
  const [selectedThemes, setSelectedThemes] = useState<string[]>([])
  const [showFilters, setShowFilters] = useState(false)

  const deferredSearch = useDeferredValue(search)

  const filters: Record<string, string | undefined> = {
    search: deferredSearch || undefined,
    page: String(page),
    sortBy,
    order,
    limit: '12',
  }
  selectedMechanics.forEach((id) => {
    filters[`mechanicIds`] = selectedMechanics.join(',')
  })
  selectedThemes.forEach((id) => {
    filters[`themeIds`] = selectedThemes.join(',')
  })

  const { data, isLoading } = useGames(filters)
  const { data: mechanicsData } = useMechanics()
  const { data: themesData } = useThemes()
  const toggleFavorite = useToggleFavorite()

  const toggleMechanic = (id: string) => {
    setSelectedMechanics((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
    setPage(1)
  }

  const toggleTheme = (id: string) => {
    setSelectedThemes((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
    setPage(1)
  }

  const clearFilters = () => {
    setSearch('')
    setSelectedMechanics([])
    setSelectedThemes([])
    setSortBy('createdAt')
    setOrder('desc')
    setPage(1)
  }

  const hasFilters = search || selectedMechanics.length > 0 || selectedThemes.length > 0

  return (
    <div className="min-h-screen">
      <Header
        title="Jogos"
        description={data ? `${data.meta.total} jogo${data.meta.total !== 1 ? 's' : ''} na coleção` : 'Carregando...'}
        actions={
          <Link href="/games/new">
            <Button>
              <Plus className="h-4 w-4" />
              Novo Jogo
            </Button>
          </Link>
        }
      />

      <div className="p-8">
        <div className="mb-6 space-y-4">
          <div className="flex gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Buscar jogos..."
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1) }}
                className="pl-9"
              />
            </div>

            <Select value={sortBy} onValueChange={(v) => { setSortBy(v); setPage(1) }}>
              <SelectTrigger className="w-[160px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="createdAt">Recentes</SelectItem>
                <SelectItem value="title">Título</SelectItem>
                <SelectItem value="rating">Nota</SelectItem>
                <SelectItem value="year">Ano</SelectItem>
              </SelectContent>
            </Select>

            <Select value={order} onValueChange={(v) => { setOrder(v); setPage(1) }}>
              <SelectTrigger className="w-[120px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="desc">Desc</SelectItem>
                <SelectItem value="asc">Asc</SelectItem>
              </SelectContent>
            </Select>

            <Button variant="outline" onClick={() => setShowFilters(!showFilters)}>
              <SlidersHorizontal className="h-4 w-4" />
              Filtros
            </Button>
          </div>

          {showFilters && (
            <div className="animate-fade-in space-y-4 rounded-xl border bg-card p-4">
              <div>
                <p className="mb-2 text-sm font-medium">Mecânicas</p>
                <div className="flex flex-wrap gap-1.5">
                  {mechanicsData?.data.map((m) => (
                    <button
                      key={m.id}
                      onClick={() => toggleMechanic(m.id)}
                      className={`rounded-full border px-2.5 py-1 text-xs transition-all ${
                        selectedMechanics.includes(m.id)
                          ? 'border-primary bg-primary/10 text-primary'
                          : 'text-muted-foreground hover:border-primary/50'
                      }`}
                    >
                      {m.name}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="mb-2 text-sm font-medium">Temas</p>
                <div className="flex flex-wrap gap-1.5">
                  {themesData?.data.map((t) => (
                    <button
                      key={t.id}
                      onClick={() => toggleTheme(t.id)}
                      className={`rounded-full border px-2.5 py-1 text-xs transition-all ${
                        selectedThemes.includes(t.id)
                          ? 'border-primary bg-primary/10 text-primary'
                          : 'text-muted-foreground hover:border-primary/50'
                      }`}
                    >
                      {t.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {hasFilters && (
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground">Filtros ativos:</span>
              {search && <Badge variant="secondary" className="text-xs">&quot;{search}&quot;</Badge>}
              {selectedMechanics.map((id) => {
                const m = mechanicsData?.data.find((x) => x.id === id)
                return m ? <Badge key={id} variant="secondary" className="text-xs">{m.name}</Badge> : null
              })}
              {selectedThemes.map((id) => {
                const t = themesData?.data.find((x) => x.id === id)
                return t ? <Badge key={id} variant="outline" className="text-xs">{t.name}</Badge> : null
              })}
              <Button variant="ghost" size="sm" onClick={clearFilters} className="h-6 px-2 text-xs">
                <X className="mr-1 h-3 w-3" />
                Limpar
              </Button>
            </div>
          )}
        </div>

        {isLoading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="space-y-3 rounded-xl border p-4">
                <Skeleton className="h-40 w-full rounded-lg" />
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-3 w-full" />
                <Skeleton className="h-3 w-1/2" />
              </div>
            ))}
          </div>
        ) : data?.data.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed py-20">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-muted">
              <Search className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="mt-4 font-semibold">Nenhum jogo encontrado</h3>
            <p className="mt-1 text-sm text-muted-foreground">Tente ajustar os filtros ou cadastre um novo jogo.</p>
            <Link href="/games/new" className="mt-4">
              <Button>
                <Plus className="h-4 w-4" />
                Novo Jogo
              </Button>
            </Link>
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
