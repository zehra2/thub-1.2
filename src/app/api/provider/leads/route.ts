import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db/prisma'
import { getServerSession } from '@/lib/auth/session'

export async function GET(request: Request) {
    try {
        const session = await getServerSession()
        if (!session?.user) {
            return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
        }

        const { searchParams } = new URL(request.url)
        const categoryId = searchParams.get('categoryId')
        const status = searchParams.get('status')
        const budgetMin = searchParams.get('budgetMin')

        const provider = await prisma.provider.findUnique({
            where: { userId: session.user.id },
            select: { id: true, latitude: true, longitude: true }
        })

        if (!provider) {
            return NextResponse.json({ success: false, error: 'Provider not found' }, { status: 404 })
        }

        const where: any = {
            providerId: provider.id,
        }

        if (status) where.status = status

        // Complex filtering on ServiceRequest relation
        if (categoryId || budgetMin) {
            where.serviceRequest = {
                ...(categoryId ? { categoryId } : {}),
                ...(budgetMin ? { budgetMax: { gte: parseFloat(budgetMin) } } : {})
            }
        }

        // Get leads for this provider
        const leads = await prisma.leadMatch.findMany({
            where,
            include: {
                serviceRequest: {
                    include: {
                        category: true,
                        service: true,
                        media: true, // Include request media
                        user: {
                            select: { name: true, image: true }
                        },
                        _count: {
                            select: { quotes: true }
                        }
                    },
                },
            },
            orderBy: { createdAt: 'desc' },
        })

        // Transform the data
        const transformedLeads = leads.map(lead => {
            const req = lead.serviceRequest
            let distance = null
            // Simple naive distance calculation if needed here or just pass coords
            // We pass coords so frontend can sort/filter precisely or use map

            return {
                id: lead.id,
                status: lead.status,
                matchScore: lead.matchScore,
                createdAt: lead.createdAt,
                request: {
                    id: req.id,
                    title: req.title,
                    description: req.description,
                    zipCode: req.zipCode,
                    city: req.city,
                    state: req.state,
                    latitude: req.latitude,
                    longitude: req.longitude,
                    budgetMin: req.budgetMin,
                    budgetMax: req.budgetMax,
                    preferredDate: req.preferredDate,
                    scheduleType: req.scheduleType,
                    status: req.status,
                    category: req.category,
                    service: req.service,
                    media: req.media,
                    customerName: req.user.name,
                    customerImage: req.user.image,
                    totalQuotes: req._count.quotes,
                    createdAt: req.createdAt,
                },
            }
        })

        return NextResponse.json({ success: true, data: transformedLeads })
    } catch (error) {
        console.error('Failed to fetch leads:', error)
        return NextResponse.json({ success: false, error: 'Failed to fetch leads' }, { status: 500 })
    }
}

// Mark lead as viewed
export async function PATCH(request: Request) {
    try {
        const session = await getServerSession()
        if (!session?.user) {
            return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
        }

        const { leadId } = await request.json()

        const provider = await prisma.provider.findUnique({
            where: { userId: session.user.id },
        })

        if (!provider) {
            return NextResponse.json({ success: false, error: 'Provider not found' }, { status: 404 })
        }

        const lead = await prisma.leadMatch.update({
            where: {
                id: leadId,
                providerId: provider.id,
            },
            data: {
                status: 'VIEWED',
            },
        })

        return NextResponse.json({ success: true, data: lead })
    } catch (error) {
        console.error('Failed to update lead:', error)
        return NextResponse.json({ success: false, error: 'Failed to update lead' }, { status: 500 })
    }
}
