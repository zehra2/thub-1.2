import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db/prisma'

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url)
        const categoryId = searchParams.get('categoryId')

        if (!categoryId) {
            return NextResponse.json({ success: false, error: 'Category ID required' }, { status: 400 })
        }

        const services = await prisma.service.findMany({
            where: {
                categoryId,
                isActive: true,
            },
            orderBy: { name: 'asc' }
        })

        return NextResponse.json({ success: true, data: services })
    } catch (error) {
        console.error('Failed to fetch services:', error)
        return NextResponse.json({ success: false, error: 'Internal Server Error' }, { status: 500 })
    }
}
