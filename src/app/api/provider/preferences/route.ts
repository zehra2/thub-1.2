import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db/prisma'
import { getServerSession } from '@/lib/auth/session'

export async function GET(req: NextRequest) {
    const session = await getServerSession()
    if (!session?.user) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })

    try {
        const provider = await prisma.provider.findUnique({
            where: { userId: session.user.id },
            select: {
                availability: true,
                responseTimeGoal: true,
                minJobValue: true,
                avoidJobTypes: true,
                serviceRadiusMiles: true,
            }
        })

        if (!provider) return NextResponse.json({ success: false, error: 'Provider not found' }, { status: 404 })

        return NextResponse.json({ success: true, data: provider })
    } catch (error) {
        return NextResponse.json({ success: false, error: 'Failed' }, { status: 500 })
    }
}

export async function POST(req: NextRequest) {
    const session = await getServerSession()
    if (!session?.user) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })

    try {
        const body = await req.json()
        const { availability, responseTimeGoal, minJobValue, avoidJobTypes, serviceRadiusMiles } = body

        await prisma.provider.update({
            where: { userId: session.user.id },
            data: {
                availability,
                responseTimeGoal,
                minJobValue: Number(minJobValue),
                avoidJobTypes,
                serviceRadiusMiles: Number(serviceRadiusMiles),
            }
        })

        return NextResponse.json({ success: true })
    } catch (error) {
        return NextResponse.json({ success: false, error: 'Failed to update' }, { status: 500 })
    }
}
