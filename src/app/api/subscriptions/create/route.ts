import { NextRequest, NextResponse } from 'next/server'
import Stripe from 'stripe'
import { prisma } from '@/lib/db/prisma'
import { getServerSession } from '@/lib/auth/session'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', {
    apiVersion: '2023-10-16',
})

// Stripe price IDs for different tiers (you'll need to create these in Stripe Dashboard)
const TIER_PRICES = {
    TIER_1_PREMIUM: process.env.STRIPE_PRICE_PREMIUM || 'price_premium_placeholder',
    TIER_2_PRO: process.env.STRIPE_PRICE_PRO || 'price_pro_placeholder',
}

export async function POST(request: NextRequest) {
    try {
        const session = await getServerSession()
        if (!session?.user) {
            return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
        }

        if (!session.user.roles.includes('PROVIDER')) {
            return NextResponse.json({ success: false, error: 'Only providers can subscribe' }, { status: 403 })
        }

        const { tier } = await request.json()

        if (!tier || !['TIER_1_PREMIUM', 'TIER_2_PRO'].includes(tier)) {
            return NextResponse.json({ success: false, error: 'Invalid tier' }, { status: 400 })
        }

        const provider = await prisma.provider.findUnique({
            where: { userId: session.user.id },
        })

        if (!provider) {
            return NextResponse.json({ success: false, error: 'Provider not found' }, { status: 404 })
        }

        // Check if already at or above this tier
        if (provider.tier === tier || (tier === 'TIER_2_PRO' && provider.tier === 'TIER_1_PREMIUM')) {
            return NextResponse.json({ success: false, error: 'Already at this tier or higher' }, { status: 400 })
        }

        const priceId = TIER_PRICES[tier as keyof typeof TIER_PRICES]

        // Create or get Stripe customer
        let stripeCustomerId = provider.stripeCustomerId

        if (!stripeCustomerId) {
            const customer = await stripe.customers.create({
                email: session.user.email,
                name: session.user.name,
                metadata: {
                    providerId: provider.id,
                    userId: session.user.id,
                },
            })
            stripeCustomerId = customer.id

            // Save customer ID to provider
            await prisma.provider.update({
                where: { id: provider.id },
                data: { stripeCustomerId },
            })
        }

        // Create checkout session for subscription
        const checkoutSession = await stripe.checkout.sessions.create({
            customer: stripeCustomerId,
            mode: 'subscription',
            payment_method_types: ['card'],
            line_items: [
                {
                    price: priceId,
                    quantity: 1,
                },
            ],
            success_url: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/provider/dashboard?upgrade=success&tier=${tier}`,
            cancel_url: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/provider/dashboard?upgrade=canceled`,
            metadata: {
                providerId: provider.id,
                userId: session.user.id,
                tier,
            },
            subscription_data: {
                metadata: {
                    providerId: provider.id,
                    tier,
                },
            },
        })

        return NextResponse.json({
            success: true,
            data: {
                url: checkoutSession.url,
                sessionId: checkoutSession.id,
            }
        })
    } catch (error: any) {
        console.error('Subscription create error:', error)
        return NextResponse.json({
            success: false,
            error: error.message || 'Failed to create subscription checkout'
        }, { status: 500 })
    }
}

// Get current subscription status
export async function GET() {
    try {
        const session = await getServerSession()
        if (!session?.user) {
            return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
        }

        const provider = await prisma.provider.findUnique({
            where: { userId: session.user.id },
            select: {
                tier: true,
                stripeCustomerId: true,
                stripeSubscriptionId: true,
            }
        })

        if (!provider) {
            return NextResponse.json({ success: false, error: 'Provider not found' }, { status: 404 })
        }

        let subscription = null
        if (provider.stripeSubscriptionId) {
            try {
                subscription = await stripe.subscriptions.retrieve(provider.stripeSubscriptionId)
            } catch {
                // Subscription might not exist anymore
            }
        }

        return NextResponse.json({
            success: true,
            data: {
                currentTier: provider.tier,
                subscription: subscription ? {
                    status: subscription.status,
                    currentPeriodEnd: new Date(subscription.current_period_end * 1000).toISOString(),
                    cancelAtPeriodEnd: subscription.cancel_at_period_end,
                } : null,
            }
        })
    } catch (error: any) {
        console.error('Get subscription error:', error)
        return NextResponse.json({ success: false, error: 'Failed to get subscription' }, { status: 500 })
    }
}
