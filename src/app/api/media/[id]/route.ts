import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db/prisma'
import { getServerSession } from '@/lib/auth/session'

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
    const { id } = await params
    const session = await getServerSession()
    if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { caption, altText, order } = await request.json()

    // Verify ownership
    const media = await prisma.media.findUnique({ where: { id }, include: { provider: true, request: true } })
    if (!media) return NextResponse.json({ error: 'Media not found' }, { status: 404 })

    const isOwner =
        (media.provider && media.provider.userId === session.user.id) ||
        (media.request && media.request.userId === session.user.id) ||
        session.user.roles.includes('ADMIN')

    if (!isOwner) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

    const updated = await prisma.media.update({
        where: { id },
        data: { caption, altText, order },
    })

    return NextResponse.json({ success: true, data: updated })
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
    const { id } = await params
    const session = await getServerSession()
    if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    // Verify ownership
    const media = await prisma.media.findUnique({ where: { id }, include: { provider: true, request: true } })
    if (!media) return NextResponse.json({ error: 'Media not found' }, { status: 404 })

    const isOwner =
        (media.provider && media.provider.userId === session.user.id) ||
        (media.request && media.request.userId === session.user.id) ||
        session.user.roles.includes('ADMIN')

    if (!isOwner) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

    await prisma.media.delete({ where: { id } })

    // Optional: delete from Cloudinary/Vercel Blob using URL or publicId
    // This would require utilizing cloudinary SDK to destroy asset if publicId exists.
    // Not strictly required for MVP unless space is concern, but good practice.
    // For now, soft/hard delete from DB is sufficient as requested.

    return NextResponse.json({ success: true })
}
