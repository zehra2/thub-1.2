import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db/prisma'
import { getServerSession } from '@/lib/auth/session'
import { z } from 'zod'

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params
        const session = await getServerSession()
        if (!session?.user) {
            return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
        }

        const serviceRequest = await prisma.serviceRequest.findUnique({
            where: { id },
            include: {
                category: true,
                leadMatches: {
                    include: {
                        provider: {
                            include: {
                                user: true,
                            }
                        }
                    },
                    orderBy: { matchScore: 'desc' }
                }
            }
        })

        if (!serviceRequest) {
            return NextResponse.json({ success: false, error: 'Request not found' }, { status: 404 })
        }

        // Ownership check
        if (serviceRequest.userId !== session.user.id && !session.user.roles?.includes('ADMIN')) {
            return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 })
        }

        return NextResponse.json({ success: true, data: serviceRequest })
    } catch (error) {
        console.error('Fetch request error:', error)
        return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 })
    }
}

const updateSchema = z.object({
    title: z.string().min(10).optional(),
    description: z.string().min(50).optional(),
    budgetMin: z.number().optional(),
    budgetMax: z.number().optional(),
    status: z.enum(['PENDING', 'ACTIVE', 'MATCHED', 'BOOKED', 'COMPLETED', 'CANCELLED']).optional(),
})

export async function PATCH(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params
        const session = await getServerSession()
        if (!session?.user) {
            return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
        }

        const body = await request.json()
        const validation = updateSchema.safeParse(body)
        if (!validation.success) {
            return NextResponse.json({ success: false, error: 'Validation failed', details: validation.error.flatten() }, { status: 400 })
        }

        const requestToUpdate = await prisma.serviceRequest.findUnique({
            where: { id },
            select: { userId: true }
        })

        if (!requestToUpdate) {
            return NextResponse.json({ success: false, error: 'Request not found' }, { status: 404 })
        }

        // Check ownership or admin
        const isAdmin = session.user.roles?.includes('ADMIN')
        if (requestToUpdate.userId !== session.user.id && !isAdmin) {
            return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 })
        }

        const updated = await prisma.serviceRequest.update({
            where: { id },
            data: validation.data
        })

        return NextResponse.json({ success: true, data: updated })
    } catch (error) {
        console.error('Update request error:', error)
        return NextResponse.json({ success: false, error: 'Failed to update' }, { status: 500 })
    }
}

export async function DELETE(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params
        const session = await getServerSession()
        if (!session?.user) {
            return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
        }

        const requestToDelete = await prisma.serviceRequest.findUnique({
            where: { id },
            select: { userId: true }
        })

        if (!requestToDelete) {
            return NextResponse.json({ success: false, error: 'Request not found' }, { status: 404 })
        }

        // Check ownership or admin
        const isAdmin = session.user.roles?.includes('ADMIN')
        if (requestToDelete.userId !== session.user.id && !isAdmin) {
            return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 })
        }

        await prisma.serviceRequest.delete({
            where: { id }
        })

        return NextResponse.json({ success: true, message: 'Request deleted' })
    } catch (error) {
        console.error('Delete request error:', error)
        return NextResponse.json({ success: false, error: 'Failed to delete' }, { status: 500 })
    }
}
