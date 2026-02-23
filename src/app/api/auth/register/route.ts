import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db/prisma'
import { signToken } from '@/lib/auth/jwt'
import { sendEmail, emailTemplates } from '@/lib/email'
import bcrypt from 'bcryptjs'
import { z } from 'zod'

const registerSchema = z.object({
    email: z.string().email('Invalid email'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
    name: z.string().min(2, 'Name must be at least 2 characters'),
    userType: z.enum(['customer', 'provider']),
    // Location fields
    city: z.string().min(1, 'City is required'),
    state: z.string().min(1, 'State is required'),
    zipCode: z.string().min(1, 'Zip code is required'),
    country: z.string().default('USA'),
    latitude: z.number().optional(),
    longitude: z.number().optional(),
})

export async function POST(request: NextRequest) {
    try {
        const body = await request.json()
        const validation = registerSchema.safeParse(body)

        if (!validation.success) {
            return NextResponse.json(
                { success: false, error: 'Validation failed', details: validation.error.flatten() },
                { status: 400 }
            )
        }

        const { email, password, name, userType, city, state, zipCode, country, latitude, longitude } = validation.data

        // Check if email exists
        const existingEmail = await prisma.user.findUnique({ where: { email } })
        if (existingEmail) {
            return NextResponse.json(
                { success: false, error: 'Email already registered' },
                { status: 400 }
            )
        }

        // Check if full name exists (per user request)
        const existingName = await prisma.user.findFirst({ where: { name } })
        if (existingName) {
            return NextResponse.json(
                { success: false, error: 'Full name already taken' },
                { status: 400 }
            )
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10)

        // Create user with location
        const user = await (prisma.user.create as any)({
            data: {
                email,
                password: hashedPassword,
                name,
                userType,
                roles: userType === 'provider' ? ['user', 'PROVIDER'] : ['user'],
                // Location fields
                city,
                state,
                zipCode,
                country,
                latitude,
                longitude,
                notificationPreferences: userType === 'provider'
                    ? {
                        messages: true,
                        projectUpdates: true,
                        promotions: false,
                        accountSupport: true,
                        textNotifications: true,
                        emailTips: false,
                        emailRecommendations: false,
                        emailOffers: false,
                        emailFeedback: true,
                        emailReminders: true,
                        featureUpdates: true
                    }
                    : {
                        messages: true,
                        projectUpdates: true,
                        promotions: false,
                        accountSupport: true,
                        textNotifications: true,
                        emailTips: true,
                        emailRecommendations: true,
                        emailOffers: false,
                        emailFeedback: true,
                        emailReminders: true,
                        featureUpdates: true
                    }
            },
        })

        // Create provider profile if provider
        if (userType === 'provider') {
            await prisma.provider.create({
                data: {
                    userId: user.id,
                    onboardingStep: 1,
                    onboardingCompleted: false,
                    // Copy location to provider for service area
                    latitude,
                    longitude,
                },
            })
        }

        // Send welcome email (async, don't wait)
        const welcomeEmail = emailTemplates.welcome(name)
        sendEmail({
            to: [email],
            subject: welcomeEmail.subject,
            html: welcomeEmail.html,
        }).catch(console.error)

        // Generate token
        const token = signToken({ userId: user.id, email: user.email })

        // Create response with cookie
        const response = NextResponse.json({
            success: true,
            data: {
                user: {
                    id: user.id,
                    email: user.email,
                    name: user.name,
                    userType: user.userType,
                    city: user.city,
                    state: user.state,
                },
                redirect: userType === 'provider' ? '/provider/onboarding' : '/dashboard',
            },
        })

        response.cookies.set('auth-token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            maxAge: 60 * 60 * 24 * 7, // 7 days
            path: '/',
        })

        return response
    } catch (error) {
        console.error('Registration error:', error)
        return NextResponse.json(
            { success: false, error: 'Registration failed' },
            { status: 500 }
        )
    }
}

