import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db/prisma'
import { getServerSession } from '@/lib/auth/session'

export async function POST(req: NextRequest) {
    try {
        const session = await getServerSession()
        if (!session?.user) {
            return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
        }

        const body = await req.json()
        const { paused } = body

        if (typeof paused !== 'boolean') {
            return NextResponse.json({ success: false, error: 'Invalid payload' }, { status: 400 })
        }

        const provider = await prisma.provider.findUnique({
            where: { userId: session.user.id },
        })

        if (!provider) {
            return NextResponse.json({ success: false, error: 'Provider not found' }, { status: 404 })
        }

        await prisma.provider.update({
            where: { id: provider.id },
            data: { isLeadsPaused: paused }
        })

        return NextResponse.json({ success: true, paused })
    } catch (error) {
        console.error('Pause leads error:', error)
        return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 })
    }
}
