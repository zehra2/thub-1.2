import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db/prisma'
import { getServerSession } from '@/lib/auth/session'

export async function GET(req: NextRequest) {
    const session = await getServerSession()
    if (!session?.user) {
        return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }

    try {
        const provider = await prisma.provider.findUnique({
            where: { userId: session.user.id }
        })

        if (!provider) {
            return NextResponse.json({ success: false, error: 'Provider not found' }, { status: 404 })
        }

        const services = await prisma.providerService.findMany({
            where: { providerId: provider.id },
            include: { service: true }
        })

        return NextResponse.json({ success: true, data: services })
    } catch (error) {
        return NextResponse.json({ success: false, error: 'Failed to fetch services' }, { status: 500 })
    }
}

export async function POST(req: NextRequest) {
    const session = await getServerSession()
    if (!session?.user) {
        return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }

    try {
        const provider = await prisma.provider.findUnique({
            where: { userId: session.user.id }
        })

        if (!provider) {
            return NextResponse.json({ success: false, error: 'Provider not found' }, { status: 404 })
        }

        const { serviceId, pricingType, price, priceMin, priceMax, unit, description, answers } = body

        if (!serviceId) {
            return NextResponse.json({ success: false, error: 'Service ID is required' }, { status: 400 })
        }

        const newService = await prisma.providerService.create({
            data: {
                providerId: provider.id,
                serviceId,
                pricingType: pricingType || 'FIXED',
                price: price || 0, // Legacy/Base
                priceMin: priceMin,
                priceMax: priceMax,
                unit: unit,
                description: description,
                answers: answers,
                isActive: true
            }
        })

        return NextResponse.json({ success: true, data: newService })
    } catch (error: any) {
        // Unique constraint failed
        if (error.code === 'P2002') {
            return NextResponse.json({ success: false, error: 'Service already added' }, { status: 400 })
        }
        console.error(error)
        return NextResponse.json({ success: false, error: 'Failed to add service' }, { status: 500 })
    }
}

export async function DELETE(req: NextRequest) {
    const session = await getServerSession()
    if (!session?.user) {
        return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }

    try {
        const { searchParams } = new URL(req.url)
        const id = searchParams.get('id')

        if (!id) {
            return NextResponse.json({ success: false, error: 'ID required' }, { status: 400 })
        }

        const provider = await prisma.provider.findUnique({
            where: { userId: session.user.id }
        })

        if (!provider) {
            return NextResponse.json({ success: false, error: 'Provider not found' }, { status: 404 })
        }

        await prisma.providerService.delete({
            where: {
                id,
                providerId: provider.id // Ensure ownership
            }
        })

        return NextResponse.json({ success: true, data: { id } })
    } catch (error) {
        return NextResponse.json({ success: false, error: 'Failed to delete service' }, { status: 500 })
    }
}
