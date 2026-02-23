import { PrismaClient } from '@prisma/client'

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

const prismaClientSingleton = () => {
  // Hardcode for reliability due to environment issues
  const url = "postgresql://thumbtack:password@localhost:5432/thumbtack_db"

  return new PrismaClient({
    datasources: {
      db: {
        url,
      },
    },
    log: ['query', 'error', 'warn'],
  })
}

export const prisma = globalForPrisma.prisma ?? prismaClientSingleton()

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma
