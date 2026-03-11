'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Edit, Loader2, Plus, Puzzle, Trash2 } from 'lucide-react'
import { createMechanicSchema, type CreateMechanicInput } from '@boardgames/shared'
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
import { useMechanics, useCreateMechanic, useUpdateMechanic, useDeleteMechanic } from '@/hooks/use-mechanics'

export default function MechanicsPage() {
  const { data, isLoading } = useMechanics()
  const createMechanic = useCreateMechanic()
  const deleteMechanic = useDeleteMechanic()
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; name: string } | null>(null)

  const { register, handleSubmit, reset, formState: { errors } } = useForm<CreateMechanicInput>({
    resolver: zodResolver(createMechanicSchema),
  })

  const updateMechanic = useUpdateMechanic(editingId ?? '')

  const openCreate = () => {
    setEditingId(null)
    reset({ name: '', description: '' })
    setDialogOpen(true)
  }

  const openEdit = (mechanic: { id: string; name: string; description: string | null }) => {
    setEditingId(mechanic.id)
    reset({ name: mechanic.name, description: mechanic.description ?? '' })
    setDialogOpen(true)
  }

  const onSubmit = (formData: CreateMechanicInput) => {
    const mutation = editingId ? updateMechanic : createMechanic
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
        title="Mecânicas"
        description="Categorias de mecânica dos jogos"
        actions={
          <Button onClick={openCreate}>
            <Plus className="h-4 w-4" />
            Nova Mecânica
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
              <Puzzle className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="mt-4 font-semibold">Nenhuma mecânica cadastrada</h3>
            <p className="mt-1 text-sm text-muted-foreground">Crie mecânicas para categorizar seus jogos.</p>
            <Button className="mt-4" onClick={openCreate}>
              <Plus className="h-4 w-4" />
              Nova Mecânica
            </Button>
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {data?.data.map((mechanic) => (
              <Card key={mechanic.id} className="group animate-fade-in">
                <CardContent className="flex items-start justify-between p-4">
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500/10 to-cyan-500/10">
                      <Puzzle className="h-5 w-5 text-blue-500" />
                    </div>
                    <div>
                      <h3 className="font-medium">{mechanic.name}</h3>
                      {mechanic.description && (
                        <p className="mt-0.5 text-xs text-muted-foreground line-clamp-2">{mechanic.description}</p>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEdit(mechanic)}>
                      <Edit className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-destructive"
                      onClick={() => setDeleteTarget({ id: mechanic.id, name: mechanic.name })}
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
            <DialogTitle>{editingId ? 'Editar Mecânica' : 'Nova Mecânica'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Nome *</Label>
              <Input id="name" placeholder="Ex: Worker Placement" {...register('name')} />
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
              <Button type="submit" disabled={createMechanic.isPending || updateMechanic.isPending}>
                {(createMechanic.isPending || updateMechanic.isPending) && <Loader2 className="h-4 w-4 animate-spin" />}
                {editingId ? 'Salvar' : 'Criar'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Excluir mecânica"
        description={`Tem certeza que deseja excluir "${deleteTarget?.name}"?`}
        loading={deleteMechanic.isPending}
        onConfirm={() => {
          if (deleteTarget) {
            deleteMechanic.mutate(deleteTarget.id, {
              onSuccess: () => setDeleteTarget(null),
            })
          }
        }}
      />
    </div>
  )
}
