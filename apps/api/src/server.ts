import Fastify from 'fastify'
import cors from '@fastify/cors'
import swagger from '@fastify/swagger'
import swaggerUi from '@fastify/swagger-ui'
import { errorHandler } from './middlewares/error-handler'
import { gameRoutes } from './modules/games/routes'
import { mechanicRoutes } from './modules/mechanics/routes'
import { themeRoutes } from './modules/themes/routes'
import { statsRoutes } from './modules/stats/routes'

const app = Fastify({ logger: true })

app.setErrorHandler(errorHandler)

async function bootstrap() {
  await app.register(cors, {
    origin: process.env.NODE_ENV === 'production' ? false : true,
  })

  await app.register(swagger, {
    openapi: {
      info: {
        title: 'Board Games API',
        description: 'API para gerenciamento de coleção de jogos de tabuleiro',
        version: '1.0.0',
      },
    },
  })

  await app.register(swaggerUi, {
    routePrefix: '/docs',
  })

  app.get('/health', async () => {
    return { status: 'ok' }
  })

  await app.register(gameRoutes)
  await app.register(mechanicRoutes)
  await app.register(themeRoutes)
  await app.register(statsRoutes)

  const port = Number(process.env.PORT) || 3333

  await app.listen({ port, host: '0.0.0.0' })
}

bootstrap()
