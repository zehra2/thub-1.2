import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db/prisma'
import { getServerSession } from '@/lib/auth/session'
import bcrypt from 'bcryptjs'
import * as z from 'zod'

const profileSchema = z.object({
    firstName: z.string().min(1, 'First name is required').optional(),
    lastName: z.string().min(1, 'Last name is required').optional(),
    name: z.string().optional(),
    email: z.string().email('Invalid email').optional(),
    phone: z.string().optional(),
    image: z.string().optional(),
    profilePhotoUrl: z.string().optional(),
    currentPassword: z.string().optional(),
    newPassword: z.string().min(8, 'Password must be at least 8 characters').optional(),
    notificationPreferences: z.object({
        messages: z.boolean(),
        projectUpdates: z.boolean(),
        promotions: z.boolean(),
        accountSupport: z.boolean(),
        textNotifications: z.boolean(),
        emailTips: z.boolean(),
        emailRecommendations: z.boolean(),
        emailOffers: z.boolean(),
        emailFeedback: z.boolean(),
        emailReminders: z.boolean(),
        featureUpdates: z.boolean(),
    }).optional(),
})

export async function PATCH(request: NextRequest) {
    try {
        const session = await getServerSession()
        if (!session?.user) {
            return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
        }

        const body = await request.json()
        const validatedData = profileSchema.parse(body)

        const user = await prisma.user.findUnique({
            where: { id: session.user.id }
        })

        if (!user) {
            return NextResponse.json({ success: false, error: 'User not found' }, { status: 404 })
        }

        const updates: any = {}

        // Handle full name if firstName/lastName provided
        if (validatedData.firstName || validatedData.lastName) {
            const parts = user.name.split(' ')
            const first = validatedData.firstName || parts[0]
            const last = validatedData.lastName || parts.slice(1).join(' ')
            updates.name = `${first} ${last}`.trim()
        } else if (validatedData.name) {
            updates.name = validatedData.name
        }

        if (validatedData.email && validatedData.email !== user.email) {
            const existing = await prisma.user.findUnique({ where: { email: validatedData.email } })
            if (existing) {
                return NextResponse.json({ success: false, error: 'Email already in use' }, { status: 400 })
            }
            updates.email = validatedData.email
        }

        if (validatedData.phone !== undefined) updates.phone = validatedData.phone
        if (validatedData.image !== undefined) updates.image = validatedData.image
        if (validatedData.profilePhotoUrl !== undefined) updates.profilePhotoUrl = validatedData.profilePhotoUrl
        if (validatedData.notificationPreferences) {
            updates.notificationPreferences = validatedData.notificationPreferences
        }

        // Password update logic
        if (validatedData.newPassword) {
            if (!validatedData.currentPassword) {
                return NextResponse.json({ success: false, error: 'Current password required' }, { status: 400 })
            }
            const isValid = await bcrypt.compare(validatedData.currentPassword, user.password)
            if (!isValid) {
                return NextResponse.json({ success: false, error: 'Incorrect current password' }, { status: 400 })
            }
            updates.password = await bcrypt.hash(validatedData.newPassword, 10)
        }

        const updatedUser = await (prisma.user.update as any)({
            where: { id: user.id },
            data: updates,
        })

        return NextResponse.json({
            success: true,
            message: 'Profile updated successfully',
            data: {
                id: updatedUser.id,
                name: updatedUser.name,
                email: updatedUser.email,
                phone: (updatedUser as any).phone,
                image: updatedUser.image,
                profilePhotoUrl: (updatedUser as any).profilePhotoUrl,
                notificationPreferences: (updatedUser as any).notificationPreferences
            }
        })

    } catch (error: any) {
        if (error instanceof z.ZodError) {
            return NextResponse.json({ success: false, error: error.errors[0].message }, { status: 400 })
        }
        console.error('Settings UPDATE error:', error)
        return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 })
    }
}

export async function DELETE(request: NextRequest) {
    try {
        const session = await getServerSession()
        if (!session?.user) {
            return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
        }

        await (prisma.user.update as any)({
            where: { id: session.user.id },
            data: { deactivatedAt: new Date() }
        })

        return NextResponse.json({ success: true, message: 'Account deactivated successfully' })
    } catch (error) {
        console.error('Account DEACTIVATE error:', error)
        return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 })
    }
}
