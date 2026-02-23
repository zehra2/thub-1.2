import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { prisma } from '@/lib/db/prisma'
import { getServerSession } from '@/lib/auth/session'
import { isWithinRadius, getDistance } from '@/lib/utils/location'

const requestSchema = z.object({
    categoryId: z.string().min(1, 'Category is required'),
    serviceId: z.string().optional(),
    title: z.string().min(10, 'Title must be at least 10 characters'),
    description: z.string().min(50, 'Description must be at least 50 characters'),
    zipCode: z.string().min(5, 'ZIP code must be at least 5 characters'),
    city: z.string().optional(),
    state: z.string().optional(),
    country: z.string().optional(),
    latitude: z.number().nullable().optional(),
    longitude: z.number().nullable().optional(),
    budgetMin: z.number().optional(),
    budgetMax: z.number().optional(),
    preferredDate: z.string().optional(),
    scheduleType: z.enum(['flexible', 'specific']),
    media: z.array(z.object({
        url: z.string(),
        type: z.enum(['image', 'video', 'embed']),
        thumbnailUrl: z.string().optional(),
        embedData: z.any().optional(),
        embedPlatform: z.string().optional(),
        duration: z.number().optional(),
        publicId: z.string().optional()
    })).optional()
})

export async function POST(request: NextRequest) {
    try {
        const session = await getServerSession()

        if (!session?.user) {
            return NextResponse.json(
                { success: false, error: 'Please sign in to post a request' },
                { status: 401 }
            )
        }

        const body = await request.json()
        console.log('Request body:', JSON.stringify(body, null, 2))
        const validationResult = requestSchema.safeParse(body)

        if (!validationResult.success) {
            console.log('Validation failed:', JSON.stringify(validationResult.error.flatten(), null, 2))
            return NextResponse.json(
                {
                    success: false,
                    error: 'Validation failed',
                    details: validationResult.error.flatten()
                },
                { status: 400 }
            )
        }

        const data = validationResult.data

        const requestData: any = {
            userId: session.user.id,
            categoryId: data.categoryId,
            serviceId: data.serviceId || null,
            title: data.title,
            description: data.description,
            zipCode: data.zipCode,
            city: data.city,
            state: data.state,
            country: data.country || 'USA',
            latitude: data.latitude,
            longitude: data.longitude,
            budgetMin: data.budgetMin,
            budgetMax: data.budgetMax,
            preferredDate: data.preferredDate ? new Date(data.preferredDate) : null,
            scheduleType: data.scheduleType,
            status: 'ACTIVE',
        }

        if (data.media && data.media.length > 0) {
            requestData.media = {
                create: data.media.map(m => ({
                    type: m.type,
                    url: m.url,
                    thumbnailUrl: m.thumbnailUrl,
                    embedData: m.embedData ? JSON.stringify(m.embedData) : undefined,
                    embedPlatform: m.embedPlatform,
                    duration: m.duration,
                    publicId: m.publicId
                }))
            }
        }

        // Create the service request
        const serviceRequest = await prisma.serviceRequest.create({
            data: requestData,
            include: {
                category: true,
                service: true,
                media: true
            },
        })

        // Fetch potential providers in the category
        const potentialProviders = await prisma.provider.findMany({
            where: {
                status: 'active', // Should be 'active' for production, but using 'pending' for demo if seeded providers are pending?
                // Let's assume seeded providers might be 'pending' or 'active'.
                // Ideally only 'active'.
                // status: { in: ['active', 'pending'] }, // Relaxed for testing?
                onboardingCompleted: true,
                categories: {
                    some: {
                        categoryId: data.categoryId,
                    },
                },
            },
            include: {
                user: {
                    select: { email: true, name: true }
                }
            }
        })

        // Filter and Score Matches
        const matchedProviders = potentialProviders.map(provider => {
            let isMatch = false
            let score = 0
            let distance = 0

            // 1. Check Radius Match (if coords available)
            if (data.latitude && data.longitude && provider.latitude && provider.longitude) {
                distance = getDistance(data.latitude, data.longitude, provider.latitude, provider.longitude)
                if (distance <= provider.serviceRadiusMiles) {
                    isMatch = true
                    // Closer is better
                    score += Math.max(0, 50 - distance) // up to 50 points
                }
            }

            // 2. Check Zip Code Match (Fallback or Addition)
            if (provider.serviceZipCodes.includes(data.zipCode)) {
                isMatch = true
                score += 30 // Direct zip match bonus
            }

            // If no location data on either side, maybe match all?
            // No, strictly suppress widely distributed requests unless virtual service?
            // For now, if no match found via location, we skip.
            // UNLESS provider has very large radius or nationwide?
            // Assuming simplified logic: if matches category and location creates overlap.

            // Tier bonus
            if (provider.tier === 'TIER_1_PREMIUM') score += 20
            else if (provider.tier === 'TIER_2_PRO') score += 10

            return {
                provider,
                isMatch,
                score,
                distance
            }
        }).filter(m => m.isMatch)
            .sort((a, b) => b.score - a.score) // Highest score first
            .slice(0, 10) // Top 10

        // Create Matches
        if (matchedProviders.length > 0) {
            await prisma.leadMatch.createMany({
                data: matchedProviders.map((m) => ({
                    serviceRequestId: serviceRequest.id,
                    providerId: m.provider.id,
                    status: 'NEW',
                    matchScore: Math.round(m.score),
                })),
                skipDuplicates: true,
            })

            // Email logic (omitted imports but concept remains)
            // console.log(`Notifying ${matchedProviders.length} providers`)
        }

        return NextResponse.json(
            {
                success: true,
                data: {
                    id: serviceRequest.id,
                    matchCount: matchedProviders.length
                }
            },
            { status: 201 }
        )
    } catch (error) {
        console.error('Failed to create service request:', error)
        return NextResponse.json(
            { success: false, error: 'Failed to create request' },
            { status: 500 }
        )
    }
}
