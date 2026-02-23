import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db/prisma'
import { getServerSession } from '@/lib/auth/session'
import { deleteMedia } from '@/lib/media/service'

export async function GET(request: NextRequest) {
    try {
        const session = await getServerSession()
        if (!session?.user || session.user.userType !== 'provider') {
            return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
        }

        const provider = await prisma.provider.findUnique({
            where: { userId: session.user.id },
            select: { id: true }
        })

        if (!provider) {
            return NextResponse.json({ success: false, error: 'Provider not found' }, { status: 404 })
        }

        // Fetch media
        const media = await prisma.media.findMany({
            where: { providerId: provider.id },
            orderBy: { createdAt: 'desc' }
        })

        return NextResponse.json({ success: true, data: media })
    } catch (error) {
        console.error('Error fetching media:', error)
        return NextResponse.json({ success: false, error: 'Failed to fetch media' }, { status: 500 })
    }
}

export async function POST(request: NextRequest) {
    try {
        const session = await getServerSession()
        if (!session?.user || session.user.userType !== 'provider') {
            return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
        }

        const provider = await prisma.provider.findUnique({
            where: { userId: session.user.id },
            select: { id: true }
        })

        if (!provider) {
            return NextResponse.json({ success: false, error: 'Provider not found' }, { status: 404 })
        }

        const body = await request.json()
        const { url, type, publicId, thumbnailUrl, embedPlatform, embedData, duration, fileName, fileSize } = body

        if (!url || !type) {
            return NextResponse.json({ success: false, error: 'Missing required fields' }, { status: 400 })
        }

        const media = await prisma.media.create({
            data: {
                providerId: provider.id,
                url,
                type,
                publicId,
                thumbnailUrl,
                embedPlatform,
                embedData: embedData ? embedData : undefined,
                duration,
                fileName,
                fileSize,
            }
        })

        return NextResponse.json({ success: true, data: media })
    } catch (error) {
        console.error('Error creating media:', error)
        return NextResponse.json({ success: false, error: 'Failed to save media' }, { status: 500 })
    }
}

export async function DELETE(request: NextRequest) {
    try {
        const session = await getServerSession()
        if (!session?.user || session.user.userType !== 'provider') {
            return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
        }

        const { searchParams } = new URL(request.url)
        const id = searchParams.get('id')

        if (!id) {
            return NextResponse.json({ success: false, error: 'Missing media ID' }, { status: 400 })
        }

        const provider = await prisma.provider.findUnique({
            where: { userId: session.user.id },
            select: { id: true }
        })

        // Verify ownership
        const media = await prisma.media.findFirst({
            where: { id, providerId: provider?.id }
        })

        if (!media) {
            return NextResponse.json({ success: false, error: 'Media not found or unauthorized' }, { status: 404 })
        }

        // Delete from storage if external provider
        if (media.publicId && media.type !== 'embed') {
            try {
                await deleteMedia(media.publicId)
            } catch (e) {
                console.error('Failed to delete from storage provider:', e)
                // Continue deletion from DB anyway
            }
        }

        await prisma.media.delete({ where: { id } })

        return NextResponse.json({ success: true })
    } catch (error) {
        console.error('Error deleting media:', error)
        return NextResponse.json({ success: false, error: 'Failed to delete media' }, { status: 500 })
    }
}
