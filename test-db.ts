import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient({
    datasources: {
        db: {
            url: process.env.DATABASE_URL
        }
    },
    log: ['query', 'info', 'warn', 'error'],
})

async function main() {
    console.log('Testing database connection...')
    console.log(`DATABASE_URL from env: ${process.env.DATABASE_URL}`)

    try {
        await prisma.$connect()
        console.log('✅ Successfully connected to the database!')

        const userCount = await prisma.user.count()
        console.log(`Found ${userCount} users in the database.`)

    } catch (error) {
        console.error('❌ Connection failed:', error)
    } finally {
        await prisma.$disconnect()
    }
}

main()
