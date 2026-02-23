import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db/prisma'
import { getServerSession } from '@/lib/auth/session'

export async function POST(request: NextRequest) {
    try {
        const session = await getServerSession()
        if (!session?.user) {
            return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
        }

        // Check if user is a provider
        const provider = await prisma.provider.findUnique({
            where: { userId: session.user.id },
        })

        if (!provider) {
            return NextResponse.json({ success: false, error: 'Not a provider' }, { status: 403 })
        }

        const { bookingId } = await request.json()

        // Get booking and verify ownership
        const booking = await prisma.booking.findUnique({
            where: { id: bookingId },
            include: { request: true },
        })

        if (!booking) {
            return NextResponse.json({ success: false, error: 'Booking not found' }, { status: 404 })
        }

        if (booking.providerId !== provider.id) {
            return NextResponse.json({ success: false, error: 'Not your booking' }, { status: 403 })
        }

        if (booking.status !== 'in_progress') {
            return NextResponse.json({ success: false, error: 'Booking not in progress' }, { status: 400 })
        }

        if (booking.paymentStatus !== 'PAID') {
            return NextResponse.json({ success: false, error: 'Payment not received' }, { status: 400 })
        }

        // Mark booking as completed
        const updatedBooking = await prisma.booking.update({
            where: { id: bookingId },
            data: {
                status: 'completed',
                completedAt: new Date(),
            },
        })

        // Update service request status
        if (booking.requestId) {
            await prisma.serviceRequest.update({
                where: { id: booking.requestId },
                data: { status: 'COMPLETED' },
            })
        }

        // Update provider stats
        await prisma.provider.update({
            where: { id: provider.id },
            data: {
                totalJobsCompleted: { increment: 1 },
            },
        })

        return NextResponse.json({
            success: true,
            data: {
                booking: updatedBooking,
                message: 'Job marked as completed!',
            }
        })
    } catch (error) {
        console.error('Complete booking error:', error)
        return NextResponse.json({ success: false, error: 'Failed to complete booking' }, { status: 500 })
    }
}
