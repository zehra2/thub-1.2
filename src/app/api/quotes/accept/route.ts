import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db/prisma'
import { getServerSession } from '@/lib/auth/session'
import { z } from 'zod'

const acceptSchema = z.object({
    quoteId: z.string(),
    scheduledDate: z.string(), // ISO date string
    scheduledTimeStart: z.string().optional(), // e.g., "09:00"
    scheduledTimeEnd: z.string().optional(),
    serviceAddress: z.string().optional(),
})

export async function POST(request: NextRequest) {
    try {
        const session = await getServerSession()
        if (!session?.user) {
            return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
        }

        const body = await request.json()
        const data = acceptSchema.parse(body)

        // Get quote with request
        const quote = await prisma.quote.findUnique({
            where: { id: data.quoteId },
            include: {
                serviceRequest: true,
                provider: { include: { user: true } }
            },
        })

        if (!quote) {
            return NextResponse.json({ success: false, error: 'Quote not found' }, { status: 404 })
        }

        if (quote.serviceRequest.userId !== session.user.id) {
            return NextResponse.json({ success: false, error: 'Not your request' }, { status: 403 })
        }

        if (quote.status !== 'PENDING') {
            return NextResponse.json({ success: false, error: 'Quote already processed' }, { status: 400 })
        }

        // Create booking
        const booking = await prisma.booking.create({
            data: {
                userId: session.user.id,
                providerId: quote.providerId,
                requestId: quote.serviceRequestId,
                quoteId: quote.id,
                agreedPrice: quote.price,
                scheduledDate: new Date(data.scheduledDate),
                scheduledTimeStart: data.scheduledTimeStart,
                scheduledTimeEnd: data.scheduledTimeEnd,
                serviceAddress: data.serviceAddress || quote.serviceRequest.fullAddress || quote.serviceRequest.zipCode,
                status: 'confirmed',
                paymentStatus: 'PENDING',
            },
            include: {
                provider: { include: { user: true } },
                request: true,
            },
        })

        // Update quote status
        await prisma.quote.update({
            where: { id: data.quoteId },
            data: { status: 'ACCEPTED' },
        })

        // Reject other quotes for this request
        await prisma.quote.updateMany({
            where: {
                serviceRequestId: quote.serviceRequestId,
                id: { not: data.quoteId },
                status: 'PENDING',
            },
            data: { status: 'REJECTED' },
        })

        // Update service request status
        await prisma.serviceRequest.update({
            where: { id: quote.serviceRequestId },
            data: { status: 'BOOKED' },
        })

        return NextResponse.json({
            success: true,
            data: {
                booking,
                message: 'Quote accepted! Proceed to payment.',
            }
        })
    } catch (error: any) {
        console.error('Accept quote error:', error)
        if (error.errors) {
            return NextResponse.json({ success: false, error: 'Validation failed', details: error.errors }, { status: 400 })
        }
        return NextResponse.json({ success: false, error: 'Failed to accept quote' }, { status: 500 })
    }
}
