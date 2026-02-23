import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db/prisma'

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url)
        const includeSub = searchParams.get('includeSub') === 'true'

        const categories = await prisma.category.findMany({
            where: { isActive: true },
            include: {
                services: {
                    where: { isActive: true },
                    orderBy: { name: 'asc' },
                },
                subCategories: includeSub ? {
                    where: { isActive: true },
                    orderBy: { displayOrder: 'asc' },
                } : false,
            },
            orderBy: { displayOrder: 'asc' },
        })

        return NextResponse.json({ success: true, data: categories })
    } catch (error) {
        console.error('Failed to fetch categories:', error)
        return NextResponse.json(
            { success: false, error: 'Failed to fetch categories' },
            { status: 500 }
        )
    }
}
