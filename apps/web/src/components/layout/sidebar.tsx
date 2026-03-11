'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Dice5, Gamepad2, Heart, LayoutDashboard, Puzzle, Sparkles, Tags } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Separator } from '@/components/ui/separator'

const navigation = [
  { name: 'Dashboard', href: '/', icon: LayoutDashboard },
  { name: 'Jogos', href: '/games', icon: Gamepad2 },
  { name: 'Favoritos', href: '/favorites', icon: Heart },
  { name: 'Mecânicas', href: '/mechanics', icon: Puzzle },
  { name: 'Temas', href: '/themes', icon: Tags },
]

export function Sidebar() {
  const pathname = usePathname()

  return (
    <aside className="fixed inset-y-0 left-0 z-30 flex w-64 flex-col border-r bg-card">
      <div className="flex h-16 items-center gap-3 px-6">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-purple-500 to-violet-600 shadow-lg shadow-purple-500/25">
          <Dice5 className="h-5 w-5 text-white" />
        </div>
        <div>
          <h1 className="text-base font-bold tracking-tight">BoardVault</h1>
          <p className="text-[11px] text-muted-foreground">Sua coleção de jogos</p>
        </div>
      </div>

      <Separator />

      <nav className="flex-1 space-y-1 px-3 py-4">
        {navigation.map((item) => {
          const isActive = item.href === '/' ? pathname === '/' : pathname.startsWith(item.href)

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200',
                isActive
                  ? 'bg-gradient-to-r from-purple-500/10 to-violet-500/10 text-primary shadow-sm'
                  : 'text-muted-foreground hover:bg-accent hover:text-foreground',
              )}
            >
              <item.icon
                className={cn(
                  'h-4.5 w-4.5 shrink-0 transition-colors',
                  isActive ? 'text-primary' : 'text-muted-foreground group-hover:text-foreground',
                )}
              />
              {item.name}
              {isActive && (
                <div className="ml-auto h-1.5 w-1.5 rounded-full bg-primary shadow-sm shadow-purple-500/50" />
              )}
            </Link>
          )
        })}
      </nav>

      <Separator />

      <div className="p-4">
        <div className="rounded-lg bg-gradient-to-br from-purple-500/10 to-violet-600/10 p-4">
          <div className="flex items-center gap-2 text-sm font-medium">
            <Sparkles className="h-4 w-4 text-primary" />
            BoardVault v1.0
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            Gerencie sua coleção de jogos de tabuleiro
          </p>
        </div>
      </div>
    </aside>
  )
}
