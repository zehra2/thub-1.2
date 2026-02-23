import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db/prisma'

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params
        const { searchParams } = new URL(request.url)
        const includeQuestions = searchParams.get('includeQuestions') === 'true'

        const category = await prisma.category.findUnique({
            where: { id },
            include: {
                questions: includeQuestions ? {
                    orderBy: { displayOrder: 'asc' }
                } : false,
                services: true
            }
        })

        if (!category) {
            return NextResponse.json({ success: false, error: 'Category not found' }, { status: 404 })
        }

        return NextResponse.json({ success: true, data: category })
    } catch (error) {
        console.error('Failed to fetch category:', error)
        return NextResponse.json(
            { success: false, error: 'Internal server error' },
            { status: 500 }
        )
    }
}
