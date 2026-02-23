import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db/prisma'
import { getServerSession } from '@/lib/auth/session'

export async function GET() {
    try {
        const session = await getServerSession()
        if (!session?.user?.roles?.includes('ADMIN')) {
            return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
        }

        // Get all stats in parallel
        const [
            totalUsers,
            totalProviders,
            activeProviders,
            pendingProviders,
            totalRequests,
            activeRequests,
            totalBookings,
            completedBookings,
            transactions,
            proSubscribers,
            avgRatingResult,
            recentUsers,
            recentProviders,
            recentBookings,
        ] = await Promise.all([
            prisma.user.count(),
            prisma.provider.count(),
            prisma.provider.count({ where: { status: 'active' } }),
            prisma.provider.count({ where: { verificationStatus: 'pending' } }),
            prisma.serviceRequest.count(),
            prisma.serviceRequest.count({ where: { status: { in: ['ACTIVE', 'MATCHED'] } } }),
            prisma.booking.count(),
            prisma.booking.count({ where: { status: 'completed' } }),
            prisma.transaction.aggregate({
                _sum: { amount: true, platformFee: true }
            }),
            prisma.provider.count({ where: { tier: { in: ['TIER_1_PREMIUM', 'TIER_2_PRO'] } } }),
            prisma.provider.aggregate({ _avg: { avgRating: true } }),
            prisma.user.findMany({ take: 3, orderBy: { createdAt: 'desc' }, select: { id: true, name: true, createdAt: true } }),
            prisma.provider.findMany({ take: 3, orderBy: { createdAt: 'desc' }, select: { id: true, businessName: true, createdAt: true } }),
            prisma.booking.findMany({ take: 3, orderBy: { createdAt: 'desc' }, include: { user: { select: { name: true } } } }),
        ])

        // Build recent activity
        const recentActivity = [
            ...recentUsers.map(u => ({
                id: u.id,
                type: 'user' as const,
                description: `New user registered: ${u.name}`,
                timestamp: u.createdAt.toISOString(),
            })),
            ...recentProviders.map(p => ({
                id: p.id,
                type: 'provider' as const,
                description: `New provider joined: ${p.businessName || 'Unknown'}`,
                timestamp: p.createdAt.toISOString(),
            })),
            ...recentBookings.map(b => ({
                id: b.id,
                type: 'booking' as const,
                description: `New booking from ${b.user?.name || 'Unknown'}`,
                timestamp: b.createdAt.toISOString(),
            })),
        ].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()).slice(0, 5)

        return NextResponse.json({
            success: true,
            data: {
                stats: {
                    totalUsers,
                    totalProviders,
                    activeProviders,
                    pendingProviders,
                    totalRequests,
                    activeRequests,
                    totalBookings,
                    completedBookings,
                    totalRevenue: transactions._sum.amount || 0,
                    platformFees: transactions._sum.platformFee || 0,
                    proSubscribers,
                    avgRating: avgRatingResult._avg.avgRating || 0,
                },
                recentActivity,
            }
        })
    } catch (error) {
        console.error('Admin stats error:', error)
        return NextResponse.json({ success: false, error: 'Failed to fetch stats' }, { status: 500 })
    }
}
