import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db/prisma'
import { getServerSession } from '@/lib/auth/session'

// Get all conversations for a user
export async function GET() {
    try {
        const session = await getServerSession()
        if (!session?.user) {
            return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
        }

        // Get all messages where user is sender or receiver, grouped by the other party
        const messages = await (prisma as any).message.findMany({
            where: {
                OR: [
                    { senderId: session.user.id },
                    { receiverId: session.user.id },
                ]
            },
            orderBy: { createdAt: 'desc' },
            include: {
                sender: { select: { id: true, name: true, email: true } },
                receiver: { select: { id: true, name: true, email: true } },
                quote: {
                    select: {
                        id: true,
                        price: true,
                        serviceRequest: { select: { id: true, title: true } }
                    }
                },
                booking: {
                    select: {
                        id: true,
                        agreedPrice: true,
                        status: true,
                    }
                }
            }
        })

        // Group messages into conversations
        const conversationMap = new Map()

        for (const msg of messages) {
            const otherUserId = msg.senderId === session.user.id ? msg.receiverId : msg.senderId
            const otherUser = msg.senderId === session.user.id ? msg.receiver : msg.sender
            const key = `${otherUserId}-${msg.quoteId || 'none'}-${msg.bookingId || 'none'}`

            if (!conversationMap.has(key)) {
                conversationMap.set(key, {
                    id: key,
                    otherUser,
                    quote: msg.quote,
                    booking: msg.booking,
                    lastMessage: msg,
                    unreadCount: 0,
                })
            }

            if (msg.receiverId === session.user.id && !msg.isRead) {
                const conv = conversationMap.get(key)
                conv.unreadCount++
            }
        }

        const conversations = Array.from(conversationMap.values())

        return NextResponse.json({ success: true, data: conversations })
    } catch (error) {
        console.error('Get conversations error:', error)
        return NextResponse.json({ success: false, error: 'Failed to fetch conversations' }, { status: 500 })
    }
}
