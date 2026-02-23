import { NextRequest, NextResponse } from 'next/server'
import Stripe from 'stripe'
import { prisma } from '@/lib/db/prisma'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', {
    apiVersion: '2023-10-16',
})

const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET || ''

export async function POST(request: NextRequest) {
    try {
        const body = await request.text()
        const sig = request.headers.get('stripe-signature')

        if (!sig) {
            return NextResponse.json({ error: 'No signature' }, { status: 400 })
        }

        let event: Stripe.Event

        try {
            event = stripe.webhooks.constructEvent(body, sig, webhookSecret)
        } catch (err: any) {
            console.error('Webhook signature verification failed:', err.message)
            return NextResponse.json({ error: `Webhook Error: ${err.message}` }, { status: 400 })
        }

        // Handle the event
        switch (event.type) {
            case 'checkout.session.completed': {
                const session = event.data.object as Stripe.Checkout.Session

                const bookingId = session.metadata?.bookingId
                if (!bookingId) {
                    console.log('No bookingId in metadata')
                    return NextResponse.json({ received: true })
                }

                const booking = await prisma.booking.findUnique({
                    where: { id: bookingId },
                    include: { provider: true },
                })

                if (!booking) {
                    console.log('Booking not found:', bookingId)
                    return NextResponse.json({ received: true })
                }

                if (booking.paymentStatus !== 'PENDING') {
                    console.log('Booking already processed:', bookingId)
                    return NextResponse.json({ received: true })
                }

                const platformFee = parseFloat(session.metadata?.platformFee || '0')
                const providerEarnings = parseFloat(session.metadata?.providerEarnings || '0')

                // Create transaction record
                await prisma.transaction.create({
                    data: {
                        bookingId: booking.id,
                        userId: booking.userId,
                        providerId: booking.providerId,
                        type: 'service_payment',
                        amount: booking.agreedPrice,
                        platformFee,
                        providerEarnings,
                        status: 'PAID',
                        stripePaymentId: session.payment_intent as string,
                        stripeSessionId: session.id,
                    },
                })

                // Update booking payment status
                await prisma.booking.update({
                    where: { id: bookingId },
                    data: {
                        paymentStatus: 'PAID',
                        status: 'in_progress', // Move to in_progress after payment
                    },
                })

                // Update provider earnings
                await prisma.provider.update({
                    where: { id: booking.providerId },
                    data: {
                        totalEarnings: { increment: providerEarnings },
                    },
                })

                console.log('Payment processed successfully for booking:', bookingId)
                break
            }

            case 'checkout.session.expired': {
                const session = event.data.object as Stripe.Checkout.Session
                const bookingId = session.metadata?.bookingId

                if (bookingId) {
                    // Optionally handle expired sessions
                    console.log('Checkout session expired for booking:', bookingId)
                }
                break
            }

            case 'payment_intent.payment_failed': {
                const paymentIntent = event.data.object as Stripe.PaymentIntent
                console.log('Payment failed:', paymentIntent.id)
                break
            }

            default:
                console.log(`Unhandled event type: ${event.type}`)
        }

        return NextResponse.json({ received: true })
    } catch (error: any) {
        console.error('Webhook error:', error)
        return NextResponse.json({ error: 'Webhook handler failed' }, { status: 500 })
    }
}

// Disable body parsing for webhook
export const dynamic = 'force-dynamic'
