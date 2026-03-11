'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Edit, Loader2, Plus, Tags, Trash2 } from 'lucide-react'
import { createThemeSchema, type CreateThemeInput } from '@boardgames/shared'
import { Header } from '@/components/layout/header'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import { ConfirmDialog } from '@/components/confirm-dialog'
import { useThemes, useCreateTheme, useUpdateTheme, useDeleteTheme } from '@/hooks/use-themes'

export default function ThemesPage() {
  const { data, isLoading } = useThemes()
  const createTheme = useCreateTheme()
  const deleteTheme = useDeleteTheme()
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; name: string } | null>(null)

  const { register, handleSubmit, reset, formState: { errors } } = useForm<CreateThemeInput>({
    resolver: zodResolver(createThemeSchema),
  })

  const updateTheme = useUpdateTheme(editingId ?? '')

  const openCreate = () => {
    setEditingId(null)
    reset({ name: '', description: '' })
    setDialogOpen(true)
  }

  const openEdit = (theme: { id: string; name: string; description: string | null }) => {
    setEditingId(theme.id)
    reset({ name: theme.name, description: theme.description ?? '' })
    setDialogOpen(true)
  }

  const onSubmit = (formData: CreateThemeInput) => {
    const mutation = editingId ? updateTheme : createTheme
    mutation.mutate(formData, {
      onSuccess: () => {
        setDialogOpen(false)
        reset()
      },
    })
  }

  return (
    <div className="min-h-screen">
      <Header
        title="Temas"
        description="Categorias temáticas dos jogos"
        actions={
          <Button onClick={openCreate}>
            <Plus className="h-4 w-4" />
            Novo Tema
          </Button>
        }
      />

      <div className="p-8">
        {isLoading ? (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-24 rounded-xl" />
            ))}
          </div>
        ) : data?.data.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed py-20">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-muted">
              <Tags className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="mt-4 font-semibold">Nenhum tema cadastrado</h3>
            <p className="mt-1 text-sm text-muted-foreground">Crie temas para categorizar seus jogos.</p>
            <Button className="mt-4" onClick={openCreate}>
              <Plus className="h-4 w-4" />
              Novo Tema
            </Button>
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {data?.data.map((theme) => (
              <Card key={theme.id} className="group animate-fade-in">
                <CardContent className="flex items-start justify-between p-4">
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-amber-500/10 to-orange-500/10">
                      <Tags className="h-5 w-5 text-amber-500" />
                    </div>
                    <div>
                      <h3 className="font-medium">{theme.name}</h3>
                      {theme.description && (
                        <p className="mt-0.5 text-xs text-muted-foreground line-clamp-2">{theme.description}</p>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEdit(theme)}>
                      <Edit className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-destructive"
                      onClick={() => setDeleteTarget({ id: theme.id, name: theme.name })}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingId ? 'Editar Tema' : 'Novo Tema'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Nome *</Label>
              <Input id="name" placeholder="Ex: Medieval" {...register('name')} />
              {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Descrição</Label>
              <Textarea id="description" placeholder="Uma breve descrição..." rows={3} {...register('description')} />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                Cancelar
              </Button>
              <Button type="submit" disabled={createTheme.isPending || updateTheme.isPending}>
                {(createTheme.isPending || updateTheme.isPending) && <Loader2 className="h-4 w-4 animate-spin" />}
                {editingId ? 'Salvar' : 'Criar'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Excluir tema"
        description={`Tem certeza que deseja excluir "${deleteTarget?.name}"?`}
        loading={deleteTheme.isPending}
        onConfirm={() => {
          if (deleteTarget) {
            deleteTheme.mutate(deleteTarget.id, {
              onSuccess: () => setDeleteTarget(null),
            })
          }
        }}
      />
    </div>
  )
}
