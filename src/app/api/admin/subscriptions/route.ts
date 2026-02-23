import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db/prisma'
import { getServerSession } from '@/lib/auth/session'

export async function GET(request: NextRequest) {
    try {
        const session = await getServerSession()
        if (!session?.user?.roles?.includes('ADMIN')) {
            return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
        }

        const { searchParams } = new URL(request.url)
        const page = parseInt(searchParams.get('page') || '1')
        const limit = parseInt(searchParams.get('limit') || '10')

        // Get providers with paid tiers (simulating subscriptions since we don't have a subscription table)
        const where = {
            tier: { in: ['TIER_1_PREMIUM', 'TIER_2_PRO'] }
        }

        const [providers, total] = await Promise.all([
            prisma.provider.findMany({
                where,
                skip: (page - 1) * limit,
                take: limit,
                orderBy: { createdAt: 'desc' },
                include: {
                    user: { select: { name: true, email: true } },
                }
            }),
            prisma.provider.count({ where }),
        ])

        // Transform to subscription format
        const subscriptions = providers.map(p => ({
            id: p.id,
            providerId: p.id,
            tier: p.tier,
            status: 'active',
            createdAt: p.createdAt,
            provider: {
                businessName: p.businessName || 'Unknown',
                user: p.user,
            }
        }))

        return NextResponse.json({
            success: true,
            data: {
                subscriptions,
                total,
                page,
                totalPages: Math.ceil(total / limit),
            }
        })
    } catch (error) {
        console.error('Admin subscriptions error:', error)
        return NextResponse.json({ success: false, error: 'Failed to fetch subscriptions' }, { status: 500 })
    }
}
