import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db/prisma'
import { getServerSession } from '@/lib/auth/session'

// Get provider's bookings
export async function GET() {
    try {
        const session = await getServerSession()
        if (!session?.user) {
            return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
        }

        const provider = await prisma.provider.findUnique({
            where: { userId: session.user.id },
        })

        if (!provider) {
            return NextResponse.json({ success: false, error: 'Not a provider' }, { status: 403 })
        }

        const bookings = await prisma.booking.findMany({
            where: { providerId: provider.id },
            include: {
                user: { select: { name: true, email: true } },
                request: {
                    include: {
                        category: true,
                        service: true,
                    }
                },
                reviews: true,
            },
            orderBy: { createdAt: 'desc' },
        })

        return NextResponse.json({ success: true, data: bookings })
    } catch (error) {
        console.error('Get provider bookings error:', error)
        return NextResponse.json({ success: false, error: 'Failed to fetch bookings' }, { status: 500 })
    }
}
