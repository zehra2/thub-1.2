import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db/prisma'
import { getServerSession } from '@/lib/auth/session'
import bcrypt from 'bcryptjs'

export async function GET(request: NextRequest) {
    try {
        const session = await getServerSession()
        if (!session?.user) {
            return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
        }

        const user = await prisma.user.findUnique({
            where: { id: session.user.id },
            select: {
                id: true,
                name: true,
                email: true,
                image: true,
                profilePhotoUrl: true,
                phone: true,
                notificationPreferences: true,
                city: true,
                state: true,
                zipCode: true,
                country: true,
                latitude: true,
                longitude: true
            }
        })

        if (!user) {
            return NextResponse.json({ success: false, error: 'User not found' }, { status: 404 })
        }

        return NextResponse.json({ success: true, data: user })
    } catch (error) {
        return NextResponse.json({ success: false, error: 'Failed to fetch profile' }, { status: 500 })
    }
}

export async function PUT(request: NextRequest) {
    try {
        const session = await getServerSession()
        if (!session?.user) {
            return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
        }

        const body = await request.json()
        const { name, email, image, profilePhotoUrl, phone, currentPassword, newPassword, location, notificationPreferences } = body

        // Verify user exists
        const user = await prisma.user.findUnique({
            where: { id: session.user.id }
        })

        if (!user) {
            return NextResponse.json({ success: false, error: 'User not found' }, { status: 404 })
        }

        const updates: any = {}

        if (name) updates.name = name
        if (email && email !== user.email) {
            // Check if email taken
            const existing = await prisma.user.findUnique({ where: { email } })
            if (existing) {
                return NextResponse.json({ success: false, error: 'Email already in use' }, { status: 400 })
            }
            updates.email = email
        }
        if (image !== undefined) updates.image = image
        if (profilePhotoUrl !== undefined) updates.profilePhotoUrl = profilePhotoUrl
        if (phone !== undefined) updates.phone = phone
        if (notificationPreferences !== undefined) updates.notificationPreferences = notificationPreferences

        // Password update
        if (newPassword) {
            if (!currentPassword) {
                return NextResponse.json({ success: false, error: 'Current password required' }, { status: 400 })
            }
            const isValid = await bcrypt.compare(currentPassword, user.password)
            if (!isValid) {
                return NextResponse.json({ success: false, error: 'Incorrect current password' }, { status: 400 })
            }
            const hashedPassword = await bcrypt.hash(newPassword, 10)
            updates.password = hashedPassword
        }

        // Location update
        if (location) {
            if (location.city) updates.city = location.city
            if (location.state) updates.state = location.state
            if (location.zipCode) updates.zipCode = location.zipCode
            if (location.country) updates.country = location.country
            if (location.latitude) updates.latitude = location.latitude
            if (location.longitude) updates.longitude = location.longitude
        }

        const updatedUser = await prisma.user.update({
            where: { id: user.id },
            data: updates,
            select: {
                id: true,
                name: true,
                email: true,
                image: true,
                profilePhotoUrl: true,
                phone: true,
                city: true,
                state: true,
                zipCode: true,
                country: true
            }
        })

        return NextResponse.json({ success: true, data: updatedUser })

    } catch (error) {
        console.error('Profile update error:', error)
        return NextResponse.json({ success: false, error: 'Failed to update profile' }, { status: 500 })
    }
}
