import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db/prisma'
import { getServerSession } from '@/lib/auth/session'

export async function POST(request: Request) {
    const session = await getServerSession()
    if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { type, url, thumbnailUrl, duration, caption, altText, providerId, requestId } = await request.json()

    // Authorization Check
    if (providerId) {
        const provider = await prisma.provider.findUnique({ where: { id: providerId } })
        if (!provider) return NextResponse.json({ error: 'Provider not found' }, { status: 404 })
        if (provider.userId !== session.user.id && !session.user.roles.includes('ADMIN')) {
            return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
        }
    }

    if (requestId) {
        const req = await prisma.serviceRequest.findUnique({ where: { id: requestId } })
        if (!req) return NextResponse.json({ error: 'Request not found' }, { status: 404 })
        // Only owner or admin can add media to request description
        if (req.userId !== session.user.id && !session.user.roles.includes('ADMIN')) {
            return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
        }
    }

    const media = await prisma.media.create({
        data: {
            type,
            url,
            thumbnailUrl,
            duration,
            caption,
            altText,
            providerId: providerId || null,
            requestId: requestId || null,
        },
    })

    return NextResponse.json({ success: true, data: media })
}

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url)
    const providerId = searchParams.get('providerId')
    const requestId = searchParams.get('requestId')

    if (!providerId && !requestId) {
        return NextResponse.json({ error: 'Missing providerId or requestId' }, { status: 400 })
    }

    const media = await prisma.media.findMany({
        where: {
            OR: [
                providerId ? { providerId } : {},
                requestId ? { requestId } : {},
            ],
        },
        orderBy: { order: 'asc' },
    })

    return NextResponse.json({ success: true, data: media })
}
