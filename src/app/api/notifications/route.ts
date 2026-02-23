import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db/prisma'
import { getServerSession } from '@/lib/auth/session'

export async function GET(req: NextRequest) {
    const session = await getServerSession()
    if (!session?.user) {
        return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }

    try {
        // Get user's notifications
        const notifications = await prisma.notification.findMany({
            where: {
                userId: session.user.id
            },
            orderBy: {
                createdAt: 'desc'
            },
            take: 20
        })

        const unreadCount = notifications.filter(n => !n.isRead).length

        return NextResponse.json({
            success: true,
            data: {
                notifications,
                unreadCount
            }
        })
    } catch (error) {
        console.error('Notifications API error:', error)
        return NextResponse.json({ success: false, error: 'Failed to fetch notifications' }, { status: 500 })
    }
}

// Mark notification as read
export async function PATCH(req: NextRequest) {
    const session = await getServerSession()
    if (!session?.user) {
        return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }

    try {
        const { notificationId } = await req.json()

        await prisma.notification.update({
            where: { id: notificationId },
            data: { isRead: true }
        })

        return NextResponse.json({ success: true })
    } catch (error) {
        console.error('Mark notification read error:', error)
        return NextResponse.json({ success: false, error: 'Failed to update notification' }, { status: 500 })
    }
}

// Mark all as read
export async function POST(req: NextRequest) {
    const session = await getServerSession()
    if (!session?.user) {
        return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }

    try {
        await prisma.notification.updateMany({
            where: {
                userId: session.user.id,
                isRead: false
            },
            data: { isRead: true }
        })

        return NextResponse.json({ success: true })
    } catch (error) {
        console.error('Mark all read error:', error)
        return NextResponse.json({ success: false, error: 'Failed to update notifications' }, { status: 500 })
    }
}
