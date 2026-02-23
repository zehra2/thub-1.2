import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db/prisma'
import { getServerSession } from '@/lib/auth/session'
import { sendEmail, emailTemplates } from '@/lib/email'
import { z } from 'zod'

const quoteSchema = z.object({
    serviceRequestId: z.string(),
    price: z.number().positive('Price must be positive'),
    message: z.string().min(10, 'Message must be at least 10 characters'),
    estimatedDays: z.number().int().positive().optional(),
    proposedDates: z.array(z.string()).optional(), // Array of ISO date strings
})

export async function POST(request: NextRequest) {
    try {
        const session = await getServerSession()
        if (!session?.user) {
            return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
        }

        const provider = await prisma.provider.findUnique({
            where: { userId: session.user.id },
        })

        if (!provider) {
            return NextResponse.json({ success: false, error: 'Provider not found' }, { status: 404 })
        }

        if (!provider.onboardingCompleted) {
            return NextResponse.json({ success: false, error: 'Complete onboarding first' }, { status: 403 })
        }

        const body = await request.json()
        const validated = quoteSchema.parse(body)

        // Check if lead match exists
        const leadMatch = await prisma.leadMatch.findUnique({
            where: {
                serviceRequestId_providerId: {
                    serviceRequestId: validated.serviceRequestId,
                    providerId: provider.id,
                },
            },
        })

        if (!leadMatch) {
            return NextResponse.json({ success: false, error: 'Lead not found' }, { status: 404 })
        }

        // Check if quote already exists
        const existingQuote = await prisma.quote.findUnique({
            where: {
                serviceRequestId_providerId: {
                    serviceRequestId: validated.serviceRequestId,
                    providerId: provider.id,
                },
            },
        })

        if (existingQuote) {
            return NextResponse.json({ success: false, error: 'Quote already submitted' }, { status: 400 })
        }

        // Create quote and update lead status
        const [quote] = await prisma.$transaction([
            prisma.quote.create({
                data: {
                    serviceRequestId: validated.serviceRequestId,
                    providerId: provider.id,
                    price: validated.price,
                    message: validated.message,
                    estimatedDays: validated.estimatedDays,
                    proposedDates: validated.proposedDates ? JSON.stringify(validated.proposedDates) : null,
                    status: 'PENDING',
                },
                include: {
                    provider: {
                        select: { businessName: true }
                    },
                    serviceRequest: {
                        select: {
                            title: true,
                            user: { select: { email: true, name: true } }
                        }
                    }
                }
            }),
            prisma.leadMatch.update({
                where: { id: leadMatch.id },
                data: { status: 'QUOTED' },
            }),
        ])

        // Send email notification to customer (async, don't wait)
        const serviceRequest = quote.serviceRequest as { title: string; user: { email: string; name: string } }
        const providerData = quote.provider as { businessName: string }
        const quoteEmail = emailTemplates.quoteReceived(
            serviceRequest.user.name,
            providerData.businessName || 'A provider',
            serviceRequest.title,
            validated.price
        )
        sendEmail({
            to: [serviceRequest.user.email],
            subject: quoteEmail.subject,
            html: quoteEmail.html,
        }).catch(console.error)

        return NextResponse.json({ success: true, data: quote }, { status: 201 })
    } catch (error: any) {
        console.error('Failed to create quote:', error)
        if (error.errors) {
            return NextResponse.json({ success: false, error: 'Validation failed', details: error.errors }, { status: 400 })
        }
        return NextResponse.json({ success: false, error: 'Failed to create quote' }, { status: 500 })
    }
}

// Get provider's quotes
export async function GET() {
    try {
        const session = await getServerSession()
        if (!session?.user) {
            return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
        }

        const provider = await prisma.provider.findUnique({
            where: { userId: session.user.id },
        })

        if (!provider) {
            return NextResponse.json({ success: false, error: 'Provider not found' }, { status: 404 })
        }

        const quotes = await prisma.quote.findMany({
            where: { providerId: provider.id },
            include: {
                serviceRequest: {
                    include: {
                        category: true,
                        user: { select: { name: true } }
                    }
                }
            },
            orderBy: { createdAt: 'desc' },
        })

        return NextResponse.json({ success: true, data: quotes })
    } catch (error) {
        console.error('Failed to fetch quotes:', error)
        return NextResponse.json({ success: false, error: 'Failed to fetch quotes' }, { status: 500 })
    }
}
