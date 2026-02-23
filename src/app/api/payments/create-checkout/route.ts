import { NextRequest, NextResponse } from 'next/server'
import Stripe from 'stripe'
import { prisma } from '@/lib/db/prisma'
import { getServerSession } from '@/lib/auth/session'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', {
    apiVersion: '2023-10-16',
})

const PLATFORM_FEE_PERCENT = 0.10 // 10% platform fee

export async function POST(request: NextRequest) {
    try {
        const session = await getServerSession()
        if (!session?.user) {
            return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
        }

        const { bookingId } = await request.json()

        if (!bookingId) {
            return NextResponse.json({ success: false, error: 'Booking ID required' }, { status: 400 })
        }

        // Get booking
        const booking = await prisma.booking.findUnique({
            where: { id: bookingId },
            include: {
                provider: { include: { user: true } },
                request: { include: { category: true } },
            },
        })

        if (!booking) {
            return NextResponse.json({ success: false, error: 'Booking not found' }, { status: 404 })
        }

        if (booking.userId !== session.user.id) {
            return NextResponse.json({ success: false, error: 'Not your booking' }, { status: 403 })
        }

        if (booking.paymentStatus !== 'PENDING') {
            return NextResponse.json({ success: false, error: 'Payment already processed' }, { status: 400 })
        }

        const platformFee = Math.round(booking.agreedPrice * PLATFORM_FEE_PERCENT * 100) / 100
        const providerEarnings = Math.round((booking.agreedPrice - platformFee) * 100) / 100

        // Create Stripe checkout session
        const checkoutSession = await stripe.checkout.sessions.create({
            payment_method_types: ['card'],
            line_items: [
                {
                    price_data: {
                        currency: 'usd',
                        product_data: {
                            name: `Service Booking with ${booking.provider.businessName}`,
                            description: booking.request?.category?.name || 'Service Booking',
                        },
                        unit_amount: Math.round(booking.agreedPrice * 100), // Stripe uses cents
                    },
                    quantity: 1,
                },
            ],
            mode: 'payment',
            success_url: `${process.env.NEXT_PUBLIC_APP_URL}/bookings?success=true&bookingId=${booking.id}`,
            cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/bookings?canceled=true&bookingId=${booking.id}`,
            metadata: {
                bookingId: booking.id,
                userId: session.user.id,
                providerId: booking.providerId,
                platformFee: platformFee.toString(),
                providerEarnings: providerEarnings.toString(),
            },
        })

        return NextResponse.json({
            success: true,
            data: {
                sessionId: checkoutSession.id,
                url: checkoutSession.url,
            }
        })
    } catch (error: any) {
        console.error('Create checkout error:', error)
        return NextResponse.json(
            { success: false, error: error.message || 'Failed to create checkout session' },
            { status: 500 }
        )
    }
}
