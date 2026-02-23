import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db/prisma'
import { getServerSession } from '@/lib/auth/session'

export async function GET(req: NextRequest) {
    const session = await getServerSession()
    if (!session?.user) {
        return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }

    try {
        const provider = await prisma.provider.findUnique({
            where: { userId: session.user.id }
        })

        if (!provider) {
            return NextResponse.json({ success: false, error: 'Provider not found' }, { status: 404 })
        }

        const bookings = await prisma.booking.findMany({
            where: {
                providerId: provider.id,
                status: { not: 'cancelled' }
            },
            include: {
                user: { select: { name: true, email: true } },
                serviceRequest: { select: { title: true, city: true, zipCode: true } }
            },
            orderBy: { scheduledDate: 'asc' }
        })

        // Map to calendar events
        const events = bookings.map(b => ({
            id: b.id,
            title: b.serviceRequest?.title || 'Booking',
            start: b.scheduledDate,
            end: new Date(new Date(b.scheduledDate).getTime() + (2 * 60 * 60 * 1000)), // Mock 2 hour duration if not stored
            status: b.status,
            customer: b.user.name,
            location: b.serviceRequest?.city || b.serviceRequest?.zipCode || 'Location pending'
        }))

        return NextResponse.json({ success: true, data: events })
    } catch (error) {
        console.error('Calendar error:', error)
        return NextResponse.json({ success: false, error: 'Failed to fetch calendar' }, { status: 500 })
    }
}
