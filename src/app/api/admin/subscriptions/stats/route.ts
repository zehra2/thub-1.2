import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db/prisma'
import { getServerSession } from '@/lib/auth/session'

export async function GET() {
    try {
        const session = await getServerSession()
        if (!session?.user?.roles?.includes('ADMIN')) {
            return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
        }

        const [premiumCount, proCount, standardCount, transactions] = await Promise.all([
            prisma.provider.count({ where: { tier: 'TIER_1_PREMIUM' } }),
            prisma.provider.count({ where: { tier: 'TIER_2_PRO' } }),
            prisma.provider.count({ where: { tier: 'TIER_3_STANDARD' } }),
            prisma.transaction.aggregate({
                _sum: { amount: true, platformFee: true }
            }),
        ])

        // Calculate monthly revenue estimate based on current subscribers
        const monthlyRevenue = (premiumCount * 99) + (proCount * 49)
        const totalRevenue = transactions._sum.platformFee || 0

        return NextResponse.json({
            success: true,
            data: {
                totalRevenue,
                monthlyRevenue,
                premiumCount,
                proCount,
                standardCount,
            }
        })
    } catch (error) {
        console.error('Admin subscription stats error:', error)
        return NextResponse.json({ success: false, error: 'Failed to fetch stats' }, { status: 500 })
    }
}
