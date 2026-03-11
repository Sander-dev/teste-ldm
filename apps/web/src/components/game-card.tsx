'use client'

import Link from 'next/link'
import { Clock, Gamepad2, Heart, Star, Users } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { cn, formatPlayerCount, formatPlaytime } from '@/lib/utils'

interface GameCardProps {
  game: {
    id: string
    title: string
    description: string | null
    imageUrl: string | null
    minPlayers: number
    maxPlayers: number
    playtime: number | null
    year: number | null
    rating: number | null
    isFavorite: boolean
    mechanics: { id: string; name: string }[]
    themes: { id: string; name: string }[]
  }
  onToggleFavorite: (id: string) => void
}

export function GameCard({ game, onToggleFavorite }: GameCardProps) {
  return (
    <Card className="group relative overflow-hidden animate-fade-in">
      <div className="relative h-40 overflow-hidden bg-gradient-to-br from-purple-500/10 to-violet-600/10">
        {game.imageUrl ? (
          <img src={game.imageUrl} alt={game.title} className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105" />
        ) : (
          <div className="flex h-full items-center justify-center">
            <Gamepad2 className="h-12 w-12 text-muted-foreground/30" />
          </div>
        )}

        <Button
          variant="ghost"
          size="icon"
          className="absolute right-2 top-2 h-8 w-8 rounded-full bg-black/30 backdrop-blur-sm hover:bg-black/50"
          onClick={(e) => {
            e.preventDefault()
            onToggleFavorite(game.id)
          }}
        >
          <Heart
            className={cn(
              'h-4 w-4 transition-all',
              game.isFavorite ? 'fill-rose-500 text-rose-500 animate-heart-beat' : 'text-white',
            )}
          />
        </Button>

        {game.rating !== null && game.rating > 0 && (
          <div className="absolute bottom-2 left-2 flex items-center gap-1 rounded-full bg-black/40 px-2 py-0.5 text-xs font-medium text-white backdrop-blur-sm">
            <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
            {game.rating.toFixed(1)}
          </div>
        )}

        {game.year && (
          <div className="absolute bottom-2 right-2 rounded-full bg-black/40 px-2 py-0.5 text-xs text-white backdrop-blur-sm">
            {game.year}
          </div>
        )}
      </div>

      <CardContent className="p-4">
        <Link href={`/games/${game.id}`} className="block">
          <h3 className="font-semibold leading-tight transition-colors group-hover:text-primary">
            {game.title}
          </h3>
        </Link>

        {game.description && (
          <p className="mt-1.5 line-clamp-2 text-xs text-muted-foreground">{game.description}</p>
        )}

        <div className="mt-3 flex items-center gap-3 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <Users className="h-3.5 w-3.5" />
            {formatPlayerCount(game.minPlayers, game.maxPlayers)}
          </span>
          {game.playtime && (
            <span className="flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" />
              {formatPlaytime(game.playtime)}
            </span>
          )}
        </div>

        {(game.mechanics.length > 0 || game.themes.length > 0) && (
          <div className="mt-3 flex flex-wrap gap-1">
            {game.mechanics.slice(0, 2).map((m) => (
              <Badge key={m.id} variant="secondary" className="text-[10px]">
                {m.name}
              </Badge>
            ))}
            {game.themes.slice(0, 2).map((t) => (
              <Badge key={t.id} variant="outline" className="text-[10px]">
                {t.name}
              </Badge>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
