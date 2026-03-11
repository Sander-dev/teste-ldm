import type { FastifyError, FastifyReply, FastifyRequest } from 'fastify'
import { ZodError } from 'zod'
import { Prisma } from '@prisma/client'

export function errorHandler(error: FastifyError, _request: FastifyRequest, reply: FastifyReply) {
  if (error instanceof ZodError) {
    return reply.status(400).send({
      success: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Dados inválidos',
        details: error.flatten().fieldErrors,
      },
    })
  }

  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === 'P2002') {
      const target = (error.meta?.target as string[]) ?? []
      return reply.status(409).send({
        success: false,
        error: {
          code: 'CONFLICT',
          message: `Registro com ${target.join(', ')} já existe`,
        },
      })
    }

    if (error.code === 'P2025') {
      return reply.status(404).send({
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: 'Registro não encontrado',
        },
      })
    }

    if (error.code === 'P2003') {
      return reply.status(400).send({
        success: false,
        error: {
          code: 'FOREIGN_KEY_ERROR',
          message: 'Referência inválida: registro relacionado não existe',
        },
      })
    }
  }

  if (error.statusCode) {
    return reply.status(error.statusCode).send({
      success: false,
      error: {
        code: error.code || 'REQUEST_ERROR',
        message: error.message,
      },
    })
  }

  console.error(error)

  return reply.status(500).send({
    success: false,
    error: {
      code: 'INTERNAL_ERROR',
      message: 'Erro interno do servidor',
    },
  })
}
