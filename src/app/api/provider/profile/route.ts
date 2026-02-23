import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db/prisma'
import { getServerSession } from '@/lib/auth/session'

export async function GET(request: NextRequest) {
    try {
        const session = await getServerSession()
        if (!session?.user || session.user.userType !== 'provider') {
            return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
        }

        const provider = await prisma.provider.findUnique({
            where: { userId: session.user.id },
            include: {
                user: true,
                categories: { include: { category: true } }
            }
        })

        if (!provider) {
            return NextResponse.json({ success: false, error: 'Provider not found' }, { status: 404 })
        }

        return NextResponse.json({ success: true, data: provider })
    } catch (error) {
        return NextResponse.json({ success: false, error: 'Failed to fetch provider profile' }, { status: 500 })
    }
}

export async function PUT(request: NextRequest) {
    try {
        const session = await getServerSession()
        if (!session?.user || session.user.userType !== 'provider') {
            return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
        }

        const body = await request.json()
        const { businessName, headline, bio, profilePhoto, serviceRadiusMiles, serviceZipCodes, categories } = body

        const updateData: any = {
            businessName,
            headline,
            bio,
            profilePhoto,
            serviceRadiusMiles: serviceRadiusMiles ? parseInt(serviceRadiusMiles) : undefined,
            serviceZipCodes
        }

        // Handle category updates if provided
        if (categories && Array.isArray(categories)) {
            updateData.categories = {
                deleteMany: {},
                create: categories.map((catId: string) => ({ categoryId: catId }))
            }
        }

        const provider = await prisma.provider.update({
            where: { userId: session.user.id },
            data: updateData,
            include: { categories: { include: { category: true } } }
        })

        return NextResponse.json({ success: true, data: provider })

    } catch (error) {
        console.error('Provider update error:', error)
        return NextResponse.json({ success: false, error: 'Failed to update provider profile' }, { status: 500 })
    }
}
