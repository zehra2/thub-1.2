import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db/prisma'
import { getServerSession } from '@/lib/auth/session'
import { z } from 'zod'

const updateSchema = z.object({
    questionText: z.string().min(1).optional(),
    questionType: z.enum(['TEXT', 'NUMBER', 'BOOLEAN', 'SELECT', 'MULTISELECT']).optional(),
    options: z.any().optional(),
    isRequired: z.boolean().optional(),
    displayOrder: z.number().optional(),
})

export async function PATCH(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params
        const session = await getServerSession()
        if (!session?.user?.roles?.includes('ADMIN')) {
            return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
        }

        const body = await request.json()
        const validation = updateSchema.safeParse(body)

        if (!validation.success) {
            return NextResponse.json({ success: false, error: 'Validation failed', details: validation.error.flatten() }, { status: 400 })
        }

        const question = await prisma.question.update({
            where: { id },
            data: validation.data,
        })

        return NextResponse.json({ success: true, data: question })
    } catch (error) {
        console.error('Admin question PATCH error:', error)
        return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 })
    }
}

export async function DELETE(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params
        const session = await getServerSession()
        if (!session?.user?.roles?.includes('ADMIN')) {
            return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
        }

        await prisma.question.delete({
            where: { id },
        })

        return NextResponse.json({ success: true, message: 'Question deleted' })
    } catch (error) {
        console.error('Admin question DELETE error:', error)
        return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 })
    }
}
