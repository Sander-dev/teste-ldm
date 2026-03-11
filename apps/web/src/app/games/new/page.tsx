'use client'

import { useRouter } from 'next/navigation'
import { Header } from '@/components/layout/header'
import { GameForm } from '@/components/game-form'
import { useCreateGame } from '@/hooks/use-games'

export default function NewGamePage() {
  const router = useRouter()
  const createGame = useCreateGame()

  return (
    <div className="min-h-screen">
      <Header title="Novo Jogo" description="Adicione um jogo à sua coleção" />
      <div className="mx-auto max-w-2xl p-8">
        <GameForm
          submitLabel="Criar Jogo"
          loading={createGame.isPending}
          onSubmit={(data) => {
            createGame.mutate(data, {
              onSuccess: () => router.push('/games'),
            })
          }}
        />
      </div>
    </div>
  )
}
