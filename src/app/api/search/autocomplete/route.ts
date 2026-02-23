import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db/prisma'

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url)
        const query = searchParams.get('q')

        if (!query || query.length < 2) {
            return NextResponse.json({ success: true, data: [] })
        }

        const [categories, services] = await Promise.all([
            prisma.category.findMany({
                where: {
                    name: { contains: query, mode: 'insensitive' },
                    isActive: true,
                },
                take: 5,
                select: { id: true, name: true, slug: true }
            }),
            prisma.service.findMany({
                where: {
                    name: { contains: query, mode: 'insensitive' },
                    isActive: true,
                },
                include: { category: true },
                take: 5,
            })
        ])

        const results = [
            ...categories.map(c => ({ id: c.id, name: c.name, type: 'category', slug: c.slug })),
            ...services.map(s => ({ id: s.categoryId, name: s.name, type: 'service', slug: s.category.slug }))
        ]

        return NextResponse.json({ success: true, data: results })
    } catch (error) {
        console.error('Search error:', error)
        return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 })
    }
}
