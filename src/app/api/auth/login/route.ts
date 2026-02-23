import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db/prisma'
import { signToken } from '@/lib/auth/jwt'
import bcrypt from 'bcryptjs'
import { z } from 'zod'

const loginSchema = z.object({
    email: z.string().email('Invalid email'),
    password: z.string().min(1, 'Password is required'),
})

export async function POST(request: NextRequest) {
    try {
        const body = await request.json()
        const validation = loginSchema.safeParse(body)

        if (!validation.success) {
            return NextResponse.json(
                { success: false, error: 'Invalid credentials' },
                { status: 400 }
            )
        }

        const { email, password } = validation.data

        // Find user
        const user = await prisma.user.findUnique({
            where: { email },
            include: {
                provider: {
                    select: { onboardingCompleted: true }
                }
            }
        })

        if (!user) {
            return NextResponse.json(
                { success: false, error: 'Invalid email or password' },
                { status: 401 }
            )
        }

        // Check password
        const validPassword = await bcrypt.compare(password, user.password)
        if (!validPassword) {
            return NextResponse.json(
                { success: false, error: 'Invalid email or password' },
                { status: 401 }
            )
        }

        // Generate token
        const token = signToken({ userId: user.id, email: user.email })

        // Determine redirect
        let redirect = '/dashboard'

        // Admin gets admin dashboard
        if (user.roles.includes('ADMIN')) {
            redirect = '/secure-panel/dashboard'
        }
        // Provider gets provider dashboard or onboarding
        else if (user.userType === 'provider' || user.roles.includes('PROVIDER')) {
            redirect = user.provider?.onboardingCompleted ? '/provider/dashboard' : '/provider/onboarding'
        }
        // Default to customer dashboard (fallback to home if no role matches)
        else if (user.userType !== 'customer') {
            redirect = '/'
        }

        // Create response with cookie
        const response = NextResponse.json({
            success: true,
            data: {
                user: {
                    id: user.id,
                    email: user.email,
                    name: user.name,
                    userType: user.userType,
                    roles: user.roles,
                },
                redirect,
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
        console.error('Login error:', error)
        return NextResponse.json(
            { success: false, error: 'Login failed' },
            { status: 500 }
        )
    }
}
