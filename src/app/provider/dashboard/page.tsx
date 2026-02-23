'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
    FileText, MessageSquare, TrendingUp, Users,
    Bell, ArrowRight, Loader2, AlertCircle, CheckCircle,
    Settings, DollarSign, Star, Calendar, Briefcase, Image as ImageIcon
} from 'lucide-react'
import NotificationBell from '@/components/NotificationBell'

interface ProviderData {
    onboardingCompleted: boolean
    onboardingStep: number
    businessName?: string
    status: string
    avgRating?: number
    totalReviews?: number
    totalJobsCompleted?: number
    totalEarnings?: number
    tier?: string
}

interface Stats {
    newLeads: number
    totalLeads: number
    quotesSent: number
    responseRate: number
    upcomingBookings: number
    pendingBookings: number
}

interface Booking {
    id: string
    agreedPrice: number
    scheduledDate: string
    status: string
    paymentStatus: string
    user: { name: string; email: string }
    request?: { title: string; category: { name: string } }
}

export default function ProviderDashboard() {
    const router = useRouter()
    const [provider, setProvider] = useState<ProviderData | null>(null)
    const [stats, setStats] = useState<Stats>({
        newLeads: 0, totalLeads: 0, quotesSent: 0, responseRate: 0,
        upcomingBookings: 0, pendingBookings: 0
    })
    const [upcomingBookings, setUpcomingBookings] = useState<Booking[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        loadData()
    }, [])

    const loadData = async () => {
        try {
            const [providerRes, leadsRes, quotesRes, bookingsRes] = await Promise.all([
                fetch('/api/provider/onboarding'),
                fetch('/api/provider/leads'),
                fetch('/api/quotes'),
                fetch('/api/provider/bookings'),
            ])

            const providerData = await providerRes.json()
            const leadsData = await leadsRes.json()
            const quotesData = await quotesRes.json()
            const bookingsData = await bookingsRes.json()

            if (providerData.success && providerData.data.provider) {
                const p = providerData.data.provider
                if (!p.onboardingCompleted) {
                    router.push('/provider/onboarding')
                    return
                }
                setProvider(p)
            }

            // Calculate stats
            const leads = leadsData.success ? leadsData.data : []
            const quotes = quotesData.success ? quotesData.data : []
            const bookings = bookingsData.success ? bookingsData.data : []

            const newLeads = leads.filter((l: any) => l.status === 'NEW').length
            const responseRate = leads.length > 0 ? Math.round((quotes.length / leads.length) * 100) : 0
            const upcomingBks = bookings.filter((b: any) =>
                b.status !== 'completed' && b.status !== 'cancelled' && new Date(b.scheduledDate) >= new Date()
            )
            const pendingPayment = bookings.filter((b: any) => b.paymentStatus === 'PENDING').length

            setStats({
                newLeads,
                totalLeads: leads.length,
                quotesSent: quotes.length,
                responseRate,
                upcomingBookings: upcomingBks.length,
                pendingBookings: pendingPayment,
            })

            setUpcomingBookings(upcomingBks.slice(0, 3))
        } catch {
            // Handle error silently
        } finally {
            setLoading(false)
        }
    }

    const markComplete = async (bookingId: string) => {
        try {
            const res = await fetch('/api/bookings/complete', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ bookingId }),
            })
            const data = await res.json()
            if (data.success) {
                loadData() // Refresh
            }
        } catch {
            // Handle error
        }
    }

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
            </div>
        )
    }

    if (!provider) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
                    <h2 className="text-xl font-semibold mb-2">Not authorized</h2>
                    <p className="text-gray-600 mb-4">Please sign in as a provider</p>
                    <Link href="/login" className="text-blue-600 hover:underline">
                        Go to login
                    </Link>
                </div>
            </div>
        )
    }

    const getTierBadge = (tier?: string) => {
        if (tier === 'TIER_1_PREMIUM') return <span className="px-2 py-1 bg-yellow-100 text-yellow-700 rounded-full text-xs font-bold">PREMIUM</span>
        if (tier === 'TIER_2_PRO') return <span className="px-2 py-1 bg-purple-100 text-purple-700 rounded-full text-xs font-bold">PRO</span>
        return <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded-full text-xs font-bold">STANDARD</span>
    }

    return (
        <div className="min-h-screen bg-gray-50 py-8">
            <div className="max-w-6xl mx-auto px-4">
                {/* Header */}
                <div className="flex justify-between items-start mb-8">
                    <div>
                        <div className="flex items-center gap-3 mb-2">
                            <h1 className="text-3xl font-bold text-gray-900">
                                {provider.businessName || 'Dashboard'}
                            </h1>
                            {getTierBadge(provider.tier)}
                        </div>
                        <div className="flex items-center gap-4 text-gray-600">
                            <div className="flex items-center gap-1">
                                <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                                {(provider.avgRating && provider.avgRating > 0)
                                    ? `${provider.avgRating.toFixed(1)} (${provider.totalReviews || 0} reviews)`
                                    : 'No reviews yet'
                                }
                            </div>
                            <div className="flex items-center gap-1">
                                <Briefcase className="w-4 h-4" />
                                {provider.totalJobsCompleted ?? 0} jobs completed
                            </div>
                        </div>
                    </div>
                    <div className="flex items-center gap-4">
                        {provider.tier === 'TIER_3_STANDARD' && (
                            <Link
                                href="/provider/upgrade"
                                className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-yellow-400 to-yellow-500 hover:from-yellow-500 hover:to-yellow-600 text-white rounded-lg font-medium transition-colors"
                            >
                                <TrendingUp className="w-4 h-4" />
                                Upgrade
                            </Link>
                        )}
                        <Link
                            href="/dashboard"
                            className="flex items-center gap-2 text-gray-600 hover:text-gray-900"
                        >
                            <FileText className="w-5 h-5" />
                            My Requests
                        </Link>
                        <NotificationBell />
                        <Link
                            href="/provider/services"
                            className="flex items-center gap-2 text-gray-600 hover:text-gray-900"
                        >
                            <Briefcase className="w-5 h-5" />
                            Services
                        </Link>
                        <Link
                            href="/provider/portfolio"
                            className="flex items-center gap-2 text-gray-600 hover:text-gray-900"
                        >
                            <ImageIcon className="w-5 h-5" />
                            Portfolio
                        </Link>
                        <Link
                            href="/provider/settings"
                            className="flex items-center gap-2 text-gray-600 hover:text-gray-900"
                        >
                            <Settings className="w-5 h-5" />
                            Settings
                        </Link>
                    </div>
                </div>

                {/* Status Banner */}
                {provider.status === 'pending' && (
                    <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-xl flex items-center gap-3">
                        <AlertCircle className="w-5 h-5 text-yellow-600" />
                        <p className="text-yellow-800">
                            Your profile is pending verification. You&apos;ll receive leads once approved.
                        </p>
                    </div>
                )}

                {(provider as any).isLeadsPaused && (
                    <div className="mb-6 p-4 bg-orange-50 border border-orange-200 rounded-xl flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                            <Clock className="w-5 h-5 text-orange-600" />
                            <p className="text-orange-800 font-medium">
                                Your lead reception is currently <strong>paused</strong>. You won&apos;t receive new job matches.
                            </p>
                        </div>
                        <Link href="/provider/calendar" className="text-orange-700 font-bold hover:underline text-sm uppercase tracking-wider">
                            Resume Now
                        </Link>
                    </div>
                )}

                {/* Stats Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
                    <Link href="/provider/leads" className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow cursor-pointer">
                        <div className="flex items-center justify-between mb-2">
                            <Bell className="w-8 h-8 text-blue-600" />
                            {stats.newLeads > 0 && (
                                <span className="px-2 py-1 bg-red-500 text-white text-xs font-bold rounded-full">
                                    {stats.newLeads}
                                </span>
                            )}
                        </div>
                        <div className="text-2xl font-bold text-gray-900">{stats.newLeads}</div>
                        <div className="text-xs text-gray-600">New Leads</div>
                    </Link>

                    <div className="bg-white rounded-xl shadow-lg p-6">
                        <FileText className="w-8 h-8 text-green-600 mb-2" />
                        <div className="text-2xl font-bold text-gray-900">{stats.totalLeads}</div>
                        <div className="text-xs text-gray-600">Total Leads</div>
                    </div>

                    <div className="bg-white rounded-xl shadow-lg p-6">
                        <MessageSquare className="w-8 h-8 text-purple-600 mb-2" />
                        <div className="text-2xl font-bold text-gray-900">{stats.quotesSent}</div>
                        <div className="text-xs text-gray-600">Quotes Sent</div>
                    </div>

                    <div className="bg-white rounded-xl shadow-lg p-6">
                        <TrendingUp className="w-8 h-8 text-orange-600 mb-2" />
                        <div className="text-2xl font-bold text-gray-900">{stats.responseRate}%</div>
                        <div className="text-xs text-gray-600">Response Rate</div>
                    </div>

                    <Link href="/provider/calendar" className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow cursor-pointer">
                        <Calendar className="w-8 h-8 text-indigo-600 mb-2" />
                        <div className="text-2xl font-bold text-gray-900">{stats.upcomingBookings}</div>
                        <div className="text-xs text-gray-600">Upcoming Jobs</div>
                    </Link>

                    <Link href="/provider/earnings" className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow cursor-pointer">
                        <DollarSign className="w-8 h-8 text-emerald-600 mb-2" />
                        <div className="text-2xl font-bold text-gray-900">${(provider.totalEarnings ?? 0).toFixed(0)}</div>
                        <div className="text-xs text-gray-600">Total Earnings</div>
                    </Link>

                    <Link href="/dashboard" className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow cursor-pointer bg-blue-50/30 border border-blue-100">
                        <Users className="w-8 h-8 text-blue-600 mb-2" />
                        <div className="text-xl font-bold text-gray-900 text-center flex-col flex items-center">
                            <span>Go to</span>
                            <span className="text-xs font-normal">My Requests</span>
                        </div>
                    </Link>
                </div>

                {/* Upcoming Bookings */}
                {upcomingBookings.length > 0 && (
                    <div className="bg-white rounded-2xl shadow-lg p-6 mb-8">
                        <div className="flex justify-between items-center mb-4">
                            <h2 className="text-xl font-bold text-gray-900">Upcoming Bookings</h2>
                            <Link href="/provider/bookings" className="text-blue-600 hover:underline text-sm">
                                View All
                            </Link>
                        </div>
                        <div className="space-y-4">
                            {upcomingBookings.map((booking) => (
                                <div key={booking.id} className="flex justify-between items-center p-4 bg-gray-50 rounded-xl">
                                    <div>
                                        <div className="font-semibold text-gray-900">{booking.request?.title || 'Booking'}</div>
                                        <div className="text-sm text-gray-600">
                                            {booking.user.name} • {new Date(booking.scheduledDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <div className="text-right">
                                            <div className="font-bold text-green-600">${booking.agreedPrice}</div>
                                            <div className="text-xs text-gray-500">
                                                {booking.paymentStatus === 'PAID' ? '✓ Paid' : 'Awaiting payment'}
                                            </div>
                                        </div>
                                        {booking.status === 'in_progress' && booking.paymentStatus === 'PAID' && (
                                            <button
                                                onClick={() => markComplete(booking.id)}
                                                className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm font-medium"
                                            >
                                                Mark Complete
                                            </button>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Quick Actions */}
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    <Link
                        href="/provider/leads"
                        className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow group"
                    >
                        <div className="flex justify-between items-center">
                            <div>
                                <h3 className="text-xl font-bold text-gray-900 mb-2">View Leads</h3>
                                <p className="text-gray-600">
                                    {stats.newLeads > 0
                                        ? `You have ${stats.newLeads} new lead${stats.newLeads > 1 ? 's' : ''} waiting`
                                        : 'Check your matched job requests'
                                    }
                                </p>
                            </div>
                            <ArrowRight className="w-6 h-6 text-gray-400 group-hover:text-blue-600 transition-colors" />
                        </div>
                    </Link>

                    <Link
                        href="/provider/calendar"
                        className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow group"
                    >
                        <div className="flex justify-between items-center">
                            <div>
                                <h3 className="text-xl font-bold text-gray-900 mb-2">Calendar</h3>
                                <p className="text-gray-600">
                                    View and manage your scheduling
                                </p>
                            </div>
                            <ArrowRight className="w-6 h-6 text-gray-400 group-hover:text-blue-600 transition-colors" />
                        </div>
                    </Link>

                    <Link
                        href="/provider/bookings"
                        className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow group"
                    >
                        <div className="flex justify-between items-center">
                            <div>
                                <h3 className="text-xl font-bold text-gray-900 mb-2">My Bookings</h3>
                                <p className="text-gray-600">
                                    Manage your scheduled jobs and completions
                                </p>
                            </div>
                            <ArrowRight className="w-6 h-6 text-gray-400 group-hover:text-blue-600 transition-colors" />
                        </div>
                    </Link>

                    <Link
                        href="/provider/earnings"
                        className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow group"
                    >
                        <div className="flex justify-between items-center">
                            <div>
                                <h3 className="text-xl font-bold text-gray-900 mb-2">Earnings</h3>
                                <p className="text-gray-600">
                                    Track your income and payments
                                </p>
                            </div>
                            <ArrowRight className="w-6 h-6 text-gray-400 group-hover:text-blue-600 transition-colors" />
                        </div>
                    </Link>

                    <Link
                        href="/provider/analytics"
                        className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow group"
                    >
                        <div className="flex justify-between items-center">
                            <div>
                                <h3 className="text-xl font-bold text-gray-900 mb-2">Performance</h3>
                                <p className="text-gray-600">
                                    View your business analytics
                                </p>
                            </div>
                            <ArrowRight className="w-6 h-6 text-gray-400 group-hover:text-blue-600 transition-colors" />
                        </div>
                    </Link>

                    <Link
                        href="/provider/services"
                        className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow group"
                    >
                        <div className="flex justify-between items-center">
                            <div>
                                <h3 className="text-xl font-bold text-gray-900 mb-2">My Services</h3>
                                <p className="text-gray-600">
                                    Update categories and services
                                </p>
                            </div>
                            <ArrowRight className="w-6 h-6 text-gray-400 group-hover:text-blue-600 transition-colors" />
                        </div>
                    </Link>
                </div>

                {/* Tips Section */}
                <div className="mt-8 bg-gradient-to-r from-blue-600 to-blue-800 rounded-2xl p-6 text-white">
                    <h3 className="text-xl font-bold mb-3">💡 Tips to win more jobs</h3>
                    <ul className="space-y-2 text-blue-100">
                        <li>• Respond quickly to new leads - customers prefer fast responses</li>
                        <li>• Include detailed messages explaining your approach</li>
                        <li>• Keep your prices competitive with the customer&apos;s budget</li>
                        <li>• Complete jobs on time to maintain high ratings</li>
                        <li>• Ask satisfied customers to leave reviews</li>
                    </ul>
                </div>
            </div>

        </div>
    )
}
