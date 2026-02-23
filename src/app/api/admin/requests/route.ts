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
                { title: { contains: search, mode: 'insensitive' } },
                { user: { name: { contains: search, mode: 'insensitive' } } },
                { user: { email: { contains: search, mode: 'insensitive' } } },
            ]
        }

        if (status && status !== 'all') {
            where.status = status
        }

        const [requests, total] = await Promise.all([
            prisma.serviceRequest.findMany({
                where,
                skip: (page - 1) * limit,
                take: limit,
                orderBy: { createdAt: 'desc' },
                include: {
                    category: { select: { name: true } },
                    service: { select: { name: true } },
                    user: { select: { name: true, email: true } },
                    _count: { select: { quotes: true, leadMatches: true } }
                }
            }),
            prisma.serviceRequest.count({ where }),
        ])

        return NextResponse.json({
            success: true,
            data: {
                requests,
                total,
                page,
                totalPages: Math.ceil(total / limit),
            }
        })
    } catch (error) {
        console.error('Admin requests error:', error)
        return NextResponse.json({ success: false, error: 'Failed to fetch requests' }, { status: 500 })
    }
}
