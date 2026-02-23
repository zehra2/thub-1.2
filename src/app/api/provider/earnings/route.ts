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

        // Get all transactions
        const transactions = await prisma.transaction.findMany({
            where: { providerId: provider.id },
            include: {
                booking: {
                    include: {
                        serviceRequest: { select: { title: true } },
                        user: { select: { name: true } }
                    }
                }
            },
            orderBy: { createdAt: 'desc' }
        })

        // Get completed bookings
        const completedBookings = await prisma.booking.findMany({
            where: {
                providerId: provider.id,
                status: 'completed'
            },
            include: {
                serviceRequest: { select: { title: true } },
                user: { select: { name: true } }
            },
            orderBy: { completedAt: 'desc' }
        })

        // Calculate stats
        const totalEarnings = transactions
            .filter(t => t.status === 'PAID')
            .reduce((sum, t) => sum + t.providerEarnings, 0)

        const pendingPayouts = transactions
            .filter(t => t.status === 'PENDING')
            .reduce((sum, t) => sum + t.providerEarnings, 0)

        const thisMonthEarnings = transactions
            .filter(t => {
                const txDate = new Date(t.createdAt)
                const now = new Date()
                return t.status === 'PAID' &&
                    txDate.getMonth() === now.getMonth() &&
                    txDate.getFullYear() === now.getFullYear()
            })
            .reduce((sum, t) => sum + t.providerEarnings, 0)

        const lastMonthEarnings = transactions
            .filter(t => {
                const txDate = new Date(t.createdAt)
                const now = new Date()
                const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1)
                return t.status === 'PAID' &&
                    txDate.getMonth() === lastMonth.getMonth() &&
                    txDate.getFullYear() === lastMonth.getFullYear()
            })
            .reduce((sum, t) => sum + t.providerEarnings, 0)

        // Monthly breakdown for chart (last 6 months)
        const monthlyData = []
        for (let i = 5; i >= 0; i--) {
            const date = new Date()
            date.setMonth(date.getMonth() - i)
            const month = date.getMonth()
            const year = date.getFullYear()

            const monthEarnings = transactions
                .filter(t => {
                    const txDate = new Date(t.createdAt)
                    return t.status === 'PAID' &&
                        txDate.getMonth() === month &&
                        txDate.getFullYear() === year
                })
                .reduce((sum, t) => sum + t.providerEarnings, 0)

            monthlyData.push({
                month: date.toLocaleString('default', { month: 'short' }),
                earnings: monthEarnings
            })
        }

        return NextResponse.json({
            success: true,
            data: {
                totalEarnings,
                pendingPayouts,
                thisMonthEarnings,
                lastMonthEarnings,
                completedJobs: completedBookings.length,
                transactions: transactions.slice(0, 10), // Latest 10
                monthlyData
            }
        })
    } catch (error) {
        console.error('Earnings API error:', error)
        return NextResponse.json({ success: false, error: 'Failed to fetch earnings' }, { status: 500 })
    }
}
