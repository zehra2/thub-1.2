import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
    console.log('🌱 Seeding calendar events...')

    // Find a provider (you can replace this with your actual provider ID)
    const provider = await prisma.provider.findFirst()

    if (!provider) {
        console.log('❌ No provider found. Please create a provider first.')
        return
    }

    // Find a user (customer)
    let user = await prisma.user.findFirst({
        where: {
            roles: {
                has: 'customer'
            }
        }
    })

    if (!user) {
        console.log('❌ No customer found. Using first available user.')
        user = await prisma.user.findFirst()
        if (!user) {
            console.log('❌ No users found in database.')
            return
        }
    }

    // Find a service request or create one
    let serviceRequest = await prisma.serviceRequest.findFirst()

    if (!serviceRequest) {
        const category = await prisma.category.findFirst()
        if (category) {
            serviceRequest = await prisma.serviceRequest.create({
                data: {
                    userId: user.id,
                    categoryId: category.id,
                    title: 'Home Cleaning Service',
                    description: 'Need a thorough home cleaning',
                    zipCode: '10001',
                    city: 'New York',
                    state: 'NY',
                    status: 'MATCHED'
                }
            })
        }
    }

    const today = new Date()

    // Create dummy bookings for the calendar
    const bookings = [
        {
            userId: user.id,
            providerId: provider.id,
            requestId: serviceRequest?.id,
            agreedPrice: 150.00,
            serviceAddress: '123 Main St, New York, NY 10001',
            scheduledDate: new Date(today.getFullYear(), today.getMonth(), today.getDate() + 2, 10, 0), // 2 days from now, 10 AM
            scheduledTimeStart: '10:00',
            scheduledTimeEnd: '12:00',
            status: 'confirmed',
            paymentStatus: 'PENDING'
        },
        {
            userId: user.id,
            providerId: provider.id,
            requestId: serviceRequest?.id,
            agreedPrice: 200.00,
            serviceAddress: '456 Oak Ave, Brooklyn, NY 11201',
            scheduledDate: new Date(today.getFullYear(), today.getMonth(), today.getDate() + 5, 14, 0), // 5 days from now, 2 PM
            scheduledTimeStart: '14:00',
            scheduledTimeEnd: '16:00',
            status: 'confirmed',
            paymentStatus: 'PENDING'
        },
        {
            userId: user.id,
            providerId: provider.id,
            requestId: serviceRequest?.id,
            agreedPrice: 180.00,
            serviceAddress: '789 Pine Rd, Queens, NY 11101',
            scheduledDate: new Date(today.getFullYear(), today.getMonth(), today.getDate() + 7, 9, 0), // 7 days from now, 9 AM
            scheduledTimeStart: '09:00',
            scheduledTimeEnd: '11:00',
            status: 'confirmed',
            paymentStatus: 'PAID'
        },
        {
            userId: user.id,
            providerId: provider.id,
            requestId: serviceRequest?.id,
            agreedPrice: 250.00,
            serviceAddress: '321 Elm St, Manhattan, NY 10002',
            scheduledDate: new Date(today.getFullYear(), today.getMonth(), today.getDate() + 10, 15, 0), // 10 days from now, 3 PM
            scheduledTimeStart: '15:00',
            scheduledTimeEnd: '18:00',
            status: 'confirmed',
            paymentStatus: 'PENDING'
        },
        {
            userId: user.id,
            providerId: provider.id,
            requestId: serviceRequest?.id,
            agreedPrice: 175.00,
            serviceAddress: '555 Maple Dr, Bronx, NY 10451',
            scheduledDate: new Date(today.getFullYear(), today.getMonth(), today.getDate() + 14, 11, 0), // 14 days from now, 11 AM
            scheduledTimeStart: '11:00',
            scheduledTimeEnd: '13:00',
            status: 'confirmed',
            paymentStatus: 'PENDING'
        }
    ]

    for (const booking of bookings) {
        await prisma.booking.create({
            data: booking
        })
        console.log(`✅ Created booking for ${booking.scheduledDate.toDateString()}`)
    }

    console.log('✨ Calendar seeding completed!')
}

main()
    .catch((e) => {
        console.error('❌ Error seeding calendar:', e)
        process.exit(1)
    })
    .finally(async () => {
        await prisma.$disconnect()
    })
