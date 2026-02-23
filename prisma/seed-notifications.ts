import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
    console.log('🔔 Seeding notifications...')

    // Find the first user
    const user = await prisma.user.findFirst()

    if (!user) {
        console.log('❌ No user found. Please create a user first.')
        return
    }

    const notifications = [
        {
            userId: user.id,
            type: 'NEW_LEAD',
            title: 'New Lead Match',
            message: 'You have a new lead for "Home Cleaning Service" in New York, NY',
            isRead: false
        },
        {
            userId: user.id,
            type: 'NEW_BOOKING',
            title: 'Booking Confirmed',
            message: 'Your booking for Feb 12 has been confirmed. Customer paid $150',
            isRead: false
        },
        {
            userId: user.id,
            type: 'PAYMENT_RECEIVED',
            title: 'Payment Received',
            message: 'Payment of $180 has been received for your completed job',
            isRead: false
        },
        {
            userId: user.id,
            type: 'REVIEW_RECEIVED',
            title: 'New Review',
            message: 'You received a 5-star review from Sarah Johnson',
            isRead: true
        },
        {
            userId: user.id,
            type: 'MESSAGE',
            title: 'New Message',
            message: 'John Smith sent you a message about their project',
            isRead: true
        },
        {
            userId: user.id,
            type: 'NEW_LEAD',
            title: 'Hot Lead!',
            message: 'High-value lead ($500+) for "Kitchen Remodeling" in your area',
            isRead: false
        }
    ]

    for (const notification of notifications) {
        await prisma.notification.create({
            data: notification
        })
        console.log(`✅ Created notification: ${notification.title}`)
    }

    console.log('✨ Notifications seeding completed!')
}

main()
    .catch((e) => {
        console.error('❌ Error seeding notifications:', e)
        process.exit(1)
    })
    .finally(async () => {
        await prisma.$disconnect()
    })
