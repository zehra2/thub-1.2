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
            where: { userId: session.user.id },
            include: {
                leadMatches: true,
                quotes: {
                    include: {
                        serviceRequest: true
                    }
                },
                bookings: {
                    include: {
                        reviews: true
                    }
                }
            }
        })

        if (!provider) {
            return NextResponse.json({ success: false, error: 'Provider not found' }, { status: 404 })
        }

        // Calculate response times
        const quotesWithResponseTime = provider.quotes.map(q => {
            const requestCreated = new Date(q.serviceRequest.createdAt).getTime()
            const quoteCreated = new Date(q.createdAt).getTime()
            return (quoteCreated - requestCreated) / (1000 * 60 * 60) // hours
        })

        const avgResponseTime = quotesWithResponseTime.length > 0
            ? quotesWithResponseTime.reduce((a, b) => a + b, 0) / quotesWithResponseTime.length
            : 0

        // Calculate conversion rate (quotes to bookings)
        const acceptedQuotes = provider.quotes.filter(q => q.status === 'ACCEPTED').length
        const conversionRate = provider.quotes.length > 0
            ? (acceptedQuotes / provider.quotes.length) * 100
            : 0

        // Get reviews stats
        const allReviews = provider.bookings.flatMap(b => b.reviews)
        const avgRating = allReviews.length > 0
            ? allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length
            : 0

        // Profile views (mock data - would need to track this separately)
        const profileViews = Math.floor(Math.random() * 500) + 100

        // Response rate
        const totalLeads = provider.leadMatches.length
        const quotedLeads = provider.quotes.length
        const responseRate = totalLeads > 0 ? (quotedLeads / totalLeads) * 100 : 0

        // Recent activity (last 30 days)
        const thirtyDaysAgo = new Date()
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

        const recentLeads = provider.leadMatches.filter(
            l => new Date(l.createdAt) > thirtyDaysAgo
        ).length

        const recentQuotes = provider.quotes.filter(
            q => new Date(q.createdAt) > thirtyDaysAgo
        ).length

        const recentBookings = provider.bookings.filter(
            b => new Date(b.createdAt) > thirtyDaysAgo
        ).length

        return NextResponse.json({
            success: true,
            data: {
                avgResponseTime: avgResponseTime.toFixed(1),
                conversionRate: conversionRate.toFixed(1),
                responseRate: responseRate.toFixed(1),
                avgRating: avgRating.toFixed(1),
                totalReviews: allReviews.length,
                profileViews,
                recentActivity: {
                    leads: recentLeads,
                    quotes: recentQuotes,
                    bookings: recentBookings
                },
                trends: {
                    quotesThisMonth: recentQuotes,
                    bookingsThisMonth: recentBookings,
                    leadsThisMonth: recentLeads
                }
            }
        })
    } catch (error) {
        console.error('Analytics API error:', error)
        return NextResponse.json({ success: false, error: 'Failed to fetch analytics' }, { status: 500 })
    }
}
