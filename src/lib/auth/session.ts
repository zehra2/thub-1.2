import { cookies } from 'next/headers'
import { verifyToken } from './jwt'
import { prisma } from '@/lib/db/prisma'

export async function getServerSession() {
    try {
        const cookieStore = await cookies()
        const token = cookieStore.get('auth-token')?.value
        if (!token) return null

        const payload = verifyToken(token)
        if (!payload) return null

        const user = await prisma.user.findUnique({
            where: { id: payload.userId },
            select: {
                id: true,
                email: true,
                name: true,
                roles: true,
                userType: true,
                image: true,
                profilePhotoUrl: true
            },
        })

        return user ? { user } : null
    } catch {
        return null
    }
}
