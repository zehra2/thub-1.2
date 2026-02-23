import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth/auth-options'

export async function PATCH(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params
        const session = await getServerSession(authOptions)
        if (!session?.user?.roles?.includes('ADMIN')) {
            return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
        }

        const body = await request.json()
        const { minBudget, maxBudget, defaultBudget } = body

        const category = await prisma.category.update({
            where: { id },
            data: {
                minBudget: minBudget ? parseFloat(minBudget) : undefined,
                maxBudget: maxBudget ? parseFloat(maxBudget) : undefined,
                defaultBudget: defaultBudget ? parseFloat(defaultBudget) : undefined,
            }
        })

        return NextResponse.json({ success: true, data: category })
    } catch (error) {
        console.error('Update category error:', error)
        return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 })
    }
}
