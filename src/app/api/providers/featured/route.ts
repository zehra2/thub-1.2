import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db/prisma'

export async function GET() {
    try {
        // Fetch top rated providers
        // For production, filter by status: 'active' or verificationStatus: 'verified'
        const providers = await prisma.provider.findMany({
            take: 8,
            orderBy: [
                { avgRating: 'desc' },
                { totalReviews: 'desc' },
                { createdAt: 'desc' }
            ],
            include: {
                user: {
                    select: { name: true, city: true, state: true }
                },
                categories: {
                    include: {
                        category: true
                    },
                    take: 3
                },
                providerServices: {
                    select: { price: true },
                    take: 1,
                    orderBy: { price: 'asc' },
                    where: { isActive: true }
                }
            }
        })

        const formatted = providers.map(p => ({
            id: p.id,
            name: p.businessName || p.user.name,
            profilePhoto: p.profilePhoto,
            rating: p.avgRating || 0,
            reviewCount: p.totalReviews || 0,
            categories: p.categories.map(pc => pc.category.name),
            startingPrice: p.providerServices[0]?.price || null,
            location: p.user.city ? `${p.user.city}, ${p.user.state}` : null
        }))

        return NextResponse.json({ success: true, data: formatted })
    } catch (error) {
        console.error('Featured providers error:', error)
        return NextResponse.json({ success: false, error: 'Failed to fetch providers' }, { status: 500 })
    }
}
