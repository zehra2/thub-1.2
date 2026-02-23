import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import jwt from 'jsonwebtoken'
import prisma from '@/lib/prisma'

const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY!)
const JWT_SECRET = process.env.JWT_SECRET || 'fallback-secret-key'

export async function POST(req: NextRequest) {
    try {
        const cookieStore = await cookies()
        const token = cookieStore.get('auth_token')?.value

        if (!token) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const decoded: any = jwt.verify(token, JWT_SECRET)
        const userId = decoded.userId

        // Get provider
        const provider = await prisma.provider.findUnique({
            where: { userId },
            include: { user: true }
        })

        if (!provider) {
            return NextResponse.json({ error: 'Provider not found' }, { status: 404 })
        }

        // If provider already has Stripe Connect account, return dashboard link
        if (provider.stripeAccountId) {
            const loginLink = await stripe.accounts.createLoginLink(provider.stripeAccountId)
            return NextResponse.json({
                success: true,
                url: loginLink.url,
                accountId: provider.stripeAccountId
            })
        }

        // Create a new Stripe Connect account
        const account = await stripe.accounts.create({
            type: 'express',
            country: 'US',
            email: provider.user.email,
            capabilities: {
                card_payments: { requested: true },
                transfers: { requested: true },
            },
            business_type: 'individual',
            metadata: {
                providerId: provider.id,
                userId: userId,
            },
        })

        // Save account ID to database
        await prisma.provider.update({
            where: { id: provider.id },
            data: { stripeAccountId: account.id },
        })

        // Create account link for onboarding
        const accountLink = await stripe.accountLinks.create({
            account: account.id,
            refresh_url: `${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/provider/onboarding`,
            return_url: `${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/provider/onboarding?stripe_setup=complete`,
            type: 'account_onboarding',
        })

        return NextResponse.json({
            success: true,
            url: accountLink.url,
            accountId: account.id
        })
    } catch (error: any) {
        console.error('Stripe Connect error:', error)
        return NextResponse.json(
            { error: error.message || 'Failed to setup Stripe Connect' },
            { status: 500 }
        )
    }
}

// GET endpoint to check Stripe account status
export async function GET(req: NextRequest) {
    try {
        const cookieStore = await cookies()
        const token = cookieStore.get('auth_token')?.value

        if (!token) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const decoded: any = jwt.verify(token, JWT_SECRET)
        const userId = decoded.userId

        const provider = await prisma.provider.findUnique({
            where: { userId },
        })

        if (!provider || !provider.stripeAccountId) {
            return NextResponse.json({
                success: true,
                connected: false
            })
        }

        // Check account status
        const account = await stripe.accounts.retrieve(provider.stripeAccountId)

        return NextResponse.json({
            success: true,
            connected: true,
            chargesEnabled: account.charges_enabled,
            payoutsEnabled: account.payouts_enabled,
            detailsSubmitted: account.details_submitted,
        })
    } catch (error: any) {
        console.error('Stripe account check error:', error)
        return NextResponse.json(
            { error: error.message || 'Failed to check Stripe account' },
            { status: 500 }
        )
    }
}
