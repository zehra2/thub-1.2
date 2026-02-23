import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db/prisma'
import { getServerSession } from '@/lib/auth/session'
import { calculateScore } from '@/lib/matching/scoring'

export async function POST(request: NextRequest) {
    try {
        const session = await getServerSession()
        const body = await request.json()
        const {
            categoryId, title, description, zipCode,
            budgetMin, budgetMax, answers,
            projectStatus,
            latitude, longitude // Pass from frontend or geocode
        } = body

        if (!categoryId || !title || !zipCode) {
            return NextResponse.json({ success: false, error: 'Missing required fields' }, { status: 400 })
        }

        if (!session?.user) {
            return NextResponse.json({ success: false, error: 'Please login to post a request' }, { status: 401 })
        }

        // 1. Create the Service Request
        const serviceRequest = await prisma.serviceRequest.create({
            data: {
                userId: session.user.id,
                categoryId,
                title,
                description,
                zipCode,
                latitude: latitude ? Number(latitude) : null,
                longitude: longitude ? Number(longitude) : null,
                budgetMin: budgetMin ? Number(budgetMin) : null,
                budgetMax: budgetMax ? Number(budgetMax) : null,
                projectStatus,
                status: 'ACTIVE',
            }
        })

        // 2. Save dynamic answers
        if (answers && answers.length > 0) {
            await prisma.requestAnswer.createMany({
                data: answers.map((a: any) => ({
                    serviceRequestId: serviceRequest.id,
                    questionId: a.questionId,
                    answerValue: JSON.stringify(a.answerValue),
                }))
            })
        }

        // 3. Find Potential Matches
        const potentialProviders = await prisma.provider.findMany({
            where: {
                categories: { some: { categoryId } },
                status: 'active',
                isLeadsPaused: false,
            },
            include: {
                user: true,
                answers: true,
                _count: {
                    select: { leadMatches: true, quotes: true }
                }
            },
        })

        // 4. Score and Rank Providers
        const scoredProviders = potentialProviders.map(provider => {
            const score = calculateScore(
                { ...provider, answers: provider.answers },
                {
                    latitude: serviceRequest.latitude || 0, // Fallback if missing
                    longitude: serviceRequest.longitude || 0,
                    answers: answers || []
                }
            )
            return { provider, score }
        })
            .filter(p => p.score > 0) // Only those within radius
            .sort((a, b) => b.score - a.score)
            .slice(0, 5) // Top 5 matches

        // 5. Create LeadMatches for Top Matches
        if (scoredProviders.length > 0) {
            await prisma.leadMatch.createMany({
                data: scoredProviders.map(p => ({
                    serviceRequestId: serviceRequest.id,
                    providerId: p.provider.id,
                    status: 'NEW',
                    matchScore: p.score,
                }))
            })
        }

        return NextResponse.json({
            success: true,
            data: serviceRequest,
            topProviders: scoredProviders.map(p => ({
                id: p.provider.id,
                businessName: p.provider.businessName || p.provider.user.name,
                profilePhoto: p.provider.profilePhoto,
                avgRating: p.provider.avgRating,
                totalReviews: p.provider.totalReviews,
                matchScore: p.score,
            }))
        })

    } catch (error) {
        console.error('Dynamic request creation error:', error)
        return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 })
    }
}
