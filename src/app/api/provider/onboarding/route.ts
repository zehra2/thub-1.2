import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db/prisma'
import { getServerSession } from '@/lib/auth/session'
import { z } from 'zod'

const step1Schema = z.object({
    businessName: z.string().min(3, 'Business name must be at least 3 characters'),
    headline: z.string().optional(),
    bio: z.string().optional(),
    serviceRadiusMiles: z.number().min(5).max(200),
    serviceZipCodes: z.array(z.string()).optional(),
    profilePhoto: z.string().optional(),
})

const step2Schema = z.object({
    yearsExperience: z.number().min(0).optional(),
    hasInsurance: z.boolean().optional(),
    hasBackgroundCheck: z.boolean().optional(),
    standOutPoints: z.array(z.string()).optional(),
    licenses: z.any().optional(),
})

const step3Schema = z.object({
    categories: z.array(z.string()).min(1, 'Select at least one category'),
})

const step4Schema = z.object({
    availability: z.any().optional(),
    responseTimeGoal: z.string().optional(),
    minJobValue: z.number().optional(),
    avoidJobTypes: z.array(z.string()).optional(),
})

export async function POST(request: NextRequest) {
    try {
        const session = await getServerSession()
        if (!session?.user) {
            return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
        }

        if (session.user.userType !== 'provider' && !session.user.roles?.includes('PROVIDER')) {
            // Auto-convert to provider if needed? Or error.
            // For now error.
            return NextResponse.json({ success: false, error: 'Not a provider account' }, { status: 403 })
        }

        const body = await request.json()
        const { step, data } = body

        let provider = await prisma.provider.findUnique({
            where: { userId: session.user.id },
        })

        if (!provider) {
            provider = await prisma.provider.create({
                data: {
                    userId: session.user.id,
                    onboardingStep: 1,
                },
            })
        }

        if (step === 1) {
            const validated = step1Schema.parse(data)
            await prisma.provider.update({
                where: { id: provider.id },
                data: {
                    businessName: validated.businessName,
                    headline: validated.headline || null,
                    bio: validated.bio || null,
                    serviceRadiusMiles: validated.serviceRadiusMiles,
                    serviceZipCodes: validated.serviceZipCodes || [],
                    profilePhoto: validated.profilePhoto || null,
                    onboardingStep: 2, // Move to Step 2
                },
            })
            return NextResponse.json({ success: true, nextStep: 2 })
        }

        if (step === 2) {
            const validated = step2Schema.parse(data)
            await prisma.provider.update({
                where: { id: provider.id },
                data: {
                    yearsExperience: validated.yearsExperience,
                    hasInsurance: validated.hasInsurance || false,
                    hasBackgroundCheck: validated.hasBackgroundCheck || false,
                    standOutPoints: validated.standOutPoints || [],
                    licenses: validated.licenses || undefined,
                    onboardingStep: 3, // Move to Step 3
                },
            })
            return NextResponse.json({ success: true, nextStep: 3 })
        }

        if (step === 3) {
            const validated = step3Schema.parse(data)
            await prisma.providerCategory.deleteMany({ where: { providerId: provider.id } })
            await prisma.providerCategory.createMany({
                data: validated.categories.map((categoryId: string) => ({
                    providerId: provider!.id,
                    categoryId,
                })),
            })
            const updatedProvider = await prisma.provider.update({
                where: { id: provider.id },
                data: { onboardingStep: 4 }, // Move to Step 4
                include: { categories: { include: { category: true } } }
            })
            return NextResponse.json({ success: true, data: { provider: updatedProvider, nextStep: 4 } })
        }

        if (step === 4) {
            const validated = step4Schema.parse(data)
            await prisma.provider.update({
                where: { id: provider.id },
                data: {
                    availability: validated.availability || undefined,
                    responseTimeGoal: validated.responseTimeGoal,
                    minJobValue: validated.minJobValue,
                    avoidJobTypes: validated.avoidJobTypes || [],
                    onboardingStep: 5, // Move to Step 5
                },
            })
            return NextResponse.json({ success: true, nextStep: 5 })
        }

        if (step === 5) {
            // Step 5 is Services setup. We assume services are added via /api/provider/services.
            // Here we just verify at least one service exists or allow skip?
            // User requirement: "Screen 5: Services ... Go Live" logic in Screen 6.
            // Step 5 next -> Step 6 (Payment/Launch)

            // Check if services exist?
            const serviceCount = await prisma.providerService.count({ where: { providerId: provider.id } })
            /* 
            if (serviceCount === 0) {
                 return NextResponse.json({ success: false, error: 'Please add at least one service' }, { status: 400 })
            }
            */

            await prisma.provider.update({
                where: { id: provider.id },
                data: { onboardingStep: 6 },
            })
            return NextResponse.json({ success: true, nextStep: 6 })
        }

        if (step === 6) {
            // Step 6: Payment & Launch. 
            // Connect Stripe (mock for now or skip)
            // Set status to active/pending verification
            await prisma.provider.update({
                where: { id: provider.id },
                data: {
                    onboardingCompleted: true,
                    status: 'active', // Or 'pending' if verification is strict
                    verificationStatus: 'pending', // Pending admin review
                    onboardingStep: 6
                }
            })
            return NextResponse.json({ success: true, completed: true })
        }

        return NextResponse.json({ success: false, error: 'Invalid step' }, { status: 400 })

    } catch (error: any) {
        console.error('Onboarding error:', error)
        if (error.errors) {
            return NextResponse.json({ success: false, error: 'Validation failed', details: error.errors }, { status: 400 })
        }
        return NextResponse.json({ success: false, error: error.message || 'Failed to save' }, { status: 500 })
    }
}

export async function GET() {
    try {
        const session = await getServerSession()
        if (!session?.user) {
            return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
        }

        let provider = await prisma.provider.findUnique({
            where: { userId: session.user.id },
            include: {
                categories: {
                    include: { category: true }
                },
                answers: {
                    include: { question: true }
                }
            },
        })

        // If provider exists but is missing the new fields, add defaults
        if (provider) {
            provider = {
                ...provider,
                avgRating: provider.avgRating ?? 0,
                totalReviews: provider.totalReviews ?? 0,
                totalJobsCompleted: provider.totalJobsCompleted ?? 0,
                totalEarnings: provider.totalEarnings ?? 0,
                tier: provider.tier ?? 'TIER_3_STANDARD',
            } as typeof provider
        }

        // Create provider if doesn't exist and user is provider type
        if (!provider && session.user.userType === 'provider') {
            provider = await prisma.provider.create({
                data: {
                    userId: session.user.id,
                    onboardingStep: 1,
                },
                include: {
                    categories: {
                        include: { category: true }
                    },
                    answers: {
                        include: { question: true }
                    }
                },
            })
        }

        return NextResponse.json({ success: true, data: { provider } })
    } catch (error) {
        console.error('Failed to get onboarding status:', error)
        return NextResponse.json({ success: false, error: 'Failed to fetch provider' }, { status: 500 })
    }
}
