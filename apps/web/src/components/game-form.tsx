'use client'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useMechanics } from '@/hooks/use-mechanics'
import { useThemes } from '@/hooks/use-themes'
import { Loader2 } from 'lucide-react'

const formSchema = z.object({
  title: z.string().min(1, 'Título é obrigatório').max(200),
  description: z.string().max(2000).optional(),
  imageUrl: z.string().url('URL inválida').optional().or(z.literal('')),
  minPlayers: z.coerce.number().int().min(1, 'Mínimo 1').max(99),
  maxPlayers: z.coerce.number().int().min(1).max(99),
  playtime: z.coerce.number().int().positive().optional().or(z.literal(0)),
  age: z.coerce.number().int().min(0).max(99).optional().or(z.literal(0)),
  year: z.coerce.number().int().min(1900).max(2030).optional().or(z.literal(0)),
  publisher: z.string().max(200).optional(),
  rating: z.coerce.number().min(0).max(10).optional().or(z.literal(0)),
  mechanicIds: z.array(z.string()).optional().default([]),
  themeIds: z.array(z.string()).optional().default([]),
})

type FormValues = z.infer<typeof formSchema>

interface GameFormProps {
  defaultValues?: Partial<FormValues>
  onSubmit: (data: FormValues) => void
  loading?: boolean
  submitLabel?: string
}

export function GameForm({ defaultValues, onSubmit, loading, submitLabel = 'Salvar' }: GameFormProps) {
  const { data: mechanicsData } = useMechanics()
  const { data: themesData } = useThemes()

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: '',
      description: '',
      imageUrl: '',
      minPlayers: 1,
      maxPlayers: 4,
      playtime: undefined,
      age: undefined,
      year: undefined,
      publisher: '',
      rating: undefined,
      mechanicIds: [],
      themeIds: [],
      ...defaultValues,
    },
  })

  const selectedMechanicIds = watch('mechanicIds') ?? []
  const selectedThemeIds = watch('themeIds') ?? []

  const toggleMechanic = (id: string) => {
    const current = selectedMechanicIds
    setValue(
      'mechanicIds',
      current.includes(id) ? current.filter((x) => x !== id) : [...current, id],
    )
  }

  const toggleTheme = (id: string) => {
    const current = selectedThemeIds
    setValue(
      'themeIds',
      current.includes(id) ? current.filter((x) => x !== id) : [...current, id],
    )
  }

  const processSubmit = (data: FormValues) => {
    const cleaned = {
      ...data,
      imageUrl: data.imageUrl || undefined,
      playtime: data.playtime || undefined,
      age: data.age || undefined,
      year: data.year || undefined,
      rating: data.rating || undefined,
      publisher: data.publisher || undefined,
      description: data.description || undefined,
    }
    onSubmit(cleaned)
  }

  return (
    <form onSubmit={handleSubmit(processSubmit)} className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Informações Básicas</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">Título *</Label>
            <Input id="title" placeholder="Ex: Catan" {...register('title')} />
            {errors.title && <p className="text-xs text-destructive">{errors.title.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Descrição</Label>
            <Textarea id="description" placeholder="Uma breve descrição do jogo..." rows={3} {...register('description')} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="publisher">Editora</Label>
              <Input id="publisher" placeholder="Ex: Kosmos" {...register('publisher')} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="year">Ano</Label>
              <Input id="year" type="number" placeholder="2024" {...register('year')} />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="imageUrl">URL da Imagem</Label>
            <Input id="imageUrl" placeholder="https://..." {...register('imageUrl')} />
            {errors.imageUrl && <p className="text-xs text-destructive">{errors.imageUrl.message}</p>}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Detalhes do Jogo</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div className="space-y-2">
              <Label htmlFor="minPlayers">Mín. Jogadores *</Label>
              <Input id="minPlayers" type="number" min={1} {...register('minPlayers')} />
              {errors.minPlayers && <p className="text-xs text-destructive">{errors.minPlayers.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="maxPlayers">Máx. Jogadores *</Label>
              <Input id="maxPlayers" type="number" min={1} {...register('maxPlayers')} />
              {errors.maxPlayers && <p className="text-xs text-destructive">{errors.maxPlayers.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="playtime">Tempo (min)</Label>
              <Input id="playtime" type="number" placeholder="60" {...register('playtime')} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="rating">Nota (0-10)</Label>
              <Input id="rating" type="number" step="0.1" min={0} max={10} {...register('rating')} />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Mecânicas</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {mechanicsData?.data.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => toggleMechanic(m.id)}
                className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-all ${
                  selectedMechanicIds.includes(m.id)
                    ? 'border-primary bg-primary/10 text-primary'
                    : 'border-border text-muted-foreground hover:border-primary/50'
                }`}
              >
                {m.name}
              </button>
            ))}
            {!mechanicsData?.data.length && (
              <p className="text-sm text-muted-foreground">Nenhuma mecânica cadastrada.</p>
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Temas</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {themesData?.data.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => toggleTheme(t.id)}
                className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-all ${
                  selectedThemeIds.includes(t.id)
                    ? 'border-primary bg-primary/10 text-primary'
                    : 'border-border text-muted-foreground hover:border-primary/50'
                }`}
              >
                {t.name}
              </button>
            ))}
            {!themesData?.data.length && (
              <p className="text-sm text-muted-foreground">Nenhum tema cadastrado.</p>
            )}
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end gap-3">
        <Button type="submit" disabled={loading}>
          {loading && <Loader2 className="h-4 w-4 animate-spin" />}
          {submitLabel}
        </Button>
      </div>
    </form>
  )
}
