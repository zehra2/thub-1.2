import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db/prisma'
import { getServerSession } from '@/lib/auth/session'

export async function GET() {
    try {
        const session = await getServerSession()
        if (!session?.user) {
            return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
        }

        const requests = await prisma.serviceRequest.findMany({
            where: { userId: session.user.id },
            include: {
                category: true,
                service: true,
                quotes: {
                    include: {
                        provider: {
                            select: { businessName: true, headline: true }
                        }
                    },
                    orderBy: { createdAt: 'desc' }
                },
                _count: {
                    select: { quotes: true }
                }
            },
            orderBy: { createdAt: 'desc' },
        })

        return NextResponse.json({ success: true, data: requests })
    } catch (error) {
        console.error('Failed to fetch requests:', error)
        return NextResponse.json({ success: false, error: 'Failed to fetch requests' }, { status: 500 })
    }
}
