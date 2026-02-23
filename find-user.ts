
import { prisma } from './src/lib/db/prisma'

async function main() {
    const searchTerm = 'shaham12'
    console.log(`Searching for user: ${searchTerm}...`)

    const user = await prisma.user.findFirst({
        where: {
            OR: [
                { name: { contains: searchTerm, mode: 'insensitive' } },
                { email: { contains: searchTerm, mode: 'insensitive' } }
            ]
        },
        include: {
            provider: true // Include provider profile if it exists
        }
    })

    if (user) {
        console.log('\nUser Found:')
        console.log(`Name: ${user.name}`)
        console.log(`Email: ${user.email}`)
        console.log(`Type: ${user.userType}`) // 'provider' or 'customer'
        console.log(`Role: ${user.roles}`)

        if (user.provider) {
            console.log('\nProvider Details:')
            console.log(`Business Name: ${user.provider.businessName}`)
            console.log(`Status: ${user.provider.status}`)
        }
    } else {
        console.log(`\nNo user found matching "${searchTerm}"`)
    }
}

main()
    .catch(e => console.error(e))
    .finally(async () => await prisma.$disconnect())
