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

        const where = search ? {
            OR: [
                { name: { contains: search, mode: 'insensitive' as const } },
                { email: { contains: search, mode: 'insensitive' as const } },
            ]
        } : {}

        const [users, total] = await Promise.all([
            prisma.user.findMany({
                where,
                skip: (page - 1) * limit,
                take: limit,
                orderBy: { createdAt: 'desc' },
                select: {
                    id: true,
                    email: true,
                    name: true,
                    userType: true,
                    roles: true,
                    createdAt: true,
                    _count: {
                        select: {
                            requests: true,
                            bookings: true,
                            reviews: true,
                        }
                    }
                }
            }),
            prisma.user.count({ where }),
        ])

        return NextResponse.json({
            success: true,
            data: {
                users,
                total,
                page,
                totalPages: Math.ceil(total / limit),
            }
        })
    } catch (error) {
        console.error('Admin users error:', error)
        return NextResponse.json({ success: false, error: 'Failed to fetch users' }, { status: 500 })
    }
}

export async function PATCH(request: NextRequest) {
    try {
        const session = await getServerSession()
        if (!session?.user?.roles?.includes('ADMIN')) {
            return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
        }

        const { userId, action } = await request.json()

        if (!userId || !action) {
            return NextResponse.json({ success: false, error: 'Missing userId or action' }, { status: 400 })
        }

        const user = await prisma.user.findUnique({ where: { id: userId } })
        if (!user) {
            return NextResponse.json({ success: false, error: 'User not found' }, { status: 404 })
        }

        let updatedRoles = [...user.roles]

        switch (action) {
            case 'ban':
                updatedRoles = updatedRoles.filter(r => r !== 'user')
                updatedRoles.push('BANNED')
                break
            case 'unban':
                updatedRoles = updatedRoles.filter(r => r !== 'BANNED')
                if (!updatedRoles.includes('user')) updatedRoles.push('user')
                break
            case 'promote':
                if (!updatedRoles.includes('ADMIN')) updatedRoles.push('ADMIN')
                break
            case 'demote':
                updatedRoles = updatedRoles.filter(r => r !== 'ADMIN')
                break
            default:
                return NextResponse.json({ success: false, error: 'Invalid action' }, { status: 400 })
        }

        const updated = await prisma.user.update({
            where: { id: userId },
            data: { roles: updatedRoles },
        })

        return NextResponse.json({ success: true, data: updated })
    } catch (error) {
        console.error('Admin user action error:', error)
        return NextResponse.json({ success: false, error: 'Failed to update user' }, { status: 500 })
    }
}
