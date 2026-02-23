'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import {
    Users, Briefcase, FileText, DollarSign, TrendingUp,
    Calendar, Star, ArrowUpRight, Loader2, AlertCircle
} from 'lucide-react'

interface DashboardStats {
    totalUsers: number
    totalProviders: number
    activeProviders: number
    pendingProviders: number
    totalRequests: number
    activeRequests: number
    totalBookings: number
    completedBookings: number
    totalRevenue: number
    platformFees: number
    proSubscribers: number
    avgRating: number
}

interface RecentActivity {
    id: string
    type: 'user' | 'provider' | 'booking' | 'request'
    description: string
    timestamp: string
}

export default function AdminDashboard() {
    const [stats, setStats] = useState<DashboardStats | null>(null)
    const [recentActivity, setRecentActivity] = useState<RecentActivity[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        fetchStats()
    }, [])

    const fetchStats = async () => {
        try {
            const res = await fetch('/api/admin/stats')
            const data = await res.json()
            if (data.success) {
                setStats(data.data.stats)
                setRecentActivity(data.data.recentActivity || [])
            }
        } catch (err) {
            console.error('Failed to fetch stats:', err)
        } finally {
            setLoading(false)
        }
    }

    if (loading) {
        return (
            <div className="flex items-center justify-center py-12">
                <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
            </div>
        )
    }

    if (!stats) {
        return (
            <div className="flex items-center justify-center py-12">
                <div className="text-center">
                    <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
                    <p className="text-gray-600">Failed to load dashboard stats</p>
                </div>
            </div>
        )
    }

    const statCards = [
        {
            label: 'Total Users',
            value: stats.totalUsers,
            icon: Users,
            color: 'bg-blue-500',
            link: '/secure-panel/users'
        },
        {
            label: 'Active Providers',
            value: `${stats.activeProviders}/${stats.totalProviders}`,
            icon: Briefcase,
            color: 'bg-green-500',
            link: '/secure-panel/providers'
        },
        {
            label: 'Pending Approval',
            value: stats.pendingProviders,
            icon: AlertCircle,
            color: 'bg-yellow-500',
            link: '/secure-panel/providers?status=pending'
        },
        {
            label: 'Active Requests',
            value: stats.activeRequests,
            icon: FileText,
            color: 'bg-purple-500',
            link: '/secure-panel/requests'
        },
        {
            label: 'Total Revenue',
            value: `$${stats.totalRevenue.toLocaleString()}`,
            icon: DollarSign,
            color: 'bg-emerald-500',
            link: '/secure-panel/subscriptions'
        },
        {
            label: 'Platform Fees',
            value: `$${stats.platformFees.toLocaleString()}`,
            icon: TrendingUp,
            color: 'bg-indigo-500',
            link: '/secure-panel/subscriptions'
        },
        {
            label: 'Pro Subscribers',
            value: stats.proSubscribers,
            icon: Star,
            color: 'bg-orange-500',
            link: '/secure-panel/subscriptions'
        },
        {
            label: 'Completed Bookings',
            value: stats.completedBookings,
            icon: Calendar,
            color: 'bg-pink-500',
            link: '/secure-panel/requests'
        },
    ]

    return (
        <div>
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
                <p className="text-gray-600">Overview of your marketplace</p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                {statCards.map((stat, idx) => (
                    <Link
                        key={idx}
                        href={stat.link}
                        className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow group"
                    >
                        <div className="flex items-center justify-between mb-4">
                            <div className={`w-12 h-12 ${stat.color} rounded-lg flex items-center justify-center`}>
                                <stat.icon className="w-6 h-6 text-white" />
                            </div>
                            <ArrowUpRight className="w-5 h-5 text-gray-400 group-hover:text-blue-600 transition-colors" />
                        </div>
                        <div className="text-2xl font-bold text-gray-900">{stat.value}</div>
                        <div className="text-sm text-gray-600">{stat.label}</div>
                    </Link>
                ))}
            </div>

            {/* Quick Actions */}
            <div className="grid md:grid-cols-3 gap-6 mb-8">
                <div className="bg-white rounded-xl shadow-lg p-6">
                    <h2 className="text-lg font-bold text-gray-900 mb-4">Quick Actions</h2>
                    <div className="space-y-2">
                        <Link
                            href="/secure-panel/providers?status=pending"
                            className="block p-3 bg-yellow-50 hover:bg-yellow-100 rounded-lg text-yellow-800 transition-colors"
                        >
                            Review Pending Providers ({stats.pendingProviders})
                        </Link>
                        <Link
                            href="/secure-panel/users"
                            className="block p-3 bg-blue-50 hover:bg-blue-100 rounded-lg text-blue-800 transition-colors"
                        >
                            Manage Users
                        </Link>
                        <Link
                            href="/secure-panel/subscriptions"
                            className="block p-3 bg-green-50 hover:bg-green-100 rounded-lg text-green-800 transition-colors"
                        >
                            View Subscriptions
                        </Link>
                    </div>
                </div>

                <div className="bg-white rounded-xl shadow-lg p-6 md:col-span-2">
                    <h2 className="text-lg font-bold text-gray-900 mb-4">Recent Activity</h2>
                    {recentActivity.length === 0 ? (
                        <p className="text-gray-500 text-center py-8">No recent activity</p>
                    ) : (
                        <div className="space-y-3">
                            {recentActivity.map((activity) => (
                                <div key={activity.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                                    <div className={`w-2 h-2 rounded-full ${activity.type === 'user' ? 'bg-blue-500' :
                                        activity.type === 'provider' ? 'bg-green-500' :
                                            activity.type === 'booking' ? 'bg-purple-500' : 'bg-orange-500'
                                        }`} />
                                    <div className="flex-1">
                                        <p className="text-sm text-gray-900">{activity.description}</p>
                                    </div>
                                    <span className="text-xs text-gray-500">
                                        {new Date(activity.timestamp).toLocaleString()}
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* Platform Health */}
            <div className="bg-white rounded-xl shadow-lg p-6">
                <h2 className="text-lg font-bold text-gray-900 mb-4">Platform Health</h2>
                <div className="grid md:grid-cols-4 gap-6">
                    <div className="text-center">
                        <div className="text-3xl font-bold text-green-600">
                            {stats.avgRating > 0 ? stats.avgRating.toFixed(1) : 'N/A'}
                        </div>
                        <div className="text-sm text-gray-600">Avg Provider Rating</div>
                    </div>
                    <div className="text-center">
                        <div className="text-3xl font-bold text-blue-600">
                            {stats.totalRequests > 0
                                ? ((stats.completedBookings / stats.totalRequests) * 100).toFixed(0)
                                : 0}%
                        </div>
                        <div className="text-sm text-gray-600">Request Completion Rate</div>
                    </div>
                    <div className="text-center">
                        <div className="text-3xl font-bold text-purple-600">
                            {stats.totalProviders > 0
                                ? ((stats.activeProviders / stats.totalProviders) * 100).toFixed(0)
                                : 0}%
                        </div>
                        <div className="text-sm text-gray-600">Provider Activation Rate</div>
                    </div>
                    <div className="text-center">
                        <div className="text-3xl font-bold text-orange-600">
                            {stats.totalProviders > 0
                                ? ((stats.proSubscribers / stats.totalProviders) * 100).toFixed(0)
                                : 0}%
                        </div>
                        <div className="text-sm text-gray-600">Pro Subscription Rate</div>
                    </div>
                </div>
            </div>
        </div>
    )
}
