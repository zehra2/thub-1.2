import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db/prisma'
import { getServerSession } from '@/lib/auth/session'
import { z } from 'zod'

const questionSchema = z.object({
    categoryId: z.string(),
    questionText: z.string().min(1),
    questionType: z.enum(['TEXT', 'NUMBER', 'BOOLEAN', 'SELECT', 'MULTISELECT']),
    options: z.any().optional(), // Now handles array or null for Json field
    isRequired: z.boolean().default(true),
    displayOrder: z.number().default(0),
})

export async function GET(request: NextRequest) {
    try {
        const session = await getServerSession()
        if (!session?.user?.roles?.includes('ADMIN')) {
            return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
        }

        const { searchParams } = new URL(request.url)
        const categoryId = searchParams.get('categoryId')

        if (!categoryId) {
            return NextResponse.json({ success: false, error: 'Category ID is required' }, { status: 400 })
        }

        const questions = await prisma.question.findMany({
            where: { categoryId },
            orderBy: { displayOrder: 'asc' },
        })

        return NextResponse.json({ success: true, data: questions })
    } catch (error) {
        console.error('Admin questions GET error:', error)
        return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 })
    }
}

export async function POST(request: NextRequest) {
    try {
        const session = await getServerSession()
        if (!session?.user?.roles?.includes('ADMIN')) {
            return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
        }

        const body = await request.json()
        const validation = questionSchema.safeParse(body)

        if (!validation.success) {
            return NextResponse.json({ success: false, error: 'Validation failed', details: validation.error.flatten() }, { status: 400 })
        }

        const question = await prisma.question.create({
            data: validation.data,
        })

        return NextResponse.json({ success: true, data: question })
    } catch (error) {
        console.error('Admin questions POST error:', error)
        return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 })
    }
}
