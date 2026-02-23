import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db/prisma'

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url)
        const categoryIds = searchParams.get('categories')?.split(',').filter(Boolean) || []

        if (categoryIds.length === 0) {
            return NextResponse.json({ success: true, data: [] })
        }

        const questions = await prisma.question.findMany({
            where: {
                categoryId: { in: categoryIds },
            },
            orderBy: [
                { categoryId: 'asc' },
                { displayOrder: 'asc' },
            ],
            include: {
                category: {
                    select: { name: true, slug: true }
                }
            }
        })

        return NextResponse.json({ success: true, data: questions })
    } catch (error) {
        console.error('Failed to fetch questions:', error)
        return NextResponse.json(
            { success: false, error: 'Failed to fetch questions' },
            { status: 500 }
        )
    }
}
