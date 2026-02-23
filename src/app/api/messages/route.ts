import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db/prisma'
import { getServerSession } from '@/lib/auth/session'
import { z } from 'zod'

const messageSchema = z.object({
    receiverId: z.string(),
    content: z.string().min(1, 'Message cannot be empty').max(2000),
    quoteId: z.string().optional(),
    bookingId: z.string().optional(),
})

// GET messages for a conversation
export async function GET(request: NextRequest) {
    try {
        const session = await getServerSession()
        if (!session?.user) {
            return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
        }

        const { searchParams } = new URL(request.url)
        const quoteId = searchParams.get('quoteId')
        const bookingId = searchParams.get('bookingId')
        const withUserId = searchParams.get('withUserId')

        const where: any = {
            OR: [
                { senderId: session.user.id },
                { receiverId: session.user.id },
            ]
        }

        if (quoteId) {
            where.quoteId = quoteId
        }
        if (bookingId) {
            where.bookingId = bookingId
        }
        if (withUserId) {
            where.AND = [
                {
                    OR: [
                        { senderId: withUserId },
                        { receiverId: withUserId },
                    ]
                }
            ]
        }

        const messages = await (prisma as any).message.findMany({
            where,
            orderBy: { createdAt: 'asc' },
            include: {
                sender: { select: { id: true, name: true, email: true } },
                receiver: { select: { id: true, name: true, email: true } },
            },
            take: 100,
        })

        // Mark messages as read
        await (prisma as any).message.updateMany({
            where: {
                receiverId: session.user.id,
                isRead: false,
                quoteId: quoteId || undefined,
                bookingId: bookingId || undefined,
            },
            data: {
                isRead: true,
                readAt: new Date(),
            }
        })

        return NextResponse.json({ success: true, data: messages })
    } catch (error) {
        console.error('Get messages error:', error)
        return NextResponse.json({ success: false, error: 'Failed to fetch messages' }, { status: 500 })
    }
}

// Send a new message
export async function POST(request: NextRequest) {
    try {
        const session = await getServerSession()
        if (!session?.user) {
            return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
        }

        const body = await request.json()
        const validated = messageSchema.parse(body)

        // Check receiver exists
        const receiver = await prisma.user.findUnique({
            where: { id: validated.receiverId }
        })

        if (!receiver) {
            return NextResponse.json({ success: false, error: 'Recipient not found' }, { status: 404 })
        }

        // Get provider ID if sender is a provider
        let providerId = null
        if (session.user.userType === 'provider' || session.user.roles?.includes('PROVIDER')) {
            const provider = await prisma.provider.findUnique({
                where: { userId: session.user.id },
                select: { id: true }
            })
            providerId = provider?.id
        }

        const message = await (prisma as any).message.create({
            data: {
                senderId: session.user.id,
                receiverId: validated.receiverId,
                content: validated.content,
                quoteId: validated.quoteId || null,
                bookingId: validated.bookingId || null,
                providerId,
            },
            include: {
                sender: { select: { id: true, name: true, email: true } },
                receiver: { select: { id: true, name: true, email: true } },
            }
        })

        return NextResponse.json({ success: true, data: message })
    } catch (error: any) {
        console.error('Send message error:', error)
        if (error.errors) {
            return NextResponse.json({ success: false, error: error.errors[0].message }, { status: 400 })
        }
        return NextResponse.json({ success: false, error: 'Failed to send message' }, { status: 500 })
    }
}
