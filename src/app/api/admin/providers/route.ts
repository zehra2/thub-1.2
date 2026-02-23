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
        const search = searchParams.get('search') || ''
        const status = searchParams.get('status') || ''

        const where: any = {}

        if (search) {
            where.OR = [
                { businessName: { contains: search, mode: 'insensitive' } },
                { user: { email: { contains: search, mode: 'insensitive' } } },
            ]
        }

        if (status === 'pending') {
            where.verificationStatus = 'pending'
        } else if (status === 'active') {
            where.status = 'active'
        } else if (status === 'suspended') {
            where.status = 'suspended'
        }

        const [providers, total] = await Promise.all([
            prisma.provider.findMany({
                where,
                skip: (page - 1) * limit,
                take: limit,
                orderBy: { createdAt: 'desc' },
                include: {
                    user: { select: { name: true, email: true } },
                    _count: { select: { quotes: true, bookings: true } }
                }
            }),
            prisma.provider.count({ where }),
        ])

        return NextResponse.json({
            success: true,
            data: {
                providers,
                total,
                page,
                totalPages: Math.ceil(total / limit),
            }
        })
    } catch (error) {
        console.error('Admin providers error:', error)
        return NextResponse.json({ success: false, error: 'Failed to fetch providers' }, { status: 500 })
    }
}

export async function PATCH(request: NextRequest) {
    try {
        const session = await getServerSession()
        if (!session?.user?.roles?.includes('ADMIN')) {
            return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
        }

        const { providerId, action, tier } = await request.json()

        if (!providerId || !action) {
            return NextResponse.json({ success: false, error: 'Missing providerId or action' }, { status: 400 })
        }

        const provider = await prisma.provider.findUnique({
            where: { id: providerId },
            include: { user: true }
        })

        if (!provider) {
            return NextResponse.json({ success: false, error: 'Provider not found' }, { status: 404 })
        }

        let updateData: any = {}
        let userRoleUpdate: string[] | null = null

        switch (action) {
            case 'approve':
                updateData = {
                    verificationStatus: 'verified',
                    status: 'active',
                }
                break
            case 'reject':
                updateData = {
                    verificationStatus: 'rejected',
                    status: 'inactive',
                }
                break
            case 'suspend':
                updateData = { status: 'suspended' }
                break
            case 'activate':
                updateData = { status: 'active' }
                break
            case 'changeTier':
                if (!tier) {
                    return NextResponse.json({ success: false, error: 'Missing tier' }, { status: 400 })
                }
                updateData = { tier }

                // Update user roles based on tier
                const currentRoles = provider.user.roles.filter(r => r !== 'PRO_PROVIDER')
                if (tier === 'TIER_1_PREMIUM' || tier === 'TIER_2_PRO') {
                    userRoleUpdate = [...currentRoles, 'PRO_PROVIDER']
                } else {
                    userRoleUpdate = currentRoles
                }
                break
            default:
                return NextResponse.json({ success: false, error: 'Invalid action' }, { status: 400 })
        }

        // Update provider
        const updated = await prisma.provider.update({
            where: { id: providerId },
            data: updateData,
        })

        // Update user roles if needed
        if (userRoleUpdate) {
            await prisma.user.update({
                where: { id: provider.userId },
                data: { roles: userRoleUpdate },
            })
        }

        return NextResponse.json({ success: true, data: updated })
    } catch (error) {
        console.error('Admin provider action error:', error)
        return NextResponse.json({ success: false, error: 'Failed to update provider' }, { status: 500 })
    }
}
