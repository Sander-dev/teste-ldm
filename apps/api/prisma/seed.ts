import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  const mechanics = await Promise.all([
    prisma.mechanic.upsert({
      where: { name: 'Worker Placement' },
      update: {},
      create: { name: 'Worker Placement', description: 'Jogadores alocam peças em espaços de ação limitados' },
    }),
    prisma.mechanic.upsert({
      where: { name: 'Deck Building' },
      update: {},
      create: { name: 'Deck Building', description: 'Jogadores constroem e otimizam seu baralho durante a partida' },
    }),
    prisma.mechanic.upsert({
      where: { name: 'Tile Placement' },
      update: {},
      create: { name: 'Tile Placement', description: 'Jogadores posicionam peças em um tabuleiro compartilhado' },
    }),
    prisma.mechanic.upsert({
      where: { name: 'Area Control' },
      update: {},
      create: { name: 'Area Control', description: 'Jogadores competem pelo controle de regiões do mapa' },
    }),
    prisma.mechanic.upsert({
      where: { name: 'Cooperativo' },
      update: {},
      create: { name: 'Cooperativo', description: 'Jogadores trabalham juntos contra o jogo' },
    }),
    prisma.mechanic.upsert({
      where: { name: 'Negociação' },
      update: {},
      create: { name: 'Negociação', description: 'Trocas e acordos entre jogadores são parte central' },
    }),
    prisma.mechanic.upsert({
      where: { name: 'Engine Building' },
      update: {},
      create: { name: 'Engine Building', description: 'Jogadores criam combinações que geram recursos crescentes' },
    }),
    prisma.mechanic.upsert({
      where: { name: 'Drafting' },
      update: {},
      create: { name: 'Drafting', description: 'Jogadores selecionam cartas/peças de um conjunto compartilhado' },
    }),
  ])

  const themes = await Promise.all([
    prisma.theme.upsert({
      where: { name: 'Medieval' },
      update: {},
      create: { name: 'Medieval', description: 'Ambientação em castelos, cavaleiros e reinos' },
    }),
    prisma.theme.upsert({
      where: { name: 'Ficção Científica' },
      update: {},
      create: { name: 'Ficção Científica', description: 'Exploração espacial, tecnologia futurista' },
    }),
    prisma.theme.upsert({
      where: { name: 'Fantasia' },
      update: {},
      create: { name: 'Fantasia', description: 'Mundos mágicos com criaturas e feitiços' },
    }),
    prisma.theme.upsert({
      where: { name: 'Civilização' },
      update: {},
      create: { name: 'Civilização', description: 'Construção e evolução de civilizações' },
    }),
    prisma.theme.upsert({
      where: { name: 'Natureza' },
      update: {},
      create: { name: 'Natureza', description: 'Animais, ecossistemas e meio ambiente' },
    }),
    prisma.theme.upsert({
      where: { name: 'Abstrato' },
      update: {},
      create: { name: 'Abstrato', description: 'Sem tema narrativo, foco em mecânica pura' },
    }),
  ])

  const [workerPlacement, deckBuilding, tilePlacement, areaControl, cooperativo, negociacao, engineBuilding, drafting] = mechanics
  const [medieval, ficcao, fantasia, civilizacao, natureza, abstrato] = themes

  const games = [
    {
      title: 'Catan',
      description: 'Colonize uma ilha, colete recursos e construa estradas e vilas para vencer.',
      minPlayers: 3,
      maxPlayers: 4,
      playtime: 90,
      age: 10,
      year: 1995,
      publisher: 'Kosmos',
      rating: 7.2,
      isFavorite: true,
      mechanicIds: [negociacao!.id, areaControl!.id],
      themeIds: [civilizacao!.id],
    },
    {
      title: 'Wingspan',
      description: 'Atraia aves para suas reservas naturais em um motor de combinações.',
      minPlayers: 1,
      maxPlayers: 5,
      playtime: 70,
      age: 10,
      year: 2019,
      publisher: 'Stonemaier Games',
      rating: 8.1,
      isFavorite: true,
      mechanicIds: [engineBuilding!.id, drafting!.id],
      themeIds: [natureza!.id],
    },
    {
      title: 'Azul',
      description: 'Decore o Palácio Real de Évora com mosaicos portugueses.',
      minPlayers: 2,
      maxPlayers: 4,
      playtime: 45,
      age: 8,
      year: 2017,
      publisher: 'Plan B Games',
      rating: 7.8,
      isFavorite: false,
      mechanicIds: [tilePlacement!.id, drafting!.id],
      themeIds: [abstrato!.id],
    },
    {
      title: 'Terraforming Mars',
      description: 'Corporações competem para terraformar Marte e torná-lo habitável.',
      minPlayers: 1,
      maxPlayers: 5,
      playtime: 120,
      age: 12,
      year: 2016,
      publisher: 'FryxGames',
      rating: 8.4,
      isFavorite: true,
      mechanicIds: [engineBuilding!.id, tilePlacement!.id],
      themeIds: [ficcao!.id],
    },
    {
      title: 'Pandemic',
      description: 'Trabalhem juntos para conter surtos de doenças ao redor do mundo.',
      minPlayers: 2,
      maxPlayers: 4,
      playtime: 45,
      age: 8,
      year: 2008,
      publisher: 'Z-Man Games',
      rating: 7.6,
      isFavorite: false,
      mechanicIds: [cooperativo!.id],
      themeIds: [ficcao!.id],
    },
    {
      title: 'Dominion',
      description: 'O jogo que criou o gênero deck building. Construa o melhor reino.',
      minPlayers: 2,
      maxPlayers: 4,
      playtime: 30,
      age: 13,
      year: 2008,
      publisher: 'Rio Grande Games',
      rating: 7.6,
      isFavorite: false,
      mechanicIds: [deckBuilding!.id],
      themeIds: [medieval!.id],
    },
    {
      title: 'Agrícola',
      description: 'Gerencie uma fazenda medieval expandindo sua família e recursos.',
      minPlayers: 1,
      maxPlayers: 4,
      playtime: 150,
      age: 12,
      year: 2007,
      publisher: 'Lookout Games',
      rating: 7.9,
      isFavorite: false,
      mechanicIds: [workerPlacement!.id],
      themeIds: [medieval!.id],
    },
    {
      title: 'Gloomhaven',
      description: 'RPG tático cooperativo com campanha persistente e exploração de masmorras.',
      minPlayers: 1,
      maxPlayers: 4,
      playtime: 120,
      age: 14,
      year: 2017,
      publisher: 'Cephalofair Games',
      rating: 8.7,
      isFavorite: true,
      mechanicIds: [cooperativo!.id, deckBuilding!.id],
      themeIds: [fantasia!.id],
    },
  ]

  for (const game of games) {
    const { mechanicIds, themeIds, ...gameData } = game

    await prisma.game.create({
      data: {
        ...gameData,
        mechanics: {
          create: mechanicIds.map((mechanicId) => ({ mechanicId })),
        },
        themes: {
          create: themeIds.map((themeId) => ({ themeId })),
        },
      },
    })
  }

  console.log('Seed concluído: 8 mecânicas, 6 temas, 8 jogos criados.')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
