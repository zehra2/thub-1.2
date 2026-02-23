import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db/prisma'
import { getServerSession } from '@/lib/auth/session'
import { z } from 'zod'

const reviewSchema = z.object({
    bookingId: z.string(),
    overallRating: z.number().min(1).max(5),
    title: z.string().optional(),
    content: z.string().optional(),
})

export async function POST(request: NextRequest) {
    try {
        const session = await getServerSession()
        if (!session?.user) {
            return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
        }

        const body = await request.json()
        const data = reviewSchema.parse(body)

        // Get booking
        const booking = await prisma.booking.findUnique({
            where: { id: data.bookingId },
            include: {
                provider: true,
                reviews: true,
            },
        })

        if (!booking) {
            return NextResponse.json({ success: false, error: 'Booking not found' }, { status: 404 })
        }

        if (booking.userId !== session.user.id) {
            return NextResponse.json({ success: false, error: 'Not your booking' }, { status: 403 })
        }

        if (booking.status !== 'completed') {
            return NextResponse.json({ success: false, error: 'Booking must be completed to leave a review' }, { status: 400 })
        }

        // Check if already reviewed
        if (booking.reviews.length > 0) {
            return NextResponse.json({ success: false, error: 'Already reviewed' }, { status: 400 })
        }

        // Create review
        const review = await prisma.review.create({
            data: {
                bookingId: data.bookingId,
                reviewerId: session.user.id,
                overallRating: data.overallRating,
                title: data.title,
                content: data.content,
                status: 'published',
            },
        })

        // Calculate new average rating for provider
        const allReviews = await prisma.review.findMany({
            where: {
                booking: { providerId: booking.providerId },
                status: 'published',
            },
        })

        const avgRating = allReviews.reduce((sum, r) => sum + r.overallRating, 0) / allReviews.length

        // Update provider rating
        await prisma.provider.update({
            where: { id: booking.providerId },
            data: {
                avgRating: Math.round(avgRating * 10) / 10, // Round to 1 decimal
                totalReviews: allReviews.length,
            },
        })

        return NextResponse.json({
            success: true,
            data: {
                review,
                newProviderRating: avgRating,
                message: 'Thank you for your review!',
            }
        })
    } catch (error: any) {
        console.error('Create review error:', error)
        if (error.errors) {
            return NextResponse.json({ success: false, error: 'Validation failed', details: error.errors }, { status: 400 })
        }
        return NextResponse.json({ success: false, error: 'Failed to submit review' }, { status: 500 })
    }
}

// Get reviews for a provider
export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url)
        const providerId = searchParams.get('providerId')

        if (!providerId) {
            return NextResponse.json({ success: false, error: 'Provider ID required' }, { status: 400 })
        }

        const reviews = await prisma.review.findMany({
            where: {
                booking: { providerId },
                status: 'published',
            },
            include: {
                reviewer: {
                    select: { name: true },
                },
                booking: {
                    select: {
                        scheduledDate: true,
                        request: { select: { category: { select: { name: true } } } }
                    },
                },
            },
            orderBy: { createdAt: 'desc' },
        })

        return NextResponse.json({ success: true, data: reviews })
    } catch (error) {
        console.error('Get reviews error:', error)
        return NextResponse.json({ success: false, error: 'Failed to fetch reviews' }, { status: 500 })
    }
}
